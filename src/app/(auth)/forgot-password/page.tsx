import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ForgotPasswordForm } from "@/components/auth";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui";
import { isDevAuthEnabled } from "@/config/env";

export const metadata: Metadata = {
  title: "Forgot password",
  description: "Request a password reset link for your EvalAI account.",
};

export default function ForgotPasswordPage() {
  const devMode = isDevAuthEnabled();

  return (
    <Card>
      <CardHeader className="px-6 py-5">
        <CardTitle className="text-lg">Forgot your password?</CardTitle>
        <CardDescription className="text-sm">
          We will help you generate a secure link to set a new password.
        </CardDescription>
      </CardHeader>
      <CardContent className="p-6">
        <ForgotPasswordForm devMode={devMode} />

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
