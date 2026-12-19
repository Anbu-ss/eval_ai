"use client";

import { AlertTriangle, RotateCcw } from "lucide-react";
import { Button, Card } from "@/components/ui";

export default function StudentError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  void error;
  return (
    <Card className="mx-auto my-8 max-w-lg p-6 text-center">
      <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-md border border-danger-border bg-danger-soft text-danger">
        <AlertTriangle className="h-5 w-5" aria-hidden="true" />
      </div>
      <h2 className="text-base font-semibold text-foreground">
        Unable to load student portal
      </h2>
      <p className="mt-1.5 text-sm text-foreground-secondary">
        An error occurred while loading your portal view. Retry to recover.
      </p>
      <div className="mt-5 flex justify-center">
        <Button onClick={() => retry()}>
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          Try again
        </Button>
      </div>
    </Card>
  );
}
