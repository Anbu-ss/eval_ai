import { FlaskConical } from "lucide-react";
import { cn } from "@/lib/utils";

export function DevModeNotice({
  className,
  children,
}: {
  className?: string;
  children?: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "rounded-md border border-warning-border bg-warning-soft px-3.5 py-3 text-xs leading-5 text-foreground-secondary",
        className
      )}
    >
      <div className="flex items-center gap-1.5 font-semibold text-warning">
        <FlaskConical className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>Development Authentication Mode</span>
      </div>
      <div className="mt-1">
        {children ?? (
          <p>
            MySQL authentication is not yet connected. Sessions are signed
            locally for role-based workflow testing only.
          </p>
        )}
      </div>
    </div>
  );
}
