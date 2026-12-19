"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { Check, Circle } from "lucide-react";
import {
  DevModeNotice,
  FormAlert,
  FormField,
  PasswordInput,
  SubmitButton,
} from "@/components/forms";
import { buttonClasses } from "@/components/ui";
import { resetPasswordAction } from "@/lib/auth/actions";
import { resetPasswordSchema } from "@/lib/auth/validation";
import type { AuthActionState } from "@/types/auth";

const initialState: AuthActionState = { status: "idle" };

interface ResetPasswordFormProps {
  token: string;
  emailHint?: string;
  devMode: boolean;
}

export function ResetPasswordForm({
  token,
  emailHint,
  devMode,
}: ResetPasswordFormProps) {
  const [state, formAction, isPending] = useActionState(
    resetPasswordAction,
    initialState
  );
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [clientErrors, setClientErrors] = useState<{
    password?: string;
    confirmPassword?: string;
  }>({});

  const rules = [
    { label: "At least 8 characters", met: password.length >= 8 },
    { label: "One uppercase letter", met: /[A-Z]/.test(password) },
    { label: "One lowercase letter", met: /[a-z]/.test(password) },
    { label: "One number", met: /[0-9]/.test(password) },
  ];

  const passwordError =
    clientErrors.password ?? state.fieldErrors?.password?.[0];
  const confirmPasswordError =
    clientErrors.confirmPassword ?? state.fieldErrors?.confirmPassword?.[0];

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    const result = resetPasswordSchema.safeParse({
      token,
      password,
      confirmPassword,
    });

    if (!result.success) {
      event.preventDefault();
      const errors = result.error.flatten().fieldErrors;
      setClientErrors({
        password: errors.password?.[0],
        confirmPassword: errors.confirmPassword?.[0],
      });
      return;
    }

    setClientErrors({});
  }

  if (state.status === "success") {
    return (
      <div className="space-y-4">
        <FormAlert variant="success" title="Password updated">
          <p>{state.message}</p>
        </FormAlert>
        <Link
          href="/login"
          className={buttonClasses({
            variant: "primary",
            size: "lg",
            className: "w-full",
          })}
        >
          Return to sign in
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {emailHint ? (
        <div className="rounded-md border border-border bg-background px-3 py-2 text-xs text-foreground-secondary">
          Resetting password for{" "}
          <span className="font-mono font-medium text-foreground">
            {emailHint}
          </span>
        </div>
      ) : null}

      <form
        action={formAction}
        onSubmit={handleSubmit}
        noValidate
        className="space-y-4"
      >
        <input type="hidden" name="token" value={token} />

        {state.status === "error" && state.message ? (
          <FormAlert variant="error" title="Reset failed">
            <p>{state.message}</p>
          </FormAlert>
        ) : null}

        <FormField
          id="reset-password"
          label="New password"
          required
          error={passwordError}
        >
          <PasswordInput
            id="reset-password"
            name="password"
            autoComplete="new-password"
            required
            value={password}
            onChange={(event) => {
              setPassword(event.target.value);
              if (clientErrors.password) {
                setClientErrors((prev) => ({ ...prev, password: undefined }));
              }
            }}
            placeholder="Create a strong password"
            hasError={Boolean(passwordError)}
            aria-describedby={
              passwordError ? "reset-password-error" : undefined
            }
          />
        </FormField>

        <ul
          className="grid gap-1.5 rounded-md border border-border bg-background p-3 sm:grid-cols-2"
          aria-label="Password requirements"
        >
          {rules.map((rule) => (
            <li
              key={rule.label}
              className={`flex items-center gap-1.5 text-[11px] ${
                rule.met ? "text-success font-medium" : "text-foreground-muted"
              }`}
            >
              {rule.met ? (
                <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              ) : (
                <Circle className="h-3 w-3 shrink-0" aria-hidden="true" />
              )}
              <span>{rule.label}</span>
            </li>
          ))}
        </ul>

        <FormField
          id="reset-confirm-password"
          label="Confirm new password"
          required
          error={confirmPasswordError}
        >
          <PasswordInput
            id="reset-confirm-password"
            name="confirmPassword"
            autoComplete="new-password"
            required
            value={confirmPassword}
            onChange={(event) => {
              setConfirmPassword(event.target.value);
              if (clientErrors.confirmPassword) {
                setClientErrors((prev) => ({
                  ...prev,
                  confirmPassword: undefined,
                }));
              }
            }}
            placeholder="Re-enter your new password"
            hasError={Boolean(confirmPasswordError)}
            aria-describedby={
              confirmPasswordError ? "reset-confirm-password-error" : undefined
            }
          />
        </FormField>

        <SubmitButton
          className="w-full"
          size="lg"
          isPending={isPending}
          pendingText="Updating password..."
        >
          Reset password
        </SubmitButton>
      </form>

      {devMode ? (
        <DevModeNotice>
          <p>
            Password reset validation is active in development mode. New
            password hashes will be persisted once MySQL is connected.
          </p>
        </DevModeNotice>
      ) : null}
    </div>
  );
}
