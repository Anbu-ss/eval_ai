import type { Metadata } from "next";
import { PublishResultsView } from "@/components/teacher/publish-results-view";
import { requireRole } from "@/lib/auth/dal";

export const metadata: Metadata = {
  title: "Publish Results",
};

export default async function PublishResultsPage() {
  await requireRole(["teacher"], "/teacher/publish-results");
  return <PublishResultsView />;
}
