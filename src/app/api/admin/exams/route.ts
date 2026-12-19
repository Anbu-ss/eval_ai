import { NextResponse, type NextRequest } from "next/server";
import type { RowDataPacket } from "mysql2/promise";
import { z } from "zod";
import {
  ensureDatabaseConfigured,
  handleApiError,
  requireApiRole,
} from "@/lib/api/auth-guard";
import { executeStatement, queryRows } from "@/lib/db";

const createAdminExamSchema = z.object({
  code: z.string().trim().min(2).max(40),
  name: z.string().trim().min(2).max(200),
  subjectId: z.coerce.number().int().positive(),
  departmentId: z.coerce.number().int().positive(),
  academicYear: z.coerce.number().int().min(1).max(4).default(1),
  examDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  durationMinutes: z.coerce.number().int().min(15).max(480).default(120),
  maxMarks: z.coerce.number().min(0).default(100),
  status: z
    .enum(["draft", "ready", "scheduled", "evaluating", "completed", "published"])
    .default("scheduled"),
});

export async function GET() {
  const guard = await requireApiRole(["admin"]);
  if (!guard.ok) return guard.response;
  const dbCheck = ensureDatabaseConfigured();
  if (dbCheck) return dbCheck;

  try {
    const rows = await queryRows<RowDataPacket>(
      `SELECT e.id, e.code, e.name AS title, e.subject_id AS subjectId,
              e.department_id AS departmentId, d.code AS departmentCode,
              e.exam_date AS examDate, e.duration_minutes AS durationMinutes,
              e.max_marks AS maxMarks, e.status,
              (SELECT COUNT(*) FROM submissions sub WHERE sub.examination_id = e.id) AS totalScripts,
              (SELECT COUNT(*) FROM submissions sub WHERE sub.examination_id = e.id AND sub.status IN ('ai_evaluated', 'reviewed', 'published')) AS evaluatedScripts
       FROM examinations e
       INNER JOIN departments d ON d.id = e.department_id
       ORDER BY e.exam_date DESC`
    );
    return NextResponse.json({ success: true, data: rows });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  const guard = await requireApiRole(["admin"]);
  if (!guard.ok) return guard.response;
  const dbCheck = ensureDatabaseConfigured();
  if (dbCheck) return dbCheck;

  try {
    const input = createAdminExamSchema.parse(await request.json());
    const result = await executeStatement(
      `INSERT INTO examinations
         (code, name, subject_id, department_id, created_by, academic_year, exam_date, duration_minutes, max_marks, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        input.code.toUpperCase(),
        input.name,
        input.subjectId,
        input.departmentId,
        Number(guard.session.userId) || null,
        input.academicYear,
        input.examDate,
        input.durationMinutes,
        input.maxMarks,
        input.status,
      ]
    );
    return NextResponse.json(
      { success: true, data: { id: result.insertId } },
      { status: 201 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
