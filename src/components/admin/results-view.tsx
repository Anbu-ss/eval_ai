"use client";

import { useMemo, useState } from "react";
import {
  CheckCircle2,
  Download,
  Eye,
  PauseCircle,
  Search,
} from "lucide-react";
import { useAdminStore } from "@/components/admin/admin-store";
import { PageHeader } from "@/components/layout/page-header";
import {
  Badge,
  Button,
  ConfirmDialog,
  DataTable,
  Modal,
  Select,
  StatusBadge,
  type DataTableColumn,
} from "@/components/ui";
import type { EvaluationResult, ResultStatus } from "@/types/admin";

export function ResultsView() {
  const {
    results,
    exams,
    departments,
    updateResultStatus,
    getDepartmentCode,
    getExamTitle,
  } = useAdminStore();

  const [search, setSearch] = useState("");
  const [examFilter, setExamFilter] = useState("all");
  const [deptFilter, setDeptFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const [viewing, setViewing] = useState<EvaluationResult | null>(null);
  const [pendingAction, setPendingAction] = useState<{
    result: EvaluationResult;
    nextStatus: ResultStatus;
  } | null>(null);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return results.filter((row) => {
      if (examFilter !== "all" && row.examId !== examFilter) return false;
      if (deptFilter !== "all" && row.departmentId !== deptFilter) return false;
      if (statusFilter !== "all" && row.status !== statusFilter) return false;
      if (!query) return true;
      return (
        row.registerNumber.toLowerCase().includes(query) ||
        row.studentName.toLowerCase().includes(query) ||
        getExamTitle(row.examId).toLowerCase().includes(query)
      );
    });
  }, [results, search, examFilter, deptFilter, statusFilter, getExamTitle]);

  function handleExportCsv() {
    const headers = [
      "RegisterNumber",
      "StudentName",
      "ExamCode",
      "Department",
      "AISuggestedMarks",
      "ModeratedMarks",
      "MaxMarks",
      "Grade",
      "AIConfidence",
      "ReviewedBy",
      "Status",
    ];
    const rows = filtered.map((row) => [
      row.registerNumber,
      `"${row.studentName}"`,
      getExamTitle(row.examId),
      getDepartmentCode(row.departmentId),
      row.aiSuggestedMarks,
      row.moderatedMarks,
      row.maxMarks,
      row.grade,
      `${row.aiConfidence}%`,
      `"${row.reviewedBy}"`,
      row.status,
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "evalai-results.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  const columns: DataTableColumn<EvaluationResult>[] = [
    {
      key: "student",
      header: "Student",
      cell: (row) => (
        <div>
          <p className="font-medium text-foreground">{row.studentName}</p>
          <p className="font-mono text-[11px] text-foreground-muted">
            {row.registerNumber}
          </p>
        </div>
      ),
    },
    {
      key: "exam",
      header: "Exam",
      cell: (row) => (
        <div>
          <p className="font-mono text-xs text-foreground">
            {getExamTitle(row.examId)}
          </p>
          <p className="text-[11px] text-foreground-muted">
            {getDepartmentCode(row.departmentId)}
          </p>
        </div>
      ),
    },
    {
      key: "scores",
      header: "AI / Final Marks",
      cell: (row) => {
        const variance = row.moderatedMarks - row.aiSuggestedMarks;
        return (
          <div className="font-mono text-xs">
            <span className="text-foreground-muted">
              {row.aiSuggestedMarks}
            </span>
            <span className="mx-1 text-foreground-muted">/</span>
            <span className="font-semibold text-foreground">
              {row.moderatedMarks}
            </span>
            <span className="text-foreground-muted"> / {row.maxMarks}</span>
            {variance !== 0 ? (
              <span className="ml-1.5 text-[10px] text-foreground-muted">
                ({variance > 0 ? `+${variance}` : variance})
              </span>
            ) : null}
          </div>
        );
      },
    },
    {
      key: "grade",
      header: "Grade",
      cell: (row) => <Badge variant="primary">{row.grade}</Badge>,
    },
    {
      key: "confidence",
      header: "AI Confidence",
      cell: (row) => (
        <span
          className={`font-mono text-xs font-medium ${
            row.aiConfidence < 85 ? "text-warning" : "text-success"
          }`}
        >
          {row.aiConfidence}%
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      cell: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: "actions",
      header: "Actions",
      className: "text-right",
      cell: (row) => (
        <div className="flex items-center justify-end gap-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setViewing(row)}
            aria-label={`Inspect ${row.studentName}`}
            className="h-8 w-8 px-0"
          >
            <Eye className="h-4 w-4" aria-hidden="true" />
          </Button>
          {row.status !== "published" ? (
            <Button
              variant="ghost"
              size="sm"
              onClick={() =>
                setPendingAction({ result: row, nextStatus: "published" })
              }
              aria-label={`Publish result for ${row.studentName}`}
              className="h-8 w-8 px-0 text-success hover:bg-success-soft hover:text-success"
            >
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            </Button>
          ) : (
            <Button
              variant="ghost"
              size="sm"
              onClick={() =>
                setPendingAction({ result: row, nextStatus: "withheld" })
              }
              aria-label={`Withhold result for ${row.studentName}`}
              className="h-8 w-8 px-0 text-warning hover:bg-warning-soft hover:text-warning"
            >
              <PauseCircle className="h-4 w-4" aria-hidden="true" />
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Result Management"
        description="Compare AI-suggested scores with moderated marks, approve publication, withhold scripts, or export CSV summaries."
        actions={
          <Button variant="outline" size="sm" onClick={handleExportCsv}>
            <Download className="h-4 w-4" aria-hidden="true" />
            Export CSV
          </Button>
        }
      />

      <div className="grid gap-3 rounded-lg border border-border bg-surface p-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="relative sm:col-span-2">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground-muted"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by student, register no., or exam code..."
            aria-label="Search results"
            className="h-9 w-full rounded-md border border-border-strong bg-surface pl-9 pr-3 text-sm text-foreground placeholder:text-foreground-muted focus:border-primary focus:outline-none"
          />
        </div>
        <Select
          aria-label="Filter by exam"
          value={examFilter}
          onChange={(event) => setExamFilter(event.target.value)}
          options={[
            { value: "all", label: "All exams" },
            ...exams.map((exam) => ({ value: exam.id, label: exam.code })),
          ]}
        />
        <Select
          aria-label="Filter by department"
          value={deptFilter}
          onChange={(event) => setDeptFilter(event.target.value)}
          options={[
            { value: "all", label: "All departments" },
            ...departments.map((d) => ({ value: d.id, label: d.code })),
          ]}
        />
        <Select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
          options={[
            { value: "all", label: "All statuses" },
            { value: "pending_approval", label: "Pending Approval" },
            { value: "published", label: "Published" },
            { value: "withheld", label: "Withheld" },
          ]}
        />
      </div>

      <DataTable
        data={filtered}
        columns={columns}
        getRowId={(row) => row.id}
        emptyTitle="No results match your filter"
        emptyDescription="Adjust your search or status filter to view evaluation results."
      />

      {/* Result Details Modal */}
      <Modal
        open={Boolean(viewing)}
        onClose={() => setViewing(null)}
        title="Evaluation Result Details"
        description={
          viewing
            ? `${viewing.registerNumber} — ${getExamTitle(viewing.examId)}`
            : undefined
        }
        size="md"
        footer={
          viewing ? (
            <>
              {viewing.status !== "published" ? (
                <Button
                  size="sm"
                  onClick={() => {
                    updateResultStatus(viewing.id, "published");
                    setViewing(null);
                  }}
                >
                  Publish result
                </Button>
              ) : (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    updateResultStatus(viewing.id, "withheld");
                    setViewing(null);
                  }}
                >
                  Withhold result
                </Button>
              )}
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setViewing(null)}
              >
                Close
              </Button>
            </>
          ) : null
        }
      >
        {viewing ? (
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-base font-semibold text-foreground">
                  {viewing.studentName}
                </p>
                <p className="text-xs text-foreground-secondary">
                  Reviewed by {viewing.reviewedBy} &middot; {viewing.evaluatedAt}
                </p>
              </div>
              <StatusBadge status={viewing.status} />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-md border border-border bg-background p-3 text-center">
                <p className="text-[11px] text-foreground-muted">AI Suggested</p>
                <p className="mt-1 font-mono text-xl font-semibold text-foreground">
                  {viewing.aiSuggestedMarks}
                </p>
              </div>
              <div className="rounded-md border border-primary-border bg-primary-soft p-3 text-center">
                <p className="text-[11px] text-primary">Final Moderated</p>
                <p className="mt-1 font-mono text-xl font-semibold text-primary">
                  {viewing.moderatedMarks}
                </p>
              </div>
              <div className="rounded-md border border-border bg-background p-3 text-center">
                <p className="text-[11px] text-foreground-muted">Grade</p>
                <p className="mt-1 text-xl font-semibold text-foreground">
                  {viewing.grade}
                </p>
              </div>
            </div>

            <div className="rounded-md border border-border bg-background p-3.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-foreground-muted">AI OCR Confidence</span>
                <span className="font-mono font-semibold text-foreground">
                  {viewing.aiConfidence}%
                </span>
              </div>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-sm bg-surface-muted">
                <div
                  className={`h-full ${
                    viewing.aiConfidence < 85 ? "bg-warning" : "bg-success"
                  }`}
                  style={{ width: `${viewing.aiConfidence}%` }}
                />
              </div>
              <div className="mt-2 flex items-center justify-between text-foreground-muted">
                <span>Score Variance (Moderated − AI)</span>
                <span className="font-mono text-foreground">
                  {viewing.moderatedMarks - viewing.aiSuggestedMarks > 0
                    ? `+${viewing.moderatedMarks - viewing.aiSuggestedMarks}`
                    : viewing.moderatedMarks - viewing.aiSuggestedMarks}{" "}
                  marks
                </span>
              </div>
            </div>
          </div>
        ) : null}
      </Modal>

      {/* Confirm publish / withhold */}
      <ConfirmDialog
        open={Boolean(pendingAction)}
        onClose={() => setPendingAction(null)}
        onConfirm={() => {
          if (pendingAction) {
            updateResultStatus(
              pendingAction.result.id,
              pendingAction.nextStatus
            );
          }
        }}
        destructive={pendingAction?.nextStatus === "withheld"}
        title={
          pendingAction?.nextStatus === "published"
            ? "Publish student result?"
            : "Withhold student result?"
        }
        description={
          pendingAction
            ? pendingAction.nextStatus === "published"
              ? `Publish ${pendingAction.result.studentName}'s moderated score (${pendingAction.result.moderatedMarks}/${pendingAction.result.maxMarks})?`
              : `Withhold ${pendingAction.result.studentName}'s result from student visibility pending review?`
            : ""
        }
        confirmLabel={
          pendingAction?.nextStatus === "published" ? "Publish" : "Withhold"
        }
      />
    </div>
  );
}
