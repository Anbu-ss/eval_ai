import type { Metadata } from "next";
import { SubmissionsView } from "@/components/teacher/submissions-view";
import { requireRole } from "@/lib/auth/dal";

export const metadata: Metadata = {
  title: "Student Submissions",
};

export default async function SubmissionsPage() {
  await requireRole(["teacher"], "/teacher/submissions");
  return <SubmissionsView />;
}
