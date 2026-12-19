"use client";

import { Menu, Wifi, WifiOff } from "lucide-react";
import { siteConfig } from "@/config/site";
import { useOnlineStatus } from "@/hooks/use-online-status";

interface TopbarProps {
  onOpenMenu: () => void;
}

export function Topbar({ onOpenMenu }: TopbarProps) {
  const isOnline = useOnlineStatus();

  return (
    <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center justify-between gap-4 border-b border-border bg-surface px-4 sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMenu}
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-border text-foreground-secondary hover:bg-surface-muted hover:text-foreground lg:hidden"
          aria-label="Open navigation menu"
        >
          <Menu className="h-4 w-4" aria-hidden="true" />
        </button>
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-foreground">
            {siteConfig.name}
            <span className="hidden text-foreground-muted sm:inline">
              {" "}
              / {siteConfig.shortTitle}
            </span>
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2.5">
        <span
          className="inline-flex items-center gap-1.5 rounded border border-border bg-background px-2 py-1 text-xs font-medium text-foreground-secondary"
          title={isOnline ? "Network connected" : "Offline mode active"}
        >
          {isOnline ? (
            <>
              <Wifi className="h-3.5 w-3.5 text-success" aria-hidden="true" />
              <span className="hidden sm:inline">Online</span>
            </>
          ) : (
            <>
              <WifiOff className="h-3.5 w-3.5 text-warning" aria-hidden="true" />
              <span className="hidden sm:inline">Offline</span>
            </>
          )}
        </span>
      </div>
    </header>
  );
}
