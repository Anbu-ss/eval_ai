"use client";

import { useState } from "react";
import { CheckCircle2, Save } from "lucide-react";
import { useTeacherStore } from "@/components/teacher/teacher-store";
import { FormAlert, FormField } from "@/components/forms";
import { PageHeader } from "@/components/layout/page-header";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
  StatusBadge,
} from "@/components/ui";
import {
  calculateExamTotalMarks,
  type QuestionEvaluation,
} from "@/types/teacher";

export function EvaluationReviewView({
  initialSubmissionId,
}: {
  initialSubmissionId?: string;
}) {
  const { exams, submissions, saveSubmissionReview } = useTeacherStore();

  const evaluatedSubs = submissions.filter((s) => s.evaluations.length > 0);
  const [selectedId, setSelectedId] = useState(
    (initialSubmissionId &&
      evaluatedSubs.find((s) => s.id === initialSubmissionId)?.id) ||
      evaluatedSubs[0]?.id ||
      ""
  );

  const submission =
    evaluatedSubs.find((s) => s.id === selectedId) ?? evaluatedSubs[0];
  const exam = submission
    ? exams.find((e) => e.id === submission.examId)
    : undefined;

  if (!submission || !exam) {
    return (
      <div className="space-y-4">
        <PageHeader
          title="Evaluation Review"
          description="Moderate AI-suggested scores question by question before publishing."
        />
        <Card className="p-8 text-center text-sm text-foreground-muted">
          No AI-evaluated submissions are available to review yet. Run AI
          evaluation on uploaded scripts first.
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Evaluation Review"
        description="Compare extracted student answers, model answers, rubrics, and AI scores. Adjust marks and approve scripts."
      />

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left submission list */}
        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle>Evaluated Scripts</CardTitle>
            <CardDescription>
              {evaluatedSubs.length} scripts ready for review.
            </CardDescription>
          </CardHeader>
          <CardContent className="divide-y divide-border p-0">
            {evaluatedSubs.map((sub) => {
              const isSelected = sub.id === submission.id;
              const subExam = exams.find((e) => e.id === sub.examId);
              const totalMod = sub.evaluations.reduce(
                (sum, ev) => sum + ev.moderatedMarks,
                0
              );
              return (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => setSelectedId(sub.id)}
                  className={`flex w-full items-start justify-between gap-2 px-4 py-3.5 text-left transition-colors cursor-pointer ${
                    isSelected
                      ? "bg-primary-soft"
                      : "hover:bg-surface-muted/60"
                  }`}
                >
                  <div className="min-w-0">
                    <p
                      className={`truncate text-sm font-medium ${
                        isSelected ? "text-primary" : "text-foreground"
                      }`}
                    >
                      {sub.studentName}
                    </p>
                    <p className="font-mono text-[11px] text-foreground-muted">
                      {sub.registerNumber} &middot; {subExam?.code}
                    </p>
                    <div className="mt-1.5">
                      <StatusBadge status={sub.status} />
                    </div>
                  </div>
                  <span className="shrink-0 font-mono text-xs font-semibold text-foreground">
                    {totalMod}m
                  </span>
                </button>
              );
            })}
          </CardContent>
        </Card>

        {/* Right moderation editor */}
        <div className="lg:col-span-8">
          <SubmissionModerator
            key={submission.id}
            submissionId={submission.id}
            studentName={submission.studentName}
            registerNumber={submission.registerNumber}
            examTitle={exam.name}
            examCode={exam.code}
            status={submission.status}
            questions={exam.questions}
            initialEvaluations={submission.evaluations}
            onSave={(evals, status) =>
              saveSubmissionReview(submission.id, evals, status)
            }
          />
        </div>
      </div>
    </div>
  );
}

function SubmissionModerator({
  studentName,
  registerNumber,
  examTitle,
  examCode,
  status,
  questions,
  initialEvaluations,
  onSave,
}: {
  submissionId: string;
  studentName: string;
  registerNumber: string;
  examTitle: string;
  examCode: string;
  status: string;
  questions: ReturnType<typeof useTeacherStore>["exams"][number]["questions"];
  initialEvaluations: QuestionEvaluation[];
  onSave: (
    evals: QuestionEvaluation[],
    nextStatus: "ai_evaluated" | "reviewed"
  ) => void;
}) {
  const [evaluations, setEvaluations] =
    useState<QuestionEvaluation[]>(initialEvaluations);
  const [notice, setNotice] = useState<{
    variant: "success" | "error";
    text: string;
  } | null>(null);

  const totalMax = calculateExamTotalMarks(questions);
  const aiTotal = evaluations.reduce((sum, ev) => sum + ev.aiMarks, 0);
  const modTotal = evaluations.reduce((sum, ev) => sum + ev.moderatedMarks, 0);

  function updateEval(
    questionId: string,
    patch: Partial<QuestionEvaluation>
  ) {
    setNotice(null);
    setEvaluations((prev) =>
      prev.map((ev) =>
        ev.questionId === questionId ? { ...ev, ...patch } : ev
      )
    );
  }

  function handleSave(approve: boolean) {
    for (const q of questions) {
      const ev = evaluations.find((item) => item.questionId === q.id);
      if (!ev) continue;
      if (ev.moderatedMarks < 0 || ev.moderatedMarks > q.maxMarks) {
        setNotice({
          variant: "error",
          text: `Question ${q.number} marks must be between 0 and ${q.maxMarks}.`,
        });
        return;
      }
    }
    onSave(evaluations, approve ? "reviewed" : "ai_evaluated");
    setNotice({
      variant: "success",
      text: approve
        ? "Script approved and marked as Reviewed. It is now ready to publish."
        : "Moderation draft saved.",
    });
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <CardTitle>
                {studentName}{" "}
                <span className="font-mono text-xs font-normal text-foreground-muted">
                  ({registerNumber})
                </span>
              </CardTitle>
              <CardDescription>
                {examTitle} ({examCode})
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <StatusBadge status={status} />
              <Badge variant="neutral">AI: {aiTotal}/{totalMax}</Badge>
              <Badge variant="primary">Final: {modTotal}/{totalMax}</Badge>
            </div>
          </div>
        </CardHeader>
        <CardContent className="flex flex-wrap justify-end gap-2 py-3">
          <Button variant="outline" size="sm" onClick={() => handleSave(false)}>
            <Save className="h-3.5 w-3.5" aria-hidden="true" />
            Save draft
          </Button>
          <Button size="sm" onClick={() => handleSave(true)}>
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            Approve &amp; mark reviewed
          </Button>
        </CardContent>
      </Card>

      {notice ? (
        <FormAlert variant={notice.variant}>{notice.text}</FormAlert>
      ) : null}

      {questions.map((q) => {
        const ev = evaluations.find((item) => item.questionId === q.id);
        if (!ev) return null;
        return (
          <Card key={q.id}>
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <CardTitle className="font-mono text-primary">
                  Question {q.number} &middot; Max {q.maxMarks} marks
                </CardTitle>
                <Badge variant={ev.aiConfidence < 85 ? "warning" : "success"}>
                  AI Confidence: {ev.aiConfidence}%
                </Badge>
              </div>
              <CardDescription className="text-sm text-foreground">
                {q.text}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-3 md:grid-cols-2">
                <div className="rounded-md border border-border bg-background p-3 text-xs leading-5">
                  <p className="font-semibold text-foreground">
                    Student Answer (OCR Extract)
                  </p>
                  <p className="mt-1 text-foreground-secondary">
                    {ev.extractedText}
                  </p>
                </div>
                <div className="rounded-md border border-border bg-background p-3 text-xs leading-5">
                  <p className="font-semibold text-foreground">Model Answer</p>
                  <p className="mt-1 text-foreground-secondary">
                    {q.modelAnswer || "No model answer configured."}
                  </p>
                </div>
              </div>

              <p className="rounded border border-primary-border bg-primary-soft px-3 py-2 text-xs text-primary">
                <span className="font-semibold">AI Feedback: </span>
                {ev.aiFeedback} (Suggested:{" "}
                <span className="font-mono font-semibold">
                  {ev.aiMarks}/{q.maxMarks}
                </span>
                )
              </p>

              <div className="grid gap-3 sm:grid-cols-4">
                <FormField
                  id={`mod-marks-${q.id}`}
                  label={`Moderated (0–${q.maxMarks})`}
                >
                  <Input
                    id={`mod-marks-${q.id}`}
                    type="number"
                    step="0.5"
                    min={0}
                    max={q.maxMarks}
                    value={String(ev.moderatedMarks)}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      updateEval(q.id, {
                        moderatedMarks: Number.isNaN(val) ? 0 : val,
                      });
                    }}
                    className="font-mono"
                  />
                </FormField>
                <div className="sm:col-span-3">
                  <FormField
                    id={`mod-comment-${q.id}`}
                    label="Teacher comment"
                  >
                    <Input
                      id={`mod-comment-${q.id}`}
                      value={ev.teacherComment}
                      onChange={(e) =>
                        updateEval(q.id, { teacherComment: e.target.value })
                      }
                      placeholder="Optional feedback explaining moderation..."
                    />
                  </FormField>
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
