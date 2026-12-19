import Link from "next/link";
import { FileQuestion } from "lucide-react";
import { buttonClasses, Card } from "@/components/ui";

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-12">
      <Card className="w-full max-w-md p-6 text-center">
        <div className="mx-auto mb-4 flex h-11 w-11 items-center justify-center rounded-md border border-primary-border bg-primary-soft text-primary">
          <FileQuestion className="h-5 w-5" aria-hidden="true" />
        </div>
        <p className="font-mono text-xs font-medium uppercase tracking-wider text-foreground-muted">
          Error 404
        </p>
        <h1 className="mt-1.5 text-lg font-semibold text-foreground">
          Page not found
        </h1>
        <p className="mt-2 text-sm leading-6 text-foreground-secondary">
          The page you requested does not exist or may have been moved. Check
          the URL or return to the EvalAI overview.
        </p>
        <div className="mt-6 flex justify-center">
          <Link href="/" className={buttonClasses({ variant: "primary" })}>
            Return to overview
          </Link>
        </div>
      </Card>
    </div>
  );
}
