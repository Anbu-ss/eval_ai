import { Suspense } from "react";
import type { Metadata } from "next";
import { UploadAnswerSheetView } from "@/components/student/upload-view";
import { Skeleton } from "@/components/ui";
import { requireRole } from "@/lib/auth/dal";

export const metadata: Metadata = {
  title: "Upload Answer Sheet",
};

async function UploadContainer({
  searchParams,
}: {
  searchParams: Promise<{ exam?: string }>;
}) {
  await requireRole(["student"], "/student/upload");
  const params = await searchParams;
  return <UploadAnswerSheetView initialExamId={params.exam} />;
}

export default function UploadAnswerSheetPage({
  searchParams,
}: {
  searchParams: Promise<{ exam?: string }>;
}) {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full rounded-lg" />}>
      <UploadContainer searchParams={searchParams} />
    </Suspense>
  );
}
