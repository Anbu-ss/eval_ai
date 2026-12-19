"use client";

import { useState, type InputHTMLAttributes } from "react";
import { Eye, EyeOff } from "lucide-react";
import { cn } from "@/lib/utils";

export interface PasswordInputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  hasError?: boolean;
}

export function PasswordInput({
  hasError,
  className,
  disabled,
  ...props
}: PasswordInputProps) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="relative">
      <input
        type={visible ? "text" : "password"}
        disabled={disabled}
        aria-invalid={hasError ? true : undefined}
        className={cn(
          "h-9 w-full rounded-md border border-border-strong bg-surface pl-3 pr-10 text-sm text-foreground placeholder:text-foreground-muted transition-colors focus:border-primary focus:outline-none disabled:cursor-not-allowed disabled:bg-surface-muted disabled:opacity-70",
          hasError && "border-danger focus:border-danger",
          className
        )}
        {...props}
      />
      <button
        type="button"
        disabled={disabled}
        onClick={() => setVisible((prev) => !prev)}
        aria-label={visible ? "Hide password" : "Show password"}
        className="absolute inset-y-0 right-0 flex w-9 items-center justify-center rounded-r-md text-foreground-muted hover:text-foreground focus-visible:outline-offset-[-2px] disabled:pointer-events-none"
      >
        {visible ? (
          <EyeOff className="h-4 w-4" aria-hidden="true" />
        ) : (
          <Eye className="h-4 w-4" aria-hidden="true" />
        )}
      </button>
    </div>
  );
}
