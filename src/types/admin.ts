export type RecordStatus = "active" | "inactive" | "on_leave";

export type StudentStatus = "active" | "inactive" | "graduated";

export type ExamLifecycleStatus =
  | "scheduled"
  | "evaluating"
  | "completed"
  | "published";

export type ResultStatus = "pending_approval" | "published" | "withheld";

export interface Department {
  id: string;
  code: string;
  name: string;
  headOfDepartment: string;
  email: string;
  building: string;
  establishedYear: number;
  status: "active" | "inactive";
}

export interface Teacher {
  id: string;
  employeeId: string;
  name: string;
  email: string;
  phone: string;
  departmentId: string;
  designation: string;
  specialization: string;
  joinedDate: string;
  assignedSubjects: string[];
  scriptsEvaluated: number;
  status: RecordStatus;
}

export interface Student {
  id: string;
  registerNumber: string;
  name: string;
  email: string;
  phone: string;
  departmentId: string;
  year: 1 | 2 | 3 | 4;
  semester: number;
  section: "A" | "B" | "C";
  cgpa: number;
  enrolledDate: string;
  status: StudentStatus;
}

export interface Subject {
  id: string;
  code: string;
  name: string;
  departmentId: string;
  semester: number;
  credits: number;
  teacherId: string;
  enrolledStudents: number;
  status: "active" | "inactive";
}

export interface Examination {
  id: string;
  code: string;
  title: string;
  subjectId: string;
  departmentId: string;
  examDate: string;
  durationMinutes: number;
  maxMarks: number;
  totalScripts: number;
  evaluatedScripts: number;
  status: ExamLifecycleStatus;
}

export interface EvaluationResult {
  id: string;
  examId: string;
  studentId: string;
  registerNumber: string;
  studentName: string;
  departmentId: string;
  maxMarks: number;
  aiSuggestedMarks: number;
  moderatedMarks: number;
  grade: string;
  aiConfidence: number;
  reviewedBy: string;
  evaluatedAt: string;
  status: ResultStatus;
}

export interface ActivityItem {
  id: string;
  actor: string;
  action: string;
  target: string;
  module:
    | "teachers"
    | "students"
    | "departments"
    | "subjects"
    | "exams"
    | "results"
    | "settings";
  timestamp: string;
}

export interface AdminSettings {
  institutionName: string;
  institutionCode: string;
  academicYear: string;
  contactEmail: string;
  aiConfidenceThreshold: number;
  maxScoreVarianceAlert: number;
  requireTeacherModeration: boolean;
  allowStudentReevaluation: boolean;
  autoPublishAfterApproval: boolean;
  passingPercentage: number;
}
