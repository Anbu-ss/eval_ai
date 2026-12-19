import { NextResponse, type NextRequest } from "next/server";
import type { RowDataPacket } from "mysql2/promise";
import { z } from "zod";
import {
  ensureDatabaseConfigured,
  handleApiError,
  requireApiRole,
} from "@/lib/api/auth-guard";
import { clampMarks } from "@/lib/ai/evaluation-service";
import { withTransaction } from "@/lib/db";
import { computeGrade } from "@/types/teacher";

const evaluationEntrySchema = z.object({
  questionId: z.coerce.number().int().positive(),
  extractedText: z.string(),
  sourcePages: z.array(z.number().int().positive()).optional(),
  ocrConfidence: z.coerce.number().min(0).max(100),
  unclearFlag: z.boolean().default(false),
  unclearRegions: z.array(z.string()).optional(),
  aiSuggestedMarks: z.coerce.number().min(0),
  teacherFinalMarks: z.coerce.number().min(0),
  evaluationConfidence: z.coerce.number().min(0).max(100),
  explanation: z.string().optional(),
  missingConcepts: z.array(z.string()).optional(),
  incorrectInfo: z.array(z.string()).optional(),
  aiFeedback: z.string().optional(),
  improvementTips: z.array(z.string()).optional(),
  rubricBreakdown: z.array(z.unknown()).optional(),
  teacherFeedback: z.string().optional(),
});

const saveEvaluationSchema = z.object({
  submissionId: z.coerce.number().int().positive(),
  decision: z.enum(["pending_review", "approved", "rejected"]),
  rejectionReason: z.string().max(500).optional(),
  overallRemark: z.string().optional(),
  entries: z.array(evaluationEntrySchema).min(1),
});

interface SubMetaRow extends RowDataPacket {
  id: number;
  examination_id: number;
  student_id: number;
  exam_max_marks: number;
  passing_percentage: number;
}

interface QuestionMaxRow extends RowDataPacket {
  id: number;
  max_marks: number;
}

/**
 * Persists OCR extracted_answers, AI/teacher evaluations, and aggregated
 * provisional/approved final_marks atomically inside a MySQL transaction.
 * Enforces server-side max_marks clamping and NEVER auto-publishes results.
 */
export async function POST(request: NextRequest) {
  const guard = await requireApiRole(["teacher", "admin"]);
  if (!guard.ok) return guard.response;
  const dbCheck = ensureDatabaseConfigured();
  if (dbCheck) return dbCheck;

  try {
    const input = saveEvaluationSchema.parse(await request.json());
    const reviewerId = Number(guard.session.userId);

    const outcome = await withTransaction(async (conn) => {
      const [subRows] = await conn.execute<SubMetaRow[]>(
        `SELECT s.id, s.examination_id, s.student_id,
                e.max_marks AS exam_max_marks, e.passing_percentage
         FROM submissions s
         INNER JOIN examinations e ON e.id = s.examination_id
         WHERE s.id = ?
         LIMIT 1
         FOR UPDATE`,
        [input.submissionId]
      );

      const sub = subRows[0];
      if (!sub) {
        return { error: "Submission not found.", status: 404 as const };
      }

      const [qRows] = await conn.execute<QuestionMaxRow[]>(
        "SELECT id, max_marks FROM questions WHERE examination_id = ?",
        [sub.examination_id]
      );
      const maxMap = new Map(qRows.map((q) => [q.id, Number(q.max_marks)]));

      let totalModerated = 0;

      for (const entry of input.entries) {
        const questionMax = maxMap.get(entry.questionId);
        if (questionMax === undefined) {
          return {
            error: `Question ${entry.questionId} does not belong to this examination.`,
            status: 400 as const,
          };
        }

        const safeAiMarks = clampMarks(entry.aiSuggestedMarks, questionMax);
        const safeTeacherMarks = clampMarks(entry.teacherFinalMarks, questionMax);
        totalModerated += safeTeacherMarks;

        await conn.execute(
          `INSERT INTO extracted_answers
             (submission_id, question_id, extracted_text, source_pages_json, ocr_confidence, unclear_flag, unclear_regions)
           VALUES (?, ?, ?, ?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE
             extracted_text = VALUES(extracted_text),
             source_pages_json = VALUES(source_pages_json),
             ocr_confidence = VALUES(ocr_confidence),
             unclear_flag = VALUES(unclear_flag),
             unclear_regions = VALUES(unclear_regions)`,
          [
            sub.id,
            entry.questionId,
            entry.extractedText,
            JSON.stringify(entry.sourcePages ?? []),
            entry.ocrConfidence,
            entry.unclearFlag ? 1 : 0,
            JSON.stringify(entry.unclearRegions ?? []),
          ]
        );

        await conn.execute(
          `INSERT INTO evaluations
             (submission_id, question_id, ai_suggested_marks, teacher_final_marks, evaluation_confidence,
              explanation, missing_concepts_json, incorrect_info_json, ai_feedback, improvement_tips_json,
              rubric_breakdown_json, teacher_feedback, decision_status, rejection_reason, reviewed_by, reviewed_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())
           ON DUPLICATE KEY UPDATE
             ai_suggested_marks = VALUES(ai_suggested_marks),
             teacher_final_marks = VALUES(teacher_final_marks),
             evaluation_confidence = VALUES(evaluation_confidence),
             explanation = VALUES(explanation),
             missing_concepts_json = VALUES(missing_concepts_json),
             incorrect_info_json = VALUES(incorrect_info_json),
             ai_feedback = VALUES(ai_feedback),
             improvement_tips_json = VALUES(improvement_tips_json),
             rubric_breakdown_json = VALUES(rubric_breakdown_json),
             teacher_feedback = VALUES(teacher_feedback),
             decision_status = VALUES(decision_status),
             rejection_reason = VALUES(rejection_reason),
             reviewed_by = VALUES(reviewed_by),
             reviewed_at = NOW()`,
          [
            sub.id,
            entry.questionId,
            safeAiMarks,
            safeTeacherMarks,
            entry.evaluationConfidence,
            entry.explanation ?? null,
            JSON.stringify(entry.missingConcepts ?? []),
            JSON.stringify(entry.incorrectInfo ?? []),
            entry.aiFeedback ?? null,
            JSON.stringify(entry.improvementTips ?? []),
            JSON.stringify(entry.rubricBreakdown ?? []),
            entry.teacherFeedback ?? null,
            input.decision,
            input.decision === "rejected" ? input.rejectionReason ?? null : null,
            Number.isInteger(reviewerId) && reviewerId > 0 ? reviewerId : null,
          ]
        );
      }

      const maxMarks = Number(sub.exam_max_marks);
      const boundedTotal = clampMarks(totalModerated, maxMarks);
      const percentage =
        maxMarks > 0 ? Number(((boundedTotal / maxMarks) * 100).toFixed(2)) : 0;
      const grade = computeGrade(percentage);
      const resultStatus =
        percentage >= Number(sub.passing_percentage) ? "Pass" : "Fail";

      const nextSubStatus =
        input.decision === "approved"
          ? "reviewed"
          : input.decision === "rejected"
            ? "rejected"
            : "ai_evaluated";
      const pubStatus =
        input.decision === "approved" ? "approved" : "pending_approval";

      await conn.execute("UPDATE submissions SET status = ? WHERE id = ?", [
        nextSubStatus,
        sub.id,
      ]);

      await conn.execute(
        `INSERT INTO final_marks
           (examination_id, submission_id, student_id, total_marks, max_marks, percentage, grade, result_status, publication_status, overall_remark, approved_by, approved_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
           total_marks = VALUES(total_marks),
           max_marks = VALUES(max_marks),
           percentage = VALUES(percentage),
           grade = VALUES(grade),
           result_status = VALUES(result_status),
           publication_status = VALUES(publication_status),
           overall_remark = VALUES(overall_remark),
           approved_by = VALUES(approved_by),
           approved_at = VALUES(approved_at)`,
        [
          sub.examination_id,
          sub.id,
          sub.student_id,
          boundedTotal,
          maxMarks,
          percentage,
          grade,
          resultStatus,
          pubStatus,
          input.overallRemark ?? null,
          input.decision === "approved" && Number.isInteger(reviewerId)
            ? reviewerId
            : null,
          input.decision === "approved" ? new Date() : null,
        ]
      );

      return {
        status: 200 as const,
        data: {
          submissionId: sub.id,
          totalMarks: boundedTotal,
          maxMarks,
          percentage,
          grade,
          resultStatus,
          publicationStatus: pubStatus,
        },
      };
    });

    if ("error" in outcome) {
      return NextResponse.json(
        { success: false, error: outcome.error },
        { status: outcome.status }
      );
    }

    return NextResponse.json({ success: true, data: outcome.data });
  } catch (error) {
    return handleApiError(error);
  }
}
