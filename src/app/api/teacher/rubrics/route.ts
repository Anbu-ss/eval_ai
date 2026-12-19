import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import {
  ensureDatabaseConfigured,
  handleApiError,
  requireApiRole,
} from "@/lib/api/auth-guard";
import { withTransaction } from "@/lib/db";

const rubricBodySchema = z.object({
  questionId: z.coerce.number().int().positive(),
  criteria: z.array(
    z.object({
      title: z.string().trim().min(1).max(180),
      description: z.string().trim().optional(),
      maxMarks: z.coerce.number().min(0),
      isPresentation: z.boolean().optional(),
    })
  ),
});

export async function PUT(request: NextRequest) {
  const guard = await requireApiRole(["teacher", "admin"]);
  if (!guard.ok) return guard.response;
  const dbCheck = ensureDatabaseConfigured();
  if (dbCheck) return dbCheck;

  try {
    const input = rubricBodySchema.parse(await request.json());

    await withTransaction(async (conn) => {
      await conn.execute("DELETE FROM evaluation_rubrics WHERE question_id = ?", [
        input.questionId,
      ]);

      for (let i = 0; i < input.criteria.length; i += 1) {
        const item = input.criteria[i];
        await conn.execute(
          `INSERT INTO evaluation_rubrics
             (question_id, title, description, max_marks, is_presentation, sort_order)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [
            input.questionId,
            item.title,
            item.description ?? null,
            item.maxMarks,
            item.isPresentation ? 1 : 0,
            i + 1,
          ]
        );
      }
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    return handleApiError(error);
  }
}
