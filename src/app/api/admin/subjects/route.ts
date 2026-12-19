import { NextResponse, type NextRequest } from "next/server";
import type { RowDataPacket } from "mysql2/promise";
import { z } from "zod";
import {
  ensureDatabaseConfigured,
  handleApiError,
  requireApiRole,
} from "@/lib/api/auth-guard";
import { executeStatement, queryRows } from "@/lib/db";

const createSubjectSchema = z.object({
  code: z.string().trim().min(2).max(30),
  name: z.string().trim().min(2).max(180),
  departmentId: z.coerce.number().int().positive(),
  teacherId: z.coerce.number().int().positive().nullable().optional(),
  semester: z.coerce.number().int().min(1).max(8).default(1),
  credits: z.coerce.number().int().min(1).max(10).default(3),
  status: z.enum(["active", "inactive"]).default("active"),
});

export async function GET() {
  const guard = await requireApiRole(["admin", "teacher"]);
  if (!guard.ok) return guard.response;
  const dbCheck = ensureDatabaseConfigured();
  if (dbCheck) return dbCheck;

  try {
    const rows = await queryRows<RowDataPacket>(
      `SELECT s.id, s.code, s.name, s.department_id AS departmentId,
              d.code AS departmentCode, s.teacher_id AS teacherId,
              u.name AS teacherName, s.semester, s.credits, s.status
       FROM subjects s
       INNER JOIN departments d ON d.id = s.department_id
       LEFT JOIN users u ON u.id = s.teacher_id
       ORDER BY s.code ASC`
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
    const input = createSubjectSchema.parse(await request.json());
    const result = await executeStatement(
      `INSERT INTO subjects (code, name, department_id, teacher_id, semester, credits, status)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        input.code.toUpperCase(),
        input.name,
        input.departmentId,
        input.teacherId ?? null,
        input.semester,
        input.credits,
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
