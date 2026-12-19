import { Suspense } from "react";
import type { Metadata } from "next";
import { EvaluationReviewView } from "@/components/teacher/review-view";
import { Skeleton } from "@/components/ui";
import { requireRole } from "@/lib/auth/dal";

export const metadata: Metadata = {
  title: "Evaluation Review",
};

async function ReviewContainer({
  searchParams,
}: {
  searchParams: Promise<{ submission?: string }>;
}) {
  await requireRole(["teacher"], "/teacher/review");
  const params = await searchParams;
  return <EvaluationReviewView initialSubmissionId={params.submission} />;
}

export default function EvaluationReviewPage({
  searchParams,
}: {
  searchParams: Promise<{ submission?: string }>;
}) {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full rounded-lg" />}>
      <ReviewContainer searchParams={searchParams} />
    </Suspense>
  );
}
