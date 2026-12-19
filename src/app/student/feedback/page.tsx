import { Suspense } from "react";
import type { Metadata } from "next";
import { QuestionFeedbackView } from "@/components/student/feedback-view";
import { Skeleton } from "@/components/ui";
import { requireRole } from "@/lib/auth/dal";

export const metadata: Metadata = {
  title: "Question-wise Feedback",
};

async function FeedbackContainer({
  searchParams,
}: {
  searchParams: Promise<{ exam?: string }>;
}) {
  await requireRole(["student"], "/student/feedback");
  const params = await searchParams;
  return <QuestionFeedbackView initialExamId={params.exam} />;
}

export default function StudentFeedbackPage({
  searchParams,
}: {
  searchParams: Promise<{ exam?: string }>;
}) {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full rounded-lg" />}>
      <FeedbackContainer searchParams={searchParams} />
    </Suspense>
  );
}
