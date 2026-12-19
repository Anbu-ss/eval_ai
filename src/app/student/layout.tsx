import { Suspense, type ReactNode } from "react";
import { DashboardShellSkeleton } from "@/components/layout/dashboard-skeleton";
import { RoleDashboardShell } from "@/components/layout/role-dashboard-shell";
import { StudentStoreProvider } from "@/components/student/student-store";
import { requireRole } from "@/lib/auth/dal";

async function StudentLayoutGate({ children }: { children: ReactNode }) {
  const { user, session } = await requireRole(["student"], "/student");

  return (
    <RoleDashboardShell
      user={user}
      role="student"
      isDevAuth={session.provider === "development"}
    >
      <StudentStoreProvider user={user} useMysqlApi={session.provider === "mysql"}>
        {children}
      </StudentStoreProvider>
    </RoleDashboardShell>
  );
}

export default function StudentLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<DashboardShellSkeleton />}>
      <StudentLayoutGate>{children}</StudentLayoutGate>
    </Suspense>
  );
}
