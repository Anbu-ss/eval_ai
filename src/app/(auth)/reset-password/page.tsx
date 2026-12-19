import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ResetPasswordForm } from "@/components/auth";
import { FormAlert } from "@/components/forms";
import {
  buttonClasses,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Skeleton,
} from "@/components/ui";
import { isDevAuthEnabled } from "@/config/env";
import { getAuthProvider } from "@/lib/auth/provider";

export const metadata: Metadata = {
  title: "Reset password",
  description: "Create a new password for your EvalAI account.",
};

async function ResetPasswordContainer({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const params = await searchParams;
  const token = params.token?.trim() ?? "";
  const devMode = isDevAuthEnabled();

  if (!token) {
    return (
      <div className="space-y-4">
        <FormAlert variant="warning" title="Reset link required">
          <p>
            This page requires a valid password reset token from your email or
            from the Forgot Password flow.
          </p>
        </FormAlert>
        <Link
          href="/forgot-password"
          className={buttonClasses({
            variant: "primary",
            size: "lg",
            className: "w-full",
          })}
        >
          Request a reset link
        </Link>
      </div>
    );
  }

  const provider = getAuthProvider();
  const verification = await provider.verifyPasswordResetToken(token);

  if (!verification.valid) {
    return (
      <div className="space-y-4">
        <FormAlert variant="error" title="Invalid or expired link">
          <p>
            {verification.reason ??
              "This password reset link is invalid or has expired. Please request a new one."}
          </p>
        </FormAlert>
        <Link
          href="/forgot-password"
          className={buttonClasses({
            variant: "primary",
            size: "lg",
            className: "w-full",
          })}
        >
          Request a new reset link
        </Link>
      </div>
    );
  }

  return (
    <ResetPasswordForm
      token={token}
      emailHint={verification.email}
      devMode={devMode}
    />
  );
}

export default function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  return (
    <Card>
      <CardHeader className="px-6 py-5">
        <CardTitle className="text-lg">Set a new password</CardTitle>
        <CardDescription className="text-sm">
          Choose a strong password to protect your EvalAI account.
        </CardDescription>
      </CardHeader>
      <CardContent className="p-6">
        <Suspense
          fallback={
            <div className="space-y-4">
              <Skeleton className="h-14 w-full" />
              <Skeleton className="h-20 w-full" />
              <Skeleton className="h-14 w-full" />
            </div>
          }
        >
          <ResetPasswordContainer searchParams={searchParams} />
        </Suspense>

        <div className="mt-5 border-t border-border pt-4 text-center">
          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground-secondary hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Back to sign in
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
