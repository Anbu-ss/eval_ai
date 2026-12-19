import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import {
  ensureDatabaseConfigured,
  handleApiError,
  requireApiRole,
} from "@/lib/api/auth-guard";
import { executeStatement } from "@/lib/db";

const updateStudentSchema = z.object({
  registerNumber: z.string().trim().min(2).max(40).optional(),
  name: z.string().trim().min(2).max(150).optional(),
  email: z.string().trim().email().optional(),
  phone: z.string().trim().max(32).nullable().optional(),
  departmentId: z.coerce.number().int().positive().optional(),
  year: z.coerce.number().int().min(1).max(4).optional(),
  semester: z.coerce.number().int().min(1).max(8).optional(),
  section: z.enum(["A", "B", "C"]).optional(),
  cgpa: z.coerce.number().min(0).max(10).optional(),
  status: z.enum(["active", "inactive", "graduated"]).optional(),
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
    const studentId = Number(id);
    if (!Number.isInteger(studentId) || studentId <= 0) {
      return NextResponse.json({ success: false, error: "Invalid student ID." }, { status: 400 });
    }

    const input = updateStudentSchema.parse(await request.json());
    const result = await executeStatement(
      `UPDATE users
       SET identifier = COALESCE(?, identifier),
           name = COALESCE(?, name),
           email = COALESCE(?, email),
           phone = COALESCE(?, phone),
           department_id = COALESCE(?, department_id),
           academic_year = COALESCE(?, academic_year),
           semester = COALESCE(?, semester),
           section = COALESCE(?, section),
           cgpa = COALESCE(?, cgpa),
           status = COALESCE(?, status)
       WHERE id = ? AND role = 'student'`,
      [
        input.registerNumber ? input.registerNumber.toUpperCase() : null,
        input.name ?? null,
        input.email ? input.email.toLowerCase() : null,
        input.phone ?? null,
        input.departmentId ?? null,
        input.year ?? null,
        input.semester ?? null,
        input.section ?? null,
        input.cgpa ?? null,
        input.status ?? null,
        studentId,
      ]
    );
    if (result.affectedRows === 0) {
      return NextResponse.json({ success: false, error: "Student not found." }, { status: 404 });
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
    const studentId = Number(id);
    if (!Number.isInteger(studentId) || studentId <= 0) {
      return NextResponse.json({ success: false, error: "Invalid student ID." }, { status: 400 });
    }
    const result = await executeStatement(
      "DELETE FROM users WHERE id = ? AND role = 'student'",
      [studentId]
    );
    if (result.affectedRows === 0) {
      return NextResponse.json({ success: false, error: "Student not found." }, { status: 404 });
    }
    return NextResponse.json({ success: true });
  } catch (error) {
    return handleApiError(error);
  }
}
