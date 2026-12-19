import type { ReactNode } from "react";
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Info,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

export type FormAlertVariant = "error" | "success" | "warning" | "info";

export interface FormAlertProps {
  variant?: FormAlertVariant;
  title?: string;
  children: ReactNode;
  className?: string;
}

const config: Record<
  FormAlertVariant,
  { icon: LucideIcon; classes: string; role: "alert" | "status" }
> = {
  error: {
    icon: AlertCircle,
    classes: "border-danger-border bg-danger-soft text-danger",
    role: "alert",
  },
  success: {
    icon: CheckCircle2,
    classes: "border-success-border bg-success-soft text-success",
    role: "status",
  },
  warning: {
    icon: AlertTriangle,
    classes: "border-warning-border bg-warning-soft text-warning",
    role: "status",
  },
  info: {
    icon: Info,
    classes: "border-primary-border bg-primary-soft text-primary",
    role: "status",
  },
};

export function FormAlert({
  variant = "info",
  title,
  children,
  className,
}: FormAlertProps) {
  const { icon: Icon, classes, role } = config[variant];

  return (
    <div
      role={role}
      className={cn(
        "flex items-start gap-2.5 rounded-md border px-3 py-2.5 text-xs leading-5",
        classes,
        className
      )}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <div className="min-w-0 flex-1">
        {title ? <p className="font-semibold">{title}</p> : null}
        <div className={title ? "mt-0.5 text-foreground-secondary" : undefined}>
          {children}
        </div>
      </div>
    </div>
  );
}
