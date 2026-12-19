"use client";

import { useMemo, useState } from "react";
import { Download, FileSpreadsheet, FileText, Printer } from "lucide-react";
import { ExamAnalyticsPanel } from "@/components/teacher/exam-analytics-panel";
import { StudentReportModal } from "@/components/teacher/student-report-modal";
import { useTeacherStore } from "@/components/teacher/teacher-store";
import { FormAlert } from "@/components/forms";
import { PageHeader } from "@/components/layout/page-header";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Select,
  StatusBadge,
} from "@/components/ui";
import {
  buildRowResultStatus,
  computeExamAnalytics,
  DEFAULT_PASSING_PERCENTAGE,
  getSubmissionTotal,
  type ExcelExportPayload,
} from "@/lib/results/analytics";
import {
  calculateExamTotalMarks,
  computeGrade,
  type StudentSubmission,
} from "@/types/teacher";

export function ExportMarksheetView() {
  const { exams, submissions } = useTeacherStore();
  const [selectedExamId, setSelectedExamId] = useState(exams[0]?.id ?? "");
  const [exportingExcel, setExportingExcel] = useState(false);
  const [reportSub, setReportSub] = useState<StudentSubmission | null>(null);
  const [notice, setNotice] = useState<{
    variant: "success" | "error";
    text: string;
  } | null>(null);

  const exam = exams.find((e) => e.id === selectedExamId) ?? exams[0];
  const analytics = useMemo(
    () =>
      exam
        ? computeExamAnalytics(exam, submissions, DEFAULT_PASSING_PERCENTAGE)
        : null,
    [exam, submissions]
  );

  if (!exam || !analytics) {
    return (
      <div className="space-y-4">
        <PageHeader title="Export Marksheet" />
        <p className="text-sm text-foreground-muted">No examinations found.</p>
      </div>
    );
  }

  const totalMax = calculateExamTotalMarks(exam.questions);
  const examSubs = submissions.filter((s) => s.examId === exam.id);

  async function handleExportExcel() {
    if (!exam || !analytics) return;
    setExportingExcel(true);
    setNotice(null);
    try {
      const payload: ExcelExportPayload = {
        examName: exam.name,
        examCode: exam.code,
        department: exam.department,
        maxMarks: totalMax,
        passingPercentage: DEFAULT_PASSING_PERCENTAGE,
        questions: exam.questions.map((q) => ({
          number: q.number,
          maxMarks: q.maxMarks,
        })),
        rows: examSubs.map((sub) => {
          const hasEval = sub.evaluations.length > 0;
          const total = hasEval ? getSubmissionTotal(sub) : 0;
          const pct = hasEval && totalMax > 0 ? (total / totalMax) * 100 : 0;
          return {
            studentName: sub.studentName,
            registerNumber: sub.registerNumber,
            department: exam.department,
            questionMarks: exam.questions.map((q) => {
              const ev = sub.evaluations.find(
                (item) => item.questionId === q.id
              );
              return ev ? ev.moderatedMarks : null;
            }),
            totalMarks: total,
            percentage: pct,
            resultStatus: hasEval
              ? buildRowResultStatus(pct, DEFAULT_PASSING_PERCENTAGE)
              : "Pending",
            publicationStatus: sub.status,
          };
        }),
        analytics: {
          classAverage: analytics.classAverage,
          highestMarks: analytics.highestMarks,
          lowestMarks: analytics.lowestMarks,
          passPercentage: analytics.passPercentage,
        },
      };

      const res = await fetch("/api/results/export-excel", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed to generate Excel workbook.");

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${exam.code}_marksheet.xlsx`;
      link.click();
      URL.revokeObjectURL(url);

      setNotice({
        variant: "success",
        text: `Exported ${exam.code}_marksheet.xlsx successfully.`,
      });
    } catch (error) {
      setNotice({
        variant: "error",
        text:
          error instanceof Error ? error.message : "Excel export failed.",
      });
    } finally {
      setExportingExcel(false);
    }
  }

  function handleExportCsv() {
    if (!exam) return;
    const headers = [
      "Student Name",
      "Register Number",
      "Department",
      "Examination Name",
      ...exam.questions.map((q) => `Q${q.number} (/${q.maxMarks})`),
      "Total Marks",
      "Maximum Marks",
      "Percentage",
      "Result Status",
    ];

    const rows = examSubs.map((sub) => {
      const qMarks = exam.questions.map((q) => {
        const found = sub.evaluations.find((ev) => ev.questionId === q.id);
        return found ? found.moderatedMarks : "";
      });
      const hasEval = sub.evaluations.length > 0;
      const total = hasEval ? getSubmissionTotal(sub) : 0;
      const pct = hasEval && totalMax > 0 ? (total / totalMax) * 100 : 0;
      const status = hasEval
        ? buildRowResultStatus(pct, DEFAULT_PASSING_PERCENTAGE)
        : "Pending";

      return [
        `"${sub.studentName}"`,
        sub.registerNumber,
        `"${exam.department}"`,
        `"${exam.name}"`,
        ...qMarks,
        hasEval ? total : "",
        totalMax,
        hasEval ? `${pct.toFixed(1)}%` : "",
        status,
      ];
    });

    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${exam.code}_marksheet.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Export Marksheet & Reports"
        description="Export consolidated Excel (.xlsx) or CSV marksheets, inspect class analytics, and generate individual student result reports."
        actions={
          <div className="flex flex-wrap items-center gap-2 print:hidden">
            <Button variant="outline" size="sm" onClick={() => window.print()}>
              <Printer className="h-4 w-4" aria-hidden="true" />
              Print / PDF
            </Button>
            <Button variant="outline" size="sm" onClick={handleExportCsv}>
              <Download className="h-4 w-4" aria-hidden="true" />
              CSV
            </Button>
            <Button
              size="sm"
              onClick={handleExportExcel}
              disabled={exportingExcel || examSubs.length === 0}
            >
              <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />
              {exportingExcel ? "Generating..." : "Export Excel (.xlsx)"}
            </Button>
          </div>
        }
      />

      {notice ? (
        <FormAlert variant={notice.variant}>{notice.text}</FormAlert>
      ) : null}

      <div className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4 sm:flex-row sm:items-center sm:justify-between print:hidden">
        <div className="w-full sm:max-w-md">
          <Select
            aria-label="Select examination"
            value={exam.id}
            onChange={(e) => {
              setSelectedExamId(e.target.value);
              setNotice(null);
            }}
            options={exams.map((e) => ({
              value: e.id,
              label: `${e.code} — ${e.name}`,
            }))}
          />
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="neutral">{examSubs.length} students</Badge>
          <Badge variant="primary">Max Marks: {totalMax}</Badge>
        </div>
      </div>

      <ExamAnalyticsPanel analytics={analytics} />

      <Card>
        <CardHeader>
          <CardTitle>{exam.name}</CardTitle>
          <CardDescription>
            <span className="font-mono">{exam.code}</span> &middot;{" "}
            {exam.subject} &middot; {exam.department} &middot; Year {exam.year}{" "}
            &middot; {exam.examDate}
          </CardDescription>
        </CardHeader>
        <CardContent className="overflow-x-auto p-0">
          <table className="w-full min-w-[780px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-border bg-surface-muted/60">
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-foreground-muted">
                  Student Name
                </th>
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-foreground-muted">
                  Register No.
                </th>
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-foreground-muted">
                  Department
                </th>
                {exam.questions.map((q) => (
                  <th
                    key={q.id}
                    className="px-3 py-3 text-right font-mono text-xs font-semibold text-foreground-muted"
                  >
                    Q{q.number}
                    <span className="block text-[10px] font-normal">
                      /{q.maxMarks}
                    </span>
                  </th>
                ))}
                <th className="px-3 py-3 text-right font-mono text-xs font-semibold text-foreground">
                  Total
                  <span className="block text-[10px] font-normal text-foreground-muted">
                    /{totalMax}
                  </span>
                </th>
                <th className="px-3 py-3 text-right text-xs font-semibold uppercase tracking-wide text-foreground-muted">
                  %
                </th>
                <th className="px-3 py-3 text-center text-xs font-semibold uppercase tracking-wide text-foreground-muted">
                  Result
                </th>
                <th className="px-3 py-3 text-xs font-semibold uppercase tracking-wide text-foreground-muted">
                  Status
                </th>
                <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-foreground-muted print:hidden">
                  Report
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {examSubs.length === 0 ? (
                <tr>
                  <td
                    colSpan={exam.questions.length + 8}
                    className="px-4 py-10 text-center text-sm text-foreground-muted"
                  >
                    No submissions available for this examination.
                  </td>
                </tr>
              ) : (
                examSubs.map((sub) => {
                  const hasEval = sub.evaluations.length > 0;
                  const total = hasEval ? getSubmissionTotal(sub) : 0;
                  const pct =
                    hasEval && totalMax > 0 ? (total / totalMax) * 100 : 0;
                  const resultStatus = hasEval
                    ? buildRowResultStatus(pct, DEFAULT_PASSING_PERCENTAGE)
                    : null;

                  return (
                    <tr key={sub.id} className="hover:bg-background/80">
                      <td className="px-4 py-3 font-medium text-foreground">
                        {sub.studentName}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-foreground-secondary">
                        {sub.registerNumber}
                      </td>
                      <td className="px-4 py-3 text-xs text-foreground-secondary">
                        {exam.department}
                      </td>
                      {exam.questions.map((q) => {
                        const ev = sub.evaluations.find(
                          (item) => item.questionId === q.id
                        );
                        return (
                          <td
                            key={q.id}
                            className="px-3 py-3 text-right font-mono text-xs text-foreground-secondary"
                          >
                            {ev ? ev.moderatedMarks : "—"}
                          </td>
                        );
                      })}
                      <td className="px-3 py-3 text-right font-mono text-xs font-semibold text-foreground">
                        {hasEval ? total : "—"}
                      </td>
                      <td className="px-3 py-3 text-right font-mono text-xs text-foreground-secondary">
                        {hasEval ? `${pct.toFixed(1)}%` : "—"}
                      </td>
                      <td className="px-3 py-3 text-center">
                        {resultStatus ? (
                          <Badge
                            variant={
                              resultStatus === "Pass" ? "success" : "danger"
                            }
                          >
                            {resultStatus} ({computeGrade(pct)})
                          </Badge>
                        ) : (
                          "—"
                        )}
                      </td>
                      <td className="px-3 py-3">
                        <StatusBadge status={sub.status} />
                      </td>
                      <td className="px-4 py-3 text-right print:hidden">
                        {hasEval ? (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setReportSub(sub)}
                          >
                            <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                            Report
                          </Button>
                        ) : (
                          <span className="text-xs text-foreground-muted">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </CardContent>
      </Card>

      <StudentReportModal
        open={Boolean(reportSub)}
        onClose={() => setReportSub(null)}
        exam={exam}
        submission={reportSub}
      />
    </div>
  );
}
