import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import {
  ensureDatabaseConfigured,
  handleApiError,
  requireApiRole,
} from "@/lib/api/auth-guard";
import { executeStatement } from "@/lib/db";

const updateDeptSchema = z.object({
  code: z.string().trim().min(2).max(20).optional(),
  name: z.string().trim().min(2).max(150).optional(),
  headOfDepartment: z.string().trim().max(150).nullable().optional(),
  email: z.string().trim().email().optional().or(z.literal("")),
  building: z.string().trim().max(120).nullable().optional(),
  establishedYear: z.coerce.number().int().min(1900).max(2100).nullable().optional(),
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
    const deptId = Number(id);
    if (!Number.isInteger(deptId) || deptId <= 0) {
      return NextResponse.json({ success: false, error: "Invalid department ID." }, { status: 400 });
    }

    const input = updateDeptSchema.parse(await request.json());
    const result = await executeStatement(
      `UPDATE departments
       SET code = COALESCE(?, code),
           name = COALESCE(?, name),
           head_of_department = COALESCE(?, head_of_department),
           email = COALESCE(?, email),
           building = COALESCE(?, building),
           established_year = COALESCE(?, established_year),
           status = COALESCE(?, status)
       WHERE id = ?`,
      [
        input.code ? input.code.toUpperCase() : null,
        input.name ?? null,
        input.headOfDepartment ?? null,
        input.email !== undefined ? input.email || null : null,
        input.building ?? null,
        input.establishedYear ?? null,
        input.status ?? null,
        deptId,
      ]
    );

    if (result.affectedRows === 0) {
      return NextResponse.json({ success: false, error: "Department not found." }, { status: 404 });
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
    const deptId = Number(id);
    if (!Number.isInteger(deptId) || deptId <= 0) {
      return NextResponse.json({ success: false, error: "Invalid department ID." }, { status: 400 });
    }
    const result = await executeStatement("DELETE FROM departments WHERE id = ?", [deptId]);
    if (result.affectedRows === 0) {
      return NextResponse.json({ success: false, error: "Department not found." }, { status: 404 });
    }
    return NextResponse.json({ success: true });
  } catch (error) {
    return handleApiError(error);
  }
}
