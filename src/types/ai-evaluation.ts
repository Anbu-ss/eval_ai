import type { RubricCriterion } from "@/types/teacher";

export type EvaluationDecisionStatus =
  | "pending_review"
  | "approved"
  | "rejected";

export interface GradingPolicyConfig {
  /** Primary grading focus — always enabled by design. */
  prioritizeContentAccuracy: true;
  /** Presentation (neatness/layout) is strictly optional and off by default. */
  includePresentationRubric: boolean;
  presentationMaxMarks: number;
  /** Threshold below which OCR output is flagged for mandatory teacher review. */
  lowOcrConfidenceThreshold: number;
  /** Explicit rule: page count never contributes to awarded marks. */
  ignorePageCountForMarks: true;
}

export interface EvaluationPagePreview {
  pageNumber: number;
  fileName: string;
  mimeType: string;
  ocrConfidence: number;
  flaggedUnclear: boolean;
  unclearReason?: string;
  rawOcrText: string;
  detectedQuestions: number[];
  previewLines: string[];
}

export interface RubricScoreBreakdown {
  criterionId: string;
  title: string;
  maxMarks: number;
  aiAwarded: number;
  met: "full" | "partial" | "missing";
}

export interface QuestionAiAnalysis {
  questionId: string;
  questionNumber: number;
  maxMarks: number;
  questionText: string;
  extractedAnswer: string;
  modelAnswer: string;
  rubric: RubricCriterion[];
  rubricBreakdown: RubricScoreBreakdown[];
  aiSuggestedMarks: number;
  teacherFinalMarks: number;
  explanation: string;
  missingConcepts: string[];
  incorrectInformation: string[];
  feedback: string;
  improvementSuggestions: string[];
  teacherFeedback: string;
  ocrConfidence: number;
  evaluationConfidence: number;
  unclearHandwritingFlag: boolean;
  unclearRegions?: string[];
  sourcePages: number[];
}

export interface SubmissionAiEvaluationBundle {
  submissionId: string;
  examId: string;
  studentName: string;
  registerNumber: string;
  pages: EvaluationPagePreview[];
  analyses: QuestionAiAnalysis[];
  decisionStatus: EvaluationDecisionStatus;
  rejectionReason?: string;
  evaluatedAt: string;
  pipelineMode: "mock" | "live";
}

/* -------------------------------------------------------------------------- */
/* Future OCR & AI Backend Integration Contracts                              */
/* -------------------------------------------------------------------------- */

export interface OcrServiceRequest {
  submissionId: string;
  examId: string;
  pageUrls: string[];
}

export interface OcrServiceResponse {
  provider: string;
  pages: EvaluationPagePreview[];
  overallConfidence: number;
}

export interface AiGradingRequest {
  examId: string;
  questionId: string;
  questionText: string;
  maxMarks: number;
  modelAnswer: string;
  keywords: string[];
  rubric: RubricCriterion[];
  extractedStudentAnswer: string;
  policy: GradingPolicyConfig;
}

export interface AiGradingResponse {
  provider: string;
  suggestedMarks: number;
  explanation: string;
  missingConcepts: string[];
  incorrectInformation: string[];
  feedback: string;
  improvementSuggestions: string[];
  evaluationConfidence: number;
  rubricBreakdown: RubricScoreBreakdown[];
}
