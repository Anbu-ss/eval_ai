import { NextResponse, type NextRequest } from "next/server";
import type { RowDataPacket } from "mysql2/promise";
import { z } from "zod";
import {
  ensureDatabaseConfigured,
  handleApiError,
  requireApiRole,
} from "@/lib/api/auth-guard";
import { hashPassword } from "@/lib/auth/password";
import { executeStatement, queryRows } from "@/lib/db";

const createTeacherSchema = z.object({
  employeeId: z.string().trim().min(2).max(40),
  name: z.string().trim().min(2).max(150),
  email: z.string().trim().email(),
  password: z.string().min(8).max(128).optional(),
  phone: z.string().trim().max(32).optional(),
  departmentId: z.coerce.number().int().positive(),
  designation: z.string().trim().max(120).optional(),
  specialization: z.string().trim().max(200).optional(),
  status: z.enum(["active", "inactive", "on_leave"]).default("active"),
});

export async function GET() {
  const guard = await requireApiRole(["admin"]);
  if (!guard.ok) return guard.response;
  const dbCheck = ensureDatabaseConfigured();
  if (dbCheck) return dbCheck;

  try {
    const rows = await queryRows<RowDataPacket>(
      `SELECT u.id, u.identifier AS employeeId, u.name, u.email, u.phone,
              u.department_id AS departmentId, d.code AS departmentCode,
              d.name AS departmentName, u.designation, u.specialization,
              u.joined_date AS joinedDate, u.status,
              (SELECT COUNT(*) FROM evaluations e WHERE e.reviewed_by = u.id) AS scriptsEvaluated
       FROM users u
       LEFT JOIN departments d ON d.id = u.department_id
       WHERE u.role = 'teacher'
       ORDER BY u.name ASC`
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
    const input = createTeacherSchema.parse(await request.json());
    const initialPassword =
      input.password ?? process.env.SEED_DEFAULT_PASSWORD ?? crypto.randomUUID();
    const passwordHash = await hashPassword(initialPassword);

    const result = await executeStatement(
      `INSERT INTO users
         (role, identifier, name, email, password_hash, phone, department_id, designation, specialization, joined_date, status)
       VALUES ('teacher', ?, ?, ?, ?, ?, ?, ?, ?, CURDATE(), ?)`,
      [
        input.employeeId.toUpperCase(),
        input.name,
        input.email.toLowerCase(),
        passwordHash,
        input.phone ?? null,
        input.departmentId,
        input.designation ?? "Assistant Professor",
        input.specialization ?? null,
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
