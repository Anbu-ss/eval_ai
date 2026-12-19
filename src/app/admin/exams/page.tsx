import type { Metadata } from "next";
import { ExamsView } from "@/components/admin/exams-view";
import { requireRole } from "@/lib/auth/dal";

export const metadata: Metadata = {
  title: "Exam Management",
};

export default async function AdminExamsPage() {
  await requireRole(["admin"], "/admin/exams");
  return <ExamsView />;
}
