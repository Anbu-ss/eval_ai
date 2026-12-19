import type { InputHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  helperText?: string;
  error?: string;
}

export function Input({
  id,
  label,
  helperText,
  error,
  className,
  ...props
}: InputProps) {
  return (
    <div className="flex flex-col gap-1.5">
      {label ? (
        <label
          htmlFor={id}
          className="text-xs font-medium text-foreground-secondary"
        >
          {label}
        </label>
      ) : null}
      <input
        id={id}
        className={cn(
          "h-9 w-full rounded-md border border-border-strong bg-surface px-3 text-sm text-foreground placeholder:text-foreground-muted transition-colors focus:border-primary focus:outline-none disabled:cursor-not-allowed disabled:bg-surface-muted disabled:opacity-70",
          error && "border-danger focus:border-danger",
          className
        )}
        aria-invalid={error ? true : undefined}
        {...props}
      />
      {error ? (
        <p className="text-xs text-danger">{error}</p>
      ) : helperText ? (
        <p className="text-xs text-foreground-muted">{helperText}</p>
      ) : null}
    </div>
  );
}
