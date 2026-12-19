"use client";

import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Lightbulb,
  Sparkles,
} from "lucide-react";
import { FormField } from "@/components/forms";
import {
  Badge,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
} from "@/components/ui";
import type { QuestionAiAnalysis } from "@/types/ai-evaluation";

interface AiQuestionCardProps {
  analysis: QuestionAiAnalysis;
  lowOcrThreshold: number;
  onJumpToPage: (pageNumber: number) => void;
  onUpdateMarks: (questionId: string, rawValue: number) => void;
  onUpdateFeedback: (questionId: string, value: string) => void;
}

export function AiQuestionCard({
  analysis,
  lowOcrThreshold,
  onJumpToPage,
  onUpdateMarks,
  onUpdateFeedback,
}: AiQuestionCardProps) {
  const isLowOcr =
    analysis.unclearHandwritingFlag ||
    analysis.ocrConfidence < lowOcrThreshold;
  const isLowEval = analysis.evaluationConfidence < 80;
  const isMarksInvalid =
    analysis.teacherFinalMarks < 0 ||
    analysis.teacherFinalMarks > analysis.maxMarks;

  return (
    <Card>
      <CardHeader className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <CardTitle className="font-mono text-base text-primary">
              Question {analysis.questionNumber}
            </CardTitle>
            <Badge variant="neutral">Max {analysis.maxMarks} marks</Badge>
            <Badge variant={isLowOcr ? "warning" : "success"}>
              OCR Confidence: {analysis.ocrConfidence}%
            </Badge>
            <Badge variant={isLowEval ? "warning" : "primary"}>
              Eval Confidence: {analysis.evaluationConfidence}%
            </Badge>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {analysis.sourcePages.map((pg) => (
              <button
                key={pg}
                type="button"
                onClick={() => onJumpToPage(pg)}
                className="rounded border border-border bg-background px-2 py-0.5 font-mono text-[11px] font-medium text-foreground-secondary hover:border-primary hover:text-primary cursor-pointer"
              >
                View Page {pg}
              </button>
            ))}
          </div>
        </div>
        <CardDescription className="text-sm text-foreground">
          {analysis.questionText}
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-5">
        {/* Low-confidence OCR / unclear handwriting alert */}
        {isLowOcr ? (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-md border border-warning-border bg-warning-soft p-3 text-xs leading-5"
          >
            <AlertTriangle
              className="mt-0.5 h-4 w-4 shrink-0 text-warning"
              aria-hidden="true"
            />
            <div>
              <p className="font-semibold text-warning">
                Unclear Handwriting / Low-Confidence OCR Flagged
              </p>
              <p className="mt-0.5 text-foreground-secondary">
                {analysis.unclearRegions?.join(", ") ??
                  `OCR confidence is ${analysis.ocrConfidence}% (below ${lowOcrThreshold}%).`}{" "}
                Please verify the scanned answer sheet before approving final marks.
              </p>
            </div>
          </div>
        ) : null}

        {/* Side-by-side extracted answer vs model answer */}
        <div className="grid gap-3 md:grid-cols-2">
          <div className="rounded-md border border-border bg-background p-3.5 text-xs leading-5">
            <p className="mb-1.5 font-semibold text-foreground">
              Extracted Student Answer (OCR)
            </p>
            <p className="text-foreground-secondary">
              {analysis.extractedAnswer}
            </p>
          </div>
          <div className="rounded-md border border-border bg-background p-3.5 text-xs leading-5">
            <p className="mb-1.5 font-semibold text-foreground">
              Model Answer (Teacher Reference)
            </p>
            <p className="text-foreground-secondary">{analysis.modelAnswer}</p>
          </div>
        </div>

        {/* Evaluation Rubric Breakdown */}
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-foreground-muted">
            Evaluation Rubric Breakdown
          </p>
          {analysis.rubricBreakdown.length === 0 ? (
            <p className="rounded-md border border-dashed border-border-strong bg-background p-3 text-xs text-foreground-muted">
              No question-specific rubric criteria attached. Grading relies on
              model answer concept coverage.
            </p>
          ) : (
            <div className="overflow-x-auto rounded-md border border-border">
              <table className="w-full min-w-[460px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-border bg-surface-muted/60">
                    <th className="px-3 py-2 font-semibold text-foreground-muted">
                      Criterion
                    </th>
                    <th className="px-3 py-2 font-semibold text-foreground-muted">
                      Match
                    </th>
                    <th className="px-3 py-2 text-right font-mono font-semibold text-foreground-muted">
                      AI Score
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {analysis.rubricBreakdown.map((item) => (
                    <tr key={item.criterionId}>
                      <td className="px-3 py-2 font-medium text-foreground">
                        {item.title}
                      </td>
                      <td className="px-3 py-2">
                        <Badge
                          variant={
                            item.met === "full"
                              ? "success"
                              : item.met === "partial"
                                ? "warning"
                                : "danger"
                          }
                        >
                          {item.met === "full"
                            ? "Met"
                            : item.met === "partial"
                              ? "Partial"
                              : "Missing"}
                        </Badge>
                      </td>
                      <td className="px-3 py-2 text-right font-mono text-foreground">
                        {item.aiAwarded} / {item.maxMarks}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Explanation for awarded marks */}
        <div className="rounded-md border border-primary-border bg-primary-soft p-3.5 text-xs leading-5">
          <p className="flex items-center gap-1.5 font-semibold text-primary">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Explanation for AI-Awarded Marks ({analysis.aiSuggestedMarks} /{" "}
            {analysis.maxMarks})
          </p>
          <p className="mt-1 text-foreground-secondary">
            {analysis.explanation}
          </p>
        </div>

        {/* Missing concepts & Incorrect information */}
        <div className="grid gap-3 md:grid-cols-2">
          <div className="rounded-md border border-warning-border bg-warning-soft/70 p-3.5 text-xs leading-5">
            <p className="flex items-center gap-1.5 font-semibold text-warning">
              <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
              Missing Key Concepts
            </p>
            {analysis.missingConcepts.length === 0 ? (
              <p className="mt-1.5 text-foreground-secondary">
                No major concepts missing.
              </p>
            ) : (
              <ul className="mt-1.5 list-disc space-y-1 pl-4 text-foreground-secondary">
                {analysis.missingConcepts.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            )}
          </div>

          <div className="rounded-md border border-danger-border bg-danger-soft/70 p-3.5 text-xs leading-5">
            <p className="flex items-center gap-1.5 font-semibold text-danger">
              <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
              Incorrect Information Detected
            </p>
            {analysis.incorrectInformation.length === 0 ? (
              <p className="mt-1.5 text-foreground-secondary">
                No factual inaccuracies detected.
              </p>
            ) : (
              <ul className="mt-1.5 list-disc space-y-1 pl-4 text-foreground-secondary">
                {analysis.incorrectInformation.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Feedback & improvement suggestions */}
        <div className="grid gap-3 md:grid-cols-2">
          <div className="rounded-md border border-border bg-background p-3.5 text-xs leading-5">
            <p className="flex items-center gap-1.5 font-semibold text-foreground">
              <CheckCircle2
                className="h-3.5 w-3.5 text-success"
                aria-hidden="true"
              />
              AI Evaluation Feedback
            </p>
            <p className="mt-1 text-foreground-secondary">{analysis.feedback}</p>
          </div>

          <div className="rounded-md border border-border bg-background p-3.5 text-xs leading-5">
            <p className="flex items-center gap-1.5 font-semibold text-foreground">
              <Lightbulb
                className="h-3.5 w-3.5 text-primary"
                aria-hidden="true"
              />
              Improvement Suggestions
            </p>
            <ul className="mt-1 list-disc space-y-1 pl-4 text-foreground-secondary">
              {analysis.improvementSuggestions.map((tip) => (
                <li key={tip}>{tip}</li>
              ))}
            </ul>
          </div>
        </div>

        {/* Teacher editable marks & feedback */}
        <div className="grid gap-4 rounded-md border border-border-strong bg-surface-muted/40 p-4 sm:grid-cols-12">
          <div className="sm:col-span-3">
            <FormField
              id={`ai-sug-${analysis.questionId}`}
              label="AI suggested marks"
            >
              <div className="flex h-9 items-center justify-between rounded-md border border-border bg-surface px-3 font-mono text-sm font-semibold text-foreground-secondary">
                <span>{analysis.aiSuggestedMarks}</span>
                <span className="text-xs font-normal text-foreground-muted">
                  / {analysis.maxMarks}
                </span>
              </div>
            </FormField>
          </div>

          <div className="sm:col-span-3">
            <FormField
              id={`t-final-${analysis.questionId}`}
              label="Teacher final marks"
              required
              error={
                isMarksInvalid
                  ? `Must be 0–${analysis.maxMarks}`
                  : undefined
              }
            >
              <Input
                id={`t-final-${analysis.questionId}`}
                type="number"
                step="0.5"
                min={0}
                max={analysis.maxMarks}
                value={String(analysis.teacherFinalMarks)}
                onChange={(e) =>
                  onUpdateMarks(
                    analysis.questionId,
                    e.target.value === "" ? 0 : Number(e.target.value)
                  )
                }
                className="font-mono font-semibold"
              />
            </FormField>
          </div>

          <div className="sm:col-span-6">
            <FormField
              id={`t-fb-${analysis.questionId}`}
              label="Teacher feedback / override note"
            >
              <Input
                id={`t-fb-${analysis.questionId}`}
                value={analysis.teacherFeedback}
                onChange={(e) =>
                  onUpdateFeedback(analysis.questionId, e.target.value)
                }
                placeholder="Add remark or reason for mark adjustment..."
              />
            </FormField>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
