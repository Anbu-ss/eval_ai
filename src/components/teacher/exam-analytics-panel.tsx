"use client";

import {
  AlertTriangle,
  Award,
  BarChart3,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import {
  Badge,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  StatCard,
} from "@/components/ui";
import type { ExamAnalyticsSummary } from "@/lib/results/analytics";

export function ExamAnalyticsPanel({
  analytics,
}: {
  analytics: ExamAnalyticsSummary;
}) {
  return (
    <div className="space-y-6">
      {/* Core required analytics KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Class Average"
          value={`${analytics.classAverage} / ${analytics.maxMarks}`}
          description={`${analytics.classAveragePercentage}% mean score`}
          icon={BarChart3}
        />
        <StatCard
          label="Highest Marks"
          value={`${analytics.highestMarks} / ${analytics.maxMarks}`}
          description="Top evaluated script"
          icon={TrendingUp}
        />
        <StatCard
          label="Lowest Marks"
          value={`${analytics.lowestMarks} / ${analytics.maxMarks}`}
          description="Lowest evaluated script"
          icon={TrendingDown}
        />
        <StatCard
          label="Pass Percentage"
          value={`${analytics.passPercentage}%`}
          description={`${analytics.passCount} passed · ${analytics.failCount} failed`}
          icon={Award}
        />
      </div>

      {/* Charts row */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Question-wise performance bar chart */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Question-wise Performance</CardTitle>
            <CardDescription>
              Average marks percentage achieved per question across evaluated students.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {analytics.evaluatedStudents === 0 ? (
              <p className="py-6 text-center text-xs text-foreground-muted">
                No evaluated submissions yet to display question performance.
              </p>
            ) : (
              <div className="space-y-4">
                {analytics.questionPerformance.map((q) => (
                  <div key={q.questionId} className="space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-mono font-semibold text-foreground">
                        Question {q.questionNumber}
                        <span className="ml-2 font-sans font-normal text-foreground-muted">
                          (Range: {q.lowestMarks}–{q.highestMarks} / {q.maxMarks})
                        </span>
                      </span>
                      <span className="font-mono text-foreground-secondary">
                        Avg {q.averageMarks}/{q.maxMarks} ({q.averagePercentage}%)
                      </span>
                    </div>
                    <div className="h-3 w-full overflow-hidden rounded-sm bg-surface-muted">
                      <div
                        className={`h-full transition-all ${
                          q.averagePercentage >= 75
                            ? "bg-success"
                            : q.averagePercentage >= 50
                              ? "bg-primary"
                              : "bg-warning"
                        }`}
                        style={{ width: `${Math.min(100, q.averagePercentage)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Frequently missed concepts */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <AlertTriangle
                className="h-4 w-4 text-warning"
                aria-hidden="true"
              />
              <CardTitle>Frequently Missed Concepts</CardTitle>
            </div>
            <CardDescription>
              Expected rubric keywords often omitted or partially covered.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {analytics.frequentlyMissedConcepts.length === 0 ? (
              <p className="py-6 text-center text-xs text-foreground-muted">
                No frequently missed concepts flagged across current evaluations.
              </p>
            ) : (
              <ul className="space-y-3">
                {analytics.frequentlyMissedConcepts.map((item) => (
                  <li
                    key={`${item.questionNumber}-${item.concept}`}
                    className="space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="truncate font-medium text-foreground">
                        {item.concept}
                      </span>
                      <Badge variant="warning">Q{item.questionNumber}</Badge>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="h-1.5 flex-1 overflow-hidden rounded-sm bg-surface-muted">
                        <div
                          className="h-full bg-warning"
                          style={{ width: `${item.percentageOfStudents}%` }}
                        />
                      </div>
                      <span className="w-16 text-right font-mono text-[11px] text-foreground-muted">
                        {item.percentageOfStudents}% ({item.count})
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
