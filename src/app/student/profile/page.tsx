import type { Metadata } from "next";
import { ProfileView } from "@/components/auth";
import { requireRole } from "@/lib/auth/dal";

export const metadata: Metadata = {
  title: "Student Profile",
};

export default async function StudentProfilePage() {
  const { user, session } = await requireRole(["student"], "/student/profile");
  return <ProfileView user={user} session={session} />;
}
