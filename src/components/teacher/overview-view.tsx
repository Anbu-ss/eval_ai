"use client";

import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CheckSquare,
  Download,
  FileText,
  PlusCircle,
  Send,
  SlidersHorizontal,
  Sparkles,
  Upload,
} from "lucide-react";
import { useTeacherStore } from "@/components/teacher/teacher-store";
import { PageHeader } from "@/components/layout/page-header";
import {
  Badge,
  buttonClasses,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  StatCard,
  StatusBadge,
} from "@/components/ui";
import { calculateExamTotalMarks } from "@/types/teacher";

const quickActions = [
  { label: "Create Examination", href: "/teacher/create-exam", icon: PlusCircle },
  { label: "Question Papers", href: "/teacher/question-papers", icon: FileText },
  { label: "Model Answers", href: "/teacher/model-answers", icon: BookOpen },
  { label: "Rubric Config", href: "/teacher/rubrics", icon: SlidersHorizontal },
  { label: "Student Submissions", href: "/teacher/submissions", icon: Upload },
  { label: "AI Evaluation", href: "/teacher/ai-evaluation", icon: Sparkles },
  { label: "Evaluation Review", href: "/teacher/review", icon: CheckSquare },
  { label: "Publish Results", href: "/teacher/publish-results", icon: Send },
  { label: "Export Marksheet", href: "/teacher/export-marksheet", icon: Download },
];

export function TeacherOverviewView({
  teacherName,
  department,
}: {
  teacherName: string;
  department: string;
}) {
  const { exams, submissions } = useTeacherStore();

  const totalSubmissions = submissions.length;
  const pendingAi = submissions.filter(
    (s) => s.status === "uploaded" || s.status === "queued"
  ).length;
  const pendingReview = submissions.filter(
    (s) => s.status === "ai_evaluated"
  ).length;
  const publishedCount = submissions.filter(
    (s) => s.status === "published"
  ).length;

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Welcome, ${teacherName}`}
        description={`Teacher Workspace — ${department}. Create exams, configure rubrics, run AI evaluations, and publish marksheets.`}
        actions={
          <Link
            href="/teacher/create-exam"
            className={buttonClasses({ variant: "primary", size: "sm" })}
          >
            <PlusCircle className="h-4 w-4" aria-hidden="true" />
            Create examination
          </Link>
        }
      />

      <section aria-label="Teacher summary metrics">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            label="Examinations"
            value={String(exams.length)}
            description={`${exams.reduce((s, e) => s + e.questions.length, 0)} configured questions`}
            icon={BookOpen}
          />
          <StatCard
            label="Student Submissions"
            value={String(totalSubmissions)}
            description={`${pendingAi} awaiting AI evaluation`}
            icon={Upload}
          />
          <StatCard
            label="Pending Review"
            value={String(pendingReview)}
            description="AI-evaluated scripts ready to moderate"
            icon={CheckSquare}
          />
          <StatCard
            label="Published Results"
            value={String(publishedCount)}
            description={`${exams.filter((e) => e.status === "published").length} exam published`}
            icon={Send}
          />
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <div>
                <CardTitle>Your Examinations</CardTitle>
                <CardDescription>
                  Click into question papers, AI evaluation, or review queues.
                </CardDescription>
              </div>
              <Link
                href="/teacher/create-exam"
                className="text-xs font-medium text-primary hover:underline whitespace-nowrap"
              >
                + New exam
              </Link>
            </div>
          </CardHeader>
          <CardContent className="divide-y divide-border p-0">
            {exams.map((exam) => {
              const examSubs = submissions.filter((s) => s.examId === exam.id);
              const done = examSubs.filter(
                (s) =>
                  s.status === "ai_evaluated" ||
                  s.status === "reviewed" ||
                  s.status === "published"
              ).length;
              const pct =
                examSubs.length > 0
                  ? Math.round((done / examSubs.length) * 100)
                  : 0;
              const totalMarks = calculateExamTotalMarks(exam.questions);

              return (
                <div key={exam.id} className="px-5 py-4">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-foreground">
                        {exam.name}
                      </p>
                      <p className="mt-0.5 text-xs text-foreground-muted">
                        <span className="font-mono">{exam.code}</span> &middot;{" "}
                        {exam.subject} &middot; Year {exam.year} &middot;{" "}
                        {exam.examDate}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="neutral">{totalMarks} marks</Badge>
                      <StatusBadge status={exam.status} />
                    </div>
                  </div>
                  <div className="mt-3 flex items-center gap-3">
                    <div className="h-2 flex-1 overflow-hidden rounded-sm bg-surface-muted">
                      <div
                        className="h-full bg-primary transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="w-28 shrink-0 text-right font-mono text-xs text-foreground-secondary">
                      {done}/{examSubs.length} evaluated
                    </span>
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Pending Review Queue</CardTitle>
            <CardDescription>
              Scripts awaiting teacher moderation.
            </CardDescription>
          </CardHeader>
          <CardContent className="divide-y divide-border p-0">
            {submissions.filter((s) => s.status === "ai_evaluated").length ===
            0 ? (
              <div className="px-5 py-8 text-center text-xs text-foreground-muted">
                All evaluated scripts have been reviewed.
              </div>
            ) : (
              submissions
                .filter((s) => s.status === "ai_evaluated")
                .map((sub) => {
                  const exam = exams.find((e) => e.id === sub.examId);
                  const aiTotal = sub.evaluations.reduce(
                    (sum, ev) => sum + ev.aiMarks,
                    0
                  );
                  return (
                    <div key={sub.id} className="px-5 py-3.5">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-xs font-semibold text-foreground">
                          {sub.studentName}
                        </p>
                        <span className="font-mono text-xs font-medium text-primary">
                          {aiTotal} marks
                        </span>
                      </div>
                      <p className="mt-0.5 text-[11px] text-foreground-muted">
                        <span className="font-mono">{sub.registerNumber}</span>{" "}
                        &middot; {exam?.code ?? "—"}
                      </p>
                      <Link
                        href={`/teacher/review?submission=${encodeURIComponent(sub.id)}`}
                        className="mt-1.5 inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                      >
                        Moderate script
                        <ArrowRight className="h-3 w-3" aria-hidden="true" />
                      </Link>
                    </div>
                  );
                })
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Teacher Modules</CardTitle>
          <CardDescription>
            Quick access to the full examination and evaluation workflow.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {quickActions.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center justify-between gap-2 rounded-md border border-border bg-background px-3.5 py-2.5 text-sm font-medium text-foreground-secondary transition-colors hover:border-primary-border hover:bg-primary-soft hover:text-primary"
              >
                <span className="flex min-w-0 items-center gap-2.5">
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">{item.label}</span>
                </span>
                <ArrowRight
                  className="h-3.5 w-3.5 shrink-0 opacity-60"
                  aria-hidden="true"
                />
              </Link>
            );
          })}
        </CardContent>
      </Card>
    </div>
  );
}
