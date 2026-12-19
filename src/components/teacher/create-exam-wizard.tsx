"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  FileText,
  Pencil,
  Plus,
  Trash2,
  UploadCloud,
} from "lucide-react";
import { useTeacherStore } from "@/components/teacher/teacher-store";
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
  Input,
  Select,
} from "@/components/ui";
import { TEACHER_DEPARTMENTS } from "@/data/teacher-sample";
import {
  calculateExamTotalMarks,
  calculateRubricTotalMarks,
  QUESTION_TYPE_LABELS,
  type ExamQuestion,
  type QuestionPaperFile,
  type QuestionType,
  type RubricCriterion,
  type TeacherExam,
} from "@/types/teacher";

const STEPS = [
  { id: 1, label: "Exam Details" },
  { id: 2, label: "Question Paper" },
  { id: 3, label: "Add Questions" },
  { id: 4, label: "Max Marks" },
  { id: 5, label: "Model Answers" },
  { id: 6, label: "Rubrics" },
  { id: 7, label: "Preview & Save" },
] as const;

function makeId(prefix: string) {
  return `${prefix}-${Math.random().toString(36).slice(2, 8)}`;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function CreateExamWizard() {
  const { createExam } = useTeacherStore();

  const [step, setStep] = useState<number>(1);
  const [error, setError] = useState<string | null>(null);
  const [savedExam, setSavedExam] = useState<TeacherExam | null>(null);

  // Step 1: Metadata
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [subject, setSubject] = useState("");
  const [department, setDepartment] = useState<string>(TEACHER_DEPARTMENTS[0]);
  const [year, setYear] = useState<"1" | "2" | "3" | "4">("3");
  const [examDate, setExamDate] = useState("2026-12-28");
  const [durationMinutes, setDurationMinutes] = useState("120");

  // Step 2: Question paper upload
  const [questionPaper, setQuestionPaper] = useState<QuestionPaperFile | null>(
    null
  );

  // Step 3–6: Questions, marks, model answers, rubrics
  const [questions, setQuestions] = useState<ExamQuestion[]>([
    {
      id: "draft-q1",
      number: 1,
      type: "short_answer",
      text: "",
      maxMarks: 2,
      modelAnswer: "",
      keywords: [],
      rubric: [],
    },
    {
      id: "draft-q2",
      number: 2,
      type: "short_answer",
      text: "",
      maxMarks: 2,
      modelAnswer: "",
      keywords: [],
      rubric: [],
    },
    {
      id: "draft-q3",
      number: 3,
      type: "long_answer",
      text: "",
      maxMarks: 13,
      modelAnswer: "",
      keywords: [],
      rubric: [],
    },
  ]);

  // Step 3 manual question entry / editing
  const [qType, setQType] = useState<QuestionType>("short_answer");
  const [qText, setQText] = useState("");
  const [editingQId, setEditingQId] = useState<string | null>(null);

  const totalMarks = calculateExamTotalMarks(questions);

  function renumber(list: ExamQuestion[]): ExamQuestion[] {
    return list.map((item, idx) => ({ ...item, number: idx + 1 }));
  }

  function handlePaperUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    const allowed =
      file.type === "application/pdf" || file.type.startsWith("image/");
    if (!allowed) {
      setError("Upload a valid PDF or image file (PNG, JPG, WEBP).");
      return;
    }

    if (file.size > 15 * 1024 * 1024) {
      setError("File size must be under 15 MB.");
      return;
    }

    setError(null);
    const previewUrl = file.type.startsWith("image/")
      ? URL.createObjectURL(file)
      : undefined;

    setQuestionPaper({
      name: file.name,
      type: file.type,
      sizeBytes: file.size,
      uploadedAt: new Date().toISOString().slice(0, 10),
      previewUrl,
    });
  }

  function handleAddOrUpdateQuestion() {
    if (!qText.trim()) {
      setError("Please enter the question text before adding.");
      return;
    }
    setError(null);

    if (editingQId) {
      setQuestions((prev) =>
        prev.map((q) =>
          q.id === editingQId ? { ...q, text: qText.trim(), type: qType } : q
        )
      );
      setEditingQId(null);
    } else {
      setQuestions((prev) =>
        renumber([
          ...prev,
          {
            id: makeId("draft-q"),
            number: prev.length + 1,
            type: qType,
            text: qText.trim(),
            maxMarks: qType === "long_answer" ? 13 : 2,
            modelAnswer: "",
            keywords: [],
            rubric: [],
          },
        ])
      );
    }
    setQText("");
  }

  function handleEditQuestionClick(q: ExamQuestion) {
    setEditingQId(q.id);
    setQType(q.type);
    setQText(q.text);
  }

  function handleDeleteQuestion(id: string) {
    setQuestions((prev) => renumber(prev.filter((q) => q.id !== id)));
    if (editingQId === id) {
      setEditingQId(null);
      setQText("");
    }
  }

  function updateMarks(id: string, raw: string) {
    const num = Number(raw);
    if (raw !== "" && Number.isNaN(num)) return;
    setQuestions((prev) =>
      prev.map((q) => (q.id === id ? { ...q, maxMarks: raw === "" ? 0 : num } : q))
    );
  }

  function addRubricCriterion(questionId: string) {
    setQuestions((prev) =>
      prev.map((q) => {
        if (q.id !== questionId) return q;
        const used = calculateRubricTotalMarks(q.rubric);
        const remaining = Math.max(0, q.maxMarks - used);
        const next: RubricCriterion = {
          id: makeId("rub"),
          title: "",
          description: "",
          maxMarks: remaining > 0 ? remaining : 0,
        };
        return { ...q, rubric: [...q.rubric, next] };
      })
    );
  }

  function updateRubricCriterion(
    questionId: string,
    criterionId: string,
    patch: Partial<RubricCriterion>
  ) {
    setQuestions((prev) =>
      prev.map((q) => {
        if (q.id !== questionId) return q;
        return {
          ...q,
          rubric: q.rubric.map((r) =>
            r.id === criterionId ? { ...r, ...patch } : r
          ),
        };
      })
    );
  }

  function removeRubricCriterion(questionId: string, criterionId: string) {
    setQuestions((prev) =>
      prev.map((q) =>
        q.id === questionId
          ? { ...q, rubric: q.rubric.filter((r) => r.id !== criterionId) }
          : q
      )
    );
  }

  function loadQuickSampleText() {
    setQuestions([
      {
        id: "draft-q1",
        number: 1,
        type: "short_answer",
        text: "Define time complexity and explain best, average, and worst case.",
        maxMarks: 2,
        modelAnswer:
          "Time complexity measures how runtime grows relative to input size n across best, average, and worst-case inputs.",
        keywords: ["runtime growth", "input size", "worst case"],
        rubric: [
          {
            id: makeId("rub"),
            title: "Definition",
            description: "Explains growth rate vs input size.",
            maxMarks: 1,
          },
          {
            id: makeId("rub"),
            title: "Three cases",
            description: "Distinguishes best, average, and worst case.",
            maxMarks: 1,
          },
        ],
      },
      {
        id: "draft-q2",
        number: 2,
        type: "short_answer",
        text: "State the primary difference between a stack and a queue.",
        maxMarks: 2,
        modelAnswer:
          "A stack follows LIFO (Last In, First Out) whereas a queue follows FIFO (First In, First Out).",
        keywords: ["LIFO", "FIFO"],
        rubric: [
          {
            id: makeId("rub"),
            title: "Stack (LIFO)",
            description: "Correctly identifies LIFO order.",
            maxMarks: 1,
          },
          {
            id: makeId("rub"),
            title: "Queue (FIFO)",
            description: "Correctly identifies FIFO order.",
            maxMarks: 1,
          },
        ],
      },
      {
        id: "draft-q3",
        number: 3,
        type: "long_answer",
        text: "Describe Merge Sort using divide-and-conquer, provide pseudocode, trace an example, and prove O(n log n) complexity.",
        maxMarks: 13,
        modelAnswer:
          "Merge Sort recursively splits the array into halves, sorts each half, and merges them in linear time. The recurrence T(n) = 2T(n/2) + O(n) solves to O(n log n) in all cases.",
        keywords: ["divide-and-conquer", "merge", "T(n) = 2T(n/2) + O(n)", "O(n log n)"],
        rubric: [
          {
            id: makeId("rub"),
            title: "Concept & Strategy",
            description: "Explains divide, conquer, and combine steps.",
            maxMarks: 3,
          },
          {
            id: makeId("rub"),
            title: "Pseudocode",
            description: "Accurate recursive split and merge procedure.",
            maxMarks: 4,
          },
          {
            id: makeId("rub"),
            title: "Trace Example",
            description: "Correct step-by-step array trace.",
            maxMarks: 4,
          },
          {
            id: makeId("rub"),
            title: "Complexity Proof",
            description: "States recurrence and solves to O(n log n).",
            maxMarks: 2,
          },
        ],
      },
    ]);
    setError(null);
  }

  function validateStep(current: number): boolean {
    setError(null);

    if (current === 1) {
      if (!name.trim() || !subject.trim() || !examDate) {
        setError(
          "Please enter the examination name, subject, and examination date."
        );
        return false;
      }
      return true;
    }

    if (current === 3) {
      if (questions.length === 0) {
        setError("Add at least one question before proceeding.");
        return false;
      }
      const blank = questions.find((q) => !q.text.trim());
      if (blank) {
        setError(
          `Question ${blank.number} is missing question text. Edit it or delete it before continuing.`
        );
        return false;
      }
      return true;
    }

    if (current === 4) {
      const negative = questions.find((q) => q.maxMarks < 0);
      if (negative) {
        setError(
          `Question ${negative.number} cannot have negative marks.`
        );
        return false;
      }
      const zero = questions.find((q) => q.maxMarks <= 0);
      if (zero) {
        setError(
          `Question ${zero.number} must have maximum marks greater than 0.`
        );
        return false;
      }
      return true;
    }

    if (current === 6) {
      for (const q of questions) {
        const negCriterion = q.rubric.find((r) => r.maxMarks < 0);
        if (negCriterion) {
          setError(
            `Rubric criteria for Question ${q.number} cannot have negative marks.`
          );
          return false;
        }
      }
      return true;
    }

    return true;
  }

  function goNext() {
    if (!validateStep(step)) return;
    setStep((prev) => Math.min(7, prev + 1));
  }

  function goBack() {
    setError(null);
    setStep((prev) => Math.max(1, prev - 1));
  }

  function handleSaveExamination() {
    if (!validateStep(1) || !validateStep(3) || !validateStep(4) || !validateStep(6)) {
      return;
    }

    const generatedCode =
      code.trim().toUpperCase() ||
      `EXM-${new Date().getFullYear()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;

    const created = createExam({
      name: name.trim(),
      code: generatedCode,
      subject: subject.trim(),
      department,
      year: Number(year) as 1 | 2 | 3 | 4,
      examDate,
      durationMinutes: Math.max(15, Number(durationMinutes) || 120),
      questionPaper,
      questions: renumber(questions),
      status: "ready",
    });

    setSavedExam(created);
  }

  if (savedExam) {
    return (
      <div className="mx-auto max-w-2xl space-y-6 py-6">
        <Card className="p-8 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-md border border-success-border bg-success-soft text-success">
            <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="text-xl font-semibold text-foreground">
            Examination Saved Successfully
          </h1>
          <p className="mt-2 text-sm text-foreground-secondary">
            <span className="font-semibold text-foreground">{savedExam.name}</span>{" "}
            (<span className="font-mono">{savedExam.code}</span>) has been added
            with {savedExam.questions.length} questions totaling{" "}
            <span className="font-semibold text-foreground">
              {calculateExamTotalMarks(savedExam.questions)} marks
            </span>
            .
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-2.5">
            <Link
              href="/teacher/question-papers"
              className={buttonClasses({ variant: "primary", size: "sm" })}
            >
              Manage question papers
            </Link>
            <Link
              href="/teacher/submissions"
              className={buttonClasses({ variant: "outline", size: "sm" })}
            >
              Upload submissions
            </Link>
            <Link
              href="/teacher"
              className={buttonClasses({ variant: "secondary", size: "sm" })}
            >
              Back to dashboard
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Create Examination"
        description="Follow the 7-step workflow to upload your question paper, configure marks, model answers, and rubrics."
        actions={
          <div className="flex items-center gap-2 rounded-md border border-primary-border bg-primary-soft px-3 py-1.5 text-xs font-semibold text-primary">
            <span>Total Marks:</span>
            <span className="font-mono text-sm">{totalMarks}</span>
          </div>
        }
      />

      {/* Step Indicator */}
      <nav aria-label="Examination creation steps" className="overflow-x-auto pb-1">
        <ol className="flex min-w-[680px] items-center gap-1 rounded-lg border border-border bg-surface p-2">
          {STEPS.map((item) => {
            const isActive = step === item.id;
            const isDone = step > item.id;
            return (
              <li key={item.id} className="flex-1">
                <button
                  type="button"
                  onClick={() => {
                    if (item.id < step || validateStep(step)) {
                      setError(null);
                      setStep(item.id);
                    }
                  }}
                  className={`flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-left text-xs font-medium transition-colors cursor-pointer ${
                    isActive
                      ? "bg-primary-soft text-primary"
                      : isDone
                        ? "text-foreground hover:bg-surface-muted"
                        : "text-foreground-muted hover:bg-surface-muted"
                  }`}
                >
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded text-[11px] font-semibold ${
                      isActive
                        ? "bg-primary text-primary-foreground"
                        : isDone
                          ? "bg-success-soft text-success border border-success-border"
                          : "bg-surface-muted text-foreground-muted"
                    }`}
                  >
                    {isDone ? (
                      <Check className="h-3 w-3" aria-hidden="true" />
                    ) : (
                      item.id
                    )}
                  </span>
                  <span className="truncate">{item.label}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </nav>

      {error ? (
        <FormAlert variant="error" title="Please check this step">
          <p>{error}</p>
        </FormAlert>
      ) : null}

      {/* Step Panels */}
      <Card>
        {step === 1 ? (
          <>
            <CardHeader>
              <CardTitle>Step 1: Examination Details</CardTitle>
              <CardDescription>
                Enter the basic examination metadata, subject, department, year, and date.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <FormField
                id="wiz-name"
                label="Examination name"
                required
                className="sm:col-span-2"
              >
                <Input
                  id="wiz-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Data Structures Mid-Semester Assessment"
                />
              </FormField>
              <FormField id="wiz-subject" label="Subject" required>
                <Input
                  id="wiz-subject"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="e.g., Data Structures & Algorithms"
                />
              </FormField>
              <FormField
                id="wiz-code"
                label="Exam code (optional)"
                helperText="Auto-generated if left blank."
              >
                <Input
                  id="wiz-code"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="e.g., MID-2026-CS301"
                />
              </FormField>
              <FormField id="wiz-dept" label="Department" required>
                <Select
                  id="wiz-dept"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  options={TEACHER_DEPARTMENTS.map((d) => ({
                    value: d,
                    label: d,
                  }))}
                />
              </FormField>
              <FormField id="wiz-year" label="Academic year" required>
                <Select
                  id="wiz-year"
                  value={year}
                  onChange={(e) =>
                    setYear(e.target.value as "1" | "2" | "3" | "4")
                  }
                  options={[
                    { value: "1", label: "Year 1" },
                    { value: "2", label: "Year 2" },
                    { value: "3", label: "Year 3" },
                    { value: "4", label: "Year 4" },
                  ]}
                />
              </FormField>
              <FormField id="wiz-date" label="Examination date" required>
                <Input
                  id="wiz-date"
                  type="date"
                  value={examDate}
                  onChange={(e) => setExamDate(e.target.value)}
                />
              </FormField>
              <FormField id="wiz-dur" label="Duration (minutes)">
                <Input
                  id="wiz-dur"
                  type="number"
                  min={15}
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(e.target.value)}
                />
              </FormField>
            </CardContent>
          </>
        ) : null}

        {step === 2 ? (
          <>
            <CardHeader>
              <CardTitle>Step 2: Upload Question Paper</CardTitle>
              <CardDescription>
                Upload the official question paper as a PDF or image (PNG, JPG, WEBP — max 15 MB).
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <label className="flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-border-strong bg-background px-6 py-10 text-center transition-colors hover:border-primary hover:bg-primary-soft/30">
                <UploadCloud
                  className="h-8 w-8 text-primary"
                  aria-hidden="true"
                />
                <span className="mt-3 text-sm font-medium text-foreground">
                  {questionPaper
                    ? "Replace question paper file"
                    : "Click to select PDF or image"}
                </span>
                <span className="mt-1 text-xs text-foreground-muted">
                  Supports PDF, PNG, JPG, or WEBP files up to 15 MB.
                </span>
                <input
                  type="file"
                  accept="application/pdf,image/*"
                  onChange={handlePaperUpload}
                  className="sr-only"
                />
              </label>

              {questionPaper ? (
                <div className="space-y-3 rounded-md border border-border bg-background p-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-md border border-primary-border bg-primary-soft text-primary">
                        <FileText className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-foreground">
                          {questionPaper.name}
                        </p>
                        <p className="text-xs text-foreground-muted">
                          {questionPaper.type || "Document"} &middot;{" "}
                          {formatBytes(questionPaper.sizeBytes)}
                        </p>
                      </div>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setQuestionPaper(null)}
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Remove
                    </Button>
                  </div>

                  {questionPaper.previewUrl ? (
                    <div className="overflow-hidden rounded border border-border bg-surface p-2">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={questionPaper.previewUrl}
                        alt="Uploaded question paper preview"
                        className="mx-auto max-h-72 object-contain"
                      />
                    </div>
                  ) : null}
                </div>
              ) : (
                <p className="text-xs text-foreground-muted">
                  You may skip this step for now and upload the question paper
                  later from Question Paper Management.
                </p>
              )}
            </CardContent>
          </>
        ) : null}

        {step === 3 ? (
          <>
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <CardTitle>Step 3: Add Questions Manually</CardTitle>
                  <CardDescription>
                    Add, edit, or delete questions across different question types.
                  </CardDescription>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={loadQuickSampleText}
                >
                  Load sample questions (2, 2, 13 marks)
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Add / edit form */}
              <div className="space-y-3 rounded-md border border-border bg-background p-4">
                <div className="grid gap-3 sm:grid-cols-3">
                  <FormField id="wiz-qtype" label="Question type">
                    <Select
                      id="wiz-qtype"
                      value={qType}
                      onChange={(e) =>
                        setQType(e.target.value as QuestionType)
                      }
                      options={Object.entries(QUESTION_TYPE_LABELS).map(
                        ([value, label]) => ({ value, label })
                      )}
                    />
                  </FormField>
                  <div className="sm:col-span-2">
                    <FormField id="wiz-qtext" label="Question text" required>
                      <textarea
                        id="wiz-qtext"
                        rows={2}
                        value={qText}
                        onChange={(e) => setQText(e.target.value)}
                        placeholder="Type the examination question here..."
                        className="w-full rounded-md border border-border-strong bg-surface px-3 py-2 text-sm text-foreground placeholder:text-foreground-muted focus:border-primary focus:outline-none"
                      />
                    </FormField>
                  </div>
                </div>
                <div className="flex justify-end gap-2">
                  {editingQId ? (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setEditingQId(null);
                        setQText("");
                      }}
                    >
                      Cancel edit
                    </Button>
                  ) : null}
                  <Button size="sm" onClick={handleAddOrUpdateQuestion}>
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    {editingQId ? "Update question" : "Add question"}
                  </Button>
                </div>
              </div>

              {/* Current questions list */}
              <div className="divide-y divide-border rounded-md border border-border">
                {questions.length === 0 ? (
                  <p className="p-6 text-center text-xs text-foreground-muted">
                    No questions added yet. Add a question above or load the sample structure.
                  </p>
                ) : (
                  questions.map((q) => (
                    <div
                      key={q.id}
                      className="flex flex-col gap-3 p-4 sm:flex-row sm:items-start sm:justify-between"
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
                        <input
                          type="text"
                          value={q.text}
                          onChange={(e) =>
                            setQuestions((prev) =>
                              prev.map((item) =>
                                item.id === q.id
                                  ? { ...item, text: e.target.value }
                                  : item
                              )
                            )
                          }
                          placeholder={`Enter text for Question ${q.number}...`}
                          aria-label={`Question ${q.number} text`}
                          className="h-9 w-full rounded-md border border-border bg-surface px-3 text-sm text-foreground focus:border-primary focus:outline-none"
                        />
                      </div>
                      <div className="flex shrink-0 items-center gap-1 self-end sm:self-start">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleEditQuestionClick(q)}
                          aria-label={`Edit Question ${q.number}`}
                          className="h-8 w-8 px-0"
                        >
                          <Pencil className="h-4 w-4" aria-hidden="true" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDeleteQuestion(q.id)}
                          aria-label={`Delete Question ${q.number}`}
                          className="h-8 w-8 px-0 text-danger hover:bg-danger-soft hover:text-danger"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </Button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </>
        ) : null}

        {step === 4 ? (
          <>
            <CardHeader>
              <CardTitle>Step 4: Configure Maximum Marks</CardTitle>
              <CardDescription>
                Assign maximum marks for each question. Negative values are not allowed.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="divide-y divide-border rounded-md border border-border">
                {questions.map((q) => {
                  const isInvalid = q.maxMarks <= 0;
                  return (
                    <div
                      key={q.id}
                      className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-semibold text-primary">
                            Question {q.number}
                          </span>
                          <Badge variant="neutral">
                            {QUESTION_TYPE_LABELS[q.type]}
                          </Badge>
                        </div>
                        <p className="mt-1 truncate text-sm text-foreground-secondary">
                          {q.text || "Question text not entered"}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <label
                          htmlFor={`marks-${q.id}`}
                          className="text-xs font-medium text-foreground-muted whitespace-nowrap"
                        >
                          Max marks
                        </label>
                        <Input
                          id={`marks-${q.id}`}
                          type="number"
                          step="0.5"
                          min={0}
                          value={String(q.maxMarks)}
                          onChange={(e) => updateMarks(q.id, e.target.value)}
                          error={
                            isInvalid
                              ? q.maxMarks < 0
                                ? "No negatives"
                                : "Must be > 0"
                              : undefined
                          }
                          className="w-24 text-right font-mono"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex items-center justify-between rounded-md border border-primary-border bg-primary-soft px-4 py-3">
                <span className="text-sm font-medium text-primary">
                  Calculated Total Examination Marks
                </span>
                <span className="font-mono text-lg font-semibold text-primary">
                  {totalMarks} marks
                </span>
              </div>
            </CardContent>
          </>
        ) : null}

        {step === 5 ? (
          <>
            <CardHeader>
              <CardTitle>Step 5: Enter Model Answers</CardTitle>
              <CardDescription>
                Provide the reference answer and optional key terms for AI evaluation comparison.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {questions.map((q) => (
                <div
                  key={q.id}
                  className="space-y-3 rounded-md border border-border bg-background p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-primary">
                      Question {q.number} &middot; {q.maxMarks} marks
                    </span>
                    <Badge variant="neutral">
                      {QUESTION_TYPE_LABELS[q.type]}
                    </Badge>
                  </div>
                  <p className="text-sm font-medium text-foreground">
                    {q.text}
                  </p>
                  <FormField
                    id={`ma-${q.id}`}
                    label="Model answer"
                  >
                    <textarea
                      id={`ma-${q.id}`}
                      rows={3}
                      value={q.modelAnswer}
                      onChange={(e) =>
                        setQuestions((prev) =>
                          prev.map((item) =>
                            item.id === q.id
                              ? { ...item, modelAnswer: e.target.value }
                              : item
                          )
                        )
                      }
                      placeholder="Enter expected reference solution..."
                      className="w-full rounded-md border border-border-strong bg-surface px-3 py-2 text-sm text-foreground placeholder:text-foreground-muted focus:border-primary focus:outline-none"
                    />
                  </FormField>
                  <FormField
                    id={`kw-${q.id}`}
                    label="Key concepts / keywords (comma separated)"
                  >
                    <Input
                      id={`kw-${q.id}`}
                      value={q.keywords.join(", ")}
                      onChange={(e) =>
                        setQuestions((prev) =>
                          prev.map((item) =>
                            item.id === q.id
                              ? {
                                  ...item,
                                  keywords: e.target.value
                                    .split(",")
                                    .map((k) => k.trim())
                                    .filter(Boolean),
                                }
                              : item
                          )
                        )
                      }
                      placeholder="e.g., upper bound, priority queue, O(log n)"
                    />
                  </FormField>
                </div>
              ))}
            </CardContent>
          </>
        ) : null}

        {step === 6 ? (
          <>
            <CardHeader>
              <CardTitle>Step 6: Configure Evaluation Rubrics</CardTitle>
              <CardDescription>
                Break down each question&apos;s maximum marks into specific grading criteria.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {questions.map((q) => {
                const rubricTotal = calculateRubricTotalMarks(q.rubric);
                const matched = rubricTotal === q.maxMarks;

                return (
                  <div
                    key={q.id}
                    className="space-y-3 rounded-md border border-border bg-background p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="font-mono text-xs font-semibold text-primary">
                          Question {q.number} &middot; Max {q.maxMarks} marks
                        </p>
                        <p className="mt-0.5 text-sm font-medium text-foreground">
                          {q.text}
                        </p>
                      </div>
                      <Badge variant={matched ? "success" : "warning"}>
                        Rubric: {rubricTotal}/{q.maxMarks} marks
                      </Badge>
                    </div>

                    <div className="space-y-2">
                      {q.rubric.map((crit) => (
                        <div
                          key={crit.id}
                          className="grid gap-2 rounded border border-border bg-surface p-3 sm:grid-cols-12 sm:items-center"
                        >
                          <div className="sm:col-span-4">
                            <Input
                              aria-label="Criterion title"
                              value={crit.title}
                              onChange={(e) =>
                                updateRubricCriterion(q.id, crit.id, {
                                  title: e.target.value,
                                })
                              }
                              placeholder="Criterion name"
                            />
                          </div>
                          <div className="sm:col-span-5">
                            <Input
                              aria-label="Criterion description"
                              value={crit.description}
                              onChange={(e) =>
                                updateRubricCriterion(q.id, crit.id, {
                                  description: e.target.value,
                                })
                              }
                              placeholder="Expected detail for full marks"
                            />
                          </div>
                          <div className="sm:col-span-2">
                            <Input
                              aria-label="Criterion marks"
                              type="number"
                              min={0}
                              step="0.5"
                              value={String(crit.maxMarks)}
                              onChange={(e) =>
                                updateRubricCriterion(q.id, crit.id, {
                                  maxMarks: Math.max(0, Number(e.target.value) || 0),
                                })
                              }
                              className="text-right font-mono"
                            />
                          </div>
                          <div className="flex justify-end sm:col-span-1">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() =>
                                removeRubricCriterion(q.id, crit.id)
                              }
                              aria-label="Remove criterion"
                              className="h-8 w-8 px-0 text-danger hover:bg-danger-soft"
                            >
                              <Trash2 className="h-4 w-4" aria-hidden="true" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>

                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => addRubricCriterion(q.id)}
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      Add criterion
                    </Button>
                  </div>
                );
              })}
            </CardContent>
          </>
        ) : null}

        {step === 7 ? (
          <>
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <CardTitle>Step 7: Preview &amp; Save Examination</CardTitle>
                  <CardDescription>
                    Review the complete examination structure and automatic total marks before saving.
                  </CardDescription>
                </div>
                <Badge variant="primary">Total: {totalMarks} marks</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Metadata summary */}
              <dl className="grid gap-3 rounded-md border border-border bg-background p-4 text-xs sm:grid-cols-3">
                <div>
                  <dt className="text-foreground-muted">Examination Name</dt>
                  <dd className="mt-1 text-sm font-semibold text-foreground">
                    {name || "—"}
                  </dd>
                </div>
                <div>
                  <dt className="text-foreground-muted">Subject</dt>
                  <dd className="mt-1 text-sm font-medium text-foreground">
                    {subject || "—"}
                  </dd>
                </div>
                <div>
                  <dt className="text-foreground-muted">Department &amp; Year</dt>
                  <dd className="mt-1 text-sm font-medium text-foreground">
                    {department} (Year {year})
                  </dd>
                </div>
                <div>
                  <dt className="text-foreground-muted">Date &amp; Duration</dt>
                  <dd className="mt-1 font-mono text-sm font-medium text-foreground">
                    {examDate} &middot; {durationMinutes}m
                  </dd>
                </div>
                <div>
                  <dt className="text-foreground-muted">Question Paper</dt>
                  <dd className="mt-1 text-sm font-medium text-foreground">
                    {questionPaper ? questionPaper.name : "Not uploaded yet"}
                  </dd>
                </div>
                <div>
                  <dt className="text-foreground-muted">Total Exam Marks</dt>
                  <dd className="mt-1 font-mono text-base font-semibold text-primary">
                    {totalMarks} marks ({questions.length} questions)
                  </dd>
                </div>
              </dl>

              {/* Question-by-question preview */}
              <div className="space-y-3">
                {questions.map((q) => (
                  <div
                    key={q.id}
                    className="rounded-md border border-border bg-surface p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-semibold text-primary">
                          Question {q.number}
                        </span>
                        <Badge variant="neutral">
                          {QUESTION_TYPE_LABELS[q.type]}
                        </Badge>
                      </div>
                      <Badge variant="primary">{q.maxMarks} marks</Badge>
                    </div>
                    <p className="mt-2 text-sm font-medium text-foreground">
                      {q.text}
                    </p>
                    <p className="mt-2 rounded border border-border bg-background p-2.5 text-xs leading-5 text-foreground-secondary">
                      <span className="font-semibold text-foreground">
                        Model Answer:{" "}
                      </span>
                      {q.modelAnswer || "Not provided yet."}
                    </p>
                    {q.rubric.length > 0 ? (
                      <div className="mt-2.5 space-y-1">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-foreground-muted">
                          Evaluation Rubric ({calculateRubricTotalMarks(q.rubric)} marks)
                        </p>
                        <ul className="grid gap-1.5 sm:grid-cols-2">
                          {q.rubric.map((r) => (
                            <li
                              key={r.id}
                              className="flex items-center justify-between rounded border border-border bg-background px-2.5 py-1.5 text-xs"
                            >
                              <span className="truncate text-foreground-secondary">
                                {r.title || "Untitled criterion"}
                              </span>
                              <span className="ml-2 font-mono font-semibold text-foreground">
                                {r.maxMarks}m
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : null}
                  </div>
                ))}
              </div>
            </CardContent>
          </>
        ) : null}

        {/* Wizard footer navigation */}
        <div className="flex items-center justify-between border-t border-border bg-surface-muted/40 px-5 py-3.5">
          <Button
            variant="outline"
            size="sm"
            onClick={goBack}
            disabled={step === 1}
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Previous
          </Button>
          <span className="text-xs font-medium text-foreground-muted">
            Step {step} of {STEPS.length}
          </span>
          {step < 7 ? (
            <Button size="sm" onClick={goNext}>
              Next step
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Button>
          ) : (
            <Button size="sm" onClick={handleSaveExamination}>
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              Save examination
            </Button>
          )}
        </div>
      </Card>
    </div>
  );
}
