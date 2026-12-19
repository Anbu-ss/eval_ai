"use client";

import Link from "next/link";
import {
  Award,
  GraduationCap,
  History,
  MessageSquareText,
  Printer,
  TrendingUp,
} from "lucide-react";
import { useStudentStore } from "@/components/student/student-store";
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
  StatCard,
  StatusBadge,
} from "@/components/ui";
import {
  buildRowResultStatus,
  DEFAULT_PASSING_PERCENTAGE,
} from "@/lib/results/analytics";

export function StudentResultsView() {
  const { student, results } = useStudentStore();

  const avgPct =
    results.length > 0
      ? (
          results.reduce((sum, r) => sum + r.percentage, 0) / results.length
        ).toFixed(1)
      : "0.0";
  const highestPct =
    results.length > 0
      ? Math.max(...results.map((r) => r.percentage)).toFixed(1)
      : "0.0";

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Published Results"
        description={`Only teacher-approved, published examination results for ${student.name} (${student.registerNumber}) appear here.`}
        actions={
          <div className="flex flex-wrap items-center gap-2 print:hidden">
            <Link
              href="/student/submissions"
              className={buttonClasses({ variant: "outline", size: "sm" })}
            >
              <History className="h-4 w-4" aria-hidden="true" />
              Exam history
            </Link>
            <Button
              variant="outline"
              size="sm"
              onClick={() => window.print()}
            >
              <Printer className="h-4 w-4" aria-hidden="true" />
              Print transcript
            </Button>
          </div>
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Published Results"
          value={String(results.length)}
          description="Verified & published by faculty"
          icon={GraduationCap}
        />
        <StatCard
          label="Average Score"
          value={`${avgPct}%`}
          description="Across published exams"
          icon={TrendingUp}
        />
        <StatCard
          label="Highest Score"
          value={`${highestPct}%`}
          description="Best examination performance"
          icon={Award}
        />
      </div>

      {results.length === 0 ? (
        <Card className="p-8 text-center text-sm text-foreground-muted">
          No published results are available yet. Results appear here only after
          teacher approval and publication.
        </Card>
      ) : (
        <div className="space-y-4">
          {results.map((res) => {
            const passFail = buildRowResultStatus(
              res.percentage,
              DEFAULT_PASSING_PERCENTAGE
            );
            return (
              <Card key={res.id}>
                <CardHeader>
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <CardTitle className="text-base">{res.examName}</CardTitle>
                      <CardDescription>
                        <span className="font-mono">{res.examCode}</span>{" "}
                        &middot; {res.subject} &middot; Exam Date:{" "}
                        {res.examDate} &middot; Published: {res.publishedAt}
                      </CardDescription>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge
                        variant={passFail === "Pass" ? "success" : "danger"}
                      >
                        {passFail}
                      </Badge>
                      <Badge variant="primary">Grade {res.grade}</Badge>
                      <StatusBadge status="result_published" />
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="space-y-4">
                  {/* Question-wise marks summary */}
                  <div className="overflow-x-auto rounded-md border border-border">
                    <table className="w-full min-w-[460px] border-collapse text-left text-xs">
                      <thead>
                        <tr className="border-b border-border bg-surface-muted/60">
                          <th className="px-3.5 py-2 font-semibold text-foreground-muted">
                            Question
                          </th>
                          <th className="px-3.5 py-2 font-semibold text-foreground-muted">
                            Marks
                          </th>
                          <th className="px-3.5 py-2 font-semibold text-foreground-muted">
                            Teacher Feedback
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border">
                        {res.feedback.map((item) => (
                          <tr key={item.questionNumber}>
                            <td className="px-3.5 py-2 font-mono font-semibold text-primary">
                              Q{item.questionNumber}
                            </td>
                            <td className="px-3.5 py-2 font-mono font-semibold text-foreground">
                              {item.awardedMarks} / {item.maxMarks}
                            </td>
                            <td className="px-3.5 py-2 text-foreground-secondary">
                              {item.teacherRemark}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-border bg-background px-4 py-3 text-xs">
                    <div className="flex flex-wrap items-center gap-4">
                      <span className="font-mono text-sm font-semibold text-foreground">
                        Total: {res.totalMarks} / {res.maxMarks} (
                        {res.percentage.toFixed(1)}%)
                      </span>
                      <span className="text-foreground-muted">
                        Reviewed by {res.reviewedBy}
                      </span>
                    </div>
                    <Link
                      href={`/student/feedback?exam=${encodeURIComponent(res.examId)}`}
                      className={buttonClasses({
                        variant: "outline",
                        size: "sm",
                      })}
                    >
                      <MessageSquareText
                        className="h-3.5 w-3.5"
                        aria-hidden="true"
                      />
                      Full feedback &amp; suggestions
                    </Link>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
