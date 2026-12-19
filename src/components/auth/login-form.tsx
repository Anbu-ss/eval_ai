"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { Mail } from "lucide-react";
import {
  DevModeNotice,
  FormAlert,
  FormField,
  PasswordInput,
  SubmitButton,
} from "@/components/forms";
import { Badge } from "@/components/ui";
import { loginAction } from "@/lib/auth/actions";
import { ROLE_LABELS } from "@/lib/auth/constants";
import { loginSchema } from "@/lib/auth/validation";
import type { AuthActionState, AuthRole } from "@/types/auth";

export interface DevAccountHint {
  role: AuthRole;
  email: string;
  name: string;
  department: string;
}

interface LoginFormProps {
  nextPath?: string;
  devMode: boolean;
  devAccounts: DevAccountHint[];
  hasCustomDevPassword: boolean;
}

const initialState: AuthActionState = { status: "idle" };

export function LoginForm({
  nextPath,
  devMode,
  devAccounts,
  hasCustomDevPassword,
}: LoginFormProps) {
  const [state, formAction, isPending] = useActionState(
    loginAction,
    initialState
  );
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [clientErrors, setClientErrors] = useState<{
    email?: string;
    password?: string;
  }>({});

  const emailError = clientErrors.email ?? state.fieldErrors?.email?.[0];
  const passwordError =
    clientErrors.password ?? state.fieldErrors?.password?.[0];

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    const result = loginSchema.safeParse({ email, password, next: nextPath });
    if (!result.success) {
      event.preventDefault();
      const errors = result.error.flatten().fieldErrors;
      setClientErrors({
        email: errors.email?.[0],
        password: errors.password?.[0],
      });
      return;
    }
    setClientErrors({});
  }

  return (
    <div className="space-y-5">
      <form
        action={formAction}
        onSubmit={handleSubmit}
        noValidate
        className="space-y-4"
      >
        {nextPath ? <input type="hidden" name="next" value={nextPath} /> : null}

        {state.status === "error" && state.message ? (
          <FormAlert variant="error" title="Sign-in failed">
            <p>{state.message}</p>
          </FormAlert>
        ) : null}

        <FormField id="login-email" label="Email address" required error={emailError}>
          <div className="relative">
            <Mail
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground-muted"
              aria-hidden="true"
            />
            <input
              id="login-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                if (clientErrors.email) {
                  setClientErrors((prev) => ({ ...prev, email: undefined }));
                }
              }}
              placeholder="you@institution.edu"
              aria-invalid={emailError ? true : undefined}
              aria-describedby={emailError ? "login-email-error" : undefined}
              className={`h-9 w-full rounded-md border bg-surface pl-9 pr-3 text-sm text-foreground placeholder:text-foreground-muted transition-colors focus:outline-none ${
                emailError
                  ? "border-danger focus:border-danger"
                  : "border-border-strong focus:border-primary"
              }`}
            />
          </div>
        </FormField>

        <FormField
          id="login-password"
          label="Password"
          required
          error={passwordError}
          labelAction={
            <Link
              href="/forgot-password"
              className="text-xs font-medium text-primary hover:text-primary-hover hover:underline"
            >
              Forgot password?
            </Link>
          }
        >
          <PasswordInput
            id="login-password"
            name="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(event) => {
              setPassword(event.target.value);
              if (clientErrors.password) {
                setClientErrors((prev) => ({ ...prev, password: undefined }));
              }
            }}
            placeholder="Enter your password"
            hasError={Boolean(passwordError)}
            aria-describedby={
              passwordError ? "login-password-error" : undefined
            }
          />
        </FormField>

        <SubmitButton
          className="w-full"
          size="lg"
          isPending={isPending}
          pendingText="Signing in..."
        >
          Sign in
        </SubmitButton>
      </form>

      {devMode ? (
        <DevModeNotice>
          <p>
            MySQL auth is not yet connected. Select a role email below to test
            role-based redirects and protected layouts.{" "}
            {hasCustomDevPassword
              ? "Use the password configured in DEV_AUTH_PASSWORD."
              : "Any password with 8+ characters is accepted locally."}
          </p>
          <div className="mt-3 space-y-1.5">
            {devAccounts.map((account) => (
              <button
                key={account.email}
                type="button"
                onClick={() => {
                  setEmail(account.email);
                  setClientErrors({});
                }}
                className="flex w-full items-center justify-between gap-2 rounded border border-warning-border bg-surface px-2.5 py-2 text-left transition-colors hover:bg-background cursor-pointer"
              >
                <div className="min-w-0">
                  <p className="truncate font-mono text-[11px] font-medium text-foreground">
                    {account.email}
                  </p>
                  <p className="truncate text-[11px] text-foreground-muted">
                    {account.name} &middot; {account.department}
                  </p>
                </div>
                <Badge variant="neutral">{ROLE_LABELS[account.role]}</Badge>
              </button>
            ))}
          </div>
        </DevModeNotice>
      ) : null}
    </div>
  );
}
