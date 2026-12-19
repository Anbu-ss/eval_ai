export type QuestionType =
  | "short_answer"
  | "long_answer"
  | "numerical"
  | "diagram"
  | "mcq";

export type SubmissionStatus =
  | "uploaded"
  | "queued"
  | "ai_evaluated"
  | "reviewed"
  | "published"
  | "withheld";

export type TeacherExamStatus =
  | "draft"
  | "ready"
  | "evaluating"
  | "reviewed"
  | "published";

export interface RubricCriterion {
  id: string;
  title: string;
  description: string;
  maxMarks: number;
}

export interface ExamQuestion {
  id: string;
  number: number;
  type: QuestionType;
  text: string;
  maxMarks: number;
  modelAnswer: string;
  keywords: string[];
  rubric: RubricCriterion[];
}

export interface QuestionPaperFile {
  name: string;
  type: string;
  sizeBytes: number;
  uploadedAt: string;
  previewUrl?: string;
}

export interface TeacherExam {
  id: string;
  name: string;
  code: string;
  subject: string;
  department: string;
  year: 1 | 2 | 3 | 4;
  examDate: string;
  durationMinutes: number;
  questionPaper: QuestionPaperFile | null;
  questions: ExamQuestion[];
  status: TeacherExamStatus;
  createdAt: string;
}

export interface QuestionEvaluation {
  questionId: string;
  extractedText: string;
  aiMarks: number;
  moderatedMarks: number;
  aiConfidence: number;
  aiFeedback: string;
  teacherComment: string;
}

export interface StudentSubmission {
  id: string;
  examId: string;
  studentName: string;
  registerNumber: string;
  fileName: string;
  pageCount: number;
  submittedAt: string;
  status: SubmissionStatus;
  evaluations: QuestionEvaluation[];
}

export const QUESTION_TYPE_LABELS: Record<QuestionType, string> = {
  short_answer: "Short Answer",
  long_answer: "Long Answer",
  numerical: "Numerical",
  diagram: "Diagram / Derivation",
  mcq: "MCQ / Objective",
};

export function calculateExamTotalMarks(questions: ExamQuestion[]): number {
  return questions.reduce((sum, q) => sum + (Number(q.maxMarks) || 0), 0);
}

export function calculateRubricTotalMarks(rubric: RubricCriterion[]): number {
  return rubric.reduce((sum, item) => sum + (Number(item.maxMarks) || 0), 0);
}

export function computeGrade(percentage: number): string {
  if (percentage >= 90) return "O";
  if (percentage >= 80) return "A+";
  if (percentage >= 70) return "A";
  if (percentage >= 60) return "B+";
  if (percentage >= 50) return "B";
  if (percentage >= 40) return "C";
  return "F";
}
