import type { Metadata } from "next";
import { ProfileView } from "@/components/auth";
import { requireRole } from "@/lib/auth/dal";

export const metadata: Metadata = {
  title: "Teacher Profile",
};

export default async function TeacherProfilePage() {
  const { user, session } = await requireRole(["teacher"], "/teacher/profile");
  return <ProfileView user={user} session={session} />;
}
