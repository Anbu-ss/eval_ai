"use client";

import {
  BarChart3,
  CheckCircle2,
  Printer,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { useAdminStore } from "@/components/admin/admin-store";
import { PageHeader } from "@/components/layout/page-header";
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  StatCard,
} from "@/components/ui";

export function ReportsView() {
  const { departments, exams, results, students, teachers } = useAdminStore();

  const totalScripts = exams.reduce((sum, e) => sum + e.totalScripts, 0);
  const completedScripts = exams.reduce(
    (sum, e) => sum + e.evaluatedScripts,
    0
  );
  const overallRate =
    totalScripts > 0 ? Math.round((completedScripts / totalScripts) * 100) : 0;

  const avgScore =
    results.length > 0
      ? (
          results.reduce(
            (sum, r) => sum + (r.moderatedMarks / r.maxMarks) * 100,
            0
          ) / results.length
        ).toFixed(1)
      : "0.0";

  const avgConfidence =
    results.length > 0
      ? (
          results.reduce((sum, r) => sum + r.aiConfidence, 0) / results.length
        ).toFixed(1)
      : "0.0";

  const avgVariance =
    results.length > 0
      ? (
          results.reduce(
            (sum, r) => sum + Math.abs(r.moderatedMarks - r.aiSuggestedMarks),
            0
          ) / results.length
        ).toFixed(1)
      : "0.0";

  const gradeOrder = ["O", "A", "B+", "B", "C"];
  const gradeCounts = gradeOrder.map((grade) => ({
    grade,
    count: results.filter((r) => r.grade === grade).length,
  }));
  const maxGradeCount = Math.max(1, ...gradeCounts.map((g) => g.count));

  const departmentBreakdown = departments.map((dept) => {
    const deptExams = exams.filter((e) => e.departmentId === dept.id);
    const deptTotal = deptExams.reduce((sum, e) => sum + e.totalScripts, 0);
    const deptDone = deptExams.reduce((sum, e) => sum + e.evaluatedScripts, 0);
    const deptRate =
      deptTotal > 0 ? Math.round((deptDone / deptTotal) * 100) : 0;
    const deptResults = results.filter((r) => r.departmentId === dept.id);
    const deptAvg =
      deptResults.length > 0
        ? Math.round(
            deptResults.reduce(
              (sum, r) => sum + (r.moderatedMarks / r.maxMarks) * 100,
              0
            ) / deptResults.length
          )
        : 0;

    return {
      id: dept.id,
      code: dept.code,
      name: dept.name,
      students: students.filter((s) => s.departmentId === dept.id).length,
      teachers: teachers.filter((t) => t.departmentId === dept.id).length,
      completionRate: deptRate,
      completedScripts: deptDone,
      totalScripts: deptTotal,
      avgScore: deptAvg,
    };
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports & Analytics"
        description="Institutional overview of evaluation throughput, AI accuracy variance, and departmental performance."
        actions={
          <Button
            variant="outline"
            size="sm"
            onClick={() => window.print()}
            className="print:hidden"
          >
            <Printer className="h-4 w-4" aria-hidden="true" />
            Print report
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Evaluation Completion"
          value={`${overallRate}%`}
          description={`${completedScripts} of ${totalScripts} scripts`}
          icon={CheckCircle2}
        />
        <StatCard
          label="Average Score"
          value={`${avgScore}%`}
          description="Across moderated results"
          icon={TrendingUp}
        />
        <StatCard
          label="Avg. AI Confidence"
          value={`${avgConfidence}%`}
          description="Handwriting recognition certainty"
          icon={Sparkles}
        />
        <StatCard
          label="Avg. Score Variance"
          value={`±${avgVariance}`}
          description="Marks delta vs. faculty review"
          icon={BarChart3}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Department completion chart */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Department Evaluation Progress</CardTitle>
            <CardDescription>
              Percentage of handwritten answer scripts evaluated per department.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {departmentBreakdown.map((dept) => (
              <div key={dept.id} className="space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-medium text-foreground">
                    <span className="font-mono text-primary">{dept.code}</span>{" "}
                    &middot; {dept.name}
                  </span>
                  <span className="font-mono text-foreground-secondary">
                    {dept.completedScripts}/{dept.totalScripts} (
                    {dept.completionRate}%)
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-sm bg-surface-muted">
                  <div
                    className="h-full bg-primary transition-all"
                    style={{ width: `${dept.completionRate}%` }}
                  />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Grade distribution chart */}
        <Card>
          <CardHeader>
            <CardTitle>Grade Distribution</CardTitle>
            <CardDescription>
              Count of moderated results by grade band.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3.5">
            {gradeCounts.map((entry) => (
              <div key={entry.grade} className="flex items-center gap-3">
                <span className="w-8 font-mono text-xs font-semibold text-foreground">
                  {entry.grade}
                </span>
                <div className="h-5 flex-1 overflow-hidden rounded-sm bg-surface-muted">
                  <div
                    className="h-full bg-primary transition-all"
                    style={{
                      width: `${(entry.count / maxGradeCount) * 100}%`,
                    }}
                  />
                </div>
                <span className="w-6 text-right font-mono text-xs text-foreground-secondary">
                  {entry.count}
                </span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Department summary table */}
      <Card>
        <CardHeader>
          <CardTitle>Department Summary Matrix</CardTitle>
          <CardDescription>
            Comparative snapshot derived from the current sample dataset.
          </CardDescription>
        </CardHeader>
        <CardContent className="overflow-x-auto p-0">
          <table className="w-full min-w-[600px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-border bg-surface-muted/60">
                <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-foreground-muted">
                  Department
                </th>
                <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-foreground-muted">
                  Faculty
                </th>
                <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-foreground-muted">
                  Students
                </th>
                <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-foreground-muted">
                  Scripts Done
                </th>
                <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-foreground-muted">
                  Avg. Score
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {departmentBreakdown.map((dept) => (
                <tr key={dept.id} className="hover:bg-background/80">
                  <td className="px-5 py-3">
                    <p className="font-medium text-foreground">{dept.name}</p>
                    <p className="font-mono text-[11px] text-foreground-muted">
                      {dept.code}
                    </p>
                  </td>
                  <td className="px-5 py-3 font-mono text-xs text-foreground-secondary">
                    {dept.teachers}
                  </td>
                  <td className="px-5 py-3 font-mono text-xs text-foreground-secondary">
                    {dept.students}
                  </td>
                  <td className="px-5 py-3 font-mono text-xs text-foreground-secondary">
                    {dept.completionRate}%
                  </td>
                  <td className="px-5 py-3 font-mono text-xs font-medium text-foreground">
                    {dept.avgScore > 0 ? `${dept.avgScore}%` : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
