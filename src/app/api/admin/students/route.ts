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

const createStudentSchema = z.object({
  registerNumber: z.string().trim().min(2).max(40),
  name: z.string().trim().min(2).max(150),
  email: z.string().trim().email(),
  password: z.string().min(8).max(128).optional(),
  phone: z.string().trim().max(32).optional(),
  departmentId: z.coerce.number().int().positive(),
  year: z.coerce.number().int().min(1).max(4),
  semester: z.coerce.number().int().min(1).max(8).default(1),
  section: z.enum(["A", "B", "C"]).default("A"),
  cgpa: z.coerce.number().min(0).max(10).default(0),
  status: z.enum(["active", "inactive", "graduated"]).default("active"),
});

export async function GET() {
  const guard = await requireApiRole(["admin"]);
  if (!guard.ok) return guard.response;
  const dbCheck = ensureDatabaseConfigured();
  if (dbCheck) return dbCheck;

  try {
    const rows = await queryRows<RowDataPacket>(
      `SELECT u.id, u.identifier AS registerNumber, u.name, u.email, u.phone,
              u.department_id AS departmentId, d.code AS departmentCode,
              d.name AS departmentName, u.academic_year AS year,
              u.semester, u.section, u.cgpa, u.joined_date AS enrolledDate, u.status
       FROM users u
       LEFT JOIN departments d ON d.id = u.department_id
       WHERE u.role = 'student'
       ORDER BY u.identifier ASC`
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
    const input = createStudentSchema.parse(await request.json());
    const initialPassword =
      input.password ?? process.env.SEED_DEFAULT_PASSWORD ?? crypto.randomUUID();
    const passwordHash = await hashPassword(initialPassword);

    const result = await executeStatement(
      `INSERT INTO users
         (role, identifier, name, email, password_hash, phone, department_id, academic_year, semester, section, cgpa, joined_date, status)
       VALUES ('student', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURDATE(), ?)`,
      [
        input.registerNumber.toUpperCase(),
        input.name,
        input.email.toLowerCase(),
        passwordHash,
        input.phone ?? null,
        input.departmentId,
        input.year,
        input.semester,
        input.section,
        input.cgpa,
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
