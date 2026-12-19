import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { LoginForm } from "@/components/auth";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Skeleton,
} from "@/components/ui";
import { isDevAuthEnabled } from "@/config/env";
import { DEV_ROLE_ACCOUNTS } from "@/lib/auth/dev-provider";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to your EvalAI administrator, teacher, or student account.",
};

async function LoginFormContainer({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const params = await searchParams;
  const devMode = isDevAuthEnabled();
  const hasCustomDevPassword = Boolean(process.env.DEV_AUTH_PASSWORD);

  return (
    <LoginForm
      nextPath={params.next}
      devMode={devMode}
      devAccounts={devMode ? DEV_ROLE_ACCOUNTS : []}
      hasCustomDevPassword={hasCustomDevPassword}
    />
  );
}

export default function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  return (
    <Card>
      <CardHeader className="px-6 py-5">
        <CardTitle className="text-lg">Sign in to EvalAI</CardTitle>
        <CardDescription className="text-sm">
          Enter your email and password to access your role workspace.
        </CardDescription>
      </CardHeader>
      <CardContent className="p-6">
        <Suspense
          fallback={
            <div className="space-y-4">
              <Skeleton className="h-14 w-full" />
              <Skeleton className="h-14 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
          }
        >
          <LoginFormContainer searchParams={searchParams} />
        </Suspense>

        <p className="mt-5 border-t border-border pt-4 text-center text-xs text-foreground-muted">
          New institution or need account access?{" "}
          <Link href="/" className="font-medium text-primary hover:underline">
            Return to overview
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
