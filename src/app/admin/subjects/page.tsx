import type { Metadata } from "next";
import { SubjectsView } from "@/components/admin/subjects-view";
import { requireRole } from "@/lib/auth/dal";

export const metadata: Metadata = {
  title: "Subject Management",
};

export default async function AdminSubjectsPage() {
  await requireRole(["admin"], "/admin/subjects");
  return <SubjectsView />;
}
