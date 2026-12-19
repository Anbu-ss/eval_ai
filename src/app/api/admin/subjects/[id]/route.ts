import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import {
  ensureDatabaseConfigured,
  handleApiError,
  requireApiRole,
} from "@/lib/api/auth-guard";
import { executeStatement } from "@/lib/db";

const updateSubjectSchema = z.object({
  code: z.string().trim().min(2).max(30).optional(),
  name: z.string().trim().min(2).max(180).optional(),
  departmentId: z.coerce.number().int().positive().optional(),
  teacherId: z.coerce.number().int().positive().nullable().optional(),
  semester: z.coerce.number().int().min(1).max(8).optional(),
  credits: z.coerce.number().int().min(1).max(10).optional(),
  status: z.enum(["active", "inactive"]).optional(),
});

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const guard = await requireApiRole(["admin"]);
  if (!guard.ok) return guard.response;
  const dbCheck = ensureDatabaseConfigured();
  if (dbCheck) return dbCheck;

  try {
    const { id } = await context.params;
    const subjectId = Number(id);
    if (!Number.isInteger(subjectId) || subjectId <= 0) {
      return NextResponse.json({ success: false, error: "Invalid subject ID." }, { status: 400 });
    }
    const input = updateSubjectSchema.parse(await request.json());
    const result = await executeStatement(
      `UPDATE subjects
       SET code = COALESCE(?, code),
           name = COALESCE(?, name),
           department_id = COALESCE(?, department_id),
           teacher_id = COALESCE(?, teacher_id),
           semester = COALESCE(?, semester),
           credits = COALESCE(?, credits),
           status = COALESCE(?, status)
       WHERE id = ?`,
      [
        input.code ? input.code.toUpperCase() : null,
        input.name ?? null,
        input.departmentId ?? null,
        input.teacherId ?? null,
        input.semester ?? null,
        input.credits ?? null,
        input.status ?? null,
        subjectId,
      ]
    );
    if (result.affectedRows === 0) {
      return NextResponse.json({ success: false, error: "Subject not found." }, { status: 404 });
    }
    return NextResponse.json({ success: true });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const guard = await requireApiRole(["admin"]);
  if (!guard.ok) return guard.response;
  const dbCheck = ensureDatabaseConfigured();
  if (dbCheck) return dbCheck;

  try {
    const { id } = await context.params;
    const subjectId = Number(id);
    if (!Number.isInteger(subjectId) || subjectId <= 0) {
      return NextResponse.json({ success: false, error: "Invalid subject ID." }, { status: 400 });
    }
    const result = await executeStatement("DELETE FROM subjects WHERE id = ?", [subjectId]);
    if (result.affectedRows === 0) {
      return NextResponse.json({ success: false, error: "Subject not found." }, { status: 404 });
    }
    return NextResponse.json({ success: true });
  } catch (error) {
    return handleApiError(error);
  }
}
