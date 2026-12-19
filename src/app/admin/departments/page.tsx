import type { Metadata } from "next";
import { DepartmentsView } from "@/components/admin/departments-view";
import { requireRole } from "@/lib/auth/dal";

export const metadata: Metadata = {
  title: "Department Management",
};

export default async function AdminDepartmentsPage() {
  await requireRole(["admin"], "/admin/departments");
  return <DepartmentsView />;
}
