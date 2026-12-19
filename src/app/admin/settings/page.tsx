import type { Metadata } from "next";
import { SettingsView } from "@/components/admin/settings-view";
import { isDatabaseConfigured } from "@/config/env";
import { requireRole } from "@/lib/auth/dal";

export const metadata: Metadata = {
  title: "System Settings",
};

export default async function AdminSettingsPage() {
  await requireRole(["admin"], "/admin/settings");
  return <SettingsView dbConfigured={isDatabaseConfigured()} />;
}
