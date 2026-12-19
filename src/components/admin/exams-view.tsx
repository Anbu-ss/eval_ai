"use client";

import { useMemo, useState } from "react";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import { useAdminStore } from "@/components/admin/admin-store";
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
import type { ExamLifecycleStatus, Examination } from "@/types/admin";

interface ExamFormState {
  code: string;
  title: string;
  subjectId: string;
  departmentId: string;
  examDate: string;
  durationMinutes: string;
  maxMarks: string;
  totalScripts: string;
  evaluatedScripts: string;
  status: ExamLifecycleStatus;
}

export function ExamsView() {
  const {
    exams,
    subjects,
    departments,
    addExam,
    updateExam,
    deleteExam,
    getDepartmentCode,
    getSubjectName,
  } = useAdminStore();

  const defaultForm = (): ExamFormState => ({
    code: "",
    title: "",
    subjectId: subjects[0]?.id ?? "",
    departmentId: departments[0]?.id ?? "",
    examDate: "2026-12-28",
    durationMinutes: "180",
    maxMarks: "100",
    totalScripts: "60",
    evaluatedScripts: "0",
    status: "scheduled",
  });

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Examination | null>(null);
  const [form, setForm] = useState<ExamFormState>(defaultForm);
  const [formError, setFormError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<Examination | null>(null);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return exams.filter((exam) => {
      if (statusFilter !== "all" && exam.status !== statusFilter) {
        return false;
      }
      if (!query) return true;
      return (
        exam.code.toLowerCase().includes(query) ||
        exam.title.toLowerCase().includes(query) ||
        getSubjectName(exam.subjectId).toLowerCase().includes(query)
      );
    });
  }, [exams, search, statusFilter, getSubjectName]);

  function openAddModal() {
    setEditing(null);
    setForm(defaultForm());
    setFormError(null);
    setFormOpen(true);
  }

  function openEditModal(exam: Examination) {
    setEditing(exam);
    setForm({
      code: exam.code,
      title: exam.title,
      subjectId: exam.subjectId,
      departmentId: exam.departmentId,
      examDate: exam.examDate,
      durationMinutes: String(exam.durationMinutes),
      maxMarks: String(exam.maxMarks),
      totalScripts: String(exam.totalScripts),
      evaluatedScripts: String(exam.evaluatedScripts),
      status: exam.status,
    });
    setFormError(null);
    setFormOpen(true);
  }

  function handleSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.code.trim() || !form.title.trim()) {
      setFormError("Examination code and title are required.");
      return;
    }

    const totalScripts = Math.max(0, Number(form.totalScripts) || 0);
    const evaluatedScripts = Math.min(
      totalScripts,
      Math.max(0, Number(form.evaluatedScripts) || 0)
    );

    const payload = {
      code: form.code.trim().toUpperCase(),
      title: form.title.trim(),
      subjectId: form.subjectId,
      departmentId: form.departmentId,
      examDate: form.examDate,
      durationMinutes: Math.max(30, Number(form.durationMinutes) || 120),
      maxMarks: Math.max(10, Number(form.maxMarks) || 100),
      totalScripts,
      evaluatedScripts,
      status: form.status,
    };

    if (editing) {
      updateExam(editing.id, payload);
    } else {
      addExam(payload);
    }
    setFormOpen(false);
  }

  const columns: DataTableColumn<Examination>[] = [
    {
      key: "exam",
      header: "Examination",
      cell: (row) => (
        <div>
          <p className="font-medium text-foreground">{row.title}</p>
          <p className="font-mono text-[11px] text-foreground-muted">
            {row.code}
          </p>
        </div>
      ),
    },
    {
      key: "dept",
      header: "Dept.",
      cell: (row) => (
        <span className="text-sm text-foreground-secondary">
          {getDepartmentCode(row.departmentId)}
        </span>
      ),
    },
    {
      key: "date",
      header: "Date",
      cell: (row) => (
        <span className="font-mono text-xs text-foreground-secondary">
          {row.examDate}
        </span>
      ),
    },
    {
      key: "marks",
      header: "Max Marks",
      cell: (row) => (
        <span className="font-mono text-xs text-foreground-secondary">
          {row.maxMarks} ({row.durationMinutes}m)
        </span>
      ),
    },
    {
      key: "progress",
      header: "Evaluated",
      cell: (row) => {
        const pct =
          row.totalScripts > 0
            ? Math.round((row.evaluatedScripts / row.totalScripts) * 100)
            : 0;
        return (
          <div className="min-w-28 space-y-1">
            <div className="flex justify-between font-mono text-[11px] text-foreground-secondary">
              <span>
                {row.evaluatedScripts}/{row.totalScripts}
              </span>
              <span>{pct}%</span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-sm bg-surface-muted">
              <div
                className="h-full bg-primary"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        );
      },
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
            onClick={() => openEditModal(row)}
            aria-label={`Edit ${row.title}`}
            className="h-8 w-8 px-0"
          >
            <Pencil className="h-4 w-4" aria-hidden="true" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setDeleting(row)}
            aria-label={`Delete ${row.title}`}
            className="h-8 w-8 px-0 text-danger hover:bg-danger-soft hover:text-danger"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Exam Management"
        description="Schedule examinations, assign subjects, and track handwritten answer sheet evaluation progress."
        actions={
          <Button onClick={openAddModal} size="sm">
            <Plus className="h-4 w-4" aria-hidden="true" />
            Schedule exam
          </Button>
        }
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
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by exam code, title, or subject..."
            aria-label="Search examinations"
            className="h-9 w-full rounded-md border border-border-strong bg-surface pl-9 pr-3 text-sm text-foreground placeholder:text-foreground-muted focus:border-primary focus:outline-none"
          />
        </div>
        <Select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
          options={[
            { value: "all", label: "All statuses" },
            { value: "scheduled", label: "Scheduled" },
            { value: "evaluating", label: "Evaluating" },
            { value: "completed", label: "Completed" },
            { value: "published", label: "Published" },
          ]}
        />
      </div>

      <DataTable
        data={filtered}
        columns={columns}
        getRowId={(row) => row.id}
        emptyTitle="No examinations found"
        emptyDescription="Adjust your filter or schedule a new examination."
      />

      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? "Edit Examination" : "Schedule Examination"}
        size="lg"
        footer={
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setFormOpen(false)}
            >
              Cancel
            </Button>
            <Button size="sm" type="submit" form="exam-form">
              {editing ? "Save changes" : "Create exam"}
            </Button>
          </>
        }
      >
        <form id="exam-form" onSubmit={handleSave} className="space-y-4">
          {formError ? <FormAlert variant="error">{formError}</FormAlert> : null}
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField id="exm-code" label="Exam code" required>
              <Input
                id="exm-code"
                value={form.code}
                onChange={(e) =>
                  setForm((p) => ({ ...p, code: e.target.value }))
                }
                placeholder="END-2026-CS602"
                required
              />
            </FormField>
            <FormField id="exm-date" label="Exam date" required>
              <Input
                id="exm-date"
                type="date"
                value={form.examDate}
                onChange={(e) =>
                  setForm((p) => ({ ...p, examDate: e.target.value }))
                }
                required
              />
            </FormField>
          </div>
          <FormField id="exm-title" label="Examination title" required>
            <Input
              id="exm-title"
              value={form.title}
              onChange={(e) =>
                setForm((p) => ({ ...p, title: e.target.value }))
              }
              placeholder="Distributed Computing Semester Final"
              required
            />
          </FormField>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField id="exm-subject" label="Subject">
              <Select
                id="exm-subject"
                value={form.subjectId}
                onChange={(e) =>
                  setForm((p) => ({ ...p, subjectId: e.target.value }))
                }
                options={subjects.map((s) => ({
                  value: s.id,
                  label: `${s.code} — ${s.name}`,
                }))}
              />
            </FormField>
            <FormField id="exm-dept" label="Department">
              <Select
                id="exm-dept"
                value={form.departmentId}
                onChange={(e) =>
                  setForm((p) => ({ ...p, departmentId: e.target.value }))
                }
                options={departments.map((d) => ({
                  value: d.id,
                  label: `${d.code} — ${d.name}`,
                }))}
              />
            </FormField>
            <FormField id="exm-duration" label="Duration (minutes)">
              <Input
                id="exm-duration"
                type="number"
                min={30}
                value={form.durationMinutes}
                onChange={(e) =>
                  setForm((p) => ({ ...p, durationMinutes: e.target.value }))
                }
              />
            </FormField>
            <FormField id="exm-max" label="Maximum marks">
              <Input
                id="exm-max"
                type="number"
                min={10}
                value={form.maxMarks}
                onChange={(e) =>
                  setForm((p) => ({ ...p, maxMarks: e.target.value }))
                }
              />
            </FormField>
            <FormField id="exm-total" label="Total scripts">
              <Input
                id="exm-total"
                type="number"
                min={0}
                value={form.totalScripts}
                onChange={(e) =>
                  setForm((p) => ({ ...p, totalScripts: e.target.value }))
                }
              />
            </FormField>
            <FormField id="exm-eval" label="Evaluated scripts">
              <Input
                id="exm-eval"
                type="number"
                min={0}
                value={form.evaluatedScripts}
                onChange={(e) =>
                  setForm((p) => ({ ...p, evaluatedScripts: e.target.value }))
                }
              />
            </FormField>
            <FormField id="exm-status" label="Lifecycle status">
              <Select
                id="exm-status"
                value={form.status}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    status: e.target.value as ExamLifecycleStatus,
                  }))
                }
                options={[
                  { value: "scheduled", label: "Scheduled" },
                  { value: "evaluating", label: "Evaluating" },
                  { value: "completed", label: "Completed" },
                  { value: "published", label: "Published" },
                ]}
              />
            </FormField>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={() => {
          if (deleting) deleteExam(deleting.id);
        }}
        title="Delete examination?"
        description={
          deleting
            ? `Are you sure you want to remove ${deleting.code} (${deleting.title})?`
            : ""
        }
        confirmLabel="Delete exam"
      />
    </div>
  );
}
