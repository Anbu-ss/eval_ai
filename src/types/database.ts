/**
 * Foundation TypeScript interfaces for the planned EvalAI MySQL schema.
 * Keep database row contracts centralized here as modules are implemented.
 */

export type UserRole = "admin" | "examiner" | "evaluator" | "student";

export type ExamStatus = "draft" | "scheduled" | "evaluating" | "published" | "archived";

export type AnswerSheetStatus =
  | "uploaded"
  | "processing"
  | "ai_evaluated"
  | "under_review"
  | "approved";

export interface BaseEntity {
  id: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface HealthCheckPayload {
  status: "ok" | "degraded";
  app: string;
  version: string;
  timestamp: string;
  database: {
    driver: "mysql";
    configured: boolean;
  };
}
