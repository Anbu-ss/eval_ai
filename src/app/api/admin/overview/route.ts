import { NextResponse } from "next/server";
import type { RowDataPacket } from "mysql2/promise";
import {
  ensureDatabaseConfigured,
  handleApiError,
  requireApiRole,
} from "@/lib/api/auth-guard";
import { queryRows } from "@/lib/db";

export async function GET() {
  const guard = await requireApiRole(["admin"]);
  if (!guard.ok) return guard.response;

  const dbCheck = ensureDatabaseConfigured();
  if (dbCheck) return dbCheck;

  try {
    const [counts] = await queryRows<RowDataPacket>(
      `SELECT
         (SELECT COUNT(*) FROM users WHERE role = 'student') AS totalStudents,
         (SELECT COUNT(*) FROM users WHERE role = 'teacher') AS totalTeachers,
         (SELECT COUNT(*) FROM examinations) AS totalExams,
         (SELECT COUNT(*) FROM departments) AS totalDepartments,
         (SELECT COUNT(*) FROM submissions WHERE status IN ('ai_evaluated', 'reviewed', 'published')) AS completedEvaluations,
         (SELECT COUNT(*) FROM submissions WHERE status IN ('submitted', 'processing', 'under_teacher_review', 'rejected')) AS pendingEvaluations`
    );

    return NextResponse.json({
      success: true,
      data: counts ?? {},
    });
  } catch (error) {
    return handleApiError(error);
  }
}
