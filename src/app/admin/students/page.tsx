import type { Metadata } from "next";
import { StudentsView } from "@/components/admin/students-view";
import { requireRole } from "@/lib/auth/dal";

export const metadata: Metadata = {
  title: "Student Management",
};

export default async function AdminStudentsPage() {
  await requireRole(["admin"], "/admin/students");
  return <StudentsView />;
}
