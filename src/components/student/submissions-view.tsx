"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Check, Eye, FileText, MessageSquareText, Search } from "lucide-react";
import { useStudentStore } from "@/components/student/student-store";
import { PageHeader } from "@/components/layout/page-header";
import {
  Button,
  buttonClasses,
  DataTable,
  Modal,
  Select,
  StatusBadge,
  type DataTableColumn,
} from "@/components/ui";
import type { StudentSubmissionRecord } from "@/types/student";

const STATUS_TIMELINE = [
  { key: "submitted", label: "Submitted" },
  { key: "processing", label: "Processing" },
  { key: "under_teacher_review", label: "Under Teacher Review" },
  { key: "result_published", label: "Result Published" },
] as const;

export function StudentSubmissionsView() {
  const { submissions } = useStudentStore();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [viewing, setViewing] = useState<StudentSubmissionRecord | null>(null);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return submissions.filter((sub) => {
      if (statusFilter !== "all" && sub.status !== statusFilter) return false;
      if (!query) return true;
      return (
        sub.examCode.toLowerCase().includes(query) ||
        sub.examName.toLowerCase().includes(query) ||
        sub.subject.toLowerCase().includes(query)
      );
    });
  }, [submissions, search, statusFilter]);

  const columns: DataTableColumn<StudentSubmissionRecord>[] = [
    {
      key: "exam",
      header: "Examination",
      cell: (row) => (
        <div>
          <p className="font-medium text-foreground">{row.examName}</p>
          <p className="text-xs text-foreground-muted">
            <span className="font-mono">{row.examCode}</span> &middot;{" "}
            {row.subject}
          </p>
        </div>
      ),
    },
    {
      key: "pages",
      header: "Pages",
      cell: (row) => (
        <span className="font-mono text-xs text-foreground-secondary">
          {row.pages.length} {row.pages.length === 1 ? "file" : "pages"}
        </span>
      ),
    },
    {
      key: "submittedAt",
      header: "Submitted",
      cell: (row) => (
        <span className="font-mono text-xs text-foreground-muted">
          {row.submittedAt}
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
            aria-label={`View submission details for ${row.examName}`}
            className="h-8 w-8 px-0"
          >
            <Eye className="h-4 w-4" aria-hidden="true" />
          </Button>
          {row.status === "result_published" ? (
            <Link
              href={`/student/feedback?exam=${encodeURIComponent(row.examId)}`}
              className={buttonClasses({ variant: "outline", size: "sm" })}
            >
              <MessageSquareText className="h-3.5 w-3.5" aria-hidden="true" />
              Feedback
            </Link>
          ) : null}
        </div>
      ),
    },
  ];

  const activeStageIndex = viewing
    ? STATUS_TIMELINE.findIndex((step) => step.key === viewing.status)
    : -1;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Submission History"
        description="Track all answer sheets you have submitted from initial upload through result publication."
      />

      <div className="grid gap-3 rounded-lg border border-border bg-surface p-4 sm:grid-cols-3">
        <div className="relative sm:col-span-2">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground-muted"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by exam name, code, or subject..."
            aria-label="Search submission history"
            className="h-9 w-full rounded-md border border-border-strong bg-surface pl-9 pr-3 text-sm text-foreground placeholder:text-foreground-muted focus:border-primary focus:outline-none"
          />
        </div>
        <Select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          options={[
            { value: "all", label: "All statuses" },
            { value: "submitted", label: "Submitted" },
            { value: "processing", label: "Processing" },
            { value: "under_teacher_review", label: "Under Teacher Review" },
            { value: "result_published", label: "Result Published" },
          ]}
        />
      </div>

      <DataTable
        data={filtered}
        columns={columns}
        getRowId={(row) => row.id}
        emptyTitle="No submissions found"
        emptyDescription="Uploaded answer sheets will appear here with live evaluation status."
      />

      <Modal
        open={Boolean(viewing)}
        onClose={() => setViewing(null)}
        title="Submission Details"
        description={
          viewing ? `${viewing.examCode} — ${viewing.examName}` : undefined
        }
        size="lg"
        footer={
          viewing ? (
            <>
              {viewing.status === "result_published" ? (
                <Link
                  href={`/student/feedback?exam=${encodeURIComponent(viewing.examId)}`}
                  className={buttonClasses({ variant: "primary", size: "sm" })}
                >
                  View question-wise feedback
                </Link>
              ) : null}
              <Button
                variant="outline"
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
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs text-foreground-muted">
                Submitted:{" "}
                <span className="font-mono text-foreground">
                  {viewing.submittedAt}
                </span>
              </div>
              <StatusBadge status={viewing.status} />
            </div>

            {/* Status timeline */}
            <ol
              aria-label="Submission status timeline"
              className="grid gap-2 rounded-md border border-border bg-background p-4 sm:grid-cols-4"
            >
              {STATUS_TIMELINE.map((stage, idx) => {
                const reached = idx <= activeStageIndex;
                return (
                  <li key={stage.key} className="flex items-center gap-2">
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded text-[11px] font-semibold ${
                        reached
                          ? "bg-primary text-primary-foreground"
                          : "border border-border bg-surface text-foreground-muted"
                      }`}
                    >
                      {reached ? (
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        idx + 1
                      )}
                    </span>
                    <span
                      className={`text-xs ${
                        reached
                          ? "font-semibold text-foreground"
                          : "text-foreground-muted"
                      }`}
                    >
                      {stage.label}
                    </span>
                  </li>
                );
              })}
            </ol>

            {viewing.notes ? (
              <p className="rounded-md border border-border bg-background px-3 py-2 text-xs text-foreground-secondary">
                <span className="font-semibold text-foreground">Note: </span>
                {viewing.notes}
              </p>
            ) : null}

            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-foreground-muted">
                Uploaded Files ({viewing.pages.length})
              </p>
              <ul className="divide-y divide-border rounded-md border border-border">
                {viewing.pages.map((page) => (
                  <li
                    key={page.id}
                    className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-xs"
                  >
                    <div className="flex items-center gap-2.5">
                      <FileText
                        className="h-4 w-4 text-primary"
                        aria-hidden="true"
                      />
                      <span className="font-medium text-foreground">
                        Page {page.pageNumber}: {page.fileName}
                      </span>
                    </div>
                    <span className="font-mono text-foreground-muted">
                      {(page.sizeBytes / 1024).toFixed(1)} KB
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
