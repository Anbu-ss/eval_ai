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
import type { Department } from "@/types/admin";

interface DepartmentFormState {
  code: string;
  name: string;
  headOfDepartment: string;
  email: string;
  building: string;
  establishedYear: string;
  status: "active" | "inactive";
}

const emptyForm: DepartmentFormState = {
  code: "",
  name: "",
  headOfDepartment: "",
  email: "",
  building: "",
  establishedYear: String(new Date().getFullYear()),
  status: "active",
};

export function DepartmentsView() {
  const {
    departments,
    teachers,
    students,
    addDepartment,
    updateDepartment,
    deleteDepartment,
  } = useAdminStore();

  const [search, setSearch] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Department | null>(null);
  const [form, setForm] = useState<DepartmentFormState>(emptyForm);
  const [formError, setFormError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<Department | null>(null);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return departments;
    return departments.filter(
      (dept) =>
        dept.code.toLowerCase().includes(query) ||
        dept.name.toLowerCase().includes(query) ||
        dept.headOfDepartment.toLowerCase().includes(query) ||
        dept.building.toLowerCase().includes(query)
    );
  }, [departments, search]);

  function openAddModal() {
    setEditing(null);
    setForm(emptyForm);
    setFormError(null);
    setFormOpen(true);
  }

  function openEditModal(dept: Department) {
    setEditing(dept);
    setForm({
      code: dept.code,
      name: dept.name,
      headOfDepartment: dept.headOfDepartment,
      email: dept.email,
      building: dept.building,
      establishedYear: String(dept.establishedYear),
      status: dept.status,
    });
    setFormError(null);
    setFormOpen(true);
  }

  function handleSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.code.trim() || !form.name.trim()) {
      setFormError("Department code and name are required.");
      return;
    }

    const payload = {
      code: form.code.trim().toUpperCase(),
      name: form.name.trim(),
      headOfDepartment: form.headOfDepartment.trim() || "TBD",
      email: form.email.trim() || "department@evalai.edu",
      building: form.building.trim() || "Main Block",
      establishedYear: Number(form.establishedYear) || 2020,
      status: form.status,
    };

    if (editing) {
      updateDepartment(editing.id, payload);
    } else {
      addDepartment(payload);
    }
    setFormOpen(false);
  }

  const columns: DataTableColumn<Department>[] = [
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
      header: "Department",
      cell: (row) => (
        <div>
          <p className="font-medium text-foreground">{row.name}</p>
          <p className="text-xs text-foreground-muted">{row.email}</p>
        </div>
      ),
    },
    {
      key: "hod",
      header: "Head of Dept.",
      cell: (row) => (
        <span className="text-sm text-foreground-secondary">
          {row.headOfDepartment}
        </span>
      ),
    },
    {
      key: "counts",
      header: "Faculty / Students",
      cell: (row) => {
        const facultyCount = teachers.filter(
          (t) => t.departmentId === row.id
        ).length;
        const studentCount = students.filter(
          (s) => s.departmentId === row.id
        ).length;
        return (
          <span className="font-mono text-xs text-foreground-secondary">
            {facultyCount} / {studentCount}
          </span>
        );
      },
    },
    {
      key: "building",
      header: "Location",
      cell: (row) => (
        <span className="text-xs text-foreground-secondary">
          {row.building}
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
        title="Department Management"
        description="Manage academic departments, department heads, locations, and enrollment counts."
        actions={
          <Button onClick={openAddModal} size="sm">
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add department
          </Button>
        }
      />

      <div className="rounded-lg border border-border bg-surface p-4">
        <div className="relative max-w-md">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground-muted"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search departments by code, name, or HOD..."
            aria-label="Search departments"
            className="h-9 w-full rounded-md border border-border-strong bg-surface pl-9 pr-3 text-sm text-foreground placeholder:text-foreground-muted focus:border-primary focus:outline-none"
          />
        </div>
      </div>

      <DataTable
        data={filtered}
        columns={columns}
        getRowId={(row) => row.id}
        emptyTitle="No departments found"
        emptyDescription="Create a department to organize faculty, students, and subjects."
      />

      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? "Edit Department" : "Add Department"}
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
            <Button size="sm" type="submit" form="department-form">
              {editing ? "Save changes" : "Create department"}
            </Button>
          </>
        }
      >
        <form id="department-form" onSubmit={handleSave} className="space-y-4">
          {formError ? <FormAlert variant="error">{formError}</FormAlert> : null}
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField id="dept-code" label="Department code" required>
              <Input
                id="dept-code"
                value={form.code}
                onChange={(e) =>
                  setForm((p) => ({ ...p, code: e.target.value }))
                }
                placeholder="EEE"
                required
              />
            </FormField>
            <FormField id="dept-year" label="Established year">
              <Input
                id="dept-year"
                type="number"
                min={1950}
                max={2100}
                value={form.establishedYear}
                onChange={(e) =>
                  setForm((p) => ({ ...p, establishedYear: e.target.value }))
                }
              />
            </FormField>
          </div>
          <FormField id="dept-name" label="Department name" required>
            <Input
              id="dept-name"
              value={form.name}
              onChange={(e) =>
                setForm((p) => ({ ...p, name: e.target.value }))
              }
              placeholder="Electrical & Electronics Engineering"
              required
            />
          </FormField>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField id="dept-hod" label="Head of Department">
              <Input
                id="dept-hod"
                value={form.headOfDepartment}
                onChange={(e) =>
                  setForm((p) => ({ ...p, headOfDepartment: e.target.value }))
                }
                placeholder="Dr. Suresh Babu"
              />
            </FormField>
            <FormField id="dept-email" label="Department email">
              <Input
                id="dept-email"
                type="email"
                value={form.email}
                onChange={(e) =>
                  setForm((p) => ({ ...p, email: e.target.value }))
                }
                placeholder="eee.hod@evalai.edu"
              />
            </FormField>
            <FormField id="dept-building" label="Building / Block">
              <Input
                id="dept-building"
                value={form.building}
                onChange={(e) =>
                  setForm((p) => ({ ...p, building: e.target.value }))
                }
                placeholder="Academic Block D"
              />
            </FormField>
            <FormField id="dept-status" label="Status">
              <Select
                id="dept-status"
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
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={() => {
          if (deleting) deleteDepartment(deleting.id);
        }}
        title="Delete department?"
        description={
          deleting
            ? `Remove ${deleting.code} — ${deleting.name}? Existing cross-references will appear as unassigned.`
            : ""
        }
        confirmLabel="Delete department"
      />
    </div>
  );
}
