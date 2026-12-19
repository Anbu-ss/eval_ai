import { NextResponse, type NextRequest } from "next/server";
import type { ResultSetHeader, RowDataPacket } from "mysql2/promise";
import { z } from "zod";
import {
  ensureDatabaseConfigured,
  handleApiError,
  requireApiRole,
} from "@/lib/api/auth-guard";
import { queryRows, withTransaction } from "@/lib/db";

const rubricSchema = z.object({
  title: z.string().trim().min(1).max(180),
  description: z.string().trim().optional(),
  maxMarks: z.coerce.number().min(0),
  isPresentation: z.boolean().optional(),
});

const questionSchema = z.object({
  number: z.coerce.number().int().positive(),
  type: z.enum(["short_answer", "long_answer", "numerical", "diagram", "mcq"]),
  text: z.string().trim().min(1),
  maxMarks: z.coerce.number().positive(),
  modelAnswer: z.string().optional(),
  keywords: z.array(z.string()).optional(),
  rubric: z.array(rubricSchema).optional(),
});

const createExamSchema = z.object({
  code: z.string().trim().min(2).max(40),
  name: z.string().trim().min(2).max(200),
  subjectId: z.coerce.number().int().positive(),
  departmentId: z.coerce.number().int().positive(),
  academicYear: z.coerce.number().int().min(1).max(4),
  examDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  dueDate: z.string().optional(),
  durationMinutes: z.coerce.number().int().min(15).max(480).default(120),
  passingPercentage: z.coerce.number().min(0).max(100).default(40),
  questions: z.array(questionSchema).default([]),
});

export async function GET() {
  const guard = await requireApiRole(["teacher", "admin"]);
  if (!guard.ok) return guard.response;
  const dbCheck = ensureDatabaseConfigured();
  if (dbCheck) return dbCheck;

  try {
    const rows = await queryRows<RowDataPacket>(
      `SELECT e.id, e.code, e.name, e.subject_id AS subjectId, s.code AS subjectCode,
              s.name AS subjectName, e.department_id AS departmentId, d.code AS departmentCode,
              d.name AS departmentName, e.academic_year AS year, e.exam_date AS examDate,
              e.duration_minutes AS durationMinutes, e.max_marks AS maxMarks,
              e.question_paper_name AS questionPaperName, e.status,
              (SELECT COUNT(*) FROM questions q WHERE q.examination_id = e.id) AS questionCount,
              (SELECT COUNT(*) FROM submissions sub WHERE sub.examination_id = e.id) AS submissionCount
       FROM examinations e
       INNER JOIN subjects s ON s.id = e.subject_id
       INNER JOIN departments d ON d.id = e.department_id
       ORDER BY e.exam_date DESC`
    );
    return NextResponse.json({ success: true, data: rows });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  const guard = await requireApiRole(["teacher", "admin"]);
  if (!guard.ok) return guard.response;
  const dbCheck = ensureDatabaseConfigured();
  if (dbCheck) return dbCheck;

  try {
    const input = createExamSchema.parse(await request.json());
    const totalMax = input.questions.reduce((sum, q) => sum + q.maxMarks, 0);
    const creatorId = Number(guard.session.userId);

    const createdId = await withTransaction(async (conn) => {
      const [examRes] = await conn.execute<ResultSetHeader>(
        `INSERT INTO examinations
           (code, name, subject_id, department_id, created_by, academic_year, exam_date, due_date, duration_minutes, max_marks, passing_percentage, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          input.code.toUpperCase(),
          input.name,
          input.subjectId,
          input.departmentId,
          Number.isInteger(creatorId) && creatorId > 0 ? creatorId : null,
          input.academicYear,
          input.examDate,
          input.dueDate ?? null,
          input.durationMinutes,
          totalMax,
          input.passingPercentage,
          input.questions.length > 0 ? "ready" : "draft",
        ]
      );

      const examId = examRes.insertId;

      for (const q of input.questions) {
        const [qRes] = await conn.execute<ResultSetHeader>(
          `INSERT INTO questions (examination_id, question_number, question_type, question_text, max_marks)
           VALUES (?, ?, ?, ?, ?)`,
          [examId, q.number, q.type, q.text, q.maxMarks]
        );
        const questionId = qRes.insertId;

        if (q.modelAnswer || (q.keywords && q.keywords.length > 0)) {
          await conn.execute(
            `INSERT INTO model_answers (question_id, answer_text, keywords_json)
             VALUES (?, ?, ?)`,
            [questionId, q.modelAnswer ?? "", JSON.stringify(q.keywords ?? [])]
          );
        }

        if (q.rubric && q.rubric.length > 0) {
          for (let i = 0; i < q.rubric.length; i += 1) {
            const item = q.rubric[i];
            await conn.execute(
              `INSERT INTO evaluation_rubrics (question_id, title, description, max_marks, is_presentation, sort_order)
               VALUES (?, ?, ?, ?, ?, ?)`,
              [
                questionId,
                item.title,
                item.description ?? null,
                item.maxMarks,
                item.isPresentation ? 1 : 0,
                i + 1,
              ]
            );
          }
        }
      }

      return examId;
    });

    return NextResponse.json(
      { success: true, data: { id: createdId, maxMarks: totalMax } },
      { status: 201 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
