import type { Metadata } from "next";
import { StudentSubmissionsView } from "@/components/student/submissions-view";
import { requireRole } from "@/lib/auth/dal";

export const metadata: Metadata = {
  title: "Submission History",
};

export default async function StudentSubmissionsPage() {
  await requireRole(["student"], "/student/submissions");
  return <StudentSubmissionsView />;
}
