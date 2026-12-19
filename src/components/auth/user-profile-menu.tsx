"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronDown, LogOut, UserCircle2 } from "lucide-react";
import { Badge } from "@/components/ui";
import { logoutAction } from "@/lib/auth/actions";
import { ROLE_HOME_PATH, ROLE_LABELS } from "@/lib/auth/constants";
import type { AuthUser } from "@/types/auth";

export function UserProfileMenu({ user }: { user: AuthUser }) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handlePointerDown(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }

    if (open) {
      document.addEventListener("mousedown", handlePointerDown);
      document.addEventListener("keydown", handleKeyDown);
    }

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const profileHref = `${ROLE_HOME_PATH[user.role]}/profile`;

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="menu"
        className="flex items-center gap-2 rounded-md border border-border bg-surface px-2 py-1 text-left transition-colors hover:bg-surface-muted cursor-pointer"
      >
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-primary-soft text-xs font-semibold text-primary">
          {user.avatarInitials}
        </span>
        <span className="hidden min-w-0 leading-tight sm:block">
          <span className="block max-w-32 truncate text-xs font-semibold text-foreground">
            {user.name}
          </span>
          <span className="block text-[11px] text-foreground-muted">
            {ROLE_LABELS[user.role]}
          </span>
        </span>
        <ChevronDown
          className="hidden h-3.5 w-3.5 text-foreground-muted sm:block"
          aria-hidden="true"
        />
      </button>

      {open ? (
        <div
          role="menu"
          className="absolute right-0 z-40 mt-2 w-64 rounded-lg border border-border bg-surface p-1.5 shadow-sm"
        >
          <div className="border-b border-border px-2.5 py-2.5">
            <div className="flex items-center justify-between gap-2">
              <p className="truncate text-xs font-semibold text-foreground">
                {user.name}
              </p>
              <Badge variant="primary">{ROLE_LABELS[user.role]}</Badge>
            </div>
            <p className="mt-0.5 truncate text-[11px] text-foreground-muted">
              {user.email}
            </p>
            <p className="mt-0.5 truncate font-mono text-[10px] text-foreground-muted">
              ID: {user.identifier}
            </p>
          </div>

          <div className="py-1">
            <Link
              href={profileHref}
              role="menuitem"
              onClick={() => setOpen(false)}
              className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-xs font-medium text-foreground-secondary transition-colors hover:bg-surface-muted hover:text-foreground"
            >
              <UserCircle2 className="h-4 w-4" aria-hidden="true" />
              Profile &amp; Account
            </Link>
          </div>

          <div className="border-t border-border pt-1">
            <form action={logoutAction}>
              <button
                type="submit"
                role="menuitem"
                className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-xs font-medium text-danger transition-colors hover:bg-danger-soft cursor-pointer"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                Sign out
              </button>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}
