import { NextResponse, type NextRequest } from "next/server";
import type { RowDataPacket } from "mysql2/promise";
import {
  ensureDatabaseConfigured,
  handleApiError,
  requireApiRole,
} from "@/lib/api/auth-guard";
import { queryRows } from "@/lib/db";
import { readStoredAnswerSheet } from "@/lib/storage/answer-sheets";

interface PageRow extends RowDataPacket {
  storage_key: string;
  mime_type: string;
  original_name: string;
  student_id: number;
}

/**
 * Authenticated, ownership-checked file streaming route for uploaded answer pages.
 * Teachers/Admins may inspect any page; Students may ONLY stream their own pages.
 */
export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string; pageId: string }> }
) {
  const guard = await requireApiRole(["admin", "teacher", "student"]);
  if (!guard.ok) return guard.response;
  const dbCheck = ensureDatabaseConfigured();
  if (dbCheck) return dbCheck;

  try {
    const { id, pageId } = await context.params;
    const submissionId = Number(id);
    const numPageId = Number(pageId);

    if (!Number.isInteger(submissionId) || !Number.isInteger(numPageId)) {
      return NextResponse.json(
        { success: false, error: "Invalid submission or page identifier." },
        { status: 400 }
      );
    }

    const rows = await queryRows<PageRow>(
      `SELECT ap.storage_key, ap.mime_type, ap.original_name, sub.student_id
       FROM answer_pages ap
       INNER JOIN submissions sub ON sub.id = ap.submission_id
       WHERE ap.submission_id = ? AND ap.id = ?
       LIMIT 1`,
      [submissionId, numPageId]
    );

    const page = rows[0];
    if (!page) {
      return NextResponse.json(
        { success: false, error: "Answer sheet page not found." },
        { status: 404 }
      );
    }

    // Strict student ownership protection
    if (
      guard.session.role === "student" &&
      String(page.student_id) !== guard.session.userId
    ) {
      return NextResponse.json(
        { success: false, error: "Forbidden: you can only access your own answer sheets." },
        { status: 403 }
      );
    }

    const bytes = await readStoredAnswerSheet(page.storage_key);
    return new NextResponse(new Uint8Array(bytes), {
      status: 200,
      headers: {
        "Content-Type": page.mime_type,
        "Content-Disposition": `inline; filename="${page.original_name.replace(/[^A-Za-z0-9._-]/g, "_")}"`,
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "private, no-store",
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
