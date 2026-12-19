import type { Metadata } from "next";
import { StudentExamsView } from "@/components/student/exams-view";
import { requireRole } from "@/lib/auth/dal";

export const metadata: Metadata = {
  title: "My Examinations",
};

export default async function StudentExamsPage() {
  await requireRole(["student"], "/student/exams");
  return <StudentExamsView />;
}
