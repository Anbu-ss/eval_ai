"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Play, Sparkles } from "lucide-react";
import { useTeacherStore } from "@/components/teacher/teacher-store";
import { FormAlert } from "@/components/forms";
import { PageHeader } from "@/components/layout/page-header";
import {
  Badge,
  Button,
  buttonClasses,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Select,
  StatusBadge,
} from "@/components/ui";
import { calculateExamTotalMarks } from "@/types/teacher";

export function AiEvaluationView() {
  const { exams, submissions, runSimulatedAiEvaluation } = useTeacherStore();
  const [selectedExamId, setSelectedExamId] = useState(exams[0]?.id ?? "");
  const [resultMessage, setResultMessage] = useState<string | null>(null);

  const exam = exams.find((e) => e.id === selectedExamId) ?? exams[0];
  if (!exam) {
    return (
      <div className="space-y-4">
        <PageHeader title="AI Evaluation" />
        <Card className="p-6 text-sm text-foreground-muted">
          No examinations available.
        </Card>
      </div>
    );
  }

  const examSubmissions = submissions.filter((s) => s.examId === exam.id);
  const pendingCount = examSubmissions.filter(
    (s) => s.status === "uploaded" || s.status === "queued"
  ).length;
  const totalExamMarks = calculateExamTotalMarks(exam.questions);

  function handleRunEvaluation() {
    const processed = runSimulatedAiEvaluation(exam.id);
    if (processed === 0) {
      setResultMessage(
        "No pending uploaded or queued scripts found for this examination."
      );
    } else {
      setResultMessage(
        `Simulated AI evaluation completed for ${processed} student ${
          processed === 1 ? "submission" : "submissions"
        }. Review suggested marks in Evaluation Review.`
      );
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="AI Evaluation"
        description="Trigger automated handwriting OCR extraction and rubric-aligned scoring across submitted scripts."
        actions={
          <Button
            size="sm"
            onClick={handleRunEvaluation}
            disabled={pendingCount === 0 || exam.questions.length === 0}
          >
            <Play className="h-3.5 w-3.5" aria-hidden="true" />
            Run AI evaluation ({pendingCount})
          </Button>
        }
      />

      <FormAlert variant="info" title="Simulated Evaluation Mode">
        <p>
          An external OCR / AI grading backend is not connected yet. Clicking{" "}
          <strong>Run AI evaluation</strong> runs a deterministic local
          simulation to populate extracted text, rubric feedback, confidence
          scores, and suggested marks for testing the teacher review workflow.
        </p>
      </FormAlert>

      {resultMessage ? (
        <FormAlert variant="success">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span>{resultMessage}</span>
            <Link
              href="/teacher/review"
              className="inline-flex items-center gap-1 font-semibold text-primary hover:underline"
            >
              Open review queue
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </FormAlert>
      ) : null}

      <div className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="w-full sm:max-w-md">
          <Select
            aria-label="Select examination"
            value={exam.id}
            onChange={(e) => {
              setSelectedExamId(e.target.value);
              setResultMessage(null);
            }}
            options={exams.map((e) => ({
              value: e.id,
              label: `${e.code} — ${e.name}`,
            }))}
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="neutral">{exam.questions.length} questions</Badge>
          <Badge variant="primary">Max: {totalExamMarks} marks</Badge>
          <Badge variant={pendingCount > 0 ? "warning" : "success"}>
            {pendingCount} pending
          </Badge>
        </div>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-primary" aria-hidden="true" />
            <CardTitle>Submission Evaluation Queue</CardTitle>
          </div>
          <CardDescription>
            Status and average confidence for every submission in {exam.code}.
          </CardDescription>
        </CardHeader>
        <CardContent className="divide-y divide-border p-0">
          {examSubmissions.length === 0 ? (
            <div className="p-8 text-center text-sm text-foreground-muted">
              No student submissions uploaded for this examination yet.
            </div>
          ) : (
            examSubmissions.map((sub) => {
              const hasEval = sub.evaluations.length > 0;
              const aiTotal = sub.evaluations.reduce(
                (sum, ev) => sum + ev.aiMarks,
                0
              );
              const avgConf = hasEval
                ? Math.round(
                    sub.evaluations.reduce(
                      (sum, ev) => sum + ev.aiConfidence,
                      0
                    ) / sub.evaluations.length
                  )
                : null;

              return (
                <div
                  key={sub.id}
                  className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-semibold text-foreground">
                        {sub.studentName}
                      </p>
                      <span className="font-mono text-xs text-foreground-muted">
                        {sub.registerNumber}
                      </span>
                      <StatusBadge status={sub.status} />
                    </div>
                    <p className="mt-0.5 text-xs text-foreground-muted">
                      {sub.fileName} &middot; {sub.pageCount} pages
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    {hasEval ? (
                      <div className="text-right font-mono text-xs">
                        <p className="font-semibold text-foreground">
                          AI Score: {aiTotal}/{totalExamMarks}
                        </p>
                        <p
                          className={
                            avgConf !== null && avgConf < 85
                              ? "text-warning"
                              : "text-success"
                          }
                        >
                          Confidence: {avgConf}%
                        </p>
                      </div>
                    ) : (
                      <span className="text-xs text-foreground-muted">
                        Not evaluated yet
                      </span>
                    )}

                    {hasEval ? (
                      <Link
                        href={`/teacher/review?submission=${encodeURIComponent(sub.id)}`}
                        className={buttonClasses({
                          variant: "outline",
                          size: "sm",
                        })}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Review
                      </Link>
                    ) : null}
                  </div>
                </div>
              );
            })
          )}
        </CardContent>
      </Card>
    </div>
  );
}
