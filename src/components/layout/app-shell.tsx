"use client";

import { useState, type ReactNode } from "react";
import { Sidebar } from "@/components/layout/sidebar";
import { Topbar } from "@/components/layout/topbar";

export function AppShell({ children }: { children: ReactNode }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Sidebar
        mobileOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
      />
      <div className="flex min-h-screen flex-col lg:pl-64">
        <Topbar onOpenMenu={() => setMobileMenuOpen(true)} />
        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto w-full max-w-6xl">{children}</div>
        </main>
        <footer className="border-t border-border bg-surface px-4 py-3 text-xs text-foreground-muted sm:px-6 lg:px-8">
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
            <span>
              EvalAI &middot; AI-Based Automated Handwritten Answer Sheet
              Evaluation System
            </span>
            <span>Foundation Workspace</span>
          </div>
        </footer>
      </div>
    </div>
  );
}
