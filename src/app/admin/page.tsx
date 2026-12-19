import type { Metadata } from "next";
import { AdminOverviewView } from "@/components/admin/overview-view";
import { isDatabaseConfigured } from "@/config/env";
import { requireRole } from "@/lib/auth/dal";

export const metadata: Metadata = {
  title: "Admin Dashboard",
};

export default async function AdminDashboardPage() {
  const { user } = await requireRole(["admin"], "/admin");
  const dbConfigured = isDatabaseConfigured();

  return (
    <AdminOverviewView adminName={user.name} dbConfigured={dbConfigured} />
  );
}
