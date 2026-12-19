import { NextResponse } from "next/server";
import type { RowDataPacket } from "mysql2/promise";
import {
  ensureDatabaseConfigured,
  handleApiError,
  requireApiRole,
} from "@/lib/api/auth-guard";
import { queryRows } from "@/lib/db";

/**
 * Returns ONLY examinations belonging to the authenticated student's
 * department & academic year along with THAT student's submission status.
 */
export async function GET() {
  const guard = await requireApiRole(["student"]);
  if (!guard.ok) return guard.response;
  const dbCheck = ensureDatabaseConfigured();
  if (dbCheck) return dbCheck;

  try {
    const studentId = Number(guard.session.userId);
    const rows = await queryRows<RowDataPacket>(
      `SELECT e.id, e.code, e.name, s.name AS subject, d.name AS department,
              e.academic_year AS year, e.exam_date AS examDate, e.due_date AS dueDate,
              e.duration_minutes AS durationMinutes, e.max_marks AS maxMarks,
              COALESCE(t.name, 'Assigned Faculty') AS teacherName,
              CASE
                WHEN fm.publication_status = 'published' THEN 'result_published'
                WHEN sub.status IS NULL THEN 'not_submitted'
                WHEN sub.status = 'submitted' THEN 'submitted'
                WHEN sub.status IN ('processing', 'ai_evaluated') THEN 'processing'
                WHEN sub.status IN ('under_teacher_review', 'reviewed', 'withheld', 'rejected') THEN 'under_teacher_review'
                ELSE 'submitted'
              END AS submissionStatus
       FROM users u
       INNER JOIN examinations e
         ON e.department_id = u.department_id
        AND e.academic_year = u.academic_year
       INNER JOIN subjects s ON s.id = e.subject_id
       INNER JOIN departments d ON d.id = e.department_id
       LEFT JOIN users t ON t.id = s.teacher_id
       LEFT JOIN submissions sub
         ON sub.examination_id = e.id AND sub.student_id = u.id
       LEFT JOIN final_marks fm
         ON fm.submission_id = sub.id AND fm.student_id = u.id
       WHERE u.id = ? AND u.role = 'student'
       ORDER BY e.exam_date DESC`,
      [studentId]
    );

    return NextResponse.json({ success: true, data: rows });
  } catch (error) {
    return handleApiError(error);
  }
}
