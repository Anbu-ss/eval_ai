import type { Metadata } from "next";
import { StudentResultsView } from "@/components/student/results-view";
import { requireRole } from "@/lib/auth/dal";

export const metadata: Metadata = {
  title: "My Results",
};

export default async function StudentResultsPage() {
  await requireRole(["student"], "/student/results");
  return <StudentResultsView />;
}
