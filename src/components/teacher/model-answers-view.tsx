"use client";

import { useState } from "react";
import { Save } from "lucide-react";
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
  Input,
  Select,
} from "@/components/ui";
import { QUESTION_TYPE_LABELS } from "@/types/teacher";

export function ModelAnswersView() {
  const { exams, updateModelAnswer } = useTeacherStore();
  const [selectedExamId, setSelectedExamId] = useState(exams[0]?.id ?? "");
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const exam = exams.find((e) => e.id === selectedExamId) ?? exams[0];

  if (!exam) {
    return (
      <div className="space-y-4">
        <PageHeader title="Model Answer Management" />
        <Card className="p-6 text-sm text-foreground-muted">
          No examinations available.
        </Card>
      </div>
    );
  }

  const completed = exam.questions.filter(
    (q) => q.modelAnswer.trim().length > 0
  ).length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Model Answer Management"
        description="Maintain reference answers and expected keywords used during automated handwriting evaluation."
      />

      <div className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="w-full sm:max-w-md">
          <Select
            aria-label="Select examination"
            value={exam.id}
            onChange={(e) => {
              setSelectedExamId(e.target.value);
              setSavedNotice(null);
            }}
            options={exams.map((e) => ({
              value: e.id,
              label: `${e.code} — ${e.name}`,
            }))}
          />
        </div>
        <Badge variant={completed === exam.questions.length ? "success" : "warning"}>
          {completed}/{exam.questions.length} model answers ready
        </Badge>
      </div>

      {savedNotice ? (
        <FormAlert variant="success">{savedNotice}</FormAlert>
      ) : null}

      <div className="space-y-4">
        {exam.questions.map((q) => (
          <ModelAnswerCard
            key={q.id}
            questionNumber={q.number}
            questionType={QUESTION_TYPE_LABELS[q.type]}
            questionText={q.text}
            maxMarks={q.maxMarks}
            initialAnswer={q.modelAnswer}
            initialKeywords={q.keywords.join(", ")}
            onSave={(answer, keywords) => {
              updateModelAnswer(exam.id, q.id, answer, keywords);
              setSavedNotice(`Saved model answer for Question ${q.number}.`);
            }}
          />
        ))}
      </div>
    </div>
  );
}

function ModelAnswerCard({
  questionNumber,
  questionType,
  questionText,
  maxMarks,
  initialAnswer,
  initialKeywords,
  onSave,
}: {
  questionNumber: number;
  questionType: string;
  questionText: string;
  maxMarks: number;
  initialAnswer: string;
  initialKeywords: string;
  onSave: (answer: string, keywords: string[]) => void;
}) {
  const [answer, setAnswer] = useState(initialAnswer);
  const [keywords, setKeywords] = useState(initialKeywords);

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <CardTitle className="font-mono text-primary">
              Question {questionNumber}
            </CardTitle>
            <Badge variant="neutral">{questionType}</Badge>
          </div>
          <Badge variant="primary">{maxMarks} marks</Badge>
        </div>
        <CardDescription className="text-sm text-foreground">
          {questionText}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <FormField id={`ma-edit-${questionNumber}`} label="Model answer">
          <textarea
            id={`ma-edit-${questionNumber}`}
            rows={4}
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            placeholder="Write the expected model answer..."
            className="w-full rounded-md border border-border-strong bg-surface px-3 py-2 text-sm text-foreground placeholder:text-foreground-muted focus:border-primary focus:outline-none"
          />
        </FormField>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="flex-1">
            <FormField
              id={`kw-edit-${questionNumber}`}
              label="Expected keywords (comma separated)"
            >
              <Input
                id={`kw-edit-${questionNumber}`}
                value={keywords}
                onChange={(e) => setKeywords(e.target.value)}
                placeholder="e.g., upper bound, O(log n), binary search"
              />
            </FormField>
          </div>
          <Button
            size="sm"
            onClick={() =>
              onSave(
                answer.trim(),
                keywords
                  .split(",")
                  .map((k) => k.trim())
                  .filter(Boolean)
              )
            }
          >
            <Save className="h-3.5 w-3.5" aria-hidden="true" />
            Save answer
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
