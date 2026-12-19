"use server";

import { redirect } from "next/navigation";
import { sanitizeNextPath } from "@/lib/auth/constants";
import { getAuthProvider } from "@/lib/auth/provider";
import { clearUserSession, createUserSession } from "@/lib/auth/session";
import {
  forgotPasswordSchema,
  loginSchema,
  resetPasswordSchema,
} from "@/lib/auth/validation";
import type { AuthActionState } from "@/types/auth";

export async function loginAction(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const parsed = loginSchema.safeParse({
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("password") ?? ""),
    next: String(formData.get("next") ?? ""),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Please correct the highlighted fields and try again.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  let destination: string | null = null;

  try {
    const provider = getAuthProvider();
    const user = await provider.authenticate(
      parsed.data.email,
      parsed.data.password
    );

    if (!user) {
      return {
        status: "error",
        message:
          provider.mode === "development"
            ? "Invalid email or password. Use one of the development role accounts listed below."
            : "Invalid email or password.",
      };
    }

    await createUserSession(user, provider.mode);
    destination = sanitizeNextPath(parsed.data.next, user.role);
  } catch (error) {
    console.error("Login action error:", error);
    return {
      status: "error",
      message:
        error instanceof Error
          ? error.message
          : "Unable to sign in right now. Please try again.",
    };
  }

  redirect(destination);
}

export async function forgotPasswordAction(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const parsed = forgotPasswordSchema.safeParse({
    email: String(formData.get("email") ?? ""),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Please enter a valid email address.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    const provider = getAuthProvider();
    const result = await provider.requestPasswordReset(parsed.data.email);

    return {
      status: result.success ? "success" : "error",
      message: result.message,
      devResetPath: result.devResetPath,
    };
  } catch (error) {
    console.error("Forgot password action error:", error);
    return {
      status: "error",
      message:
        error instanceof Error
          ? error.message
          : "Unable to process your request right now.",
    };
  }
}

export async function resetPasswordAction(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const parsed = resetPasswordSchema.safeParse({
    token: String(formData.get("token") ?? ""),
    password: String(formData.get("password") ?? ""),
    confirmPassword: String(formData.get("confirmPassword") ?? ""),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Please review your new password requirements.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    const provider = getAuthProvider();
    const result = await provider.resetPassword(
      parsed.data.token,
      parsed.data.password
    );

    return {
      status: result.success ? "success" : "error",
      message: result.message,
    };
  } catch (error) {
    console.error("Reset password action error:", error);
    return {
      status: "error",
      message:
        error instanceof Error
          ? error.message
          : "Unable to reset password right now.",
    };
  }
}

export async function logoutAction(): Promise<void> {
  await clearUserSession();
  redirect("/login");
}
