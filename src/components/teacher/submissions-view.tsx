"use client";

import { useMemo, useState } from "react";
import { Plus, Search, Trash2, UploadCloud } from "lucide-react";
import { useTeacherStore } from "@/components/teacher/teacher-store";
import { FormAlert, FormField } from "@/components/forms";
import { PageHeader } from "@/components/layout/page-header";
import {
  Button,
  ConfirmDialog,
  DataTable,
  Input,
  Modal,
  Select,
  StatusBadge,
  type DataTableColumn,
} from "@/components/ui";
import type { StudentSubmission } from "@/types/teacher";

export function SubmissionsView() {
  const { exams, submissions, addSubmission, deleteSubmission } =
    useTeacherStore();

  const [examFilter, setExamFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [examId, setExamId] = useState(exams[0]?.id ?? "");
  const [studentName, setStudentName] = useState("");
  const [registerNumber, setRegisterNumber] = useState("");
  const [fileName, setFileName] = useState("");
  const [pageCount, setPageCount] = useState("4");
  const [formError, setFormError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<StudentSubmission | null>(null);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return submissions.filter((sub) => {
      if (examFilter !== "all" && sub.examId !== examFilter) return false;
      if (statusFilter !== "all" && sub.status !== statusFilter) return false;
      if (!query) return true;
      return (
        sub.studentName.toLowerCase().includes(query) ||
        sub.registerNumber.toLowerCase().includes(query) ||
        sub.fileName.toLowerCase().includes(query)
      );
    });
  }, [submissions, examFilter, statusFilter, search]);

  function handleAdd(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!studentName.trim() || !registerNumber.trim()) {
      setFormError("Student name and register number are required.");
      return;
    }

    addSubmission({
      examId: examId || exams[0]?.id || "",
      studentName: studentName.trim(),
      registerNumber: registerNumber.trim().toUpperCase(),
      fileName:
        fileName.trim() ||
        `${registerNumber.trim().toUpperCase()}_AnswerScript.pdf`,
      pageCount: Math.max(1, Number(pageCount) || 1),
      status: "uploaded",
    });

    setStudentName("");
    setRegisterNumber("");
    setFileName("");
    setPageCount("4");
    setFormError(null);
    setModalOpen(false);
  }

  const columns: DataTableColumn<StudentSubmission>[] = [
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
        <span className="font-mono text-xs text-foreground-secondary">
          {exams.find((e) => e.id === row.examId)?.code ?? "—"}
        </span>
      ),
    },
    {
      key: "file",
      header: "Script File",
      cell: (row) => (
        <div>
          <p className="text-xs font-medium text-foreground">{row.fileName}</p>
          <p className="text-[11px] text-foreground-muted">
            {row.pageCount} pages
          </p>
        </div>
      ),
    },
    {
      key: "submittedAt",
      header: "Uploaded",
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
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setDeleting(row)}
          aria-label={`Delete submission for ${row.studentName}`}
          className="h-8 w-8 px-0 text-danger hover:bg-danger-soft hover:text-danger"
        >
          <Trash2 className="h-4 w-4" aria-hidden="true" />
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Student Submissions"
        description="Upload and organize scanned handwritten student answer booklets prior to AI evaluation."
        actions={
          <Button
            size="sm"
            onClick={() => {
              setExamId(exams[0]?.id ?? "");
              setFormError(null);
              setModalOpen(true);
            }}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Upload submission
          </Button>
        }
      />

      <div className="grid gap-3 rounded-lg border border-border bg-surface p-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative sm:col-span-2">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground-muted"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search student name, register no., or filename..."
            aria-label="Search submissions"
            className="h-9 w-full rounded-md border border-border-strong bg-surface pl-9 pr-3 text-sm text-foreground placeholder:text-foreground-muted focus:border-primary focus:outline-none"
          />
        </div>
        <Select
          aria-label="Filter by exam"
          value={examFilter}
          onChange={(e) => setExamFilter(e.target.value)}
          options={[
            { value: "all", label: "All examinations" },
            ...exams.map((e) => ({ value: e.id, label: e.code })),
          ]}
        />
        <Select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          options={[
            { value: "all", label: "All statuses" },
            { value: "uploaded", label: "Uploaded" },
            { value: "queued", label: "Queued" },
            { value: "ai_evaluated", label: "AI Evaluated" },
            { value: "reviewed", label: "Reviewed" },
            { value: "published", label: "Published" },
          ]}
        />
      </div>

      <DataTable
        data={filtered}
        columns={columns}
        getRowId={(row) => row.id}
        emptyTitle="No submissions found"
        emptyDescription="Upload a scanned student answer sheet to get started."
      />

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Upload Student Submission"
        description="Attach a scanned handwritten answer sheet (PDF or image) for evaluation."
        size="md"
        footer={
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setModalOpen(false)}
            >
              Cancel
            </Button>
            <Button size="sm" type="submit" form="submission-form">
              Upload script
            </Button>
          </>
        }
      >
        <form id="submission-form" onSubmit={handleAdd} className="space-y-4">
          {formError ? <FormAlert variant="error">{formError}</FormAlert> : null}
          <FormField id="subm-exam" label="Examination" required>
            <Select
              id="subm-exam"
              value={examId}
              onChange={(e) => setExamId(e.target.value)}
              options={exams.map((e) => ({
                value: e.id,
                label: `${e.code} — ${e.name}`,
              }))}
            />
          </FormField>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField id="subm-reg" label="Register number" required>
              <Input
                id="subm-reg"
                value={registerNumber}
                onChange={(e) => setRegisterNumber(e.target.value)}
                placeholder="22CSE045"
                required
              />
            </FormField>
            <FormField id="subm-pages" label="Page count">
              <Input
                id="subm-pages"
                type="number"
                min={1}
                value={pageCount}
                onChange={(e) => setPageCount(e.target.value)}
              />
            </FormField>
          </div>
          <FormField id="subm-name" label="Student name" required>
            <Input
              id="subm-name"
              value={studentName}
              onChange={(e) => setStudentName(e.target.value)}
              placeholder="Vikram Sundar"
              required
            />
          </FormField>
          <label className="flex cursor-pointer flex-col items-center justify-center rounded-md border border-dashed border-border-strong bg-background px-4 py-5 text-center hover:border-primary">
            <UploadCloud className="h-5 w-5 text-primary" aria-hidden="true" />
            <span className="mt-2 text-xs font-medium text-foreground">
              {fileName || "Choose scanned PDF or image file"}
            </span>
            <input
              type="file"
              accept="application/pdf,image/*"
              className="sr-only"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) setFileName(file.name);
              }}
            />
          </label>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={() => {
          if (deleting) deleteSubmission(deleting.id);
        }}
        title="Delete submission?"
        description={
          deleting
            ? `Remove ${deleting.studentName} (${deleting.registerNumber}) — ${deleting.fileName}?`
            : ""
        }
        confirmLabel="Delete submission"
      />
    </div>
  );
}
