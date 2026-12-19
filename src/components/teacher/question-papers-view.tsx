"use client";

import { useState } from "react";
import { FileText, Pencil, Plus, Trash2, UploadCloud } from "lucide-react";
import { useTeacherStore } from "@/components/teacher/teacher-store";
import { FormAlert, FormField } from "@/components/forms";
import { PageHeader } from "@/components/layout/page-header";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  ConfirmDialog,
  Input,
  Modal,
  Select,
} from "@/components/ui";
import {
  calculateExamTotalMarks,
  QUESTION_TYPE_LABELS,
  type ExamQuestion,
  type QuestionType,
} from "@/types/teacher";

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function QuestionPapersView() {
  const { exams, updateExamPaper, addQuestion, updateQuestion, deleteQuestion } =
    useTeacherStore();

  const [selectedExamId, setSelectedExamId] = useState(exams[0]?.id ?? "");
  const exam = exams.find((e) => e.id === selectedExamId) ?? exams[0];

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ExamQuestion | null>(null);
  const [qType, setQType] = useState<QuestionType>("short_answer");
  const [qText, setQText] = useState("");
  const [qMarks, setQMarks] = useState("2");
  const [formError, setFormError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<ExamQuestion | null>(null);

  if (!exam) {
    return (
      <div className="space-y-4">
        <PageHeader title="Question Paper Management" />
        <Card className="p-6 text-sm text-foreground-muted">
          No examinations created yet.
        </Card>
      </div>
    );
  }

  const totalMarks = calculateExamTotalMarks(exam.questions);

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file || !exam) return;
    if (!(file.type === "application/pdf" || file.type.startsWith("image/"))) {
      return;
    }
    updateExamPaper(exam.id, {
      name: file.name,
      type: file.type,
      sizeBytes: file.size,
      uploadedAt: new Date().toISOString().slice(0, 10),
      previewUrl: file.type.startsWith("image/")
        ? URL.createObjectURL(file)
        : undefined,
    });
  }

  function openAdd() {
    setEditing(null);
    setQType("short_answer");
    setQText("");
    setQMarks("2");
    setFormError(null);
    setModalOpen(true);
  }

  function openEdit(q: ExamQuestion) {
    setEditing(q);
    setQType(q.type);
    setQText(q.text);
    setQMarks(String(q.maxMarks));
    setFormError(null);
    setModalOpen(true);
  }

  function handleSaveQuestion(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const numericMarks = Number(qMarks);
    if (!qText.trim()) {
      setFormError("Question text is required.");
      return;
    }
    if (Number.isNaN(numericMarks) || numericMarks <= 0) {
      setFormError("Maximum marks must be a positive number (no negatives).");
      return;
    }

    if (editing) {
      updateQuestion(exam.id, editing.id, {
        type: qType,
        text: qText.trim(),
        maxMarks: numericMarks,
      });
    } else {
      addQuestion(exam.id, {
        type: qType,
        text: qText.trim(),
        maxMarks: numericMarks,
        modelAnswer: "",
        keywords: [],
        rubric: [],
      });
    }
    setModalOpen(false);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Question Paper Management"
        description="Upload or replace question paper PDFs/images and manage individual questions and marks."
        actions={
          <Button size="sm" onClick={openAdd}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add question
          </Button>
        }
      />

      <div className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="w-full sm:max-w-md">
          <Select
            aria-label="Select examination"
            value={exam.id}
            onChange={(e) => setSelectedExamId(e.target.value)}
            options={exams.map((e) => ({
              value: e.id,
              label: `${e.code} — ${e.name}`,
            }))}
          />
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="neutral">{exam.questions.length} questions</Badge>
          <Badge variant="primary">Total: {totalMarks} marks</Badge>
        </div>
      </div>

      {/* Paper file panel */}
      <Card>
        <CardHeader>
          <CardTitle>Attached Question Paper</CardTitle>
          <CardDescription>
            Accepted formats: PDF, PNG, JPG, or WEBP.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          {exam.questionPaper ? (
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-md border border-primary-border bg-primary-soft text-primary">
                <FileText className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <p className="text-sm font-semibold text-foreground">
                  {exam.questionPaper.name}
                </p>
                <p className="text-xs text-foreground-muted">
                  {formatSize(exam.questionPaper.sizeBytes)} &middot; Uploaded{" "}
                  {exam.questionPaper.uploadedAt}
                </p>
              </div>
            </div>
          ) : (
            <p className="text-sm text-foreground-muted">
              No question paper uploaded for this examination yet.
            </p>
          )}
          <div className="flex items-center gap-2">
            <label className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md border border-border-strong bg-surface px-3 text-xs font-medium text-foreground hover:bg-surface-muted">
              <UploadCloud className="h-3.5 w-3.5" aria-hidden="true" />
              {exam.questionPaper ? "Replace file" : "Upload file"}
              <input
                type="file"
                accept="application/pdf,image/*"
                onChange={handleFileChange}
                className="sr-only"
              />
            </label>
            {exam.questionPaper ? (
              <Button
                variant="outline"
                size="sm"
                onClick={() => updateExamPaper(exam.id, null)}
              >
                Remove
              </Button>
            ) : null}
          </div>
        </CardContent>
      </Card>

      {/* Questions list */}
      <Card>
        <CardHeader>
          <CardTitle>Structured Questions</CardTitle>
          <CardDescription>
            Total marks recalculate automatically whenever questions are added, edited, or deleted.
          </CardDescription>
        </CardHeader>
        <CardContent className="divide-y divide-border p-0">
          {exam.questions.map((q) => (
            <div
              key={q.id}
              className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-start sm:justify-between"
            >
              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-semibold text-primary">
                    Question {q.number}
                  </span>
                  <Badge variant="neutral">
                    {QUESTION_TYPE_LABELS[q.type]}
                  </Badge>
                  <Badge variant="primary">{q.maxMarks} marks</Badge>
                </div>
                <p className="text-sm leading-6 text-foreground">{q.text}</p>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => openEdit(q)}
                  aria-label={`Edit Question ${q.number}`}
                  className="h-8 w-8 px-0"
                >
                  <Pencil className="h-4 w-4" aria-hidden="true" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setDeleting(q)}
                  aria-label={`Delete Question ${q.number}`}
                  className="h-8 w-8 px-0 text-danger hover:bg-danger-soft hover:text-danger"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit Question ${editing.number}` : "Add Question"}
        size="md"
        footer={
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setModalOpen(false)}
            >
              Cancel
            </Button>
            <Button size="sm" type="submit" form="qp-question-form">
              {editing ? "Save changes" : "Add question"}
            </Button>
          </>
        }
      >
        <form id="qp-question-form" onSubmit={handleSaveQuestion} className="space-y-4">
          {formError ? <FormAlert variant="error">{formError}</FormAlert> : null}
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField id="qp-type" label="Question type">
              <Select
                id="qp-type"
                value={qType}
                onChange={(e) => setQType(e.target.value as QuestionType)}
                options={Object.entries(QUESTION_TYPE_LABELS).map(
                  ([value, label]) => ({ value, label })
                )}
              />
            </FormField>
            <FormField id="qp-marks" label="Maximum marks" required>
              <Input
                id="qp-marks"
                type="number"
                step="0.5"
                min={0.5}
                value={qMarks}
                onChange={(e) => setQMarks(e.target.value)}
                required
              />
            </FormField>
          </div>
          <FormField id="qp-text" label="Question text" required>
            <textarea
              id="qp-text"
              rows={4}
              value={qText}
              onChange={(e) => setQText(e.target.value)}
              placeholder="Enter full question statement..."
              className="w-full rounded-md border border-border-strong bg-surface px-3 py-2 text-sm text-foreground placeholder:text-foreground-muted focus:border-primary focus:outline-none"
            />
          </FormField>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={() => {
          if (deleting) deleteQuestion(exam.id, deleting.id);
        }}
        title="Delete question?"
        description={
          deleting
            ? `Remove Question ${deleting.number} (${deleting.maxMarks} marks)? Remaining questions will be renumbered automatically.`
            : ""
        }
        confirmLabel="Delete question"
      />
    </div>
  );
}
