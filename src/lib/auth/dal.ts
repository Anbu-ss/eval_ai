import { redirect } from "next/navigation";
import { getAuthProvider } from "@/lib/auth/provider";
import { getVerifiedSession } from "@/lib/auth/session";
import type { AuthRole, AuthUser, SessionPayload } from "@/types/auth";

export interface AuthenticatedContext {
  user: AuthUser;
  session: SessionPayload;
}

/**
 * Reads and verifies the current session cookie on the server.
 * Returns `null` when unauthenticated or if the account no longer exists.
 */
export async function getCurrentSessionContext(): Promise<AuthenticatedContext | null> {
  const session = await getVerifiedSession();
  if (!session) {
    return null;
  }

  try {
    const provider = getAuthProvider();
    const user = await provider.getUserById(session.userId);
    if (!user) {
      return null;
    }

    return { user, session };
  } catch {
    return null;
  }
}

export async function getCurrentUser(): Promise<AuthUser | null> {
  const context = await getCurrentSessionContext();
  return context?.user ?? null;
}

/**
 * Ensures the request is authenticated; otherwise redirects to `/login`.
 */
export async function requireAuth(nextPath?: string): Promise<AuthenticatedContext> {
  const context = await getCurrentSessionContext();
  if (!context) {
    const target = nextPath
      ? `/login?next=${encodeURIComponent(nextPath)}`
      : "/login";
    redirect(target);
  }
  return context;
}

/**
 * Defense-in-depth server authorization guard for role-protected layouts/pages.
 */
export async function requireRole(
  allowedRoles: readonly AuthRole[],
  nextPath?: string
): Promise<AuthenticatedContext> {
  const context = await requireAuth(nextPath);
  if (!allowedRoles.includes(context.user.role)) {
    redirect("/unauthorized");
  }
  return context;
}
