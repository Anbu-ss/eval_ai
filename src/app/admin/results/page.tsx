import type { Metadata } from "next";
import { ResultsView } from "@/components/admin/results-view";
import { requireRole } from "@/lib/auth/dal";

export const metadata: Metadata = {
  title: "Result Management",
};

export default async function AdminResultsPage() {
  await requireRole(["admin"], "/admin/results");
  return <ResultsView />;
}
