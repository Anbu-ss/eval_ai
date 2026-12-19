"use client";

import Link from "next/link";
import {
  ArrowRight,
  Building2,
  ClipboardList,
  GraduationCap,
  History,
  IdCard,
  MessageSquareText,
  Upload,
} from "lucide-react";
import { useStudentStore } from "@/components/student/student-store";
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

export function StudentOverviewView() {
  const { student, exams, submissions, results } = useStudentStore();

  const upcomingExams = exams.filter(
    (exam) => exam.submissionStatus === "not_submitted"
  );
  const submittedCount = submissions.length;
  const publishedCount = results.length;

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Welcome, ${student.name}`}
        description="Your personal examination portal — track upcoming assessments, submit handwritten answer sheets, and review feedback."
        actions={
          <Link
            href="/student/upload"
            className={buttonClasses({ variant: "primary", size: "sm" })}
          >
            <Upload className="h-4 w-4" aria-hidden="true" />
            Upload answer sheet
          </Link>
        }
      />

      {/* Student identity strip */}
      <Card className="p-5">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-primary-border bg-primary-soft text-sm font-semibold text-primary">
              {student.name
                .split(" ")
                .map((part) => part[0])
                .join("")
                .slice(0, 2)
                .toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-medium uppercase tracking-wider text-foreground-muted">
                Student Name
              </p>
              <p className="mt-0.5 truncate text-sm font-semibold text-foreground">
                {student.name}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <IdCard
              className="mt-0.5 h-4 w-4 shrink-0 text-foreground-muted"
              aria-hidden="true"
            />
            <div>
              <p className="text-[11px] font-medium uppercase tracking-wider text-foreground-muted">
                Register Number
              </p>
              <p className="mt-0.5 font-mono text-sm font-semibold text-foreground">
                {student.registerNumber}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <Building2
              className="mt-0.5 h-4 w-4 shrink-0 text-foreground-muted"
              aria-hidden="true"
            />
            <div className="min-w-0">
              <p className="text-[11px] font-medium uppercase tracking-wider text-foreground-muted">
                Department
              </p>
              <p className="mt-0.5 truncate text-sm font-medium text-foreground">
                {student.department}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <GraduationCap
              className="mt-0.5 h-4 w-4 shrink-0 text-foreground-muted"
              aria-hidden="true"
            />
            <div>
              <p className="text-[11px] font-medium uppercase tracking-wider text-foreground-muted">
                Year
              </p>
              <p className="mt-0.5 text-sm font-medium text-foreground">
                Year {student.year} &middot; Sem {student.semester} ({student.section})
              </p>
            </div>
          </div>
        </div>
      </Card>

      {/* Required KPI summary */}
      <section aria-label="Student summary metrics">
        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard
            label="Upcoming Examinations"
            value={String(upcomingExams.length)}
            description="Pending answer sheet submission"
            icon={ClipboardList}
          />
          <StatCard
            label="Submitted Answer Sheets"
            value={String(submittedCount)}
            description={`${submissions.filter((s) => s.status === "processing" || s.status === "under_teacher_review").length} currently in evaluation`}
            icon={History}
          />
          <StatCard
            label="Published Results"
            value={String(publishedCount)}
            description="Available with question-wise feedback"
            icon={GraduationCap}
          />
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Upcoming Examinations */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <div>
                <CardTitle>Upcoming Examinations</CardTitle>
                <CardDescription>
                  Select an examination to upload your handwritten answer sheet.
                </CardDescription>
              </div>
              <Link
                href="/student/exams"
                className="text-xs font-medium text-primary hover:underline whitespace-nowrap"
              >
                All exams
              </Link>
            </div>
          </CardHeader>
          <CardContent className="divide-y divide-border p-0">
            {upcomingExams.length === 0 ? (
              <div className="px-5 py-8 text-center text-sm text-foreground-muted">
                All enrolled examinations have been submitted.
              </div>
            ) : (
              upcomingExams.map((exam) => (
                <div
                  key={exam.id}
                  className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-semibold text-foreground">
                        {exam.name}
                      </p>
                      <StatusBadge status={exam.submissionStatus} />
                    </div>
                    <p className="mt-1 text-xs text-foreground-muted">
                      <span className="font-mono">{exam.code}</span> &middot;{" "}
                      {exam.subject} &middot; Due {exam.dueDate}
                    </p>
                  </div>
                  <Link
                    href={`/student/upload?exam=${encodeURIComponent(exam.id)}`}
                    className={buttonClasses({ variant: "outline", size: "sm" })}
                  >
                    <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                    Submit sheet
                  </Link>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        {/* Recent Published Results */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <CardTitle>Published Results</CardTitle>
              <Link
                href="/student/results"
                className="text-xs font-medium text-primary hover:underline"
              >
                View all
              </Link>
            </div>
            <CardDescription>Your latest evaluated scores.</CardDescription>
          </CardHeader>
          <CardContent className="divide-y divide-border p-0">
            {results.length === 0 ? (
              <div className="px-5 py-8 text-center text-xs text-foreground-muted">
                No published results yet.
              </div>
            ) : (
              results.map((res) => (
                <div key={res.id} className="px-5 py-3.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-foreground">
                        {res.examName}
                      </p>
                      <p className="mt-0.5 font-mono text-[11px] text-foreground-muted">
                        {res.totalMarks}/{res.maxMarks} ({res.percentage}%)
                      </p>
                    </div>
                    <Badge variant="primary">{res.grade}</Badge>
                  </div>
                  <Link
                    href={`/student/feedback?exam=${encodeURIComponent(res.examId)}`}
                    className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                  >
                    <MessageSquareText className="h-3 w-3" aria-hidden="true" />
                    Question-wise feedback
                    <ArrowRight className="h-3 w-3" aria-hidden="true" />
                  </Link>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
