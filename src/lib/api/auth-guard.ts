import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { isDatabaseConfigured } from "@/config/env";
import { getVerifiedSession } from "@/lib/auth/session";
import type { AuthRole, SessionPayload } from "@/types/auth";

export type GuardResult =
  | { ok: true; session: SessionPayload }
  | { ok: false; response: NextResponse };

/**
 * Verifies the signed HttpOnly session cookie and enforces role authorization.
 */
export async function requireApiRole(
  allowedRoles: readonly AuthRole[]
): Promise<GuardResult> {
  const session = await getVerifiedSession();
  if (!session) {
    return {
      ok: false,
      response: NextResponse.json(
        { success: false, error: "Authentication required." },
        { status: 401 }
      ),
    };
  }

  if (!allowedRoles.includes(session.role)) {
    return {
      ok: false,
      response: NextResponse.json(
        { success: false, error: "Forbidden: insufficient role permissions." },
        { status: 403 }
      ),
    };
  }

  return { ok: true, session };
}

/**
 * Ensures MySQL environment variables are configured before querying.
 */
export function ensureDatabaseConfigured(): NextResponse | null {
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      {
        success: false,
        error:
          "MySQL is not configured yet. Copy .env.example to .env.local and run `bun run db:migrate && bun run db:seed`.",
      },
      { status: 503 }
    );
  }
  return null;
}

/**
 * Maps validation and MySQL errors to safe, informative HTTP responses
 * without leaking internal stack traces, SQL, or credentials.
 */
export function handleApiError(error: unknown): NextResponse {
  if (error instanceof ZodError) {
    return NextResponse.json(
      {
        success: false,
        error: "Validation failed.",
        issues: error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  if (typeof error === "object" && error !== null && "code" in error) {
    const code = String((error as { code?: unknown }).code);
    if (code === "ER_DUP_ENTRY") {
      return NextResponse.json(
        {
          success: false,
          error: "A record with this unique identifier already exists.",
        },
        { status: 409 }
      );
    }
    if (code === "ER_ROW_IS_REFERENCED_2" || code === "ER_NO_REFERENCED_ROW_2") {
      return NextResponse.json(
        {
          success: false,
          error: "Operation blocked by related database records.",
        },
        { status: 409 }
      );
    }
    if (code === "ECONNREFUSED" || code === "ER_ACCESS_DENIED_ERROR") {
      return NextResponse.json(
        {
          success: false,
          error: "Unable to connect to MySQL database. Verify DB_* settings in .env.local.",
        },
        { status: 503 }
      );
    }
  }

  console.error("API error:", error);
  return NextResponse.json(
    {
      success: false,
      error: "An unexpected server error occurred.",
    },
    { status: 500 }
  );
}
