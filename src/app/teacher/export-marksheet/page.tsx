import type { Metadata } from "next";
import { ExportMarksheetView } from "@/components/teacher/export-marksheet-view";
import { requireRole } from "@/lib/auth/dal";

export const metadata: Metadata = {
  title: "Export Marksheet",
};

export default async function ExportMarksheetPage() {
  await requireRole(["teacher"], "/teacher/export-marksheet");
  return <ExportMarksheetView />;
}
