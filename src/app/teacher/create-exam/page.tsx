import type { Metadata } from "next";
import { CreateExamWizard } from "@/components/teacher/create-exam-wizard";
import { requireRole } from "@/lib/auth/dal";

export const metadata: Metadata = {
  title: "Create Examination",
};

export default async function CreateExamPage() {
  await requireRole(["teacher"], "/teacher/create-exam");
  return <CreateExamWizard />;
}
