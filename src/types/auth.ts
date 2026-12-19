export type AuthRole = "admin" | "teacher" | "student";

export type AuthProviderMode = "development" | "mysql";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: AuthRole;
  department: string;
  identifier: string;
  avatarInitials: string;
}

export interface SessionPayload {
  userId: string;
  email: string;
  name: string;
  role: AuthRole;
  department: string;
  identifier: string;
  avatarInitials: string;
  provider: AuthProviderMode;
  iat: number;
  exp: number;
}

export interface PasswordResetRequestResult {
  success: boolean;
  message: string;
  /**
   * Only populated by the development provider so the reset flow can be
   * previewed without an email server or MySQL database.
   */
  devResetPath?: string;
}

export interface PasswordResetResult {
  success: boolean;
  message: string;
}

/**
 * Contract that both the temporary development auth provider and the future
 * MySQL-backed authentication repository implement.
 */
export interface AuthProvider {
  readonly mode: AuthProviderMode;
  authenticate(email: string, password: string): Promise<AuthUser | null>;
  getUserById(id: string): Promise<AuthUser | null>;
  requestPasswordReset(email: string): Promise<PasswordResetRequestResult>;
  verifyPasswordResetToken(
    token: string
  ): Promise<{ valid: boolean; email?: string; reason?: string }>;
  resetPassword(
    token: string,
    newPassword: string
  ): Promise<PasswordResetResult>;
}

export type AuthFormStatus = "idle" | "error" | "success";

export interface AuthActionState {
  status: AuthFormStatus;
  message?: string;
  fieldErrors?: Record<string, string[] | undefined>;
  devResetPath?: string;
}
