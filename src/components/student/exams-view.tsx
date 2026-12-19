"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  History,
  MessageSquareText,
  Search,
  Upload,
} from "lucide-react";
import { useStudentStore } from "@/components/student/student-store";
import { PageHeader } from "@/components/layout/page-header";
import {
  buttonClasses,
  DataTable,
  Select,
  StatusBadge,
  type DataTableColumn,
} from "@/components/ui";
import {
  STUDENT_STATUS_LABELS,
  type StudentExam,
  type StudentSubmissionStatus,
} from "@/types/student";

export function StudentExamsView() {
  const { student, exams } = useStudentStore();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | StudentSubmissionStatus>("all");

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return exams.filter((exam) => {
      if (statusFilter !== "all" && exam.submissionStatus !== statusFilter) {
        return false;
      }
      if (!query) return true;
      return (
        exam.code.toLowerCase().includes(query) ||
        exam.name.toLowerCase().includes(query) ||
        exam.subject.toLowerCase().includes(query)
      );
    });
  }, [exams, search, statusFilter]);

  const columns: DataTableColumn<StudentExam>[] = [
    {
      key: "exam",
      header: "Examination",
      cell: (row) => (
        <div>
          <p className="font-medium text-foreground">{row.name}</p>
          <p className="text-xs text-foreground-muted">
            <span className="font-mono">{row.code}</span> &middot; {row.subject}
          </p>
        </div>
      ),
    },
    {
      key: "schedule",
      header: "Date / Duration",
      cell: (row) => (
        <div className="text-xs text-foreground-secondary">
          <p className="font-mono">{row.examDate}</p>
          <p className="text-foreground-muted">{row.durationMinutes} mins</p>
        </div>
      ),
    },
    {
      key: "maxMarks",
      header: "Max Marks",
      cell: (row) => (
        <span className="font-mono text-xs text-foreground-secondary">
          {row.maxMarks}
        </span>
      ),
    },
    {
      key: "teacher",
      header: "Faculty",
      cell: (row) => (
        <span className="text-xs text-foreground-secondary">
          {row.teacherName}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      cell: (row) => <StatusBadge status={row.submissionStatus} />,
    },
    {
      key: "action",
      header: "Action",
      className: "text-right",
      cell: (row) => {
        if (row.submissionStatus === "not_submitted") {
          return (
            <Link
              href={`/student/upload?exam=${encodeURIComponent(row.id)}`}
              className={buttonClasses({ variant: "primary", size: "sm" })}
            >
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              Upload
            </Link>
          );
        }
        if (row.submissionStatus === "result_published") {
          return (
            <Link
              href={`/student/feedback?exam=${encodeURIComponent(row.id)}`}
              className={buttonClasses({ variant: "outline", size: "sm" })}
            >
              <MessageSquareText className="h-3.5 w-3.5" aria-hidden="true" />
              Feedback
            </Link>
          );
        }
        return (
          <Link
            href="/student/submissions"
            className={buttonClasses({ variant: "ghost", size: "sm" })}
          >
            <History className="h-3.5 w-3.5" aria-hidden="true" />
            Track
            <ArrowRight className="h-3 w-3" aria-hidden="true" />
          </Link>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Examinations"
        description={`Examinations enrolled for ${student.registerNumber} (${student.department}, Year ${student.year}).`}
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
            placeholder="Search by exam name, subject, or code..."
            aria-label="Search my examinations"
            className="h-9 w-full rounded-md border border-border-strong bg-surface pl-9 pr-3 text-sm text-foreground placeholder:text-foreground-muted focus:border-primary focus:outline-none"
          />
        </div>
        <Select
          aria-label="Filter by submission status"
          value={statusFilter}
          onChange={(e) =>
            setStatusFilter(e.target.value as "all" | StudentSubmissionStatus)
          }
          options={[
            { value: "all", label: "All statuses" },
            ...Object.entries(STUDENT_STATUS_LABELS).map(([value, label]) => ({
              value,
              label,
            })),
          ]}
        />
      </div>

      <DataTable
        data={filtered}
        columns={columns}
        getRowId={(row) => row.id}
        emptyTitle="No examinations found"
        emptyDescription="Only examinations assigned to your register number appear here."
      />
    </div>
  );
}
