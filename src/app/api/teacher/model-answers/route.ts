import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import {
  ensureDatabaseConfigured,
  handleApiError,
  requireApiRole,
} from "@/lib/api/auth-guard";
import { executeStatement } from "@/lib/db";

const updateModelAnswerSchema = z.object({
  questionId: z.coerce.number().int().positive(),
  answerText: z.string().trim().min(1),
  keywords: z.array(z.string()).default([]),
});

export async function PUT(request: NextRequest) {
  const guard = await requireApiRole(["teacher", "admin"]);
  if (!guard.ok) return guard.response;
  const dbCheck = ensureDatabaseConfigured();
  if (dbCheck) return dbCheck;

  try {
    const input = updateModelAnswerSchema.parse(await request.json());
    await executeStatement(
      `INSERT INTO model_answers (question_id, answer_text, keywords_json)
       VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE
         answer_text = VALUES(answer_text),
         keywords_json = VALUES(keywords_json)`,
      [input.questionId, input.answerText, JSON.stringify(input.keywords)]
    );
    return NextResponse.json({ success: true });
  } catch (error) {
    return handleApiError(error);
  }
}
