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
import { apiGet } from "@/lib/api/client";
import {
  INITIAL_STUDENT_EXAMS,
  INITIAL_STUDENT_RESULTS,
  INITIAL_STUDENT_SUBMISSIONS,
  SAMPLE_STUDENT_PROFILE,
} from "@/data/student-sample";
import type { AuthUser } from "@/types/auth";
import type {
  StudentExam,
  StudentProfileInfo,
  StudentPublishedResult,
  StudentSubmissionRecord,
  UploadedPageItem,
} from "@/types/student";

interface StudentStoreContextValue {
  student: StudentProfileInfo;
  exams: StudentExam[];
  submissions: StudentSubmissionRecord[];
  results: StudentPublishedResult[];
  submitAnswerSheet: (
    examId: string,
    pages: UploadedPageItem[],
    notes?: string
  ) => StudentSubmissionRecord | null;
}

const StudentStoreContext = createContext<StudentStoreContextValue | null>(null);

function makeId(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 8)}`;
}

export function StudentStoreProvider({
  user,
  useMysqlApi = false,
  children,
}: {
  user: AuthUser;
  useMysqlApi?: boolean;
  children: ReactNode;
}) {
  // Build student profile strictly from the authenticated user session.
  const student = useMemo<StudentProfileInfo>(
    () => ({
      id: user.id,
      name: user.name,
      email: user.email,
      registerNumber:
        user.id === SAMPLE_STUDENT_PROFILE.id
          ? SAMPLE_STUDENT_PROFILE.registerNumber
          : user.identifier,
      department:
        user.id === SAMPLE_STUDENT_PROFILE.id
          ? SAMPLE_STUDENT_PROFILE.department
          : user.department,
      year: SAMPLE_STUDENT_PROFILE.year,
      semester: SAMPLE_STUDENT_PROFILE.semester,
      section: SAMPLE_STUDENT_PROFILE.section,
    }),
    [user]
  );

  // Enforce strict ownership filtering: students only ever see records bound to their own studentId.
  const [exams, setExams] = useState<StudentExam[]>(() =>
    INITIAL_STUDENT_EXAMS.filter((exam) => exam.studentId === user.id)
  );
  const [submissions, setSubmissions] = useState<StudentSubmissionRecord[]>(() =>
    INITIAL_STUDENT_SUBMISSIONS.filter((sub) => sub.studentId === user.id)
  );
  const [results, setResults] = useState<StudentPublishedResult[]>(() =>
    INITIAL_STUDENT_RESULTS.filter((res) => res.studentId === user.id)
  );

  useEffect(() => {
    if (!useMysqlApi) return;
    let active = true;

    async function hydrateStudent() {
      const [examRes, subRes, resRes] = await Promise.all([
        apiGet<StudentExam[]>("/api/student/exams"),
        apiGet<StudentSubmissionRecord[]>("/api/student/submissions"),
        apiGet<StudentPublishedResult[]>("/api/student/results"),
      ]);
      if (!active) return;
      if (examRes.success && examRes.data) {
        setExams(
          examRes.data.map((e) => ({
            ...e,
            id: String(e.id),
            studentId: user.id,
            maxMarks: Number(e.maxMarks ?? 0),
          }))
        );
      }
      if (subRes.success && subRes.data) {
        setSubmissions(
          subRes.data.map((s) => ({
            ...s,
            id: String(s.id),
            examId: String(s.examId),
            studentId: user.id,
            pages: s.pages ?? [],
          }))
        );
      }
      if (resRes.success && resRes.data) {
        setResults(
          resRes.data.map((r) => ({
            ...r,
            id: String(r.id),
            examId: String(r.examId),
            studentId: user.id,
            totalMarks: Number(r.totalMarks ?? 0),
            maxMarks: Number(r.maxMarks ?? 0),
            percentage: Number(r.percentage ?? 0),
            feedback: r.feedback ?? [],
          }))
        );
      }
    }

    hydrateStudent();
    return () => {
      active = false;
    };
  }, [useMysqlApi, user.id]);

  const submitAnswerSheet = useCallback(
    (
      examId: string,
      pages: UploadedPageItem[],
      notes?: string
    ): StudentSubmissionRecord | null => {
      const targetExam = exams.find(
        (exam) => exam.id === examId && exam.studentId === user.id
      );
      if (!targetExam || pages.length === 0) return null;

      const stamp = new Date().toISOString().slice(0, 16).replace("T", " ");
      const record: StudentSubmissionRecord = {
        id: makeId("ssub"),
        studentId: user.id,
        examId: targetExam.id,
        examCode: targetExam.code,
        examName: targetExam.name,
        subject: targetExam.subject,
        pages: pages.map((page, index) => ({
          ...page,
          pageNumber: index + 1,
        })),
        submittedAt: stamp,
        updatedAt: stamp,
        status: "submitted",
        notes: notes?.trim() || "Answer sheet uploaded successfully.",
      };

      setSubmissions((prev) => [
        record,
        ...prev.filter((item) => item.examId !== examId),
      ]);
      setExams((prev) =>
        prev.map((exam) =>
          exam.id === examId
            ? { ...exam, submissionStatus: "submitted" }
            : exam
        )
      );

      return record;
    },
    [exams, user.id]
  );

  const value = useMemo<StudentStoreContextValue>(
    () => ({
      student,
      exams,
      submissions,
      results,
      submitAnswerSheet,
    }),
    [student, exams, submissions, results, submitAnswerSheet]
  );

  return (
    <StudentStoreContext value={value}>{children}</StudentStoreContext>
  );
}

export function useStudentStore(): StudentStoreContextValue {
  const ctx = useContext(StudentStoreContext);
  if (!ctx) {
    throw new Error("useStudentStore must be used within StudentStoreProvider.");
  }
  return ctx;
}
