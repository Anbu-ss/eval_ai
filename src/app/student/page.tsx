import type { Metadata } from "next";
import { StudentOverviewView } from "@/components/student/overview-view";
import { requireRole } from "@/lib/auth/dal";

export const metadata: Metadata = {
  title: "Student Dashboard",
};

export default async function StudentDashboardPage() {
  await requireRole(["student"], "/student");
  return <StudentOverviewView />;
}
