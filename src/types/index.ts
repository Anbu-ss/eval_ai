export type {
  AuthActionState,
  AuthFormStatus,
  AuthProvider,
  AuthProviderMode,
  AuthRole,
  AuthUser,
  PasswordResetRequestResult,
  PasswordResetResult,
  SessionPayload,
} from "./auth";

export type {
  AnswerSheetStatus,
  BaseEntity,
  ExamStatus,
  HealthCheckPayload,
  UserRole,
} from "./database";

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}
