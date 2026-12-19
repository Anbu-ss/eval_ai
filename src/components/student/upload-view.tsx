"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  FileText,
  RefreshCw,
  Trash2,
  UploadCloud,
} from "lucide-react";
import { useStudentStore } from "@/components/student/student-store";
import { FormAlert, FormField } from "@/components/forms";
import { PageHeader } from "@/components/layout/page-header";
import {
  Badge,
  Button,
  buttonClasses,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  ConfirmDialog,
  Select,
  StatusBadge,
} from "@/components/ui";
import type {
  StudentSubmissionRecord,
  UploadedPageItem,
} from "@/types/student";

function makeId() {
  return `pg-${Math.random().toString(36).slice(2, 8)}`;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function UploadAnswerSheetView({
  initialExamId,
}: {
  initialExamId?: string;
}) {
  const { exams, submitAnswerSheet } = useStudentStore();

  const availableExams = exams.filter(
    (exam) => exam.submissionStatus === "not_submitted"
  );

  const [selectedExamId, setSelectedExamId] = useState(
    (initialExamId &&
      availableExams.find((e) => e.id === initialExamId)?.id) ||
      availableExams[0]?.id ||
      ""
  );
  const [pages, setPages] = useState<UploadedPageItem[]>([]);
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [submittedRecord, setSubmittedRecord] =
    useState<StudentSubmissionRecord | null>(null);

  const replaceInputRef = useRef<HTMLInputElement>(null);
  const [replacingPageId, setReplacingPageId] = useState<string | null>(null);

  const selectedExam = availableExams.find((e) => e.id === selectedExamId);

  function addFiles(fileList: FileList | null) {
    if (!fileList || fileList.length === 0) return;
    setError(null);

    const added: UploadedPageItem[] = [];
    for (const file of Array.from(fileList)) {
      const valid =
        file.type === "application/pdf" || file.type.startsWith("image/");
      if (!valid) {
        setError(
          `Unsupported file "${file.name}". Please upload PDF, PNG, JPG, or WEBP files.`
        );
        return;
      }
      if (file.size > 15 * 1024 * 1024) {
        setError(`"${file.name}" exceeds the 15 MB per-file limit.`);
        return;
      }
      added.push({
        id: makeId(),
        pageNumber: pages.length + added.length + 1,
        fileName: file.name,
        fileType: file.type,
        sizeBytes: file.size,
        previewUrl: file.type.startsWith("image/")
          ? URL.createObjectURL(file)
          : undefined,
      });
    }

    setPages((prev) =>
      [...prev, ...added].map((p, idx) => ({ ...p, pageNumber: idx + 1 }))
    );
  }

  function handleRemovePage(pageId: string) {
    setPages((prev) =>
      prev
        .filter((item) => item.id !== pageId)
        .map((item, idx) => ({ ...item, pageNumber: idx + 1 }))
    );
  }

  function triggerReplacePage(pageId: string) {
    setReplacingPageId(pageId);
    replaceInputRef.current?.click();
  }

  function handleReplaceFile(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || !replacingPageId) return;

    const valid =
      file.type === "application/pdf" || file.type.startsWith("image/");
    if (!valid) {
      setError("Replacement file must be a PDF or image (PNG, JPG, WEBP).");
      return;
    }

    setError(null);
    setPages((prev) =>
      prev.map((page) =>
        page.id === replacingPageId
          ? {
              ...page,
              fileName: file.name,
              fileType: file.type,
              sizeBytes: file.size,
              previewUrl: file.type.startsWith("image/")
                ? URL.createObjectURL(file)
                : undefined,
            }
          : page
      )
    );
    setReplacingPageId(null);
  }

  function startConfirmedUpload() {
    if (!selectedExam || pages.length === 0) return;

    setUploading(true);
    setProgress(15);

    const steps = [42, 71, 93, 100];
    steps.forEach((value, index) => {
      window.setTimeout(() => {
        setProgress(value);
        if (value === 100) {
          const record = submitAnswerSheet(selectedExam.id, pages, notes);
          setUploading(false);
          if (record) {
            setSubmittedRecord(record);
            setPages([]);
            setNotes("");
          }
        }
      }, (index + 1) * 280);
    });
  }

  if (submittedRecord) {
    return (
      <div className="mx-auto max-w-2xl py-6">
        <Card className="p-8 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-md border border-success-border bg-success-soft text-success">
            <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="text-xl font-semibold text-foreground">
            Answer Sheet Submitted
          </h1>
          <p className="mt-2 text-sm text-foreground-secondary">
            Your submission for{" "}
            <span className="font-semibold text-foreground">
              {submittedRecord.examName}
            </span>{" "}
            (<span className="font-mono">{submittedRecord.examCode}</span>) has
            been received with {submittedRecord.pages.length}{" "}
            {submittedRecord.pages.length === 1 ? "file/page" : "pages"}.
          </p>
          <div className="mt-4 flex items-center justify-center gap-2">
            <span className="text-xs text-foreground-muted">Current Status:</span>
            <StatusBadge status={submittedRecord.status} />
          </div>
          <div className="mt-6 flex flex-wrap justify-center gap-2.5">
            <Link
              href="/student/submissions"
              className={buttonClasses({ variant: "primary", size: "sm" })}
            >
              View submission history
            </Link>
            <Link
              href="/student/exams"
              className={buttonClasses({ variant: "outline", size: "sm" })}
            >
              Back to my examinations
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Upload Answer Sheet"
        description="Select an available examination, upload single or multi-page handwritten scans (images or PDF), review previews, and submit."
      />

      {error ? (
        <FormAlert variant="error" title="Upload error">
          <p>{error}</p>
        </FormAlert>
      ) : null}

      {availableExams.length === 0 ? (
        <Card className="p-8 text-center">
          <p className="text-sm font-semibold text-foreground">
            No pending examinations available for upload
          </p>
          <p className="mt-1 text-xs text-foreground-muted">
            All of your currently assigned examinations have already been
            submitted.
          </p>
          <div className="mt-5 flex justify-center">
            <Link
              href="/student/submissions"
              className={buttonClasses({ variant: "outline", size: "sm" })}
            >
              View submission history
            </Link>
          </div>
        </Card>
      ) : (
        <>
          {/* Hidden input used for replacing an individual page */}
          <input
            ref={replaceInputRef}
            type="file"
            accept="application/pdf,image/*"
            onChange={handleReplaceFile}
            className="sr-only"
          />

          {/* Step 1: Select Examination */}
          <Card>
            <CardHeader>
              <CardTitle>1. Select Examination</CardTitle>
              <CardDescription>
                Choose the examination for which you are submitting your
                handwritten answer sheet.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="max-w-lg">
                <Select
                  aria-label="Select examination"
                  value={selectedExamId}
                  onChange={(e) => setSelectedExamId(e.target.value)}
                  disabled={uploading}
                  options={availableExams.map((exam) => ({
                    value: exam.id,
                    label: `${exam.code} — ${exam.name} (${exam.maxMarks} marks)`,
                  }))}
                />
              </div>
              {selectedExam ? (
                <div className="flex flex-wrap items-center gap-2 text-xs text-foreground-secondary">
                  <Badge variant="neutral">{selectedExam.subject}</Badge>
                  <Badge variant="neutral">
                    Due: {selectedExam.dueDate}
                  </Badge>
                  <Badge variant="primary">
                    Max Marks: {selectedExam.maxMarks}
                  </Badge>
                  <StatusBadge status={selectedExam.submissionStatus} />
                </div>
              ) : null}
            </CardContent>
          </Card>

          {/* Step 2: Upload Multiple Pages */}
          <Card>
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <CardTitle>2. Upload Handwritten Pages or PDF</CardTitle>
                  <CardDescription>
                    Upload multiple photos (PNG, JPG, WEBP) or a combined PDF.
                    You can add, replace, or remove pages before submitting.
                  </CardDescription>
                </div>
                <Badge variant={pages.length > 0 ? "primary" : "neutral"}>
                  {pages.length} {pages.length === 1 ? "page" : "pages"} added
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-5">
              <label className="flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-border-strong bg-background px-6 py-10 text-center transition-colors hover:border-primary hover:bg-primary-soft/30">
                <UploadCloud
                  className="h-8 w-8 text-primary"
                  aria-hidden="true"
                />
                <span className="mt-3 text-sm font-medium text-foreground">
                  {pages.length > 0
                    ? "Add more pages or PDF"
                    : "Click to select answer-sheet images or PDF"}
                </span>
                <span className="mt-1 text-xs text-foreground-muted">
                  Multi-page selection supported &middot; PDF, PNG, JPG, WEBP
                  (max 15 MB each)
                </span>
                <input
                  type="file"
                  accept="application/pdf,image/*"
                  multiple
                  disabled={uploading}
                  onChange={(e) => {
                    addFiles(e.target.files);
                    e.target.value = "";
                  }}
                  className="sr-only"
                />
              </label>

              {/* Step 3: Page Previews with Remove & Replace */}
              {pages.length > 0 ? (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {pages.map((page) => (
                    <div
                      key={page.id}
                      className="flex flex-col overflow-hidden rounded-lg border border-border bg-surface"
                    >
                      <div className="flex items-center justify-between border-b border-border bg-surface-muted/50 px-3 py-2">
                        <span className="font-mono text-xs font-semibold text-primary">
                          Page {page.pageNumber}
                        </span>
                        <span className="text-[11px] text-foreground-muted">
                          {formatBytes(page.sizeBytes)}
                        </span>
                      </div>

                      <div className="flex h-44 items-center justify-center bg-background p-2">
                        {page.previewUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={page.previewUrl}
                            alt={`Answer sheet page ${page.pageNumber} preview`}
                            className="max-h-full max-w-full object-contain"
                          />
                        ) : (
                          <div className="flex flex-col items-center text-center">
                            <FileText
                              className="h-10 w-10 text-primary"
                              aria-hidden="true"
                            />
                            <span className="mt-2 text-xs font-medium text-foreground-secondary">
                              PDF Document
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="space-y-2 border-t border-border p-3">
                        <p
                          className="truncate text-xs font-medium text-foreground"
                          title={page.fileName}
                        >
                          {page.fileName}
                        </p>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={uploading}
                            onClick={() => triggerReplacePage(page.id)}
                            className="flex-1"
                          >
                            <RefreshCw
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                            Replace
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={uploading}
                            onClick={() => handleRemovePage(page.id)}
                            aria-label={`Remove page ${page.pageNumber}`}
                            className="text-danger hover:border-danger-border hover:bg-danger-soft hover:text-danger"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : null}

              <FormField
                id="upload-notes"
                label="Optional student note"
                helperText="Mention any extra sheet attached or scan notes for the evaluator."
              >
                <textarea
                  id="upload-notes"
                  rows={2}
                  disabled={uploading}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Optional remarks..."
                  className="w-full rounded-md border border-border-strong bg-surface px-3 py-2 text-sm text-foreground placeholder:text-foreground-muted focus:border-primary focus:outline-none disabled:opacity-60"
                />
              </FormField>

              {/* Upload progress */}
              {uploading ? (
                <div
                  className="space-y-2 rounded-md border border-primary-border bg-primary-soft p-4"
                  role="status"
                  aria-live="polite"
                >
                  <div className="flex items-center justify-between text-xs font-semibold text-primary">
                    <span>Uploading answer sheet pages...</span>
                    <span className="font-mono">{progress}%</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-sm bg-surface">
                    <div
                      className="h-full bg-primary transition-all duration-200"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>
              ) : null}

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
                <p className="text-xs text-foreground-muted">
                  Please verify all pages are readable and in order before
                  confirming submission.
                </p>
                <Button
                  disabled={!selectedExam || pages.length === 0 || uploading}
                  onClick={() => setConfirmOpen(true)}
                >
                  <UploadCloud className="h-4 w-4" aria-hidden="true" />
                  Submit answer sheet
                </Button>
              </div>
            </CardContent>
          </Card>

          <ConfirmDialog
            open={confirmOpen}
            onClose={() => setConfirmOpen(false)}
            destructive={false}
            onConfirm={startConfirmedUpload}
            title="Confirm final submission?"
            description={
              selectedExam
                ? `Submit ${pages.length} ${pages.length === 1 ? "file/page" : "pages"} for ${selectedExam.name} (${selectedExam.code})? Once submitted, the status changes to Submitted for evaluation.`
                : ""
            }
            confirmLabel="Confirm & submit"
          />
        </>
      )}
    </div>
  );
}
