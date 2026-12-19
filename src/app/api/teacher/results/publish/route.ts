import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import {
  ensureDatabaseConfigured,
  handleApiError,
  requireApiRole,
} from "@/lib/api/auth-guard";
import { withTransaction } from "@/lib/db";

const publishSchema = z.object({
  examId: z.coerce.number().int().positive(),
  submissionId: z.coerce.number().int().positive().optional(),
  action: z.enum(["publish", "withhold"]).default("publish"),
});

/**
 * Publishes or withholds finalized results.
 * Strictly refuses to publish marks that have NOT been approved by a teacher.
 */
export async function POST(request: NextRequest) {
  const guard = await requireApiRole(["teacher", "admin"]);
  if (!guard.ok) return guard.response;
  const dbCheck = ensureDatabaseConfigured();
  if (dbCheck) return dbCheck;

  try {
    const input = publishSchema.parse(await request.json());

    const affected = await withTransaction(async (conn) => {
      if (input.action === "withhold") {
        const params: Array<number | string> = [input.examId];
        const whereSub = input.submissionId ? " AND submission_id = ?" : "";
        if (input.submissionId) params.push(input.submissionId);

        const [res] = await conn.execute(
          `UPDATE final_marks
           SET publication_status = 'withheld'
           WHERE examination_id = ?${whereSub}`,
          params
        );
        await conn.execute(
          `UPDATE submissions
           SET status = 'withheld'
           WHERE examination_id = ?${input.submissionId ? " AND id = ?" : ""}`,
          params
        );
        return (res as { affectedRows: number }).affectedRows;
      }

      // Only approved or previously withheld results may be published.
      const params: Array<number | string> = [input.examId];
      const whereSub = input.submissionId ? " AND submission_id = ?" : "";
      if (input.submissionId) params.push(input.submissionId);

      const [res] = await conn.execute(
        `UPDATE final_marks
         SET publication_status = 'published', published_at = NOW()
         WHERE examination_id = ? AND publication_status IN ('approved', 'withheld')${whereSub}`,
        params
      );

      const count = (res as { affectedRows: number }).affectedRows;
      if (count > 0) {
        await conn.execute(
          `UPDATE submissions s
           INNER JOIN final_marks fm ON fm.submission_id = s.id
           SET s.status = 'published'
           WHERE fm.examination_id = ? AND fm.publication_status = 'published'${input.submissionId ? " AND s.id = ?" : ""}`,
          params
        );
      }

      return count;
    });

    if (input.action === "publish" && affected === 0) {
      return NextResponse.json(
        {
          success: false,
          error:
            "No teacher-approved results found to publish. AI marks must be approved first.",
        },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      data: { updatedCount: affected, action: input.action },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
