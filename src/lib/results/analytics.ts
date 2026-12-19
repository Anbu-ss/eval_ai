import {
  calculateExamTotalMarks,
  computeGrade,
  type StudentSubmission,
  type TeacherExam,
} from "@/types/teacher";

export const DEFAULT_PASSING_PERCENTAGE = 40;

export interface QuestionPerformanceStat {
  questionId: string;
  questionNumber: number;
  maxMarks: number;
  averageMarks: number;
  averagePercentage: number;
  highestMarks: number;
  lowestMarks: number;
  evaluatedCount: number;
}

export interface MissedConceptStat {
  concept: string;
  questionNumber: number;
  count: number;
  percentageOfStudents: number;
}

export interface ExamAnalyticsSummary {
  totalStudents: number;
  evaluatedStudents: number;
  publishedStudents: number;
  maxMarks: number;
  classAverage: number;
  classAveragePercentage: number;
  highestMarks: number;
  lowestMarks: number;
  passCount: number;
  failCount: number;
  passPercentage: number;
  questionPerformance: QuestionPerformanceStat[];
  frequentlyMissedConcepts: MissedConceptStat[];
}

export function getSubmissionTotal(submission: StudentSubmission): number {
  return (
    Math.round(
      submission.evaluations.reduce((sum, ev) => sum + ev.moderatedMarks, 0) * 2
    ) / 2
  );
}

export function isPassing(
  percentage: number,
  passingPercentage: number = DEFAULT_PASSING_PERCENTAGE
): boolean {
  return percentage >= passingPercentage;
}

export function computeExamAnalytics(
  exam: TeacherExam,
  submissions: StudentSubmission[],
  passingPercentage: number = DEFAULT_PASSING_PERCENTAGE
): ExamAnalyticsSummary {
  const maxMarks = calculateExamTotalMarks(exam.questions);
  const examSubs = submissions.filter((s) => s.examId === exam.id);
  const evaluated = examSubs.filter((s) => s.evaluations.length > 0);
  const publishedStudents = examSubs.filter(
    (s) => s.status === "published"
  ).length;

  const totals = evaluated.map((sub) => getSubmissionTotal(sub));
  const classAverage =
    totals.length > 0
      ? Number((totals.reduce((s, n) => s + n, 0) / totals.length).toFixed(1))
      : 0;
  const classAveragePercentage =
    maxMarks > 0 && totals.length > 0
      ? Number(((classAverage / maxMarks) * 100).toFixed(1))
      : 0;
  const highestMarks = totals.length > 0 ? Math.max(...totals) : 0;
  const lowestMarks = totals.length > 0 ? Math.min(...totals) : 0;

  let passCount = 0;
  for (const total of totals) {
    const pct = maxMarks > 0 ? (total / maxMarks) * 100 : 0;
    if (isPassing(pct, passingPercentage)) {
      passCount += 1;
    }
  }
  const failCount = Math.max(0, evaluated.length - passCount);
  const passPercentage =
    evaluated.length > 0
      ? Number(((passCount / evaluated.length) * 100).toFixed(1))
      : 0;

  const questionPerformance: QuestionPerformanceStat[] = exam.questions.map(
    (q) => {
      const qScores = evaluated
        .map((sub) => sub.evaluations.find((ev) => ev.questionId === q.id))
        .filter((ev): ev is NonNullable<typeof ev> => Boolean(ev))
        .map((ev) => ev.moderatedMarks);

      const avg =
        qScores.length > 0
          ? Number(
              (qScores.reduce((sum, n) => sum + n, 0) / qScores.length).toFixed(
                1
              )
            )
          : 0;

      return {
        questionId: q.id,
        questionNumber: q.number,
        maxMarks: q.maxMarks,
        averageMarks: avg,
        averagePercentage:
          q.maxMarks > 0 ? Number(((avg / q.maxMarks) * 100).toFixed(1)) : 0,
        highestMarks: qScores.length > 0 ? Math.max(...qScores) : 0,
        lowestMarks: qScores.length > 0 ? Math.min(...qScores) : 0,
        evaluatedCount: qScores.length,
      };
    }
  );

  // Derive frequently missed concepts from question keywords where a student scored < 85%
  // or whose extracted answer does not explicitly contain the keyword.
  const missedMap = new Map<string, { concept: string; questionNumber: number; count: number }>();

  for (const q of exam.questions) {
    for (const kw of q.keywords) {
      let missedCount = 0;
      for (const sub of evaluated) {
        const ev = sub.evaluations.find((item) => item.questionId === q.id);
        if (!ev) continue;
        const pct = q.maxMarks > 0 ? (ev.moderatedMarks / q.maxMarks) * 100 : 0;
        const mentioned = ev.extractedText
          .toLowerCase()
          .includes(kw.toLowerCase());
        if (!mentioned || pct < 75) {
          missedCount += 1;
        }
      }
      if (missedCount > 0) {
        const key = `${q.number}::${kw}`;
        missedMap.set(key, {
          concept: kw,
          questionNumber: q.number,
          count: missedCount,
        });
      }
    }
  }

  const frequentlyMissedConcepts: MissedConceptStat[] = Array.from(
    missedMap.values()
  )
    .sort((a, b) => b.count - a.count)
    .slice(0, 6)
    .map((entry) => ({
      ...entry,
      percentageOfStudents:
        evaluated.length > 0
          ? Math.round((entry.count / evaluated.length) * 100)
          : 0,
    }));

  return {
    totalStudents: examSubs.length,
    evaluatedStudents: evaluated.length,
    publishedStudents,
    maxMarks,
    classAverage,
    classAveragePercentage,
    highestMarks,
    lowestMarks,
    passCount,
    failCount,
    passPercentage,
    questionPerformance,
    frequentlyMissedConcepts,
  };
}

export interface ExcelExportPayload {
  examName: string;
  examCode: string;
  department: string;
  maxMarks: number;
  passingPercentage: number;
  questions: Array<{ number: number; maxMarks: number }>;
  rows: Array<{
    studentName: string;
    registerNumber: string;
    department: string;
    questionMarks: Array<number | null>;
    totalMarks: number;
    percentage: number;
    resultStatus: string;
    publicationStatus: string;
  }>;
  analytics?: {
    classAverage: number;
    highestMarks: number;
    lowestMarks: number;
    passPercentage: number;
  };
}

export function buildRowResultStatus(
  percentage: number,
  passingPercentage: number = DEFAULT_PASSING_PERCENTAGE
): "Pass" | "Fail" {
  return percentage >= passingPercentage ? "Pass" : "Fail";
}

export function formatResultGrade(percentage: number): string {
  return computeGrade(percentage);
}
