import type { Metadata } from "next";
import { QuestionPapersView } from "@/components/teacher/question-papers-view";
import { requireRole } from "@/lib/auth/dal";

export const metadata: Metadata = {
  title: "Question Paper Management",
};

export default async function QuestionPapersPage() {
  await requireRole(["teacher"], "/teacher/question-papers");
  return <QuestionPapersView />;
}
