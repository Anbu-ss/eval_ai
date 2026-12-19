import type { Metadata } from "next";
import { ReportsView } from "@/components/admin/reports-view";
import { requireRole } from "@/lib/auth/dal";

export const metadata: Metadata = {
  title: "Reports & Analytics",
};

export default async function AdminReportsPage() {
  await requireRole(["admin"], "/admin/reports");
  return <ReportsView />;
}
