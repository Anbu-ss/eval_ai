import { createHash, randomBytes } from "node:crypto";
import type { RowDataPacket } from "mysql2/promise";
import { RESET_TOKEN_TTL_SECONDS } from "@/lib/auth/constants";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import { executeStatement, queryRows, withTransaction } from "@/lib/db";
import type {
  AuthProvider,
  AuthRole,
  AuthUser,
  PasswordResetRequestResult,
  PasswordResetResult,
} from "@/types/auth";

interface DbUserRow extends RowDataPacket {
  id: number;
  name: string;
  email: string;
  password_hash: string;
  role: AuthRole;
  identifier: string;
  department_name: string | null;
  status: string;
}

interface DbResetTokenRow extends RowDataPacket {
  id: number;
  user_id: number;
  email: string;
  expires_at: Date;
  used_at: Date | null;
}

function hashResetToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

function toInitials(name: string): string {
  return name
    .replace(/^(Dr\.|Prof\.|Mr\.|Ms\.)\s+/i, "")
    .trim()
    .split(/\s+/)
    .map((part) => part[0] ?? "")
    .join("")
    .slice(0, 2)
    .toUpperCase() || "EV";
}

function mapRowToAuthUser(row: DbUserRow): AuthUser {
  return {
    id: String(row.id),
    name: row.name,
    email: row.email,
    role: row.role,
    department: row.department_name ?? "General",
    identifier: row.identifier,
    avatarInitials: toInitials(row.name),
  };
}

/**
 * Parameterized MySQL-backed authentication provider.
 * Uses scrypt password hashes and SHA-256 hashed password reset tokens.
 */
export const mysqlAuthProvider: AuthProvider = {
  mode: "mysql",

  async authenticate(email: string, password: string): Promise<AuthUser | null> {
    const normalized = email.trim().toLowerCase();
    const rows = await queryRows<DbUserRow>(
      `SELECT u.id, u.name, u.email, u.password_hash, u.role, u.identifier, u.status,
              d.name AS department_name
       FROM users u
       LEFT JOIN departments d ON d.id = u.department_id
       WHERE LOWER(u.email) = ? AND u.status = 'active'
       LIMIT 1`,
      [normalized]
    );

    const row = rows[0];
    if (!row) return null;

    const valid = await verifyPassword(password, row.password_hash);
    if (!valid) return null;

    return mapRowToAuthUser(row);
  },

  async getUserById(id: string): Promise<AuthUser | null> {
    const numericId = Number(id);
    if (!Number.isInteger(numericId) || numericId <= 0) {
      return null;
    }

    const rows = await queryRows<DbUserRow>(
      `SELECT u.id, u.name, u.email, u.password_hash, u.role, u.identifier, u.status,
              d.name AS department_name
       FROM users u
       LEFT JOIN departments d ON d.id = u.department_id
       WHERE u.id = ? AND u.status = 'active'
       LIMIT 1`,
      [numericId]
    );

    return rows[0] ? mapRowToAuthUser(rows[0]) : null;
  },

  async requestPasswordReset(
    email: string
  ): Promise<PasswordResetRequestResult> {
    const normalized = email.trim().toLowerCase();
    const rows = await queryRows<RowDataPacket>(
      "SELECT id FROM users WHERE LOWER(email) = ? AND status = 'active' LIMIT 1",
      [normalized]
    );

    // Always return a generic response to prevent account enumeration.
    if (rows.length === 0) {
      return {
        success: true,
        message:
          "If an account exists for that email, a password reset link has been generated.",
      };
    }

    const userId = (rows[0] as unknown as { id: number }).id;
    const rawToken = randomBytes(32).toString("hex");
    const tokenHash = hashResetToken(rawToken);
    const expiresAt = new Date(Date.now() + RESET_TOKEN_TTL_SECONDS * 1000);

    await executeStatement(
      `INSERT INTO password_reset_tokens (user_id, token_hash, expires_at)
       VALUES (?, ?, ?)`,
      [userId, tokenHash, expiresAt]
    );

    return {
      success: true,
      message:
        "If an account exists for that email, a password reset link has been generated.",
      // Surface preview link only in non-production environments until SMTP is connected.
      ...(process.env.NODE_ENV !== "production"
        ? { devResetPath: `/reset-password?token=${encodeURIComponent(rawToken)}` }
        : {}),
    };
  },

  async verifyPasswordResetToken(token: string) {
    const tokenHash = hashResetToken(token);
    const rows = await queryRows<DbResetTokenRow>(
      `SELECT prt.id, prt.user_id, prt.expires_at, prt.used_at, u.email
       FROM password_reset_tokens prt
       INNER JOIN users u ON u.id = prt.user_id
       WHERE prt.token_hash = ?
       LIMIT 1`,
      [tokenHash]
    );

    const record = rows[0];
    if (!record) {
      return { valid: false, reason: "This reset link is invalid." };
    }
    if (record.used_at) {
      return { valid: false, reason: "This reset link has already been used." };
    }
    if (new Date(record.expires_at).getTime() <= Date.now()) {
      return { valid: false, reason: "This reset link has expired." };
    }

    return { valid: true, email: record.email };
  },

  async resetPassword(
    token: string,
    newPassword: string
  ): Promise<PasswordResetResult> {
    const tokenHash = hashResetToken(token);
    const newHash = await hashPassword(newPassword);

    return withTransaction(async (conn) => {
      const [rows] = await conn.execute<DbResetTokenRow[]>(
        `SELECT prt.id, prt.user_id, prt.expires_at, prt.used_at, u.email
         FROM password_reset_tokens prt
         INNER JOIN users u ON u.id = prt.user_id
         WHERE prt.token_hash = ?
         LIMIT 1
         FOR UPDATE`,
        [tokenHash]
      );

      const record = rows[0];
      if (!record || record.used_at || new Date(record.expires_at).getTime() <= Date.now()) {
        return {
          success: false,
          message: "This password reset link is invalid or has expired.",
        };
      }

      await conn.execute("UPDATE users SET password_hash = ? WHERE id = ?", [
        newHash,
        record.user_id,
      ]);
      await conn.execute(
        "UPDATE password_reset_tokens SET used_at = NOW() WHERE id = ?",
        [record.id]
      );

      return {
        success: true,
        message: "Your password has been updated. You can now sign in.",
      };
    });
  },
};
