"use client";

import { useState } from "react";
import { Plus, Save, Trash2 } from "lucide-react";
import { useTeacherStore } from "@/components/teacher/teacher-store";
import { FormAlert } from "@/components/forms";
import { PageHeader } from "@/components/layout/page-header";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
  Select,
} from "@/components/ui";
import {
  calculateRubricTotalMarks,
  type RubricCriterion,
} from "@/types/teacher";

function makeId() {
  return `rub-${Math.random().toString(36).slice(2, 8)}`;
}

export function RubricsView() {
  const { exams, updateRubric } = useTeacherStore();
  const [selectedExamId, setSelectedExamId] = useState(exams[0]?.id ?? "");
  const [notice, setNotice] = useState<{
    variant: "success" | "error";
    text: string;
  } | null>(null);

  const exam = exams.find((e) => e.id === selectedExamId) ?? exams[0];

  if (!exam) {
    return (
      <div className="space-y-4">
        <PageHeader title="Rubric Configuration" />
        <Card className="p-6 text-sm text-foreground-muted">
          No examinations available.
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Rubric Configuration"
        description="Define question-specific grading criteria and mark weights. Negative marks are rejected automatically."
      />

      <div className="w-full max-w-md rounded-lg border border-border bg-surface p-4">
        <Select
          aria-label="Select examination"
          value={exam.id}
          onChange={(e) => {
            setSelectedExamId(e.target.value);
            setNotice(null);
          }}
          options={exams.map((e) => ({
            value: e.id,
            label: `${e.code} — ${e.name}`,
          }))}
        />
      </div>

      {notice ? (
        <FormAlert variant={notice.variant}>{notice.text}</FormAlert>
      ) : null}

      <div className="space-y-4">
        {exam.questions.map((q) => (
          <QuestionRubricEditor
            key={q.id}
            questionNumber={q.number}
            questionText={q.text}
            maxMarks={q.maxMarks}
            initialRubric={q.rubric}
            onSave={(rubric) => {
              const neg = rubric.find((r) => r.maxMarks < 0);
              if (neg) {
                setNotice({
                  variant: "error",
                  text: `Question ${q.number} rubric cannot contain negative marks.`,
                });
                return;
              }
              updateRubric(exam.id, q.id, rubric);
              setNotice({
                variant: "success",
                text: `Saved rubric criteria for Question ${q.number}.`,
              });
            }}
          />
        ))}
      </div>
    </div>
  );
}

function QuestionRubricEditor({
  questionNumber,
  questionText,
  maxMarks,
  initialRubric,
  onSave,
}: {
  questionNumber: number;
  questionText: string;
  maxMarks: number;
  initialRubric: RubricCriterion[];
  onSave: (rubric: RubricCriterion[]) => void;
}) {
  const [criteria, setCriteria] = useState<RubricCriterion[]>(initialRubric);
  const rubricTotal = calculateRubricTotalMarks(criteria);
  const matches = rubricTotal === maxMarks;

  function addRow() {
    const remaining = Math.max(0, maxMarks - rubricTotal);
    setCriteria((prev) => [
      ...prev,
      {
        id: makeId(),
        title: "",
        description: "",
        maxMarks: remaining,
      },
    ]);
  }

  function updateRow(id: string, patch: Partial<RubricCriterion>) {
    setCriteria((prev) =>
      prev.map((row) => (row.id === id ? { ...row, ...patch } : row))
    );
  }

  function removeRow(id: string) {
    setCriteria((prev) => prev.filter((row) => row.id !== id));
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <CardTitle className="font-mono text-primary">
              Question {questionNumber} &middot; {maxMarks} marks
            </CardTitle>
            <CardDescription className="mt-1 text-sm text-foreground">
              {questionText}
            </CardDescription>
          </div>
          <Badge variant={matches ? "success" : "warning"}>
            Allocated: {rubricTotal}/{maxMarks} marks
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {criteria.length === 0 ? (
          <p className="rounded-md border border-dashed border-border-strong bg-background p-4 text-center text-xs text-foreground-muted">
            No rubric criteria configured yet.
          </p>
        ) : (
          <div className="space-y-2">
            {criteria.map((row) => (
              <div
                key={row.id}
                className="grid gap-2 rounded-md border border-border bg-background p-3 sm:grid-cols-12 sm:items-center"
              >
                <div className="sm:col-span-4">
                  <Input
                    aria-label="Criterion title"
                    value={row.title}
                    onChange={(e) =>
                      updateRow(row.id, { title: e.target.value })
                    }
                    placeholder="Criterion title"
                  />
                </div>
                <div className="sm:col-span-5">
                  <Input
                    aria-label="Criterion description"
                    value={row.description}
                    onChange={(e) =>
                      updateRow(row.id, { description: e.target.value })
                    }
                    placeholder="Evaluation guidance"
                  />
                </div>
                <div className="sm:col-span-2">
                  <Input
                    aria-label="Criterion marks"
                    type="number"
                    min={0}
                    step="0.5"
                    value={String(row.maxMarks)}
                    onChange={(e) =>
                      updateRow(row.id, {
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
                    onClick={() => removeRow(row.id)}
                    aria-label="Delete criterion"
                    className="h-8 w-8 px-0 text-danger hover:bg-danger-soft"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
          <Button variant="outline" size="sm" onClick={addRow}>
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Add criterion
          </Button>
          <Button size="sm" onClick={() => onSave(criteria)}>
            <Save className="h-3.5 w-3.5" aria-hidden="true" />
            Save rubric
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
