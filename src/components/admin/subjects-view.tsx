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
import type { Subject } from "@/types/admin";

interface SubjectFormState {
  code: string;
  name: string;
  departmentId: string;
  semester: string;
  credits: string;
  teacherId: string;
  enrolledStudents: string;
  status: "active" | "inactive";
}

export function SubjectsView() {
  const {
    subjects,
    departments,
    teachers,
    addSubject,
    updateSubject,
    deleteSubject,
    getDepartmentCode,
    getTeacherName,
  } = useAdminStore();

  const defaultForm = (): SubjectFormState => ({
    code: "",
    name: "",
    departmentId: departments[0]?.id ?? "",
    semester: "1",
    credits: "3",
    teacherId: teachers[0]?.id ?? "",
    enrolledStudents: "0",
    status: "active",
  });

  const [search, setSearch] = useState("");
  const [deptFilter, setDeptFilter] = useState("all");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Subject | null>(null);
  const [form, setForm] = useState<SubjectFormState>(defaultForm);
  const [formError, setFormError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<Subject | null>(null);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return subjects.filter((subject) => {
      if (deptFilter !== "all" && subject.departmentId !== deptFilter) {
        return false;
      }
      if (!query) return true;
      return (
        subject.code.toLowerCase().includes(query) ||
        subject.name.toLowerCase().includes(query) ||
        getTeacherName(subject.teacherId).toLowerCase().includes(query)
      );
    });
  }, [subjects, search, deptFilter, getTeacherName]);

  function openAddModal() {
    setEditing(null);
    setForm(defaultForm());
    setFormError(null);
    setFormOpen(true);
  }

  function openEditModal(subject: Subject) {
    setEditing(subject);
    setForm({
      code: subject.code,
      name: subject.name,
      departmentId: subject.departmentId,
      semester: String(subject.semester),
      credits: String(subject.credits),
      teacherId: subject.teacherId,
      enrolledStudents: String(subject.enrolledStudents),
      status: subject.status,
    });
    setFormError(null);
    setFormOpen(true);
  }

  function handleSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.code.trim() || !form.name.trim()) {
      setFormError("Subject code and title are required.");
      return;
    }

    const payload = {
      code: form.code.trim().toUpperCase(),
      name: form.name.trim(),
      departmentId: form.departmentId,
      semester: Math.min(8, Math.max(1, Number(form.semester) || 1)),
      credits: Math.min(6, Math.max(1, Number(form.credits) || 3)),
      teacherId: form.teacherId,
      enrolledStudents: Math.max(0, Number(form.enrolledStudents) || 0),
      status: form.status,
    };

    if (editing) {
      updateSubject(editing.id, payload);
    } else {
      addSubject(payload);
    }
    setFormOpen(false);
  }

  const columns: DataTableColumn<Subject>[] = [
    {
      key: "code",
      header: "Code",
      cell: (row) => (
        <span className="font-mono text-xs font-semibold text-primary">
          {row.code}
        </span>
      ),
    },
    {
      key: "name",
      header: "Subject Title",
      cell: (row) => (
        <span className="font-medium text-foreground">{row.name}</span>
      ),
    },
    {
      key: "dept",
      header: "Department",
      cell: (row) => (
        <span className="text-sm text-foreground-secondary">
          {getDepartmentCode(row.departmentId)}
        </span>
      ),
    },
    {
      key: "semester",
      header: "Sem / Credits",
      cell: (row) => (
        <span className="text-xs text-foreground-secondary">
          Sem {row.semester} &middot; {row.credits} cr
        </span>
      ),
    },
    {
      key: "teacher",
      header: "Assigned Teacher",
      cell: (row) => (
        <span className="text-sm text-foreground-secondary">
          {getTeacherName(row.teacherId)}
        </span>
      ),
    },
    {
      key: "enrolled",
      header: "Students",
      cell: (row) => (
        <span className="font-mono text-xs text-foreground-secondary">
          {row.enrolledStudents}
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
            onClick={() => openEditModal(row)}
            aria-label={`Edit ${row.name}`}
            className="h-8 w-8 px-0"
          >
            <Pencil className="h-4 w-4" aria-hidden="true" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setDeleting(row)}
            aria-label={`Delete ${row.name}`}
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
        title="Subject Management"
        description="Maintain subject catalogs, credit structures, semesters, and assigned evaluators."
        actions={
          <Button onClick={openAddModal} size="sm">
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add subject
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
            placeholder="Search by subject code, title, or assigned teacher..."
            aria-label="Search subjects"
            className="h-9 w-full rounded-md border border-border-strong bg-surface pl-9 pr-3 text-sm text-foreground placeholder:text-foreground-muted focus:border-primary focus:outline-none"
          />
        </div>
        <Select
          aria-label="Filter by department"
          value={deptFilter}
          onChange={(event) => setDeptFilter(event.target.value)}
          options={[
            { value: "all", label: "All departments" },
            ...departments.map((d) => ({
              value: d.id,
              label: `${d.code} — ${d.name}`,
            })),
          ]}
        />
      </div>

      <DataTable
        data={filtered}
        columns={columns}
        getRowId={(row) => row.id}
        emptyTitle="No matching subjects"
        emptyDescription="Adjust your filter or add a new subject."
      />

      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? "Edit Subject" : "Add Subject"}
        size="md"
        footer={
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setFormOpen(false)}
            >
              Cancel
            </Button>
            <Button size="sm" type="submit" form="subject-form">
              {editing ? "Save changes" : "Add subject"}
            </Button>
          </>
        }
      >
        <form id="subject-form" onSubmit={handleSave} className="space-y-4">
          {formError ? <FormAlert variant="error">{formError}</FormAlert> : null}
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField id="sub-code" label="Subject code" required>
              <Input
                id="sub-code"
                value={form.code}
                onChange={(e) =>
                  setForm((p) => ({ ...p, code: e.target.value }))
                }
                placeholder="CS505"
                required
              />
            </FormField>
            <FormField id="sub-dept" label="Department" required>
              <Select
                id="sub-dept"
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
          </div>
          <FormField id="sub-name" label="Subject title" required>
            <Input
              id="sub-name"
              value={form.name}
              onChange={(e) =>
                setForm((p) => ({ ...p, name: e.target.value }))
              }
              placeholder="Operating Systems"
              required
            />
          </FormField>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField id="sub-teacher" label="Assigned teacher">
              <Select
                id="sub-teacher"
                value={form.teacherId}
                onChange={(e) =>
                  setForm((p) => ({ ...p, teacherId: e.target.value }))
                }
                options={teachers.map((t) => ({
                  value: t.id,
                  label: t.name,
                }))}
              />
            </FormField>
            <FormField id="sub-status" label="Status">
              <Select
                id="sub-status"
                value={form.status}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    status: e.target.value as "active" | "inactive",
                  }))
                }
                options={[
                  { value: "active", label: "Active" },
                  { value: "inactive", label: "Inactive" },
                ]}
              />
            </FormField>
            <FormField id="sub-sem" label="Semester (1–8)">
              <Input
                id="sub-sem"
                type="number"
                min={1}
                max={8}
                value={form.semester}
                onChange={(e) =>
                  setForm((p) => ({ ...p, semester: e.target.value }))
                }
              />
            </FormField>
            <FormField id="sub-credits" label="Credits">
              <Input
                id="sub-credits"
                type="number"
                min={1}
                max={6}
                value={form.credits}
                onChange={(e) =>
                  setForm((p) => ({ ...p, credits: e.target.value }))
                }
              />
            </FormField>
            <FormField id="sub-enrolled" label="Enrolled students">
              <Input
                id="sub-enrolled"
                type="number"
                min={0}
                value={form.enrolledStudents}
                onChange={(e) =>
                  setForm((p) => ({ ...p, enrolledStudents: e.target.value }))
                }
              />
            </FormField>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={() => {
          if (deleting) deleteSubject(deleting.id);
        }}
        title="Delete subject?"
        description={
          deleting
            ? `Are you sure you want to remove ${deleting.code} — ${deleting.name}?`
            : ""
        }
        confirmLabel="Delete subject"
      />
    </div>
  );
}
