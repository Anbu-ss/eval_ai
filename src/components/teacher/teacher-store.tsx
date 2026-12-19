"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { apiGet, apiPost, apiPut } from "@/lib/api/client";
import {
  INITIAL_SUBMISSIONS,
  INITIAL_TEACHER_EXAMS,
} from "@/data/teacher-sample";
import type {
  ExamQuestion,
  QuestionEvaluation,
  QuestionPaperFile,
  RubricCriterion,
  StudentSubmission,
  SubmissionStatus,
  TeacherExam,
} from "@/types/teacher";

interface TeacherStoreContextValue {
  exams: TeacherExam[];
  submissions: StudentSubmission[];
  createExam: (exam: Omit<TeacherExam, "id" | "createdAt">) => TeacherExam;
  updateExamPaper: (examId: string, paper: QuestionPaperFile | null) => void;
  addQuestion: (examId: string, question: Omit<ExamQuestion, "id" | "number">) => void;
  updateQuestion: (
    examId: string,
    questionId: string,
    patch: Partial<ExamQuestion>
  ) => void;
  deleteQuestion: (examId: string, questionId: string) => void;
  updateModelAnswer: (
    examId: string,
    questionId: string,
    modelAnswer: string,
    keywords: string[]
  ) => void;
  updateRubric: (
    examId: string,
    questionId: string,
    rubric: RubricCriterion[]
  ) => void;
  addSubmission: (
    submission: Omit<StudentSubmission, "id" | "submittedAt" | "evaluations">
  ) => void;
  deleteSubmission: (submissionId: string) => void;
  runSimulatedAiEvaluation: (examId: string) => number;
  saveSubmissionReview: (
    submissionId: string,
    evaluations: QuestionEvaluation[],
    nextStatus?: SubmissionStatus
  ) => void;
  setSubmissionStatus: (submissionId: string, status: SubmissionStatus) => void;
  publishExamResults: (examId: string) => number;
}

const TeacherStoreContext = createContext<TeacherStoreContextValue | null>(null);

function makeId(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 8)}`;
}

function renumberQuestions(questions: ExamQuestion[]): ExamQuestion[] {
  return questions.map((q, index) => ({ ...q, number: index + 1 }));
}

export function TeacherStoreProvider({
  useMysqlApi = false,
  children,
}: {
  useMysqlApi?: boolean;
  children: ReactNode;
}) {
  const [exams, setExams] = useState<TeacherExam[]>(INITIAL_TEACHER_EXAMS);
  const [submissions, setSubmissions] =
    useState<StudentSubmission[]>(INITIAL_SUBMISSIONS);

  useEffect(() => {
    if (!useMysqlApi) return;
    let active = true;

    async function hydrateTeacher() {
      const [examRes, subRes] = await Promise.all([
        apiGet<TeacherExam[]>("/api/teacher/exams"),
        apiGet<StudentSubmission[]>("/api/teacher/submissions"),
      ]);
      if (!active) return;
      if (examRes.success && examRes.data && examRes.data.length > 0) {
        setExams(
          examRes.data.map((e) => ({
            ...e,
            id: String(e.id),
            questions: e.questions ?? [],
          }))
        );
      }
      if (subRes.success && subRes.data) {
        setSubmissions(
          subRes.data.map((s) => ({
            ...s,
            id: String(s.id),
            examId: String(s.examId),
            evaluations: s.evaluations ?? [],
          }))
        );
      }
    }

    hydrateTeacher();
    return () => {
      active = false;
    };
  }, [useMysqlApi]);

  const createExam = useCallback(
    (input: Omit<TeacherExam, "id" | "createdAt">) => {
      const next: TeacherExam = {
        ...input,
        id: makeId("texm"),
        questions: renumberQuestions(input.questions),
        createdAt: new Date().toISOString().slice(0, 10),
      };
      setExams((prev) => [next, ...prev]);
      return next;
    },
    []
  );

  const updateExamPaper = useCallback(
    (examId: string, paper: QuestionPaperFile | null) => {
      setExams((prev) =>
        prev.map((exam) =>
          exam.id === examId ? { ...exam, questionPaper: paper } : exam
        )
      );
    },
    []
  );

  const addQuestion = useCallback(
    (examId: string, question: Omit<ExamQuestion, "id" | "number">) => {
      setExams((prev) =>
        prev.map((exam) => {
          if (exam.id !== examId) return exam;
          const nextQuestions = renumberQuestions([
            ...exam.questions,
            {
              ...question,
              id: makeId("q"),
              number: exam.questions.length + 1,
            },
          ]);
          return { ...exam, questions: nextQuestions };
        })
      );
    },
    []
  );

  const updateQuestion = useCallback(
    (examId: string, questionId: string, patch: Partial<ExamQuestion>) => {
      setExams((prev) =>
        prev.map((exam) => {
          if (exam.id !== examId) return exam;
          return {
            ...exam,
            questions: exam.questions.map((q) =>
              q.id === questionId ? { ...q, ...patch } : q
            ),
          };
        })
      );
    },
    []
  );

  const deleteQuestion = useCallback((examId: string, questionId: string) => {
    setExams((prev) =>
      prev.map((exam) => {
        if (exam.id !== examId) return exam;
        return {
          ...exam,
          questions: renumberQuestions(
            exam.questions.filter((q) => q.id !== questionId)
          ),
        };
      })
    );
  }, []);

  const updateModelAnswer = useCallback(
    (
      examId: string,
      questionId: string,
      modelAnswer: string,
      keywords: string[]
    ) => {
      setExams((prev) =>
        prev.map((exam) => {
          if (exam.id !== examId) return exam;
          return {
            ...exam,
            questions: exam.questions.map((q) =>
              q.id === questionId ? { ...q, modelAnswer, keywords } : q
            ),
          };
        })
      );
      if (useMysqlApi) {
        void apiPut("/api/teacher/model-answers", {
          questionId,
          answerText: modelAnswer,
          keywords,
        });
      }
    },
    [useMysqlApi]
  );

  const updateRubric = useCallback(
    (examId: string, questionId: string, rubric: RubricCriterion[]) => {
      setExams((prev) =>
        prev.map((exam) => {
          if (exam.id !== examId) return exam;
          return {
            ...exam,
            questions: exam.questions.map((q) =>
              q.id === questionId ? { ...q, rubric } : q
            ),
          };
        })
      );
      if (useMysqlApi) {
        void apiPut("/api/teacher/rubrics", {
          questionId,
          criteria: rubric.map((r) => ({
            title: r.title,
            description: r.description,
            maxMarks: r.maxMarks,
          })),
        });
      }
    },
    [useMysqlApi]
  );

  const addSubmission = useCallback(
    (
      input: Omit<StudentSubmission, "id" | "submittedAt" | "evaluations">
    ) => {
      const stamp = new Date().toISOString().slice(0, 16).replace("T", " ");
      setSubmissions((prev) => [
        {
          ...input,
          id: makeId("subm"),
          submittedAt: stamp,
          evaluations: [],
        },
        ...prev,
      ]);
    },
    []
  );

  const deleteSubmission = useCallback((submissionId: string) => {
    setSubmissions((prev) => prev.filter((row) => row.id !== submissionId));
  }, []);

  const runSimulatedAiEvaluation = useCallback(
    (examId: string): number => {
      const exam = exams.find((e) => e.id === examId);
      if (!exam || exam.questions.length === 0) return 0;

      let count = 0;
      setSubmissions((prev) =>
        prev.map((sub) => {
          if (
            sub.examId !== examId ||
            (sub.status !== "uploaded" && sub.status !== "queued")
          ) {
            return sub;
          }
          count += 1;

          const evaluations: QuestionEvaluation[] = exam.questions.map(
            (q, idx) => {
              // Deterministic simulated score ratio between 0.72 and 0.94
              const seed = (sub.studentName.length + idx * 7 + q.maxMarks) % 5;
              const ratio = 0.72 + seed * 0.055;
              const rawMarks = Math.round(q.maxMarks * ratio * 2) / 2;
              const aiMarks = Math.min(q.maxMarks, Math.max(0, rawMarks));
              const confidence = 81 + ((seed * 4 + idx * 3) % 17);

              return {
                questionId: q.id,
                extractedText: `Simulated OCR excerpt for Question ${q.number} (${sub.registerNumber}): Student addressed core concepts related to ${q.keywords.slice(0, 2).join(", ") || q.text.slice(0, 48)}.`,
                aiMarks,
                moderatedMarks: aiMarks,
                aiConfidence: confidence,
                aiFeedback:
                  confidence >= 88
                    ? "High alignment with rubric criteria and key terminology."
                    : "Partial coverage detected; recommended for teacher review.",
                teacherComment: "",
              };
            }
          );

          return {
            ...sub,
            status: "ai_evaluated",
            evaluations,
          };
        })
      );

      if (count > 0) {
        setExams((prev) =>
          prev.map((e) =>
            e.id === examId && e.status !== "published"
              ? { ...e, status: "evaluating" }
              : e
          )
        );
      }

      return count;
    },
    [exams]
  );

  const saveSubmissionReview = useCallback(
    (
      submissionId: string,
      evaluations: QuestionEvaluation[],
      nextStatus: SubmissionStatus = "reviewed"
    ) => {
      setSubmissions((prev) =>
        prev.map((sub) =>
          sub.id === submissionId
            ? { ...sub, evaluations, status: nextStatus }
            : sub
        )
      );
    },
    []
  );

  const setSubmissionStatus = useCallback(
    (submissionId: string, status: SubmissionStatus) => {
      setSubmissions((prev) =>
        prev.map((sub) =>
          sub.id === submissionId ? { ...sub, status } : sub
        )
      );
    },
    []
  );

  const publishExamResults = useCallback(
    (examId: string): number => {
      let count = 0;
      setSubmissions((prev) =>
        prev.map((sub) => {
          if (sub.examId === examId && sub.status === "reviewed") {
            count += 1;
            return { ...sub, status: "published" };
          }
          return sub;
        })
      );
      if (count > 0) {
        setExams((prev) =>
          prev.map((e) => (e.id === examId ? { ...e, status: "published" } : e))
        );
      }
      if (useMysqlApi) {
        void apiPost("/api/teacher/results/publish", {
          examId,
          action: "publish",
        });
      }
      return count;
    },
    [useMysqlApi]
  );

  const value = useMemo<TeacherStoreContextValue>(
    () => ({
      exams,
      submissions,
      createExam,
      updateExamPaper,
      addQuestion,
      updateQuestion,
      deleteQuestion,
      updateModelAnswer,
      updateRubric,
      addSubmission,
      deleteSubmission,
      runSimulatedAiEvaluation,
      saveSubmissionReview,
      setSubmissionStatus,
      publishExamResults,
    }),
    [
      exams,
      submissions,
      createExam,
      updateExamPaper,
      addQuestion,
      updateQuestion,
      deleteQuestion,
      updateModelAnswer,
      updateRubric,
      addSubmission,
      deleteSubmission,
      runSimulatedAiEvaluation,
      saveSubmissionReview,
      setSubmissionStatus,
      publishExamResults,
    ]
  );

  return (
    <TeacherStoreContext value={value}>{children}</TeacherStoreContext>
  );
}

export function useTeacherStore(): TeacherStoreContextValue {
  const ctx = useContext(TeacherStoreContext);
  if (!ctx) {
    throw new Error("useTeacherStore must be used within TeacherStoreProvider.");
  }
  return ctx;
}
