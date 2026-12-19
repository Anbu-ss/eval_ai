import type { Metadata } from "next";
import { ModelAnswersView } from "@/components/teacher/model-answers-view";
import { requireRole } from "@/lib/auth/dal";

export const metadata: Metadata = {
  title: "Model Answer Management",
};

export default async function ModelAnswersPage() {
  await requireRole(["teacher"], "/teacher/model-answers");
  return <ModelAnswersView />;
}
