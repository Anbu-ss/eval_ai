import { RESET_TOKEN_TTL_SECONDS } from "@/lib/auth/constants";
import { signPayload, verifySignedPayload } from "@/lib/auth/crypto";
import type {
  AuthProvider,
  AuthUser,
  PasswordResetRequestResult,
  PasswordResetResult,
} from "@/types/auth";

/**
 * Clearly-labelled DEVELOPMENT-ONLY accounts.
 * No real user data or hardcoded production credentials are stored here.
 * Replace with `mysqlAuthProvider` once the MySQL schema is connected.
 */
const DEV_DIRECTORY: readonly AuthUser[] = [
  {
    id: "dev-admin-01",
    name: "Aarav Mehta",
    email: "admin@evalai.local",
    role: "admin",
    department: "Examination Controller Office",
    identifier: "ADM-1001",
    avatarInitials: "AM",
  },
  {
    id: "dev-teacher-01",
    name: "Dr. Priya Nair",
    email: "teacher@evalai.local",
    role: "teacher",
    department: "Computer Science & Engineering",
    identifier: "FAC-2048",
    avatarInitials: "PN",
  },
  {
    id: "dev-student-01",
    name: "Rohan Sharma",
    email: "student@evalai.local",
    role: "student",
    department: "B.Tech Computer Science",
    identifier: "STU-2026-014",
    avatarInitials: "RS",
  },
];

export const DEV_ROLE_ACCOUNTS = DEV_DIRECTORY.map((account) => ({
  role: account.role,
  email: account.email,
  name: account.name,
  department: account.department,
}));

interface DevResetTokenPayload {
  purpose: "password_reset";
  email: string;
  userId: string;
  iat: number;
  exp: number;
}

export const developmentAuthProvider: AuthProvider = {
  mode: "development",

  async authenticate(email: string, password: string): Promise<AuthUser | null> {
    const normalizedEmail = email.trim().toLowerCase();
    const account = DEV_DIRECTORY.find(
      (user) => user.email.toLowerCase() === normalizedEmail
    );

    if (!account) {
      return null;
    }

    // If DEV_AUTH_PASSWORD is set in .env.local, enforce it strictly.
    // Otherwise in local dev mode, accept any password that passes schema validation.
    const configuredDevPassword = process.env.DEV_AUTH_PASSWORD;
    if (configuredDevPassword && password !== configuredDevPassword) {
      return null;
    }

    if (!configuredDevPassword && password.length < 8) {
      return null;
    }

    return account;
  },

  async getUserById(id: string): Promise<AuthUser | null> {
    return DEV_DIRECTORY.find((user) => user.id === id) ?? null;
  },

  async requestPasswordReset(
    email: string
  ): Promise<PasswordResetRequestResult> {
    const normalizedEmail = email.trim().toLowerCase();
    const account = DEV_DIRECTORY.find(
      (user) => user.email.toLowerCase() === normalizedEmail
    );

    // Always return a generic message to avoid user enumeration in real deployments.
    if (!account) {
      return {
        success: true,
        message:
          "If an account exists for that email, a password reset link has been generated.",
      };
    }

    const now = Math.floor(Date.now() / 1000);
    const tokenPayload: DevResetTokenPayload = {
      purpose: "password_reset",
      email: account.email,
      userId: account.id,
      iat: now,
      exp: now + RESET_TOKEN_TTL_SECONDS,
    };

    const token = await signPayload(tokenPayload);

    return {
      success: true,
      message:
        "If an account exists for that email, a password reset link has been generated.",
      devResetPath: `/reset-password?token=${encodeURIComponent(token)}`,
    };
  },

  async verifyPasswordResetToken(token: string) {
    const payload = await verifySignedPayload<DevResetTokenPayload>(token);
    if (!payload || payload.purpose !== "password_reset") {
      return {
        valid: false,
        reason: "This reset link is invalid or has expired.",
      };
    }

    return {
      valid: true,
      email: payload.email,
    };
  },

  async resetPassword(
    token: string,
    _newPassword: string
  ): Promise<PasswordResetResult> {
    void _newPassword;
    const check = await this.verifyPasswordResetToken(token);
    if (!check.valid) {
      return {
        success: false,
        message: check.reason ?? "This reset link is invalid or has expired.",
      };
    }

    return {
      success: true,
      message:
        "Development mode: password reset validated successfully. Connect MySQL to persist updated password hashes.",
    };
  },
};
