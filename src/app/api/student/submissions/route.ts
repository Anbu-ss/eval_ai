import { NextResponse, type NextRequest } from "next/server";
import type { ResultSetHeader, RowDataPacket } from "mysql2/promise";
import {
  ensureDatabaseConfigured,
  handleApiError,
  requireApiRole,
} from "@/lib/api/auth-guard";
import { queryRows, withTransaction } from "@/lib/db";
import {
  deleteStoredAnswerSheet,
  saveAnswerSheetFile,
  type StoredFileMeta,
} from "@/lib/storage/answer-sheets";

export async function GET() {
  const guard = await requireApiRole(["student"]);
  if (!guard.ok) return guard.response;
  const dbCheck = ensureDatabaseConfigured();
  if (dbCheck) return dbCheck;

  try {
    const studentId = Number(guard.session.userId);
    const rows = await queryRows<RowDataPacket>(
      `SELECT sub.id, sub.examination_id AS examId, e.code AS examCode, e.name AS examName,
              s.name AS subject, sub.notes, sub.status,
              sub.submitted_at AS submittedAt, sub.updated_at AS updatedAt,
              (SELECT COUNT(*) FROM answer_pages ap WHERE ap.submission_id = sub.id) AS pageCount
       FROM submissions sub
       INNER JOIN examinations e ON e.id = sub.examination_id
       INNER JOIN subjects s ON s.id = e.subject_id
       WHERE sub.student_id = ?
       ORDER BY sub.submitted_at DESC`,
      [studentId]
    );
    return NextResponse.json({ success: true, data: rows });
  } catch (error) {
    return handleApiError(error);
  }
}

/**
 * Secure multi-page answer sheet upload via multipart/form-data.
 * - Always derives student_id from the verified session cookie.
 * - Validates MIME type, magic bytes, and 15 MB per-file cap.
 * - Stores files outside `public/` under randomized UUID names.
 * - Rolls back DB and deletes saved files on any failure.
 */
export async function POST(request: NextRequest) {
  const guard = await requireApiRole(["student"]);
  if (!guard.ok) return guard.response;
  const dbCheck = ensureDatabaseConfigured();
  if (dbCheck) return dbCheck;

  const savedFiles: StoredFileMeta[] = [];

  try {
    const studentId = Number(guard.session.userId);
    const formData = await request.formData();
    const examId = Number(formData.get("examId"));
    const notes = String(formData.get("notes") ?? "").trim() || null;
    const files = formData
      .getAll("files")
      .filter((item): item is File => item instanceof File && item.size > 0);

    if (!Number.isInteger(examId) || examId <= 0) {
      return NextResponse.json(
        { success: false, error: "Valid examination ID is required." },
        { status: 400 }
      );
    }

    if (files.length === 0) {
      return NextResponse.json(
        { success: false, error: "Upload at least one PDF or image page." },
        { status: 400 }
      );
    }

    if (files.length > 30) {
      return NextResponse.json(
        { success: false, error: "Maximum 30 pages per submission." },
        { status: 400 }
      );
    }

    // Verify student is authorized for this exam (department + year match).
    const eligible = await queryRows<RowDataPacket>(
      `SELECT e.id
       FROM examinations e
       INNER JOIN users u ON u.department_id = e.department_id AND u.academic_year = e.academic_year
       WHERE e.id = ? AND u.id = ? AND u.role = 'student'
       LIMIT 1`,
      [examId, studentId]
    );
    if (eligible.length === 0) {
      return NextResponse.json(
        { success: false, error: "You are not enrolled in this examination." },
        { status: 403 }
      );
    }

    // Persist files safely outside public/
    for (const file of files) {
      const stored = await saveAnswerSheetFile(
        file,
        `exam-${examId}/student-${studentId}`
      );
      savedFiles.push(stored);
    }

    const submissionId = await withTransaction(async (conn) => {
      const [subRes] = await conn.execute<ResultSetHeader>(
        `INSERT INTO submissions (examination_id, student_id, notes, status)
         VALUES (?, ?, ?, 'submitted')`,
        [examId, studentId, notes]
      );
      const id = subRes.insertId;

      for (let i = 0; i < savedFiles.length; i += 1) {
        const meta = savedFiles[i];
        await conn.execute(
          `INSERT INTO answer_pages
             (submission_id, page_number, original_name, storage_key, mime_type, file_size_bytes)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [
            id,
            i + 1,
            meta.originalName,
            meta.storageKey,
            meta.mimeType,
            meta.sizeBytes,
          ]
        );
      }
      return id;
    });

    return NextResponse.json(
      {
        success: true,
        data: {
          submissionId,
          pageCount: savedFiles.length,
          status: "submitted",
        },
      },
      { status: 201 }
    );
  } catch (error) {
    // Cleanup orphaned files on any validation/DB rollback error.
    await Promise.all(
      savedFiles.map((file) => deleteStoredAnswerSheet(file.storageKey))
    );
    return handleApiError(error);
  }
}
