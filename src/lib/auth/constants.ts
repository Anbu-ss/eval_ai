import type { AuthRole } from "@/types/auth";

export const AUTH_COOKIE_NAME = "evalai_session";

/** 8-hour default session lifetime */
export const SESSION_TTL_SECONDS = 60 * 60 * 8;

/** 15-minute password reset link lifetime */
export const RESET_TOKEN_TTL_SECONDS = 60 * 15;

export const ROLE_HOME_PATH: Record<AuthRole, string> = {
  admin: "/admin",
  teacher: "/teacher",
  student: "/student",
};

export const ROLE_LABELS: Record<AuthRole, string> = {
  admin: "Administrator",
  teacher: "Teacher",
  student: "Student",
};

export const ROLE_DESCRIPTIONS: Record<AuthRole, string> = {
  admin: "System governance, users, examination cycles, and platform settings.",
  teacher:
    "Exam management, handwritten sheet review, AI score moderation, and grading.",
  student:
    "View upcoming exams, answer sheet evaluation status, and published results.",
};

export const ROLE_PERMISSIONS: Record<AuthRole, string[]> = {
  admin: [
    "Manage administrator, teacher, and student accounts",
    "Configure institutional examination cycles and grading scales",
    "Monitor AI evaluation pipelines and audit logs",
    "Configure database connections and platform settings",
  ],
  teacher: [
    "Create and manage assigned subject examinations and rubrics",
    "Upload and organize scanned handwritten answer sheets",
    "Review and moderate AI-suggested scores and annotations",
    "Submit finalized marks for institutional publication",
  ],
  student: [
    "View enrolled subjects and scheduled examinations",
    "Track answer sheet processing and evaluation progress",
    "Access published examination results and transcripts",
    "Manage personal profile and account security settings",
  ],
};

export const PUBLIC_AUTH_ROUTES = [
  "/login",
  "/forgot-password",
  "/reset-password",
] as const;

export const ROLE_ROUTE_PREFIXES: Array<{ prefix: string; role: AuthRole }> = [
  { prefix: "/admin", role: "admin" },
  { prefix: "/teacher", role: "teacher" },
  { prefix: "/student", role: "student" },
];

/**
 * Ensures post-login redirect targets are strictly internal relative paths.
 */
export function sanitizeNextPath(
  nextPath: string | null | undefined,
  role: AuthRole
): string {
  const fallback = ROLE_HOME_PATH[role];
  if (!nextPath || !nextPath.startsWith("/") || nextPath.startsWith("//")) {
    return fallback;
  }

  const matchedRule = ROLE_ROUTE_PREFIXES.find(
    (entry) =>
      nextPath === entry.prefix || nextPath.startsWith(`${entry.prefix}/`)
  );

  if (matchedRule && matchedRule.role !== role) {
    return fallback;
  }

  if (PUBLIC_AUTH_ROUTES.some((route) => nextPath.startsWith(route))) {
    return fallback;
  }

  return nextPath;
}
