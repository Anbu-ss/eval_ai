import type { Metadata } from "next";
import { TeacherOverviewView } from "@/components/teacher/overview-view";
import { requireRole } from "@/lib/auth/dal";

export const metadata: Metadata = {
  title: "Teacher Workspace",
};

export default async function TeacherDashboardPage() {
  const { user } = await requireRole(["teacher"], "/teacher");
  return (
    <TeacherOverviewView
      teacherName={user.name}
      department={user.department}
    />
  );
}
