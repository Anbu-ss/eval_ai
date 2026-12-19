export type StudentSubmissionStatus =
  | "not_submitted"
  | "submitted"
  | "processing"
  | "under_teacher_review"
  | "result_published";

export const STUDENT_STATUS_LABELS: Record<StudentSubmissionStatus, string> = {
  not_submitted: "Not Submitted",
  submitted: "Submitted",
  processing: "Processing",
  under_teacher_review: "Under Teacher Review",
  result_published: "Result Published",
};

export interface StudentProfileInfo {
  id: string;
  name: string;
  registerNumber: string;
  department: string;
  year: 1 | 2 | 3 | 4;
  semester: number;
  section: string;
  email: string;
}

export interface StudentExam {
  id: string;
  studentId: string;
  code: string;
  name: string;
  subject: string;
  department: string;
  year: 1 | 2 | 3 | 4;
  examDate: string;
  dueDate: string;
  durationMinutes: number;
  maxMarks: number;
  teacherName: string;
  submissionStatus: StudentSubmissionStatus;
}

export interface UploadedPageItem {
  id: string;
  pageNumber: number;
  fileName: string;
  fileType: string;
  sizeBytes: number;
  previewUrl?: string;
}

export interface StudentSubmissionRecord {
  id: string;
  studentId: string;
  examId: string;
  examCode: string;
  examName: string;
  subject: string;
  pages: UploadedPageItem[];
  submittedAt: string;
  updatedAt: string;
  status: Exclude<StudentSubmissionStatus, "not_submitted">;
  notes?: string;
}

export interface QuestionFeedbackItem {
  questionNumber: number;
  questionText: string;
  questionType: string;
  maxMarks: number;
  awardedMarks: number;
  strengths: string;
  improvement: string;
  teacherRemark: string;
}

export interface StudentPublishedResult {
  id: string;
  studentId: string;
  examId: string;
  examCode: string;
  examName: string;
  subject: string;
  examDate: string;
  publishedAt: string;
  totalMarks: number;
  maxMarks: number;
  percentage: number;
  grade: string;
  reviewedBy: string;
  overallRemark: string;
  feedback: QuestionFeedbackItem[];
}
