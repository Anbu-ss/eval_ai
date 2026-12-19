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
    const rows = await queryRows<RowDataPacket>(
      `SELECT fm.id, fm.examination_id AS examId, e.code AS examCode,
              fm.student_id AS studentId, u.identifier AS registerNumber,
              u.name AS studentName, e.department_id AS departmentId,
              d.code AS departmentCode, fm.max_marks AS maxMarks,
              fm.total_marks AS moderatedMarks, fm.percentage, fm.grade,
              fm.result_status AS resultStatus, fm.publication_status AS status,
              COALESCE(approver.name, 'Pending') AS reviewedBy,
              fm.published_at AS publishedAt
       FROM final_marks fm
       INNER JOIN examinations e ON e.id = fm.examination_id
       INNER JOIN users u ON u.id = fm.student_id
       INNER JOIN departments d ON d.id = e.department_id
       LEFT JOIN users approver ON approver.id = fm.approved_by
       ORDER BY fm.updated_at DESC`
    );
    return NextResponse.json({ success: true, data: rows });
  } catch (error) {
    return handleApiError(error);
  }
}
