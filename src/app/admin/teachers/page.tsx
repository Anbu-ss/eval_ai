import type { Metadata } from "next";
import { TeachersView } from "@/components/admin/teachers-view";
import { requireRole } from "@/lib/auth/dal";

export const metadata: Metadata = {
  title: "Teacher Management",
};

export default async function AdminTeachersPage() {
  await requireRole(["admin"], "/admin/teachers");
  return <TeachersView />;
}
