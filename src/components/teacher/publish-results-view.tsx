"use client";

import { useMemo, useState } from "react";
import {
  CheckCircle2,
  Download,
  FileSpreadsheet,
  FileText,
  PauseCircle,
  Pencil,
  Search,
  Send,
} from "lucide-react";
import { ExamAnalyticsPanel } from "@/components/teacher/exam-analytics-panel";
import { StudentReportModal } from "@/components/teacher/student-report-modal";
import { useTeacherStore } from "@/components/teacher/teacher-store";
import { FormAlert, FormField } from "@/components/forms";
import { PageHeader } from "@/components/layout/page-header";
import {
  Badge,
  Button,
  ConfirmDialog,
  Input,
  Modal,
  Select,
  StatusBadge,
} from "@/components/ui";
import { clampMarks } from "@/lib/ai/evaluation-service";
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
  type QuestionEvaluation,
  type StudentSubmission,
} from "@/types/teacher";

export function PublishResultsView() {
  const {
    exams,
    submissions,
    saveSubmissionReview,
    publishExamResults,
    setSubmissionStatus,
  } = useTeacherStore();

  const [selectedExamId, setSelectedExamId] = useState(exams[0]?.id ?? "");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [showAnalytics, setShowAnalytics] = useState(true);
  const [exportingExcel, setExportingExcel] = useState(false);

  const [confirmPublishAll, setConfirmPublishAll] = useState(false);
  const [editingSub, setEditingSub] = useState<StudentSubmission | null>(null);
  const [editedEvals, setEditedEvals] = useState<QuestionEvaluation[]>([]);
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
        <PageHeader title="Result Management & Publish" />
        <p className="text-sm text-foreground-muted">No examinations found.</p>
      </div>
    );
  }

  const totalMax = calculateExamTotalMarks(exam.questions);
  const examSubs = submissions.filter((s) => s.examId === exam.id);
  const filteredSubs = examSubs.filter((s) => {
    if (statusFilter !== "all" && s.status !== statusFilter) return false;
    const query = search.trim().toLowerCase();
    if (!query) return true;
    return (
      s.studentName.toLowerCase().includes(query) ||
      s.registerNumber.toLowerCase().includes(query)
    );
  });

  const readyCount = examSubs.filter((s) => s.status === "reviewed").length;
  const publishedCount = examSubs.filter(
    (s) => s.status === "published"
  ).length;

  function openMarkEditor(sub: StudentSubmission) {
    setEditingSub(sub);
    setEditedEvals(sub.evaluations.map((ev) => ({ ...ev })));
    setNotice(null);
  }

  function handleSaveMarks(approveAfterSave: boolean) {
    if (!editingSub) return;
    const clamped = editedEvals.map((ev) => {
      const q = exam.questions.find((item) => item.id === ev.questionId);
      const max = q?.maxMarks ?? 0;
      return {
        ...ev,
        moderatedMarks: clampMarks(ev.moderatedMarks, max),
      };
    });

    saveSubmissionReview(
      editingSub.id,
      clamped,
      approveAfterSave ? "reviewed" : editingSub.status
    );
    setNotice({
      variant: "success",
      text: approveAfterSave
        ? `Updated and approved final marks for ${editingSub.studentName}. Ready to publish.`
        : `Updated marks for ${editingSub.studentName}.`,
    });
    setEditingSub(null);
  }

  async function handleExportExcel() {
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
        rows: filteredSubs.map((sub) => {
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
          classAverage: analytics!.classAverage,
          highestMarks: analytics!.highestMarks,
          lowestMarks: analytics!.lowestMarks,
          passPercentage: analytics!.passPercentage,
        },
      };

      const res = await fetch("/api/results/export-excel", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        throw new Error("Failed to generate Excel workbook.");
      }

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${exam.code}_marksheet.xlsx`;
      link.click();
      URL.revokeObjectURL(url);

      setNotice({
        variant: "success",
        text: `Downloaded consolidated Excel marksheet (${exam.code}_marksheet.xlsx).`,
      });
    } catch (error) {
      setNotice({
        variant: "error",
        text:
          error instanceof Error
            ? error.message
            : "Could not export Excel file.",
      });
    } finally {
      setExportingExcel(false);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Result Management & Publish"
        description="Review evaluated students, edit marks before publishing, approve final scores, export Excel marksheets, and generate individual reports."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleExportExcel}
              disabled={exportingExcel || filteredSubs.length === 0}
            >
              <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />
              {exportingExcel ? "Generating..." : "Export Excel"}
            </Button>
            <Button
              size="sm"
              disabled={readyCount === 0}
              onClick={() => setConfirmPublishAll(true)}
            >
              <Send className="h-3.5 w-3.5" aria-hidden="true" />
              Publish approved ({readyCount})
            </Button>
          </div>
        }
      />

      {notice ? (
        <FormAlert variant={notice.variant}>{notice.text}</FormAlert>
      ) : null}

      {/* Controls */}
      <div className="grid gap-3 rounded-lg border border-border bg-surface p-4 md:grid-cols-2 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-4">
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
        <div className="relative lg:col-span-4">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground-muted"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search student or register number..."
            aria-label="Search students"
            className="h-9 w-full rounded-md border border-border-strong bg-surface pl-9 pr-3 text-sm text-foreground placeholder:text-foreground-muted focus:border-primary focus:outline-none"
          />
        </div>
        <div className="lg:col-span-2">
          <Select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            options={[
              { value: "all", label: "All statuses" },
              { value: "ai_evaluated", label: "AI Evaluated" },
              { value: "reviewed", label: "Approved" },
              { value: "published", label: "Published" },
              { value: "withheld", label: "Withheld" },
            ]}
          />
        </div>
        <div className="flex justify-end lg:col-span-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowAnalytics((prev) => !prev)}
            className="w-full lg:w-auto"
          >
            {showAnalytics ? "Hide analytics" : "Show analytics"}
          </Button>
        </div>
      </div>

      {/* Analytics dashboard */}
      {showAnalytics ? <ExamAnalyticsPanel analytics={analytics} /> : null}

      {/* Question-wise Result Matrix Table */}
      <div className="overflow-hidden rounded-lg border border-border bg-surface">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-5 py-3.5">
          <div>
            <h2 className="text-sm font-semibold text-foreground">
              Evaluated Students &amp; Question-wise Marks
            </h2>
            <p className="text-xs text-foreground-muted">
              Only published results are visible to students. Pass threshold:{" "}
              {DEFAULT_PASSING_PERCENTAGE}%.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="warning">{readyCount} approved</Badge>
            <Badge variant="success">{publishedCount} published</Badge>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-border bg-surface-muted/60">
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-foreground-muted">
                  Student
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
                <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-foreground-muted">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredSubs.length === 0 ? (
                <tr>
                  <td
                    colSpan={exam.questions.length + 6}
                    className="px-4 py-10 text-center text-sm text-foreground-muted"
                  >
                    No student records match your current filter.
                  </td>
                </tr>
              ) : (
                filteredSubs.map((sub) => {
                  const hasEval = sub.evaluations.length > 0;
                  const total = hasEval ? getSubmissionTotal(sub) : 0;
                  const pct =
                    hasEval && totalMax > 0 ? (total / totalMax) * 100 : 0;
                  const resultStatus = hasEval
                    ? buildRowResultStatus(pct, DEFAULT_PASSING_PERCENTAGE)
                    : null;

                  return (
                    <tr key={sub.id} className="hover:bg-background/80">
                      <td className="px-4 py-3">
                        <p className="font-medium text-foreground">
                          {sub.studentName}
                        </p>
                        <p className="font-mono text-[11px] text-foreground-muted">
                          {sub.registerNumber}
                        </p>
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
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1">
                          {hasEval ? (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setReportSub(sub)}
                              aria-label={`Individual report for ${sub.studentName}`}
                              title="Individual report"
                              className="h-8 w-8 px-0"
                            >
                              <FileText className="h-4 w-4" aria-hidden="true" />
                            </Button>
                          ) : null}

                          {hasEval && sub.status !== "published" ? (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => openMarkEditor(sub)}
                              aria-label={`Edit marks for ${sub.studentName}`}
                              title="Edit marks"
                              className="h-8 w-8 px-0"
                            >
                              <Pencil className="h-4 w-4" aria-hidden="true" />
                            </Button>
                          ) : null}

                          {sub.status === "ai_evaluated" ? (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setSubmissionStatus(sub.id, "reviewed");
                                setNotice({
                                  variant: "success",
                                  text: `Approved final result for ${sub.studentName}.`,
                                });
                              }}
                            >
                              <CheckCircle2
                                className="h-3.5 w-3.5 text-success"
                                aria-hidden="true"
                              />
                              Approve
                            </Button>
                          ) : sub.status === "reviewed" ||
                            sub.status === "withheld" ? (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setSubmissionStatus(sub.id, "published");
                                setNotice({
                                  variant: "success",
                                  text: `Published result for ${sub.studentName}. Now visible to student.`,
                                });
                              }}
                            >
                              <Download
                                className="h-3.5 w-3.5 text-primary"
                                aria-hidden="true"
                              />
                              Publish
                            </Button>
                          ) : sub.status === "published" ? (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setSubmissionStatus(sub.id, "withheld");
                                setNotice({
                                  variant: "success",
                                  text: `Withheld result for ${sub.studentName}. Hidden from student.`,
                                });
                              }}
                            >
                              <PauseCircle
                                className="h-3.5 w-3.5 text-warning"
                                aria-hidden="true"
                              />
                              Withhold
                            </Button>
                          ) : null}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit Marks Before Publishing Modal */}
      <Modal
        open={Boolean(editingSub)}
        onClose={() => setEditingSub(null)}
        title="Edit Marks Before Publishing"
        description={
          editingSub
            ? `${editingSub.studentName} (${editingSub.registerNumber}) — Marks are strictly capped between 0 and question maximum.`
            : undefined
        }
        size="lg"
        footer={
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setEditingSub(null)}
            >
              Cancel
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => handleSaveMarks(false)}
            >
              Save changes
            </Button>
            <Button size="sm" onClick={() => handleSaveMarks(true)}>
              Save &amp; approve
            </Button>
          </>
        }
      >
        {editingSub ? (
          <div className="space-y-4">
            {exam.questions.map((q) => {
              const ev = editedEvals.find((item) => item.questionId === q.id);
              if (!ev) return null;
              return (
                <div
                  key={q.id}
                  className="grid gap-3 rounded-md border border-border bg-background p-3.5 sm:grid-cols-12 sm:items-end"
                >
                  <div className="sm:col-span-6">
                    <p className="font-mono text-xs font-semibold text-primary">
                      Question {q.number} &middot; Max {q.maxMarks} marks
                    </p>
                    <p className="mt-0.5 line-clamp-2 text-xs text-foreground-secondary">
                      {q.text}
                    </p>
                  </div>
                  <div className="sm:col-span-2">
                    <FormField
                      id={`edit-q-${q.id}`}
                      label="Marks"
                    >
                      <Input
                        id={`edit-q-${q.id}`}
                        type="number"
                        step="0.5"
                        min={0}
                        max={q.maxMarks}
                        value={String(ev.moderatedMarks)}
                        onChange={(e) => {
                          const clamped = clampMarks(
                            Number(e.target.value),
                            q.maxMarks
                          );
                          setEditedEvals((prev) =>
                            prev.map((row) =>
                              row.questionId === q.id
                                ? { ...row, moderatedMarks: clamped }
                                : row
                            )
                          );
                        }}
                        className="text-right font-mono font-semibold"
                      />
                    </FormField>
                  </div>
                  <div className="sm:col-span-4">
                    <FormField
                      id={`edit-c-${q.id}`}
                      label="Remark"
                    >
                      <Input
                        id={`edit-c-${q.id}`}
                        value={ev.teacherComment}
                        onChange={(e) =>
                          setEditedEvals((prev) =>
                            prev.map((row) =>
                              row.questionId === q.id
                                ? { ...row, teacherComment: e.target.value }
                                : row
                            )
                          )
                        }
                        placeholder="Correction note..."
                      />
                    </FormField>
                  </div>
                </div>
              );
            })}
            <div className="flex items-center justify-between rounded-md border border-primary-border bg-primary-soft px-4 py-2.5 text-sm font-semibold text-primary">
              <span>Recalculated Total</span>
              <span className="font-mono">
                {editedEvals.reduce((sum, ev) => sum + ev.moderatedMarks, 0)} /{" "}
                {totalMax}
              </span>
            </div>
          </div>
        ) : null}
      </Modal>

      {/* Individual Student Report Modal */}
      <StudentReportModal
        open={Boolean(reportSub)}
        onClose={() => setReportSub(null)}
        exam={exam}
        submission={reportSub}
      />

      {/* Bulk publish confirmation */}
      <ConfirmDialog
        open={confirmPublishAll}
        onClose={() => setConfirmPublishAll(false)}
        destructive={false}
        onConfirm={() => {
          const count = publishExamResults(exam.id);
          setNotice({
            variant: "success",
            text: `Published ${count} approved ${count === 1 ? "result" : "results"} for ${exam.code}.`,
          });
        }}
        title="Publish all approved results?"
        description={`Publish ${readyCount} approved student results for ${exam.name} (${exam.code})? Published results immediately become visible to those students.`}
        confirmLabel="Publish results"
      />
    </div>
  );
}
