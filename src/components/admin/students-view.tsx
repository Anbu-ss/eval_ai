"use client";

import { useMemo, useState } from "react";
import { Eye, Mail, Pencil, Phone, Plus, Search, Trash2 } from "lucide-react";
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
import type { Student, StudentStatus } from "@/types/admin";

interface StudentFormState {
  registerNumber: string;
  name: string;
  email: string;
  phone: string;
  departmentId: string;
  year: "1" | "2" | "3" | "4";
  semester: string;
  section: "A" | "B" | "C";
  cgpa: string;
  status: StudentStatus;
}

const emptyStudentForm = (defaultDeptId: string): StudentFormState => ({
  registerNumber: "",
  name: "",
  email: "",
  phone: "",
  departmentId: defaultDeptId,
  year: "1",
  semester: "1",
  section: "A",
  cgpa: "0.00",
  status: "active",
});

export function StudentsView() {
  const {
    students,
    departments,
    addStudent,
    updateStudent,
    deleteStudent,
    getDepartmentCode,
    getDepartmentName,
  } = useAdminStore();

  const [search, setSearch] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("all");
  const [yearFilter, setYearFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Student | null>(null);
  const [form, setForm] = useState<StudentFormState>(
    emptyStudentForm(departments[0]?.id ?? "")
  );
  const [formError, setFormError] = useState<string | null>(null);

  const [viewing, setViewing] = useState<Student | null>(null);
  const [deleting, setDeleting] = useState<Student | null>(null);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return students.filter((student) => {
      if (
        departmentFilter !== "all" &&
        student.departmentId !== departmentFilter
      ) {
        return false;
      }
      if (yearFilter !== "all" && String(student.year) !== yearFilter) {
        return false;
      }
      if (statusFilter !== "all" && student.status !== statusFilter) {
        return false;
      }
      if (!query) return true;
      return (
        student.registerNumber.toLowerCase().includes(query) ||
        student.name.toLowerCase().includes(query) ||
        student.email.toLowerCase().includes(query)
      );
    });
  }, [students, search, departmentFilter, yearFilter, statusFilter]);

  function openAddModal() {
    setEditing(null);
    setForm(emptyStudentForm(departments[0]?.id ?? ""));
    setFormError(null);
    setFormOpen(true);
  }

  function openEditModal(student: Student) {
    setEditing(student);
    setForm({
      registerNumber: student.registerNumber,
      name: student.name,
      email: student.email,
      phone: student.phone,
      departmentId: student.departmentId,
      year: String(student.year) as StudentFormState["year"],
      semester: String(student.semester),
      section: student.section,
      cgpa: student.cgpa.toFixed(2),
      status: student.status,
    });
    setFormError(null);
    setFormOpen(true);
  }

  function handleSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.registerNumber.trim() || !form.name.trim() || !form.email.trim()) {
      setFormError("Register number, full name, and email address are required.");
      return;
    }

    const parsedYear = Number(form.year) as 1 | 2 | 3 | 4;
    const parsedSemester = Math.min(8, Math.max(1, Number(form.semester) || 1));
    const parsedCgpa = Math.min(10, Math.max(0, Number(form.cgpa) || 0));

    if (editing) {
      updateStudent(editing.id, {
        registerNumber: form.registerNumber.trim().toUpperCase(),
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        departmentId: form.departmentId,
        year: parsedYear,
        semester: parsedSemester,
        section: form.section,
        cgpa: parsedCgpa,
        status: form.status,
      });
    } else {
      addStudent({
        registerNumber: form.registerNumber.trim().toUpperCase(),
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim() || "—",
        departmentId: form.departmentId,
        year: parsedYear,
        semester: parsedSemester,
        section: form.section,
        cgpa: parsedCgpa,
        enrolledDate: new Date().toISOString().slice(0, 10),
        status: form.status,
      });
    }

    setFormOpen(false);
  }

  const columns: DataTableColumn<Student>[] = [
    {
      key: "registerNumber",
      header: "Register No.",
      cell: (row) => (
        <span className="font-mono text-xs font-medium text-foreground">
          {row.registerNumber}
        </span>
      ),
    },
    {
      key: "student",
      header: "Student",
      cell: (row) => (
        <div>
          <p className="font-medium text-foreground">{row.name}</p>
          <p className="text-xs text-foreground-muted">{row.email}</p>
        </div>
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
      key: "year",
      header: "Year / Sem",
      cell: (row) => (
        <span className="text-xs text-foreground-secondary">
          Year {row.year} &middot; Sem {row.semester} ({row.section})
        </span>
      ),
    },
    {
      key: "cgpa",
      header: "CGPA",
      cell: (row) => (
        <span className="font-mono text-xs text-foreground">
          {row.cgpa.toFixed(2)}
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
        title="Student Management"
        description="Manage student enrollment records, register numbers, department assignments, and academic years."
        actions={
          <Button onClick={openAddModal} size="sm">
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add student
          </Button>
        }
      />

      {/* Search & Filters */}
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
            placeholder="Search by register number, name, or email..."
            aria-label="Search students"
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
          aria-label="Filter by year"
          value={yearFilter}
          onChange={(event) => setYearFilter(event.target.value)}
          options={[
            { value: "all", label: "All years" },
            { value: "1", label: "Year 1" },
            { value: "2", label: "Year 2" },
            { value: "3", label: "Year 3" },
            { value: "4", label: "Year 4" },
          ]}
        />
        <Select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
          options={[
            { value: "all", label: "All statuses" },
            { value: "active", label: "Active" },
            { value: "graduated", label: "Graduated" },
            { value: "inactive", label: "Inactive" },
          ]}
        />
      </div>

      <DataTable
        data={filtered}
        columns={columns}
        getRowId={(row) => row.id}
        emptyTitle="No matching students"
        emptyDescription="Adjust your search or filter criteria, or add a new student."
      />

      {/* Add / Edit Student Modal */}
      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? "Edit Student" : "Add Student"}
        description={
          editing
            ? "Update student register number, department, year, or academic status."
            : "Enroll a new student into the EvalAI directory."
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
            <Button size="sm" type="submit" form="student-form">
              {editing ? "Save changes" : "Add student"}
            </Button>
          </>
        }
      >
        <form id="student-form" onSubmit={handleSave} className="space-y-4">
          {formError ? (
            <FormAlert variant="error">{formError}</FormAlert>
          ) : null}

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField id="stu-reg" label="Register number" required>
              <Input
                id="stu-reg"
                value={form.registerNumber}
                onChange={(e) =>
                  setForm((p) => ({ ...p, registerNumber: e.target.value }))
                }
                placeholder="24CSE045"
                required
              />
            </FormField>
            <FormField id="stu-name" label="Full name" required>
              <Input
                id="stu-name"
                value={form.name}
                onChange={(e) =>
                  setForm((p) => ({ ...p, name: e.target.value }))
                }
                placeholder="Vikram Sundar"
                required
              />
            </FormField>
            <FormField id="stu-email" label="Email address" required>
              <Input
                id="stu-email"
                type="email"
                value={form.email}
                onChange={(e) =>
                  setForm((p) => ({ ...p, email: e.target.value }))
                }
                placeholder="student@student.evalai.edu"
                required
              />
            </FormField>
            <FormField id="stu-phone" label="Phone number">
              <Input
                id="stu-phone"
                value={form.phone}
                onChange={(e) =>
                  setForm((p) => ({ ...p, phone: e.target.value }))
                }
                placeholder="+91 90001 00000"
              />
            </FormField>
            <FormField id="stu-dept" label="Department" required>
              <Select
                id="stu-dept"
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
            <FormField id="stu-year" label="Academic year" required>
              <Select
                id="stu-year"
                value={form.year}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    year: e.target.value as StudentFormState["year"],
                  }))
                }
                options={[
                  { value: "1", label: "Year 1" },
                  { value: "2", label: "Year 2" },
                  { value: "3", label: "Year 3" },
                  { value: "4", label: "Year 4" },
                ]}
              />
            </FormField>
            <FormField id="stu-sem" label="Semester (1–8)">
              <Input
                id="stu-sem"
                type="number"
                min={1}
                max={8}
                value={form.semester}
                onChange={(e) =>
                  setForm((p) => ({ ...p, semester: e.target.value }))
                }
              />
            </FormField>
            <FormField id="stu-section" label="Section">
              <Select
                id="stu-section"
                value={form.section}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    section: e.target.value as StudentFormState["section"],
                  }))
                }
                options={[
                  { value: "A", label: "Section A" },
                  { value: "B", label: "Section B" },
                  { value: "C", label: "Section C" },
                ]}
              />
            </FormField>
            <FormField id="stu-cgpa" label="CGPA (0–10)">
              <Input
                id="stu-cgpa"
                type="number"
                step="0.01"
                min={0}
                max={10}
                value={form.cgpa}
                onChange={(e) =>
                  setForm((p) => ({ ...p, cgpa: e.target.value }))
                }
              />
            </FormField>
            <FormField id="stu-status" label="Status">
              <Select
                id="stu-status"
                value={form.status}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    status: e.target.value as StudentStatus,
                  }))
                }
                options={[
                  { value: "active", label: "Active" },
                  { value: "graduated", label: "Graduated" },
                  { value: "inactive", label: "Inactive" },
                ]}
              />
            </FormField>
          </div>
        </form>
      </Modal>

      {/* View Student Details Modal */}
      <Modal
        open={Boolean(viewing)}
        onClose={() => setViewing(null)}
        title="Student Details"
        description={
          viewing ? `Register Number: ${viewing.registerNumber}` : undefined
        }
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
                Edit record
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
                  {getDepartmentName(viewing.departmentId)}
                </p>
              </div>
              <StatusBadge status={viewing.status} />
            </div>

            <div className="flex flex-wrap gap-2">
              <Badge variant="neutral">Year {viewing.year}</Badge>
              <Badge variant="neutral">Semester {viewing.semester}</Badge>
              <Badge variant="neutral">Section {viewing.section}</Badge>
              <Badge variant="primary">CGPA {viewing.cgpa.toFixed(2)}</Badge>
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
                <dt className="text-foreground-muted">Register Number</dt>
                <dd className="mt-1 font-mono font-medium text-foreground">
                  {viewing.registerNumber}
                </dd>
              </div>
              <div className="rounded-md border border-border bg-background p-3">
                <dt className="text-foreground-muted">Enrolled Date</dt>
                <dd className="mt-1 font-mono font-medium text-foreground">
                  {viewing.enrolledDate}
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
          if (deleting) deleteStudent(deleting.id);
        }}
        title="Delete student record?"
        description={
          deleting
            ? `Are you sure you want to remove ${deleting.name} (${deleting.registerNumber}) from the sample directory?`
            : ""
        }
        confirmLabel="Delete student"
      />
    </div>
  );
}
