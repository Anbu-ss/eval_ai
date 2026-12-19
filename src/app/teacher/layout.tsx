import { Suspense, type ReactNode } from "react";
import { DashboardShellSkeleton } from "@/components/layout/dashboard-skeleton";
import { RoleDashboardShell } from "@/components/layout/role-dashboard-shell";
import { TeacherStoreProvider } from "@/components/teacher/teacher-store";
import { requireRole } from "@/lib/auth/dal";

async function TeacherLayoutGate({ children }: { children: ReactNode }) {
  const { user, session } = await requireRole(["teacher"], "/teacher");

  return (
    <RoleDashboardShell
      user={user}
      role="teacher"
      isDevAuth={session.provider === "development"}
    >
      <TeacherStoreProvider useMysqlApi={session.provider === "mysql"}>
        {children}
      </TeacherStoreProvider>
    </RoleDashboardShell>
  );
}

export default function TeacherLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<DashboardShellSkeleton />}>
      <TeacherLayoutGate>{children}</TeacherLayoutGate>
    </Suspense>
  );
}
