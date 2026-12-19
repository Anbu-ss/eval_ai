"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { ArrowRight, Mail } from "lucide-react";
import {
  DevModeNotice,
  FormAlert,
  FormField,
  SubmitButton,
} from "@/components/forms";
import { forgotPasswordAction } from "@/lib/auth/actions";
import { forgotPasswordSchema } from "@/lib/auth/validation";
import type { AuthActionState } from "@/types/auth";

const initialState: AuthActionState = { status: "idle" };

export function ForgotPasswordForm({ devMode }: { devMode: boolean }) {
  const [state, formAction, isPending] = useActionState(
    forgotPasswordAction,
    initialState
  );
  const [email, setEmail] = useState("");
  const [clientError, setClientError] = useState<string | undefined>();

  const emailError = clientError ?? state.fieldErrors?.email?.[0];

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    const result = forgotPasswordSchema.safeParse({ email });
    if (!result.success) {
      event.preventDefault();
      setClientError(result.error.flatten().fieldErrors.email?.[0]);
      return;
    }
    setClientError(undefined);
  }

  return (
    <div className="space-y-5">
      <form
        action={formAction}
        onSubmit={handleSubmit}
        noValidate
        className="space-y-4"
      >
        {state.status === "error" && state.message ? (
          <FormAlert variant="error" title="Could not send reset link">
            <p>{state.message}</p>
          </FormAlert>
        ) : null}

        {state.status === "success" && state.message ? (
          <FormAlert variant="success" title="Request submitted">
            <p>{state.message}</p>
            {state.devResetPath ? (
              <div className="mt-2.5 rounded border border-success-border bg-surface p-2.5">
                <p className="text-[11px] font-medium text-foreground-secondary">
                  Development preview reset link (expires in 15 minutes):
                </p>
                <Link
                  href={state.devResetPath}
                  className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                >
                  Open reset password page
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            ) : null}
          </FormAlert>
        ) : null}

        <FormField
          id="forgot-email"
          label="Registered email address"
          required
          error={emailError}
          helperText="Enter the institutional email linked to your EvalAI account."
        >
          <div className="relative">
            <Mail
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground-muted"
              aria-hidden="true"
            />
            <input
              id="forgot-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                if (clientError) setClientError(undefined);
              }}
              placeholder="you@institution.edu"
              aria-invalid={emailError ? true : undefined}
              aria-describedby={emailError ? "forgot-email-error" : "forgot-email-helper"}
              className={`h-9 w-full rounded-md border bg-surface pl-9 pr-3 text-sm text-foreground placeholder:text-foreground-muted transition-colors focus:outline-none ${
                emailError
                  ? "border-danger focus:border-danger"
                  : "border-border-strong focus:border-primary"
              }`}
            />
          </div>
        </FormField>

        <SubmitButton
          className="w-full"
          size="lg"
          isPending={isPending}
          pendingText="Sending link..."
        >
          Send reset link
        </SubmitButton>
      </form>

      {devMode ? (
        <DevModeNotice>
          <p>
            No email service is connected yet. Submitting a development account
            email (e.g.{" "}
            <code className="font-mono text-[11px] text-foreground">
              teacher@evalai.local
            </code>
            ) generates a signed local reset link for testing.
          </p>
        </DevModeNotice>
      ) : null}
    </div>
  );
}
