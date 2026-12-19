import type {
  AiGradingRequest,
  AiGradingResponse,
  GradingPolicyConfig,
  OcrServiceRequest,
  OcrServiceResponse,
  QuestionAiAnalysis,
  SubmissionAiEvaluationBundle,
} from "@/types/ai-evaluation";
import type { StudentSubmission, TeacherExam } from "@/types/teacher";

export const DEFAULT_GRADING_POLICY: GradingPolicyConfig = {
  prioritizeContentAccuracy: true,
  includePresentationRubric: false,
  presentationMaxMarks: 1,
  lowOcrConfidenceThreshold: 80,
  ignorePageCountForMarks: true,
};

/**
 * Hard grading invariant: marks can NEVER be negative or exceed maxMarks.
 */
export function clampMarks(value: number, maxMarks: number): number {
  if (Number.isNaN(value)) return 0;
  const bounded = Math.min(Math.max(0, value), Math.max(0, maxMarks));
  return Math.round(bounded * 2) / 2;
}

/**
 * Future integration point for an external OCR backend (e.g., Vision API,
 * Document AI, or self-hosted TrOCR / PaddleOCR service via `/api/ai/ocr`).
 */
export async function extractHandwrittenText(
  _request: OcrServiceRequest
): Promise<OcrServiceResponse> {
  void _request;
  throw new Error(
    "Live OCR backend is not configured yet. Set OCR_API_URL and implement src/lib/ai/evaluation-service.ts."
  );
}

/**
 * Future integration point for an LLM/NLP rubric grading backend
 * (e.g., server-side route `/api/ai/evaluate`).
 */
export async function gradeExtractedAnswer(
  request: AiGradingRequest
): Promise<AiGradingResponse> {
  void request;
  throw new Error(
    "Live AI grading backend is not configured yet. Set AI_PROVIDER_API_KEY and implement src/lib/ai/evaluation-service.ts."
  );
}

/**
 * Builds a deterministic fallback mock evaluation bundle for any submission
 * that does not have a hand-crafted entry in `ai-evaluation-mock.ts`.
 * Explicitly ignores page count when assigning marks.
 */
export function buildMockEvaluationBundle(
  exam: TeacherExam,
  submission: StudentSubmission,
  policy: GradingPolicyConfig = DEFAULT_GRADING_POLICY
): SubmissionAiEvaluationBundle {
  const analyses: QuestionAiAnalysis[] = exam.questions.map((q, index) => {
    const existing = submission.evaluations.find(
      (item) => item.questionId === q.id
    );
    const seed = (submission.studentName.length + index * 5 + q.maxMarks) % 5;
    const conceptRatio = 0.72 + seed * 0.06;
    const rawAi = existing ? existing.aiMarks : q.maxMarks * conceptRatio;
    const aiSuggestedMarks = clampMarks(rawAi, q.maxMarks);
    const teacherFinalMarks = existing
      ? clampMarks(existing.moderatedMarks, q.maxMarks)
      : aiSuggestedMarks;

    const ocrConfidence = existing
      ? existing.aiConfidence
      : Math.max(68, 94 - seed * 6);
    const unclearHandwritingFlag =
      ocrConfidence < policy.lowOcrConfidenceThreshold;
    const evaluationConfidence = unclearHandwritingFlag
      ? Math.max(64, ocrConfidence - 4)
      : Math.min(97, ocrConfidence - 2);

    const rubricBreakdown = q.rubric.map((criterion, cIdx) => {
      const ratio = cIdx === q.rubric.length - 1 && aiSuggestedMarks < q.maxMarks
        ? 0.65
        : Math.min(1, conceptRatio + 0.1);
      const awarded = clampMarks(criterion.maxMarks * ratio, criterion.maxMarks);
      return {
        criterionId: criterion.id,
        title: criterion.title,
        maxMarks: criterion.maxMarks,
        aiAwarded: awarded,
        met:
          awarded >= criterion.maxMarks
            ? ("full" as const)
            : awarded > 0
              ? ("partial" as const)
              : ("missing" as const),
      };
    });

    const missingKeywords =
      q.keywords.length > 0 && aiSuggestedMarks < q.maxMarks
        ? q.keywords.slice(-1)
        : [];

    return {
      questionId: q.id,
      questionNumber: q.number,
      maxMarks: q.maxMarks,
      questionText: q.text,
      extractedAnswer:
        existing?.extractedText ??
        `[Mock OCR] Student response to Question ${q.number} discussing ${q.keywords.slice(0, 2).join(", ") || "the primary topic"}.`,
      modelAnswer: q.modelAnswer || "No model answer configured.",
      rubric: q.rubric,
      rubricBreakdown,
      aiSuggestedMarks,
      teacherFinalMarks,
      explanation:
        existing?.aiFeedback ??
        `Marks reflect conceptual accuracy against the model answer and rubric (${aiSuggestedMarks}/${q.maxMarks}). Page count is not factored into scoring.`,
      missingConcepts:
        missingKeywords.length > 0
          ? missingKeywords.map((kw) => `Incomplete coverage of "${kw}".`)
          : [],
      incorrectInformation:
        unclearHandwritingFlag
          ? ["Handwriting ambiguity detected on a technical term — verify manually."]
          : [],
      feedback:
        existing?.aiFeedback ??
        "Core idea is present. Add clearer supporting justification for full credit.",
      improvementSuggestions: [
        "Highlight key terminology directly tied to the marking rubric.",
        ...(missingKeywords.length > 0
          ? [`Explicitly address "${missingKeywords[0]}" in your answer.`]
          : ["Keep answers structured around core concepts."]),
      ],
      teacherFeedback: existing?.teacherComment ?? "",
      ocrConfidence,
      evaluationConfidence,
      unclearHandwritingFlag,
      unclearRegions: unclearHandwritingFlag
        ? [`Page ${Math.min(submission.pageCount, index + 1)}, lower paragraph`]
        : undefined,
      sourcePages: [Math.min(Math.max(1, submission.pageCount), index + 1)],
    };
  });

  const pageCount = Math.max(1, submission.pageCount);
  const pages = Array.from({ length: Math.min(pageCount, 4) }, (_, idx) => {
    const pageNumber = idx + 1;
    const related = analyses.filter((a) => a.sourcePages.includes(pageNumber));
    const lowestOcr =
      related.length > 0
        ? Math.min(...related.map((a) => a.ocrConfidence))
        : 92;
    const flaggedUnclear = lowestOcr < policy.lowOcrConfidenceThreshold;

    return {
      pageNumber,
      fileName: `${submission.registerNumber}_Page${pageNumber}.jpg`,
      mimeType: "image/jpeg",
      ocrConfidence: lowestOcr,
      flaggedUnclear,
      unclearReason: flaggedUnclear
        ? "Low OCR confidence detected on handwritten notation."
        : undefined,
      rawOcrText:
        related.length > 0
          ? related
              .map((a) => `Q${a.questionNumber}. ${a.extractedAnswer}`)
              .join("\n\n")
          : `Continuation sheet for ${submission.registerNumber}. No new question headers detected.`,
      detectedQuestions: related.map((a) => a.questionNumber),
      previewLines:
        related.length > 0
          ? related.flatMap((a) => [
              `Q${a.questionNumber}) ${a.extractedAnswer.slice(0, 74)}${a.extractedAnswer.length > 74 ? "…" : ""}`,
            ])
          : ["[No additional scored content — page count does not affect marks]"],
    };
  });

  return {
    submissionId: submission.id,
    examId: exam.id,
    studentName: submission.studentName,
    registerNumber: submission.registerNumber,
    pages,
    analyses,
    decisionStatus:
      submission.status === "reviewed" || submission.status === "published"
        ? "approved"
        : "pending_review",
    evaluatedAt: submission.submittedAt,
    pipelineMode: "mock",
  };
}
