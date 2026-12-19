import type { Metadata } from "next";
import { RubricsView } from "@/components/teacher/rubrics-view";
import { requireRole } from "@/lib/auth/dal";

export const metadata: Metadata = {
  title: "Rubric Configuration",
};

export default async function RubricsPage() {
  await requireRole(["teacher"], "/teacher/rubrics");
  return <RubricsView />;
}
