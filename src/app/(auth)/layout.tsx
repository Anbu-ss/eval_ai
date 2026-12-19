import type { ReactNode } from "react";
import Link from "next/link";
import { CheckCircle2, FileCheck2, ShieldCheck } from "lucide-react";
import { siteConfig } from "@/config/site";

const highlights = [
  "Role-based access for Administrators, Teachers, and Students",
  "Structured workflow for handwritten answer sheet evaluation",
  "Secure server-verified session cookies and audit-ready design",
];

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-background lg:grid lg:grid-cols-12">
      {/* Left branding panel (desktop) */}
      <aside className="hidden border-r border-border bg-surface lg:col-span-5 lg:flex lg:flex-col lg:justify-between lg:p-10">
        <div>
          <Link href="/" className="inline-flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <FileCheck2 className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="leading-tight">
              <span className="block text-base font-semibold tracking-tight text-foreground">
                {siteConfig.name}
              </span>
              <span className="block text-xs text-foreground-muted">
                Evaluation Suite
              </span>
            </div>
          </Link>

          <div className="mt-14 max-w-md">
            <p className="text-xs font-medium uppercase tracking-wider text-primary">
              Institutional Platform
            </p>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight text-foreground">
              Automated Handwritten Answer Sheet Evaluation
            </h1>
            <p className="mt-3 text-sm leading-6 text-foreground-secondary">
              Manage examinations, evaluate handwritten scripts with AI
              assistance, moderate marks, and publish verified results from one
              organized workspace.
            </p>

            <ul className="mt-8 space-y-3 border-t border-border pt-6">
              {highlights.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2.5 text-sm text-foreground-secondary"
                >
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-primary"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="flex items-center gap-2 rounded-md border border-border bg-background px-3.5 py-2.5 text-xs text-foreground-muted">
          <ShieldCheck className="h-4 w-4 shrink-0 text-success" aria-hidden="true" />
          <span>Protected by HttpOnly signed sessions &amp; RBAC guards.</span>
        </div>
      </aside>

      {/* Right form area */}
      <main className="flex min-h-screen flex-col items-center justify-center px-4 py-10 sm:px-6 lg:col-span-7 lg:px-10">
        <div className="mb-6 flex w-full max-w-md items-center justify-between lg:hidden">
          <Link href="/" className="inline-flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <FileCheck2 className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="text-sm font-semibold tracking-tight text-foreground">
              {siteConfig.name}
            </span>
          </Link>
          <Link
            href="/"
            className="text-xs font-medium text-foreground-muted hover:text-foreground"
          >
            Back to home
          </Link>
        </div>

        <div className="w-full max-w-md">{children}</div>

        <p className="mt-8 text-center text-xs text-foreground-muted">
          &copy; {siteConfig.name} &middot; {siteConfig.shortTitle}
        </p>
      </main>
    </div>
  );
}
