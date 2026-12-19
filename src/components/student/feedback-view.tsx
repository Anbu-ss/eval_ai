"use client";

import { useState } from "react";
import { CheckCircle2, Lightbulb, MessageSquareText } from "lucide-react";
import { useStudentStore } from "@/components/student/student-store";
import { PageHeader } from "@/components/layout/page-header";
import {
  Badge,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Select,
} from "@/components/ui";

export function QuestionFeedbackView({
  initialExamId,
}: {
  initialExamId?: string;
}) {
  const { student, results } = useStudentStore();

  const [selectedExamId, setSelectedExamId] = useState(
    (initialExamId &&
      results.find((r) => r.examId === initialExamId)?.examId) ||
      results[0]?.examId ||
      ""
  );

  const result =
    results.find((r) => r.examId === selectedExamId) ?? results[0];

  if (!result) {
    return (
      <div className="space-y-4">
        <PageHeader
          title="Question-wise Feedback"
          description="Review per-question marks, strengths, and teacher feedback for published exams."
        />
        <Card className="p-8 text-center text-sm text-foreground-muted">
          No published results with feedback are available yet.
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Question-wise Feedback"
        description={`Detailed evaluation breakdown for ${student.name} (${student.registerNumber}).`}
      />

      <div className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="w-full sm:max-w-md">
          <Select
            aria-label="Select published examination"
            value={result.examId}
            onChange={(e) => setSelectedExamId(e.target.value)}
            options={results.map((r) => ({
              value: r.examId,
              label: `${r.examCode} — ${r.examName}`,
            }))}
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="neutral">
            {result.totalMarks}/{result.maxMarks} marks
          </Badge>
          <Badge variant="primary">
            {result.percentage.toFixed(1)}% &middot; Grade {result.grade}
          </Badge>
        </div>
      </div>

      {/* Overall remark */}
      <Card>
        <CardHeader>
          <CardTitle>{result.examName}</CardTitle>
          <CardDescription>
            Reviewed by {result.reviewedBy} &middot; Published{" "}
            {result.publishedAt}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="rounded-md border border-primary-border bg-primary-soft px-4 py-3 text-sm leading-6 text-foreground">
            <span className="font-semibold text-primary">
              Overall Faculty Remark:{" "}
            </span>
            {result.overallRemark}
          </p>
        </CardContent>
      </Card>

      {/* Per-question feedback cards */}
      <div className="space-y-4">
        {result.feedback.map((item) => {
          const pct =
            item.maxMarks > 0
              ? Math.round((item.awardedMarks / item.maxMarks) * 100)
              : 0;

          return (
            <Card key={item.questionNumber}>
              <CardHeader>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <CardTitle className="font-mono text-primary">
                      Question {item.questionNumber}
                    </CardTitle>
                    <Badge variant="neutral">{item.questionType}</Badge>
                  </div>
                  <Badge variant={pct >= 80 ? "success" : "warning"}>
                    {item.awardedMarks} / {item.maxMarks} marks ({pct}%)
                  </Badge>
                </div>
                <CardDescription className="mt-1 text-sm text-foreground">
                  {item.questionText}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="h-2 w-full overflow-hidden rounded-sm bg-surface-muted">
                  <div
                    className={`h-full ${pct >= 80 ? "bg-success" : "bg-primary"}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>

                <div className="grid gap-3 md:grid-cols-2">
                  <div className="rounded-md border border-success-border bg-success-soft p-3 text-xs leading-5">
                    <p className="flex items-center gap-1.5 font-semibold text-success">
                      <CheckCircle2
                        className="h-3.5 w-3.5"
                        aria-hidden="true"
                      />
                      Strengths
                    </p>
                    <p className="mt-1 text-foreground-secondary">
                      {item.strengths}
                    </p>
                  </div>

                  <div className="rounded-md border border-warning-border bg-warning-soft p-3 text-xs leading-5">
                    <p className="flex items-center gap-1.5 font-semibold text-warning">
                      <Lightbulb className="h-3.5 w-3.5" aria-hidden="true" />
                      Suggested Improvement
                    </p>
                    <p className="mt-1 text-foreground-secondary">
                      {item.improvement}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-2 rounded-md border border-border bg-background px-3 py-2.5 text-xs text-foreground-secondary">
                  <MessageSquareText
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary"
                    aria-hidden="true"
                  />
                  <p>
                    <span className="font-semibold text-foreground">
                      Teacher Remark:{" "}
                    </span>
                    {item.teacherRemark}
                  </p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
