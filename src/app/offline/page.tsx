import Link from "next/link";
import { WifiOff } from "lucide-react";
import { buttonClasses, Card } from "@/components/ui";

export const metadata = {
  title: "Offline",
};

export default function OfflinePage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-12">
      <Card className="w-full max-w-md p-6 text-center">
        <div className="mx-auto mb-4 flex h-11 w-11 items-center justify-center rounded-md border border-warning-border bg-warning-soft text-warning">
          <WifiOff className="h-5 w-5" aria-hidden="true" />
        </div>
        <h1 className="text-lg font-semibold text-foreground">
          You are offline
        </h1>
        <p className="mt-2 text-sm leading-6 text-foreground-secondary">
          EvalAI could not reach the server. Reconnect to the internet and try
          loading the page again.
        </p>
        <div className="mt-6 flex justify-center">
          <Link href="/" className={buttonClasses({ variant: "primary" })}>
            Retry connection
          </Link>
        </div>
      </Card>
    </div>
  );
}
