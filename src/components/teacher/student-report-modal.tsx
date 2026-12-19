"use client";

import { Printer } from "lucide-react";
import { Badge, Button, Modal, StatusBadge } from "@/components/ui";
import {
  buildRowResultStatus,
  DEFAULT_PASSING_PERCENTAGE,
  getSubmissionTotal,
} from "@/lib/results/analytics";
import {
  calculateExamTotalMarks,
  computeGrade,
  QUESTION_TYPE_LABELS,
  type StudentSubmission,
  type TeacherExam,
} from "@/types/teacher";

interface StudentReportModalProps {
  open: boolean;
  onClose: () => void;
  exam: TeacherExam;
  submission: StudentSubmission | null;
}

export function StudentReportModal({
  open,
  onClose,
  exam,
  submission,
}: StudentReportModalProps) {
  if (!submission) return null;

  const maxMarks = calculateExamTotalMarks(exam.questions);
  const totalMarks = getSubmissionTotal(submission);
  const percentage = maxMarks > 0 ? (totalMarks / maxMarks) * 100 : 0;
  const grade = computeGrade(percentage);
  const resultStatus = buildRowResultStatus(
    percentage,
    DEFAULT_PASSING_PERCENTAGE
  );

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Individual Student Result Report"
      description={`${exam.name} (${exam.code})`}
      size="xl"
      footer={
        <>
          <Button
            variant="outline"
            size="sm"
            onClick={() => window.print()}
            className="print:hidden"
          >
            <Printer className="h-3.5 w-3.5" aria-hidden="true" />
            Print / Save PDF
          </Button>
          <Button size="sm" onClick={onClose} className="print:hidden">
            Close
          </Button>
        </>
      }
    >
      <div className="space-y-5">
        {/* Student & Exam summary */}
        <div className="grid gap-3 rounded-md border border-border bg-background p-4 text-xs sm:grid-cols-2">
          <div>
            <p className="text-foreground-muted">Student Name</p>
            <p className="mt-0.5 text-sm font-semibold text-foreground">
              {submission.studentName}
            </p>
          </div>
          <div>
            <p className="text-foreground-muted">Register Number</p>
            <p className="mt-0.5 font-mono text-sm font-semibold text-foreground">
              {submission.registerNumber}
            </p>
          </div>
          <div>
            <p className="text-foreground-muted">Department &amp; Year</p>
            <p className="mt-0.5 text-sm font-medium text-foreground">
              {exam.department} (Year {exam.year})
            </p>
          </div>
          <div>
            <p className="text-foreground-muted">Subject &amp; Date</p>
            <p className="mt-0.5 text-sm font-medium text-foreground">
              {exam.subject} &middot; {exam.examDate}
            </p>
          </div>
        </div>

        {/* Score highlight strip */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-md border border-border bg-surface p-3 text-center">
            <p className="text-[11px] text-foreground-muted">Total Marks</p>
            <p className="mt-1 font-mono text-lg font-semibold text-foreground">
              {totalMarks}/{maxMarks}
            </p>
          </div>
          <div className="rounded-md border border-border bg-surface p-3 text-center">
            <p className="text-[11px] text-foreground-muted">Percentage</p>
            <p className="mt-1 font-mono text-lg font-semibold text-primary">
              {percentage.toFixed(1)}%
            </p>
          </div>
          <div className="rounded-md border border-border bg-surface p-3 text-center">
            <p className="text-[11px] text-foreground-muted">Grade</p>
            <p className="mt-1 text-lg font-semibold text-foreground">{grade}</p>
          </div>
          <div className="flex flex-col items-center justify-center rounded-md border border-border bg-surface p-3 text-center">
            <p className="mb-1 text-[11px] text-foreground-muted">Result</p>
            <Badge variant={resultStatus === "Pass" ? "success" : "danger"}>
              {resultStatus}
            </Badge>
          </div>
        </div>

        {/* Question-wise breakdown table */}
        <div className="overflow-x-auto rounded-md border border-border">
          <table className="w-full min-w-[540px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-border bg-surface-muted/60">
                <th className="px-3.5 py-2.5 font-semibold text-foreground-muted">
                  Question
                </th>
                <th className="px-3.5 py-2.5 font-semibold text-foreground-muted">
                  Type
                </th>
                <th className="px-3.5 py-2.5 text-right font-mono font-semibold text-foreground-muted">
                  Marks
                </th>
                <th className="px-3.5 py-2.5 font-semibold text-foreground-muted">
                  Feedback / Remark
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {exam.questions.map((q) => {
                const ev = submission.evaluations.find(
                  (item) => item.questionId === q.id
                );
                return (
                  <tr key={q.id}>
                    <td className="px-3.5 py-2.5 font-mono font-semibold text-primary">
                      Q{q.number}
                    </td>
                    <td className="px-3.5 py-2.5 text-foreground-secondary">
                      {QUESTION_TYPE_LABELS[q.type]}
                    </td>
                    <td className="px-3.5 py-2.5 text-right font-mono font-semibold text-foreground">
                      {ev ? `${ev.moderatedMarks} / ${q.maxMarks}` : `— / ${q.maxMarks}`}
                    </td>
                    <td className="px-3.5 py-2.5 text-foreground-secondary">
                      {ev?.teacherComment || ev?.aiFeedback || "—"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between text-xs text-foreground-muted">
          <span>
            Publication Status:{" "}
            <StatusBadge status={submission.status} />
          </span>
          <span>Generated by EvalAI</span>
        </div>
      </div>
    </Modal>
  );
}
