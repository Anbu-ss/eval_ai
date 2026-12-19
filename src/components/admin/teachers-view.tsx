"use client";

import { useMemo, useState } from "react";
import {
  BookOpen,
  Eye,
  Mail,
  Pencil,
  Phone,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import { useAdminStore } from "@/components/admin/admin-store";
import { FormAlert, FormField } from "@/components/forms";
import { PageHeader } from "@/components/layout/page-header";
import {
  Badge,
  Button,
  ConfirmDialog,
  DataTable,
  Input,
  Modal,
  Select,
  StatusBadge,
  type DataTableColumn,
} from "@/components/ui";
import type { RecordStatus, Teacher } from "@/types/admin";

interface TeacherFormState {
  employeeId: string;
  name: string;
  email: string;
  phone: string;
  departmentId: string;
  designation: string;
  specialization: string;
  status: RecordStatus;
}

const emptyTeacherForm = (defaultDeptId: string): TeacherFormState => ({
  employeeId: "",
  name: "",
  email: "",
  phone: "",
  departmentId: defaultDeptId,
  designation: "Assistant Professor",
  specialization: "",
  status: "active",
});

export function TeachersView() {
  const {
    teachers,
    departments,
    addTeacher,
    updateTeacher,
    deleteTeacher,
    getDepartmentName,
    getDepartmentCode,
  } = useAdminStore();

  const [search, setSearch] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Teacher | null>(null);
  const [form, setForm] = useState<TeacherFormState>(
    emptyTeacherForm(departments[0]?.id ?? "")
  );
  const [formError, setFormError] = useState<string | null>(null);

  const [viewing, setViewing] = useState<Teacher | null>(null);
  const [deleting, setDeleting] = useState<Teacher | null>(null);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return teachers.filter((teacher) => {
      if (
        departmentFilter !== "all" &&
        teacher.departmentId !== departmentFilter
      ) {
        return false;
      }
      if (statusFilter !== "all" && teacher.status !== statusFilter) {
        return false;
      }
      if (!query) return true;
      return (
        teacher.name.toLowerCase().includes(query) ||
        teacher.email.toLowerCase().includes(query) ||
        teacher.employeeId.toLowerCase().includes(query) ||
        teacher.specialization.toLowerCase().includes(query)
      );
    });
  }, [teachers, search, departmentFilter, statusFilter]);

  function openAddModal() {
    setEditing(null);
    setForm(emptyTeacherForm(departments[0]?.id ?? ""));
    setFormError(null);
    setFormOpen(true);
  }

  function openEditModal(teacher: Teacher) {
    setEditing(teacher);
    setForm({
      employeeId: teacher.employeeId,
      name: teacher.name,
      email: teacher.email,
      phone: teacher.phone,
      departmentId: teacher.departmentId,
      designation: teacher.designation,
      specialization: teacher.specialization,
      status: teacher.status,
    });
    setFormError(null);
    setFormOpen(true);
  }

  function handleSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.employeeId.trim() || !form.name.trim() || !form.email.trim()) {
      setFormError("Employee ID, full name, and email address are required.");
      return;
    }

    if (editing) {
      updateTeacher(editing.id, {
        employeeId: form.employeeId.trim(),
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        departmentId: form.departmentId,
        designation: form.designation.trim() || "Assistant Professor",
        specialization: form.specialization.trim(),
        status: form.status,
      });
    } else {
      addTeacher({
        employeeId: form.employeeId.trim().toUpperCase(),
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim() || "—",
        departmentId: form.departmentId,
        designation: form.designation.trim() || "Assistant Professor",
        specialization: form.specialization.trim() || "General Studies",
        joinedDate: new Date().toISOString().slice(0, 10),
        assignedSubjects: [],
        scriptsEvaluated: 0,
        status: form.status,
      });
    }

    setFormOpen(false);
  }

  const columns: DataTableColumn<Teacher>[] = [
    {
      key: "teacher",
      header: "Teacher",
      cell: (row) => (
        <div className="min-w-0">
          <p className="font-medium text-foreground">{row.name}</p>
          <p className="text-xs text-foreground-muted">{row.email}</p>
        </div>
      ),
    },
    {
      key: "employeeId",
      header: "Faculty ID",
      cell: (row) => (
        <span className="font-mono text-xs text-foreground-secondary">
          {row.employeeId}
        </span>
      ),
    },
    {
      key: "department",
      header: "Department",
      cell: (row) => (
        <span className="text-sm text-foreground-secondary">
          {getDepartmentCode(row.departmentId)}
        </span>
      ),
    },
    {
      key: "designation",
      header: "Designation",
      cell: (row) => (
        <span className="text-xs text-foreground-secondary">
          {row.designation}
        </span>
      ),
    },
    {
      key: "scripts",
      header: "Scripts",
      cell: (row) => (
        <span className="font-mono text-xs text-foreground-secondary">
          {row.scriptsEvaluated}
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
            aria-label={`View ${row.name}`}
            className="h-8 w-8 px-0"
          >
            <Eye className="h-4 w-4" aria-hidden="true" />
          </Button>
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
        title="Teacher Management"
        description="Add, update, search, filter, and inspect faculty accounts and evaluation assignments."
        actions={
          <Button onClick={openAddModal} size="sm">
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add teacher
          </Button>
        }
      />

      {/* Search & Filters */}
      <div className="grid gap-3 rounded-lg border border-border bg-surface p-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative sm:col-span-2">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground-muted"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by name, faculty ID, email, or specialization..."
            aria-label="Search teachers"
            className="h-9 w-full rounded-md border border-border-strong bg-surface pl-9 pr-3 text-sm text-foreground placeholder:text-foreground-muted focus:border-primary focus:outline-none"
          />
        </div>
        <Select
          aria-label="Filter by department"
          value={departmentFilter}
          onChange={(event) => setDepartmentFilter(event.target.value)}
          options={[
            { value: "all", label: "All departments" },
            ...departments.map((dept) => ({
              value: dept.id,
              label: `${dept.code} — ${dept.name}`,
            })),
          ]}
        />
        <Select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
          options={[
            { value: "all", label: "All statuses" },
            { value: "active", label: "Active" },
            { value: "on_leave", label: "On Leave" },
            { value: "inactive", label: "Inactive" },
          ]}
        />
      </div>

      <DataTable
        data={filtered}
        columns={columns}
        getRowId={(row) => row.id}
        emptyTitle="No matching teachers"
        emptyDescription="Adjust your filters or add a new teacher account."
      />

      {/* Add / Edit Teacher Modal */}
      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? "Edit Teacher" : "Add Teacher"}
        description={
          editing
            ? "Update faculty profile, department assignment, or status."
            : "Create a new faculty profile in the EvalAI directory."
        }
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
            <Button size="sm" type="submit" form="teacher-form">
              {editing ? "Save changes" : "Add teacher"}
            </Button>
          </>
        }
      >
        <form id="teacher-form" onSubmit={handleSave} className="space-y-4">
          {formError ? (
            <FormAlert variant="error">{formError}</FormAlert>
          ) : null}

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField id="tch-id" label="Faculty / Employee ID" required>
              <Input
                id="tch-id"
                value={form.employeeId}
                onChange={(e) =>
                  setForm((p) => ({ ...p, employeeId: e.target.value }))
                }
                placeholder="FAC-2301"
                required
              />
            </FormField>
            <FormField id="tch-name" label="Full name" required>
              <Input
                id="tch-name"
                value={form.name}
                onChange={(e) =>
                  setForm((p) => ({ ...p, name: e.target.value }))
                }
                placeholder="Dr. Kavya Raman"
                required
              />
            </FormField>
            <FormField id="tch-email" label="Email address" required>
              <Input
                id="tch-email"
                type="email"
                value={form.email}
                onChange={(e) =>
                  setForm((p) => ({ ...p, email: e.target.value }))
                }
                placeholder="faculty@evalai.edu"
                required
              />
            </FormField>
            <FormField id="tch-phone" label="Phone number">
              <Input
                id="tch-phone"
                value={form.phone}
                onChange={(e) =>
                  setForm((p) => ({ ...p, phone: e.target.value }))
                }
                placeholder="+91 98400 00000"
              />
            </FormField>
            <FormField id="tch-dept" label="Department" required>
              <Select
                id="tch-dept"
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
            <FormField id="tch-desig" label="Designation">
              <Input
                id="tch-desig"
                value={form.designation}
                onChange={(e) =>
                  setForm((p) => ({ ...p, designation: e.target.value }))
                }
                placeholder="Associate Professor"
              />
            </FormField>
            <FormField id="tch-spec" label="Specialization">
              <Input
                id="tch-spec"
                value={form.specialization}
                onChange={(e) =>
                  setForm((p) => ({ ...p, specialization: e.target.value }))
                }
                placeholder="Data Structures & AI"
              />
            </FormField>
            <FormField id="tch-status" label="Status">
              <Select
                id="tch-status"
                value={form.status}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    status: e.target.value as RecordStatus,
                  }))
                }
                options={[
                  { value: "active", label: "Active" },
                  { value: "on_leave", label: "On Leave" },
                  { value: "inactive", label: "Inactive" },
                ]}
              />
            </FormField>
          </div>
        </form>
      </Modal>

      {/* View Teacher Details Modal */}
      <Modal
        open={Boolean(viewing)}
        onClose={() => setViewing(null)}
        title="Teacher Details"
        description={viewing ? `Faculty ID: ${viewing.employeeId}` : undefined}
        size="md"
        footer={
          viewing ? (
            <>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  const current = viewing;
                  setViewing(null);
                  openEditModal(current);
                }}
              >
                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                Edit profile
              </Button>
              <Button size="sm" onClick={() => setViewing(null)}>
                Close
              </Button>
            </>
          ) : null
        }
      >
        {viewing ? (
          <div className="space-y-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-base font-semibold text-foreground">
                  {viewing.name}
                </h3>
                <p className="text-xs text-foreground-secondary">
                  {viewing.designation} &middot;{" "}
                  {getDepartmentName(viewing.departmentId)}
                </p>
              </div>
              <StatusBadge status={viewing.status} />
            </div>

            <dl className="grid gap-3 border-t border-border pt-4 text-xs sm:grid-cols-2">
              <div className="rounded-md border border-border bg-background p-3">
                <dt className="flex items-center gap-1.5 text-foreground-muted">
                  <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                  Email
                </dt>
                <dd className="mt-1 font-medium text-foreground">
                  {viewing.email}
                </dd>
              </div>
              <div className="rounded-md border border-border bg-background p-3">
                <dt className="flex items-center gap-1.5 text-foreground-muted">
                  <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                  Phone
                </dt>
                <dd className="mt-1 font-medium text-foreground">
                  {viewing.phone}
                </dd>
              </div>
              <div className="rounded-md border border-border bg-background p-3">
                <dt className="text-foreground-muted">Specialization</dt>
                <dd className="mt-1 font-medium text-foreground">
                  {viewing.specialization}
                </dd>
              </div>
              <div className="rounded-md border border-border bg-background p-3">
                <dt className="text-foreground-muted">Joined Date</dt>
                <dd className="mt-1 font-mono font-medium text-foreground">
                  {viewing.joinedDate}
                </dd>
              </div>
              <div className="rounded-md border border-border bg-background p-3 sm:col-span-2">
                <dt className="flex items-center gap-1.5 text-foreground-muted">
                  <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                  Assigned Subjects &amp; Evaluation Count
                </dt>
                <dd className="mt-2 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-1.5">
                    {viewing.assignedSubjects.length > 0 ? (
                      viewing.assignedSubjects.map((code) => (
                        <Badge key={code} variant="primary">
                          {code}
                        </Badge>
                      ))
                    ) : (
                      <span className="text-foreground-muted">
                        No subjects assigned yet
                      </span>
                    )}
                  </div>
                  <span className="font-mono text-xs text-foreground-secondary">
                    {viewing.scriptsEvaluated} scripts evaluated
                  </span>
                </dd>
              </div>
            </dl>
          </div>
        ) : null}
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={() => {
          if (deleting) deleteTeacher(deleting.id);
        }}
        title="Delete teacher record?"
        description={
          deleting
            ? `Are you sure you want to remove ${deleting.name} (${deleting.employeeId}) from the sample directory? This action updates the local UI state.`
            : ""
        }
        confirmLabel="Delete teacher"
      />
    </div>
  );
}
