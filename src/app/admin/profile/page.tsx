import type { Metadata } from "next";
import { ProfileView } from "@/components/auth";
import { requireRole } from "@/lib/auth/dal";

export const metadata: Metadata = {
  title: "Admin Profile",
};

export default async function AdminProfilePage() {
  const { user, session } = await requireRole(["admin"], "/admin/profile");
  return <ProfileView user={user} session={session} />;
}
