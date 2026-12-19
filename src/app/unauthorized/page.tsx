import { Suspense } from "react";
import Link from "next/link";
import { LogOut, ShieldAlert } from "lucide-react";
import { Button, buttonClasses, Card, Skeleton } from "@/components/ui";
import { logoutAction } from "@/lib/auth/actions";
import { ROLE_HOME_PATH, ROLE_LABELS } from "@/lib/auth/constants";
import { getCurrentUser } from "@/lib/auth/dal";

export const metadata = {
  title: "Access denied",
};

async function UnauthorizedActions() {
  const user = await getCurrentUser();

  if (!user) {
    return (
      <div className="mt-6 flex justify-center">
        <Link href="/login" className={buttonClasses({ variant: "primary" })}>
          Sign in
        </Link>
      </div>
    );
  }

  return (
    <div className="mt-6 space-y-4">
      <p className="rounded-md border border-border bg-background px-3 py-2 text-xs text-foreground-secondary">
        Signed in as{" "}
        <span className="font-semibold text-foreground">{user.name}</span> (
        {ROLE_LABELS[user.role]}).
      </p>
      <div className="flex flex-col justify-center gap-2 sm:flex-row">
        <Link
          href={ROLE_HOME_PATH[user.role]}
          className={buttonClasses({ variant: "primary" })}
        >
          Go to {ROLE_LABELS[user.role]} dashboard
        </Link>
        <form action={logoutAction}>
          <Button type="submit" variant="outline" className="w-full sm:w-auto">
            <LogOut className="h-4 w-4" aria-hidden="true" />
            Switch account
          </Button>
        </form>
      </div>
    </div>
  );
}

export default function UnauthorizedPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-12">
      <Card className="w-full max-w-md p-6 text-center">
        <div className="mx-auto mb-4 flex h-11 w-11 items-center justify-center rounded-md border border-danger-border bg-danger-soft text-danger">
          <ShieldAlert className="h-5 w-5" aria-hidden="true" />
        </div>
        <p className="font-mono text-xs font-medium uppercase tracking-wider text-foreground-muted">
          Error 403
        </p>
        <h1 className="mt-1.5 text-lg font-semibold text-foreground">
          Access denied
        </h1>
        <p className="mt-2 text-sm leading-6 text-foreground-secondary">
          Your current role does not have permission to view this dashboard
          area. Return to your assigned workspace or sign in with a different
          account.
        </p>
        <Suspense
          fallback={<Skeleton className="mx-auto mt-6 h-10 w-48" />}
        >
          <UnauthorizedActions />
        </Suspense>
      </Card>
    </div>
  );
}
