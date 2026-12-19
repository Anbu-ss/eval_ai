"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Play,
  ShieldCheck,
  Sparkles,
  XCircle,
} from "lucide-react";
import { AiQuestionCard } from "@/components/teacher/ai-question-card";
import { AiSheetViewer } from "@/components/teacher/ai-sheet-viewer";
import { useTeacherStore } from "@/components/teacher/teacher-store";
import { FormAlert, FormField } from "@/components/forms";
import { PageHeader } from "@/components/layout/page-header";
import {
  Badge,
  Button,
  buttonClasses,
  Card,
  CardContent,
  Input,
  Modal,
  Select,
  StatusBadge,
} from "@/components/ui";
import { MOCK_EVALUATION_BUNDLES } from "@/data/ai-evaluation-mock";
import {
  buildMockEvaluationBundle,
  clampMarks,
  DEFAULT_GRADING_POLICY,
} from "@/lib/ai/evaluation-service";
import type {
  EvaluationDecisionStatus,
  GradingPolicyConfig,
  SubmissionAiEvaluationBundle,
} from "@/types/ai-evaluation";
import { calculateExamTotalMarks, type QuestionEvaluation } from "@/types/teacher";

export function AiEvaluationWorkbench() {
  const {
    exams,
    submissions,
    runSimulatedAiEvaluation,
    saveSubmissionReview,
    setSubmissionStatus,
  } = useTeacherStore();

  const [policy, setPolicy] = useState<GradingPolicyConfig>(
    DEFAULT_GRADING_POLICY
  );
  const [selectedExamId, setSelectedExamId] = useState(exams[0]?.id ?? "");

  const exam = exams.find((e) => e.id === selectedExamId) ?? exams[0];
  const examSubmissions = useMemo(
    () => (exam ? submissions.filter((s) => s.examId === exam.id) : []),
    [exam, submissions]
  );

  const [selectedSubmissionId, setSelectedSubmissionId] = useState(
    examSubmissions[0]?.id ?? ""
  );
  const submission =
    examSubmissions.find((s) => s.id === selectedSubmissionId) ??
    examSubmissions[0];

  // Session overrides per submissionId so edits persist across switching submissions.
  const [bundlesBySub, setBundlesBySub] = useState<
    Record<string, SubmissionAiEvaluationBundle>
  >(MOCK_EVALUATION_BUNDLES);

  const [activePageNumber, setActivePageNumber] = useState(1);
  const [activeQuestionNumber, setActiveQuestionNumber] = useState(1);
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const [notice, setNotice] = useState<{
    variant: "success" | "warning" | "error" | "info";
    title?: string;
    text: string;
  } | null>(null);

  if (!exam) {
    return (
      <div className="space-y-4">
        <PageHeader title="AI Answer Evaluation" />
        <Card className="p-8 text-center text-sm text-foreground-muted">
          Create an examination first to use AI Answer Evaluation.
        </Card>
      </div>
    );
  }

  const activeBundle: SubmissionAiEvaluationBundle | null = (() => {
    if (!submission) return null;
    if (bundlesBySub[submission.id]) return bundlesBySub[submission.id];
    if (submission.evaluations.length > 0) {
      return buildMockEvaluationBundle(exam, submission, policy);
    }
    return null;
  })();

  const totalMaxMarks = calculateExamTotalMarks(exam.questions);
  const effectiveMaxWithPresentation = policy.includePresentationRubric
    ? totalMaxMarks + policy.presentationMaxMarks
    : totalMaxMarks;

  const activeAnalysis = activeBundle
    ? activeBundle.analyses.find(
        (item) => item.questionNumber === activeQuestionNumber
      ) ?? activeBundle.analyses[0]
    : null;

  const flaggedCount = activeBundle
    ? activeBundle.analyses.filter(
        (a) =>
          a.unclearHandwritingFlag ||
          a.ocrConfidence < policy.lowOcrConfidenceThreshold
      ).length
    : 0;

  const aiTotalMarks = activeBundle
    ? activeBundle.analyses.reduce((sum, a) => sum + a.aiSuggestedMarks, 0)
    : 0;
  const teacherTotalMarks = activeBundle
    ? activeBundle.analyses.reduce((sum, a) => sum + a.teacherFinalMarks, 0)
    : 0;

  function ensureEditableBundle(): SubmissionAiEvaluationBundle | null {
    if (!submission || !exam) return null;
    return (
      bundlesBySub[submission.id] ??
      buildMockEvaluationBundle(exam, submission, policy)
    );
  }

  function handleRunPipelineForSubmission() {
    if (!submission || !exam) return;
    const bundle = buildMockEvaluationBundle(exam, submission, policy);
    setBundlesBySub((prev) => ({
      ...prev,
      [submission.id]: bundle,
    }));
    runSimulatedAiEvaluation(exam.id);
    setActivePageNumber(1);
    setActiveQuestionNumber(bundle.analyses[0]?.questionNumber ?? 1);
    setNotice({
      variant: "info",
      title: "Mock OCR & AI evaluation completed",
      text: "Extracted text, rubric scores, missing concepts, and confidence flags are ready. AI marks remain provisional until you approve or reject.",
    });
  }

  function handleUpdateMarks(questionId: string, rawValue: number) {
    const current = ensureEditableBundle();
    if (!current) return;
    setNotice(null);
    setBundlesBySub((prev) => ({
      ...prev,
      [current.submissionId]: {
        ...current,
        analyses: current.analyses.map((a) =>
          a.questionId === questionId
            ? {
                ...a,
                teacherFinalMarks: clampMarks(rawValue, a.maxMarks),
              }
            : a
        ),
      },
    }));
  }

  function handleUpdateFeedback(questionId: string, value: string) {
    const current = ensureEditableBundle();
    if (!current) return;
    setNotice(null);
    setBundlesBySub((prev) => ({
      ...prev,
      [current.submissionId]: {
        ...current,
        analyses: current.analyses.map((a) =>
          a.questionId === questionId ? { ...a, teacherFeedback: value } : a
        ),
      },
    }));
  }

  function handleDecision(decision: EvaluationDecisionStatus, reason?: string) {
    const current = ensureEditableBundle();
    if (!current || !submission) return;

    const updatedBundle: SubmissionAiEvaluationBundle = {
      ...current,
      decisionStatus: decision,
      rejectionReason: decision === "rejected" ? reason : undefined,
    };

    setBundlesBySub((prev) => ({
      ...prev,
      [submission.id]: updatedBundle,
    }));

    if (decision === "approved") {
      const mappedEvals: QuestionEvaluation[] = updatedBundle.analyses.map(
        (a) => ({
          questionId: a.questionId,
          extractedText: a.extractedAnswer,
          aiMarks: clampMarks(a.aiSuggestedMarks, a.maxMarks),
          moderatedMarks: clampMarks(a.teacherFinalMarks, a.maxMarks),
          aiConfidence: a.evaluationConfidence,
          aiFeedback: a.feedback,
          teacherComment: a.teacherFeedback,
        })
      );
      saveSubmissionReview(submission.id, mappedEvals, "reviewed");
      setNotice({
        variant: "success",
        title: "Evaluation approved",
        text: `Teacher-verified marks (${teacherTotalMarks}/${totalMaxMarks}) saved for ${submission.studentName}. Ready for Publish Results.`,
      });
    } else if (decision === "rejected") {
      setSubmissionStatus(submission.id, "queued");
      setNotice({
        variant: "warning",
        title: "Evaluation rejected",
        text: `${submission.studentName}'s evaluation was rejected and returned to the queue${reason ? ` (${reason})` : ""}. AI marks will not be published.`,
      });
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="AI Answer Evaluation"
        description="Inspect handwritten scans, OCR extractions, model-answer comparisons, missing concepts, and rubric scores. Approve or reject before marks become final."
        actions={
          <Badge variant="warning">Mock OCR &amp; AI Pipeline</Badge>
        }
      />

      {/* Grading policy strip */}
      <Card className="p-4">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 font-semibold text-foreground">
              <ShieldCheck
                className="h-4 w-4 text-primary"
                aria-hidden="true"
              />
              Grading Rules:
            </span>
            <Badge variant="primary">Content accuracy primary</Badge>
            <Badge variant="neutral">Page count ignored</Badge>
            <Badge variant="neutral">Capped at max marks</Badge>
            <Badge variant="warning">Teacher approval required</Badge>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs">
            <label className="inline-flex cursor-pointer items-center gap-2 font-medium text-foreground-secondary">
              <input
                type="checkbox"
                checked={policy.includePresentationRubric}
                onChange={(e) =>
                  setPolicy((prev) => ({
                    ...prev,
                    includePresentationRubric: e.target.checked,
                  }))
                }
                className="h-4 w-4 accent-primary"
              />
              Optional presentation rubric
            </label>
            {policy.includePresentationRubric ? (
              <div className="flex items-center gap-1.5">
                <span className="text-foreground-muted">Max:</span>
                <Input
                  type="number"
                  min={0}
                  max={5}
                  step="0.5"
                  aria-label="Presentation rubric max marks"
                  value={String(policy.presentationMaxMarks)}
                  onChange={(e) =>
                    setPolicy((prev) => ({
                      ...prev,
                      presentationMaxMarks: Math.min(
                        5,
                        Math.max(0, Number(e.target.value) || 0)
                      ),
                    }))
                  }
                  className="h-7 w-16 px-2 text-right font-mono text-xs"
                />
                <span className="text-foreground-muted">marks</span>
              </div>
            ) : null}
          </div>
        </div>
      </Card>

      {/* Step 1 & 2: Exam and Submission Selectors */}
      <div className="grid gap-3 rounded-lg border border-border bg-surface p-4 md:grid-cols-2 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-5">
          <FormField id="eval-exam-select" label="1. Select examination">
            <Select
              id="eval-exam-select"
              value={exam.id}
              onChange={(e) => {
                const nextExamId = e.target.value;
                setSelectedExamId(nextExamId);
                const firstSub = submissions.find((s) => s.examId === nextExamId);
                setSelectedSubmissionId(firstSub?.id ?? "");
                setActivePageNumber(1);
                setActiveQuestionNumber(1);
                setNotice(null);
              }}
              options={exams.map((e) => ({
                value: e.id,
                label: `${e.code} — ${e.name}`,
              }))}
            />
          </FormField>
        </div>

        <div className="lg:col-span-5">
          <FormField id="eval-sub-select" label="2. Select student submission">
            <Select
              id="eval-sub-select"
              value={submission?.id ?? ""}
              onChange={(e) => {
                setSelectedSubmissionId(e.target.value);
                setActivePageNumber(1);
                setActiveQuestionNumber(1);
                setNotice(null);
              }}
              options={
                examSubmissions.length > 0
                  ? examSubmissions.map((s) => ({
                      value: s.id,
                      label: `${s.registerNumber} — ${s.studentName} (${s.status.replaceAll("_", " ")})`,
                    }))
                  : [{ value: "", label: "No submissions available" }]
              }
            />
          </FormField>
        </div>

        <div className="flex justify-end lg:col-span-2">
          <Button
            size="sm"
            disabled={!submission}
            onClick={handleRunPipelineForSubmission}
            className="w-full lg:w-auto"
          >
            <Play className="h-3.5 w-3.5" aria-hidden="true" />
            {activeBundle ? "Re-run AI" : "Run AI eval"}
          </Button>
        </div>
      </div>

      {notice ? (
        <FormAlert variant={notice.variant} title={notice.title}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p>{notice.text}</p>
            {notice.variant === "success" ? (
              <Link
                href="/teacher/publish-results"
                className="inline-flex items-center gap-1 font-semibold text-primary hover:underline"
              >
                Go to Publish Results
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            ) : null}
          </div>
        </FormAlert>
      ) : null}

      {!submission ? (
        <Card className="p-8 text-center text-sm text-foreground-muted">
          No student submissions have been uploaded for this examination yet.{" "}
          <Link
            href="/teacher/submissions"
            className="font-medium text-primary hover:underline"
          >
            Upload a submission
          </Link>
          .
        </Card>
      ) : !activeBundle ? (
        <Card className="p-8 text-center">
          <Sparkles
            className="mx-auto mb-3 h-7 w-7 text-primary"
            aria-hidden="true"
          />
          <p className="text-sm font-semibold text-foreground">
            {submission.studentName} ({submission.registerNumber}) has not been
            evaluated yet
          </p>
          <p className="mt-1 text-xs text-foreground-muted">
            Run the mock OCR &amp; AI evaluation pipeline to extract text, organize
            answers question-wise, and generate rubric feedback.
          </p>
          <div className="mt-5 flex justify-center">
            <Button size="sm" onClick={handleRunPipelineForSubmission}>
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
              Run mock AI evaluation
            </Button>
          </div>
        </Card>
      ) : (
        <>
          {/* Submission summary & approve/reject decision bar */}
          <Card>
            <CardContent className="flex flex-col gap-4 p-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-wrap items-center gap-3">
                <div>
                  <p className="text-sm font-semibold text-foreground">
                    {activeBundle.studentName}{" "}
                    <span className="font-mono text-xs font-normal text-foreground-muted">
                      ({activeBundle.registerNumber})
                    </span>
                  </p>
                  <p className="text-xs text-foreground-muted">
                    Evaluated {activeBundle.evaluatedAt} &middot;{" "}
                    {activeBundle.pages.length} uploaded pages (page count not
                    scored)
                  </p>
                </div>
                <StatusBadge status={submission.status} />
                {activeBundle.decisionStatus === "approved" ? (
                  <Badge variant="success">Teacher Approved</Badge>
                ) : activeBundle.decisionStatus === "rejected" ? (
                  <Badge variant="danger">Rejected</Badge>
                ) : (
                  <Badge variant="warning">Provisional AI Marks</Badge>
                )}
                {flaggedCount > 0 ? (
                  <Badge variant="warning">
                    <AlertTriangle
                      className="mr-1 h-3 w-3"
                      aria-hidden="true"
                    />
                    {flaggedCount} OCR {flaggedCount === 1 ? "flag" : "flags"}
                  </Badge>
                ) : null}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-2 font-mono text-xs">
                  <span className="rounded border border-border bg-background px-2.5 py-1 text-foreground-secondary">
                    AI Total: {aiTotalMarks}/{totalMaxMarks}
                  </span>
                  <span className="rounded border border-primary-border bg-primary-soft px-2.5 py-1 font-semibold text-primary">
                    Final: {teacherTotalMarks}/{effectiveMaxWithPresentation}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setRejectReason("");
                      setRejectModalOpen(true);
                    }}
                    className="border-danger-border text-danger hover:bg-danger-soft hover:text-danger"
                  >
                    <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                    Reject
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => handleDecision("approved")}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Approve evaluation
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Main side-by-side workspace */}
          <div className="grid gap-6 xl:grid-cols-12">
            {/* Left: Answer sheet & OCR page viewer */}
            <div className="xl:sticky xl:top-20 xl:col-span-5 xl:self-start">
              <AiSheetViewer
                pages={activeBundle.pages}
                activePageNumber={activePageNumber}
                onSelectPage={setActivePageNumber}
                lowOcrThreshold={policy.lowOcrConfidenceThreshold}
              />
            </div>

            {/* Right: Question-wise selector & detailed AI evaluation card */}
            <div className="space-y-4 xl:col-span-7">
              <div
                role="tablist"
                aria-label="Evaluated questions"
                className="flex flex-wrap items-center gap-2 rounded-lg border border-border bg-surface p-3"
              >
                <span className="mr-1 text-xs font-medium text-foreground-muted">
                  Questions:
                </span>
                {activeBundle.analyses.map((a) => {
                  const isActive = a.questionNumber === activeQuestionNumber;
                  const flagged =
                    a.unclearHandwritingFlag ||
                    a.ocrConfidence < policy.lowOcrConfidenceThreshold;
                  return (
                    <button
                      key={a.questionId}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => {
                        setActiveQuestionNumber(a.questionNumber);
                        if (a.sourcePages[0]) {
                          setActivePageNumber(a.sourcePages[0]);
                        }
                      }}
                      className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                        isActive
                          ? "border-primary bg-primary-soft text-primary"
                          : "border-border bg-background text-foreground-secondary hover:bg-surface-muted"
                      }`}
                    >
                      <span className="font-mono font-semibold">
                        Q{a.questionNumber}
                      </span>
                      <span className="font-mono text-[11px] opacity-80">
                        {a.teacherFinalMarks}/{a.maxMarks}
                      </span>
                      {flagged ? (
                        <AlertTriangle
                          className="h-3 w-3 text-warning"
                          aria-label="Needs OCR review"
                        />
                      ) : null}
                    </button>
                  );
                })}
              </div>

              {activeAnalysis ? (
                <AiQuestionCard
                  analysis={activeAnalysis}
                  lowOcrThreshold={policy.lowOcrConfidenceThreshold}
                  onJumpToPage={(pg) => setActivePageNumber(pg)}
                  onUpdateMarks={handleUpdateMarks}
                  onUpdateFeedback={handleUpdateFeedback}
                />
              ) : null}

              <div className="flex items-center justify-between text-xs text-foreground-muted">
                <span>
                  Backend integration hooks ready in{" "}
                  <code className="font-mono text-[11px]">
                    src/lib/ai/evaluation-service.ts
                  </code>
                </span>
                <Link
                  href="/teacher/publish-results"
                  className={buttonClasses({ variant: "ghost", size: "sm" })}
                >
                  Publish results
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>

          {/* Reject Evaluation Modal */}
          <Modal
            open={rejectModalOpen}
            onClose={() => setRejectModalOpen(false)}
            title="Reject AI Evaluation"
            description={`Rejecting will return ${submission.studentName}'s script to the review queue. AI-generated marks will not become final results.`}
            size="sm"
            footer={
              <>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setRejectModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  size="sm"
                  onClick={() => {
                    handleDecision("rejected", rejectReason.trim());
                    setRejectModalOpen(false);
                  }}
                  className="border-danger bg-danger text-white hover:bg-danger/90"
                >
                  Confirm rejection
                </Button>
              </>
            }
          >
            <FormField
              id="reject-reason"
              label="Reason for rejection"
              helperText="Examples: unreadable scan, wrong booklet uploaded, or re-evaluation requested."
            >
              <textarea
                id="reject-reason"
                rows={3}
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="Explain why this AI evaluation is rejected..."
                className="w-full rounded-md border border-border-strong bg-surface px-3 py-2 text-sm text-foreground placeholder:text-foreground-muted focus:border-primary focus:outline-none"
              />
            </FormField>
          </Modal>
        </>
      )}
    </div>
  );
}
