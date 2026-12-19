import { NextResponse } from "next/server";
import type { RowDataPacket } from "mysql2/promise";
import {
  ensureDatabaseConfigured,
  handleApiError,
  requireApiRole,
} from "@/lib/api/auth-guard";
import { queryRows } from "@/lib/db";

/**
 * Strictly returns ONLY PUBLISHED results belonging to the authenticated student.
 * Unpublished, draft, rejected, or withheld marks are NEVER returned.
 */
export async function GET() {
  const guard = await requireApiRole(["student"]);
  if (!guard.ok) return guard.response;
  const dbCheck = ensureDatabaseConfigured();
  if (dbCheck) return dbCheck;

  try {
    const studentId = Number(guard.session.userId);
    const results = await queryRows<RowDataPacket>(
      `SELECT fm.id, fm.examination_id AS examId, e.code AS examCode, e.name AS examName,
              s.name AS subject, e.exam_date AS examDate, fm.published_at AS publishedAt,
              fm.total_marks AS totalMarks, fm.max_marks AS maxMarks, fm.percentage,
              fm.grade, fm.result_status AS resultStatus, fm.overall_remark AS overallRemark,
              COALESCE(approver.name, 'Faculty') AS reviewedBy,
              fm.submission_id AS submissionId
       FROM final_marks fm
       INNER JOIN examinations e ON e.id = fm.examination_id
       INNER JOIN subjects s ON s.id = e.subject_id
       LEFT JOIN users approver ON approver.id = fm.approved_by
       WHERE fm.student_id = ? AND fm.publication_status = 'published'
       ORDER BY fm.published_at DESC`,
      [studentId]
    );

    const enriched = [];
    for (const row of results) {
      const feedback = await queryRows<RowDataPacket>(
        `SELECT q.question_number AS questionNumber, q.question_text AS questionText,
                q.question_type AS questionType, q.max_marks AS maxMarks,
                ev.teacher_final_marks AS awardedMarks,
                ev.ai_feedback AS strengths,
                ev.improvement_tips_json AS improvementTips,
                ev.teacher_feedback AS teacherRemark
         FROM evaluations ev
         INNER JOIN questions q ON q.id = ev.question_id
         WHERE ev.submission_id = ? AND ev.decision_status = 'approved'
         ORDER BY q.question_number ASC`,
        [row.submissionId]
      );

      enriched.push({ ...row, feedback });
    }

    return NextResponse.json({ success: true, data: enriched });
  } catch (error) {
    return handleApiError(error);
  }
}
