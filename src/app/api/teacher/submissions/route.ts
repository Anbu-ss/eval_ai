import { NextResponse } from "next/server";
import type { RowDataPacket } from "mysql2/promise";
import {
  ensureDatabaseConfigured,
  handleApiError,
  requireApiRole,
} from "@/lib/api/auth-guard";
import { queryRows } from "@/lib/db";

export async function GET() {
  const guard = await requireApiRole(["teacher", "admin"]);
  if (!guard.ok) return guard.response;
  const dbCheck = ensureDatabaseConfigured();
  if (dbCheck) return dbCheck;

  try {
    const rows = await queryRows<RowDataPacket>(
      `SELECT sub.id, sub.examination_id AS examId, e.code AS examCode,
              u.name AS studentName, u.identifier AS registerNumber,
              sub.status, sub.submitted_at AS submittedAt,
              (SELECT COUNT(*) FROM answer_pages ap WHERE ap.submission_id = sub.id) AS pageCount,
              fm.total_marks AS totalMarks, fm.max_marks AS maxMarks,
              fm.grade, fm.publication_status AS publicationStatus
       FROM submissions sub
       INNER JOIN examinations e ON e.id = sub.examination_id
       INNER JOIN users u ON u.id = sub.student_id
       LEFT JOIN final_marks fm ON fm.submission_id = sub.id
       ORDER BY sub.submitted_at DESC`
    );
    return NextResponse.json({ success: true, data: rows });
  } catch (error) {
    return handleApiError(error);
  }
}
