import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface FormFieldProps {
  id: string;
  label: string;
  required?: boolean;
  helperText?: string;
  error?: string;
  labelAction?: ReactNode;
  children: ReactNode;
  className?: string;
}

export function FormField({
  id,
  label,
  required,
  helperText,
  error,
  labelAction,
  children,
  className,
}: FormFieldProps) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor={id}
          className="text-xs font-medium text-foreground-secondary"
        >
          {label}
          {required ? (
            <span className="ml-0.5 text-danger" aria-hidden="true">
              *
            </span>
          ) : null}
        </label>
        {labelAction}
      </div>
      {children}
      {error ? (
        <p
          id={`${id}-error`}
          role="alert"
          className="text-xs font-medium text-danger"
        >
          {error}
        </p>
      ) : helperText ? (
        <p id={`${id}-helper`} className="text-xs text-foreground-muted">
          {helperText}
        </p>
      ) : null}
    </div>
  );
}
