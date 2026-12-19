import type { Metadata } from "next";
import { AiEvaluationWorkbench } from "@/components/teacher/ai-evaluation-workbench";
import { requireRole } from "@/lib/auth/dal";

export const metadata: Metadata = {
  title: "AI Answer Evaluation",
};

export default async function AiEvaluationPage() {
  await requireRole(["teacher"], "/teacher/ai-evaluation");
  return <AiEvaluationWorkbench />;
}
