import { Suspense, type ReactNode } from "react";
import { AdminStoreProvider } from "@/components/admin/admin-store";
import { DashboardShellSkeleton } from "@/components/layout/dashboard-skeleton";
import { RoleDashboardShell } from "@/components/layout/role-dashboard-shell";
import { requireRole } from "@/lib/auth/dal";

async function AdminLayoutGate({ children }: { children: ReactNode }) {
  const { user, session } = await requireRole(["admin"], "/admin");

  return (
    <RoleDashboardShell
      user={user}
      role="admin"
      isDevAuth={session.provider === "development"}
    >
      <AdminStoreProvider
        actorName={user.name}
        useMysqlApi={session.provider === "mysql"}
      >
        {children}
      </AdminStoreProvider>
    </RoleDashboardShell>
  );
}

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<DashboardShellSkeleton />}>
      <AdminLayoutGate>{children}</AdminLayoutGate>
    </Suspense>
  );
}
