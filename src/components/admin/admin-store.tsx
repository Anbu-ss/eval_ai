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
import { apiDelete, apiGet, apiPatch, apiPost } from "@/lib/api/client";
import {
  INITIAL_ACTIVITIES,
  INITIAL_DEPARTMENTS,
  INITIAL_EXAMS,
  INITIAL_RESULTS,
  INITIAL_SETTINGS,
  INITIAL_STUDENTS,
  INITIAL_SUBJECTS,
  INITIAL_TEACHERS,
} from "@/data/admin-sample";
import type {
  ActivityItem,
  AdminSettings,
  Department,
  EvaluationResult,
  Examination,
  ResultStatus,
  Student,
  Subject,
  Teacher,
} from "@/types/admin";

interface AdminStoreContextValue {
  departments: Department[];
  teachers: Teacher[];
  students: Student[];
  subjects: Subject[];
  exams: Examination[];
  results: EvaluationResult[];
  activities: ActivityItem[];
  settings: AdminSettings;
  addTeacher: (input: Omit<Teacher, "id">) => void;
  updateTeacher: (id: string, input: Partial<Teacher>) => void;
  deleteTeacher: (id: string) => void;
  addStudent: (input: Omit<Student, "id">) => void;
  updateStudent: (id: string, input: Partial<Student>) => void;
  deleteStudent: (id: string) => void;
  addDepartment: (input: Omit<Department, "id">) => void;
  updateDepartment: (id: string, input: Partial<Department>) => void;
  deleteDepartment: (id: string) => void;
  addSubject: (input: Omit<Subject, "id">) => void;
  updateSubject: (id: string, input: Partial<Subject>) => void;
  deleteSubject: (id: string) => void;
  addExam: (input: Omit<Examination, "id">) => void;
  updateExam: (id: string, input: Partial<Examination>) => void;
  deleteExam: (id: string) => void;
  updateResultStatus: (id: string, status: ResultStatus) => void;
  updateSettings: (input: AdminSettings) => void;
  getDepartmentName: (departmentId: string) => string;
  getDepartmentCode: (departmentId: string) => string;
  getTeacherName: (teacherId: string) => string;
  getSubjectName: (subjectId: string) => string;
  getExamTitle: (examId: string) => string;
}

const AdminStoreContext = createContext<AdminStoreContextValue | null>(null);

function makeId(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 8)}`;
}

export function AdminStoreProvider({
  actorName,
  useMysqlApi = false,
  children,
}: {
  actorName: string;
  useMysqlApi?: boolean;
  children: ReactNode;
}) {
  const [departments, setDepartments] =
    useState<Department[]>(INITIAL_DEPARTMENTS);
  const [teachers, setTeachers] = useState<Teacher[]>(INITIAL_TEACHERS);
  const [students, setStudents] = useState<Student[]>(INITIAL_STUDENTS);
  const [subjects, setSubjects] = useState<Subject[]>(INITIAL_SUBJECTS);
  const [exams, setExams] = useState<Examination[]>(INITIAL_EXAMS);
  const [results, setResults] = useState<EvaluationResult[]>(INITIAL_RESULTS);
  const [activities, setActivities] =
    useState<ActivityItem[]>(INITIAL_ACTIVITIES);
  const [settings, setSettings] = useState<AdminSettings>(INITIAL_SETTINGS);

  useEffect(() => {
    if (!useMysqlApi) return;
    let active = true;

    async function hydrateFromMysql() {
      const [deptRes, tchRes, stuRes, subRes, exmRes, resRes] = await Promise.all([
        apiGet<Department[]>("/api/admin/departments"),
        apiGet<Teacher[]>("/api/admin/teachers"),
        apiGet<Student[]>("/api/admin/students"),
        apiGet<Subject[]>("/api/admin/subjects"),
        apiGet<Examination[]>("/api/admin/exams"),
        apiGet<EvaluationResult[]>("/api/admin/results"),
      ]);
      if (!active) return;
      if (deptRes.success && deptRes.data) {
        setDepartments(deptRes.data.map((d) => ({ ...d, id: String(d.id) })));
      }
      if (tchRes.success && tchRes.data) {
        setTeachers(
          tchRes.data.map((t) => ({
            ...t,
            id: String(t.id),
            departmentId: String(t.departmentId),
            assignedSubjects: t.assignedSubjects ?? [],
            scriptsEvaluated: Number(t.scriptsEvaluated ?? 0),
          }))
        );
      }
      if (stuRes.success && stuRes.data) {
        setStudents(
          stuRes.data.map((s) => ({
            ...s,
            id: String(s.id),
            departmentId: String(s.departmentId),
            cgpa: Number(s.cgpa ?? 0),
          }))
        );
      }
      if (subRes.success && subRes.data) {
        setSubjects(
          subRes.data.map((s) => ({
            ...s,
            id: String(s.id),
            departmentId: String(s.departmentId),
            teacherId: String(s.teacherId ?? ""),
            enrolledStudents: Number(s.enrolledStudents ?? 0),
          }))
        );
      }
      if (exmRes.success && exmRes.data) {
        setExams(
          exmRes.data.map((e) => ({
            ...e,
            id: String(e.id),
            subjectId: String(e.subjectId),
            departmentId: String(e.departmentId),
            maxMarks: Number(e.maxMarks ?? 0),
            totalScripts: Number(e.totalScripts ?? 0),
            evaluatedScripts: Number(e.evaluatedScripts ?? 0),
          }))
        );
      }
      if (resRes.success && resRes.data) {
        setResults(
          resRes.data.map((r) => ({
            ...r,
            id: String(r.id),
            examId: String(r.examId),
            studentId: String(r.studentId),
            departmentId: String(r.departmentId),
            maxMarks: Number(r.maxMarks ?? 0),
            aiSuggestedMarks: Number(r.aiSuggestedMarks ?? r.moderatedMarks ?? 0),
            moderatedMarks: Number(r.moderatedMarks ?? 0),
            aiConfidence: Number(r.aiConfidence ?? 90),
          }))
        );
      }
    }

    hydrateFromMysql();
    return () => {
      active = false;
    };
  }, [useMysqlApi]);

  const logActivity = useCallback(
    (
      action: string,
      target: string,
      module: ActivityItem["module"]
    ) => {
      setActivities((prev) => [
        {
          id: makeId("act"),
          actor: actorName,
          action,
          target,
          module,
          timestamp: "Just now",
        },
        ...prev.slice(0, 11),
      ]);
    },
    [actorName]
  );

  const addTeacher = useCallback(
    (input: Omit<Teacher, "id">) => {
      const next: Teacher = { ...input, id: makeId("tch") };
      setTeachers((prev) => [next, ...prev]);
      logActivity("added teacher record", `${next.employeeId} — ${next.name}`, "teachers");
      if (useMysqlApi) {
        void apiPost<{ id: number }>("/api/admin/teachers", input).then((res) => {
          if (res.success && res.data) {
            setTeachers((prev) =>
              prev.map((row) =>
                row.id === next.id ? { ...row, id: String(res.data!.id) } : row
              )
            );
          }
        });
      }
    },
    [logActivity, useMysqlApi]
  );

  const updateTeacher = useCallback(
    (id: string, input: Partial<Teacher>) => {
      setTeachers((prev) =>
        prev.map((row) => (row.id === id ? { ...row, ...input } : row))
      );
      if (input.name) {
        logActivity("updated teacher profile", input.name, "teachers");
      }
      if (useMysqlApi) {
        void apiPatch(`/api/admin/teachers/${encodeURIComponent(id)}`, input);
      }
    },
    [logActivity, useMysqlApi]
  );

  const deleteTeacher = useCallback(
    (id: string) => {
      setTeachers((prev) => {
        const target = prev.find((row) => row.id === id);
        if (target) {
          logActivity("removed teacher record", `${target.employeeId} — ${target.name}`, "teachers");
        }
        return prev.filter((row) => row.id !== id);
      });
      if (useMysqlApi) {
        void apiDelete(`/api/admin/teachers/${encodeURIComponent(id)}`);
      }
    },
    [logActivity, useMysqlApi]
  );

  const addStudent = useCallback(
    (input: Omit<Student, "id">) => {
      const next: Student = { ...input, id: makeId("stu") };
      setStudents((prev) => [next, ...prev]);
      logActivity("enrolled student", `${next.registerNumber} — ${next.name}`, "students");
      if (useMysqlApi) {
        void apiPost<{ id: number }>("/api/admin/students", input).then((res) => {
          if (res.success && res.data) {
            setStudents((prev) =>
              prev.map((row) =>
                row.id === next.id ? { ...row, id: String(res.data!.id) } : row
              )
            );
          }
        });
      }
    },
    [logActivity, useMysqlApi]
  );

  const updateStudent = useCallback(
    (id: string, input: Partial<Student>) => {
      setStudents((prev) =>
        prev.map((row) => (row.id === id ? { ...row, ...input } : row))
      );
      if (input.name) {
        logActivity("updated student record", input.name, "students");
      }
      if (useMysqlApi) {
        void apiPatch(`/api/admin/students/${encodeURIComponent(id)}`, input);
      }
    },
    [logActivity, useMysqlApi]
  );

  const deleteStudent = useCallback(
    (id: string) => {
      setStudents((prev) => {
        const target = prev.find((row) => row.id === id);
        if (target) {
          logActivity("removed student record", `${target.registerNumber} — ${target.name}`, "students");
        }
        return prev.filter((row) => row.id !== id);
      });
      if (useMysqlApi) {
        void apiDelete(`/api/admin/students/${encodeURIComponent(id)}`);
      }
    },
    [logActivity, useMysqlApi]
  );

  const addDepartment = useCallback(
    (input: Omit<Department, "id">) => {
      const next: Department = { ...input, id: makeId("dept") };
      setDepartments((prev) => [next, ...prev]);
      logActivity("created department", `${next.code} — ${next.name}`, "departments");
      if (useMysqlApi) {
        void apiPost<{ id: number }>("/api/admin/departments", input).then((res) => {
          if (res.success && res.data) {
            setDepartments((prev) =>
              prev.map((row) =>
                row.id === next.id ? { ...row, id: String(res.data!.id) } : row
              )
            );
          }
        });
      }
    },
    [logActivity, useMysqlApi]
  );

  const updateDepartment = useCallback(
    (id: string, input: Partial<Department>) => {
      setDepartments((prev) =>
        prev.map((row) => (row.id === id ? { ...row, ...input } : row))
      );
      if (input.name) {
        logActivity("updated department", input.name, "departments");
      }
      if (useMysqlApi) {
        void apiPatch(`/api/admin/departments/${encodeURIComponent(id)}`, input);
      }
    },
    [logActivity, useMysqlApi]
  );

  const deleteDepartment = useCallback(
    (id: string) => {
      setDepartments((prev) => {
        const target = prev.find((row) => row.id === id);
        if (target) {
          logActivity("removed department", `${target.code} — ${target.name}`, "departments");
        }
        return prev.filter((row) => row.id !== id);
      });
      if (useMysqlApi) {
        void apiDelete(`/api/admin/departments/${encodeURIComponent(id)}`);
      }
    },
    [logActivity, useMysqlApi]
  );

  const addSubject = useCallback(
    (input: Omit<Subject, "id">) => {
      const next: Subject = { ...input, id: makeId("sub") };
      setSubjects((prev) => [next, ...prev]);
      logActivity("added subject", `${next.code} — ${next.name}`, "subjects");
      if (useMysqlApi) {
        void apiPost<{ id: number }>("/api/admin/subjects", input).then((res) => {
          if (res.success && res.data) {
            setSubjects((prev) =>
              prev.map((row) =>
                row.id === next.id ? { ...row, id: String(res.data!.id) } : row
              )
            );
          }
        });
      }
    },
    [logActivity, useMysqlApi]
  );

  const updateSubject = useCallback(
    (id: string, input: Partial<Subject>) => {
      setSubjects((prev) =>
        prev.map((row) => (row.id === id ? { ...row, ...input } : row))
      );
      if (input.name) {
        logActivity("updated subject", input.name, "subjects");
      }
      if (useMysqlApi) {
        void apiPatch(`/api/admin/subjects/${encodeURIComponent(id)}`, input);
      }
    },
    [logActivity, useMysqlApi]
  );

  const deleteSubject = useCallback(
    (id: string) => {
      setSubjects((prev) => {
        const target = prev.find((row) => row.id === id);
        if (target) {
          logActivity("removed subject", `${target.code} — ${target.name}`, "subjects");
        }
        return prev.filter((row) => row.id !== id);
      });
      if (useMysqlApi) {
        void apiDelete(`/api/admin/subjects/${encodeURIComponent(id)}`);
      }
    },
    [logActivity, useMysqlApi]
  );

  const addExam = useCallback(
    (input: Omit<Examination, "id">) => {
      const next: Examination = { ...input, id: makeId("exm") };
      setExams((prev) => [next, ...prev]);
      logActivity("scheduled examination", `${next.code} (${next.title})`, "exams");
    },
    [logActivity]
  );

  const updateExam = useCallback(
    (id: string, input: Partial<Examination>) => {
      setExams((prev) =>
        prev.map((row) => (row.id === id ? { ...row, ...input } : row))
      );
      if (input.title) {
        logActivity("updated examination", input.title, "exams");
      }
    },
    [logActivity]
  );

  const deleteExam = useCallback(
    (id: string) => {
      setExams((prev) => {
        const target = prev.find((row) => row.id === id);
        if (target) {
          logActivity("deleted examination", `${target.code} (${target.title})`, "exams");
        }
        return prev.filter((row) => row.id !== id);
      });
    },
    [logActivity]
  );

  const updateResultStatus = useCallback(
    (id: string, status: ResultStatus) => {
      setResults((prev) => {
        const target = prev.find((row) => row.id === id);
        if (target) {
          const verb =
            status === "published"
              ? "published result for"
              : status === "withheld"
                ? "withheld result for"
                : "moved result to pending for";
          logActivity(verb, `${target.registerNumber} — ${target.studentName}`, "results");
        }
        return prev.map((row) => (row.id === id ? { ...row, status } : row));
      });
    },
    [logActivity]
  );

  const updateSettings = useCallback(
    (input: AdminSettings) => {
      setSettings(input);
      logActivity("updated institution & evaluation settings", input.institutionName, "settings");
    },
    [logActivity]
  );

  const getDepartmentName = useCallback(
    (id: string) =>
      departments.find((row) => row.id === id)?.name ?? "Unassigned",
    [departments]
  );

  const getDepartmentCode = useCallback(
    (id: string) => departments.find((row) => row.id === id)?.code ?? "—",
    [departments]
  );

  const getTeacherName = useCallback(
    (id: string) => teachers.find((row) => row.id === id)?.name ?? "Unassigned",
    [teachers]
  );

  const getSubjectName = useCallback(
    (id: string) => {
      const sub = subjects.find((row) => row.id === id);
      return sub ? `${sub.code} — ${sub.name}` : "Unassigned";
    },
    [subjects]
  );

  const getExamTitle = useCallback(
    (id: string) => {
      const exam = exams.find((row) => row.id === id);
      return exam ? exam.code : "—";
    },
    [exams]
  );

  const value = useMemo<AdminStoreContextValue>(
    () => ({
      departments,
      teachers,
      students,
      subjects,
      exams,
      results,
      activities,
      settings,
      addTeacher,
      updateTeacher,
      deleteTeacher,
      addStudent,
      updateStudent,
      deleteStudent,
      addDepartment,
      updateDepartment,
      deleteDepartment,
      addSubject,
      updateSubject,
      deleteSubject,
      addExam,
      updateExam,
      deleteExam,
      updateResultStatus,
      updateSettings,
      getDepartmentName,
      getDepartmentCode,
      getTeacherName,
      getSubjectName,
      getExamTitle,
    }),
    [
      departments,
      teachers,
      students,
      subjects,
      exams,
      results,
      activities,
      settings,
      addTeacher,
      updateTeacher,
      deleteTeacher,
      addStudent,
      updateStudent,
      deleteStudent,
      addDepartment,
      updateDepartment,
      deleteDepartment,
      addSubject,
      updateSubject,
      deleteSubject,
      addExam,
      updateExam,
      deleteExam,
      updateResultStatus,
      updateSettings,
      getDepartmentName,
      getDepartmentCode,
      getTeacherName,
      getSubjectName,
      getExamTitle,
    ]
  );

  return (
    <AdminStoreContext value={value}>{children}</AdminStoreContext>
  );
}

export function useAdminStore(): AdminStoreContextValue {
  const ctx = useContext(AdminStoreContext);
  if (!ctx) {
    throw new Error("useAdminStore must be used within AdminStoreProvider.");
  }
  return ctx;
}
