import { NextResponse, type NextRequest } from "next/server";
import type { RowDataPacket } from "mysql2/promise";
import { z } from "zod";
import {
  ensureDatabaseConfigured,
  handleApiError,
  requireApiRole,
} from "@/lib/api/auth-guard";
import { executeStatement, queryRows } from "@/lib/db";

const createDeptSchema = z.object({
  code: z.string().trim().min(2).max(20),
  name: z.string().trim().min(2).max(150),
  headOfDepartment: z.string().trim().max(150).optional(),
  email: z.string().trim().email().optional().or(z.literal("")),
  building: z.string().trim().max(120).optional(),
  establishedYear: z.coerce.number().int().min(1900).max(2100).optional(),
  status: z.enum(["active", "inactive"]).default("active"),
});

export async function GET() {
  const guard = await requireApiRole(["admin", "teacher"]);
  if (!guard.ok) return guard.response;

  const dbCheck = ensureDatabaseConfigured();
  if (dbCheck) return dbCheck;

  try {
    const rows = await queryRows<RowDataPacket>(
      `SELECT id, code, name, head_of_department AS headOfDepartment, email,
              building, established_year AS establishedYear, status, created_at AS createdAt
       FROM departments
       ORDER BY code ASC`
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
    const input = createDeptSchema.parse(await request.json());
    const result = await executeStatement(
      `INSERT INTO departments (code, name, head_of_department, email, building, established_year, status)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        input.code.toUpperCase(),
        input.name,
        input.headOfDepartment ?? null,
        input.email || null,
        input.building ?? null,
        input.establishedYear ?? null,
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
