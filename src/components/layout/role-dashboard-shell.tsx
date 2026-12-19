"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Award,
  BarChart3,
  BookOpen,
  Building2,
  CheckSquare,
  ClipboardList,
  Download,
  FileCheck2,
  FileScan,
  FileText,
  GraduationCap,
  History,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareText,
  PlusCircle,
  Send,
  Settings,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Upload,
  UserCircle2,
  UserCog,
  Users,
  Wifi,
  WifiOff,
  X,
  type LucideIcon,
} from "lucide-react";
import { UserProfileMenu } from "@/components/auth/user-profile-menu";
import { Badge } from "@/components/ui";
import { roleNavigationGroups, type NavItemIcon } from "@/config/navigation";
import { siteConfig } from "@/config/site";
import { useOnlineStatus } from "@/hooks/use-online-status";
import { logoutAction } from "@/lib/auth/actions";
import { ROLE_HOME_PATH, ROLE_LABELS } from "@/lib/auth/constants";
import { cn } from "@/lib/utils";
import type { AuthRole, AuthUser } from "@/types/auth";

const iconMap: Record<NavItemIcon, LucideIcon> = {
  "layout-dashboard": LayoutDashboard,
  "clipboard-list": ClipboardList,
  "file-scan": FileScan,
  sparkles: Sparkles,
  "bar-chart-3": BarChart3,
  users: Users,
  settings: Settings,
  "user-circle": UserCircle2,
  "book-open": BookOpen,
  "check-square": CheckSquare,
  "graduation-cap": GraduationCap,
  "shield-check": ShieldCheck,
  "building-2": Building2,
  award: Award,
  "user-cog": UserCog,
  "plus-circle": PlusCircle,
  "file-text": FileText,
  "sliders-horizontal": SlidersHorizontal,
  upload: Upload,
  send: Send,
  download: Download,
  history: History,
  "message-square": MessageSquareText,
};

const roleSubtitle: Record<AuthRole, string> = {
  admin: "Admin Console",
  teacher: "Teacher Workspace",
  student: "Student Portal",
};

interface RoleDashboardShellProps {
  user: AuthUser;
  role: AuthRole;
  isDevAuth?: boolean;
  children: ReactNode;
}

export function RoleDashboardShell({
  user,
  role,
  isDevAuth = false,
  children,
}: RoleDashboardShellProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();
  const isOnline = useOnlineStatus();
  const navGroups = roleNavigationGroups[role];
  const roleHome = ROLE_HOME_PATH[role];

  const sidebarContent = (
    <div className="flex h-full flex-col bg-surface">
      {/* Brand header */}
      <div className="flex h-14 shrink-0 items-center justify-between border-b border-border px-4">
        <Link
          href={roleHome}
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-2.5 text-foreground"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <FileCheck2 className="h-4 w-4" aria-hidden="true" />
          </span>
          <div className="leading-tight">
            <span className="block text-sm font-semibold tracking-tight">
              {siteConfig.name}
            </span>
            <span className="block text-[11px] text-foreground-muted">
              {roleSubtitle[role]}
            </span>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="inline-flex h-8 w-8 items-center justify-center rounded-md text-foreground-secondary hover:bg-surface-muted hover:text-foreground lg:hidden"
          aria-label="Close navigation menu"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Role indicator */}
      <div className="border-b border-border px-4 py-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-medium uppercase tracking-wider text-foreground-muted">
            Active Role
          </span>
          <Badge variant="primary">{ROLE_LABELS[role]}</Badge>
        </div>
      </div>

      {/* Nav links */}
      <nav
        aria-label={`${ROLE_LABELS[role]} navigation`}
        className="flex-1 overflow-y-auto px-3 py-4"
      >
        <div className="space-y-6">
          {navGroups.map((group) => (
            <div key={group.label}>
              <p className="mb-1.5 px-2.5 text-[11px] font-medium uppercase tracking-wider text-foreground-muted">
                {group.label}
              </p>
              <ul className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = iconMap[item.icon];
                  const isAnchor = item.href.includes("#");
                  const isActive =
                    !isAnchor &&
                    (item.href === roleHome
                      ? pathname === roleHome
                      : pathname.startsWith(item.href));

                  return (
                    <li key={item.label}>
                      <Link
                        href={item.href}
                        onClick={() => setMobileOpen(false)}
                        aria-current={isActive ? "page" : undefined}
                        className={cn(
                          "flex items-center justify-between gap-2 rounded-md px-2.5 py-2 text-sm font-medium transition-colors",
                          isActive
                            ? "bg-primary-soft text-primary"
                            : "text-foreground-secondary hover:bg-surface-muted hover:text-foreground"
                        )}
                      >
                        <span className="flex min-w-0 items-center gap-2.5">
                          <Icon
                            className={cn(
                              "h-4 w-4 shrink-0",
                              isActive
                                ? "text-primary"
                                : "text-foreground-muted"
                            )}
                            aria-hidden="true"
                          />
                          <span className="truncate">{item.label}</span>
                        </span>
                        {item.status === "planned" ? (
                          <span className="rounded border border-border bg-surface px-1.5 py-0.5 text-[10px] font-medium text-foreground-muted">
                            Soon
                          </span>
                        ) : null}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </nav>

      {/* Sidebar user profile summary + logout */}
      <div className="shrink-0 border-t border-border p-3">
        <div className="rounded-md border border-border bg-background p-2.5">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-primary-soft text-xs font-semibold text-primary">
              {user.avatarInitials}
            </span>
            <div className="min-w-0 flex-1 leading-tight">
              <p className="truncate text-xs font-semibold text-foreground">
                {user.name}
              </p>
              <p className="truncate text-[11px] text-foreground-muted">
                {user.identifier}
              </p>
            </div>
          </div>
          <form action={logoutAction} className="mt-2.5">
            <button
              type="submit"
              className="flex w-full items-center justify-center gap-1.5 rounded-md border border-border bg-surface px-2.5 py-1.5 text-xs font-medium text-foreground-secondary transition-colors hover:border-danger-border hover:bg-danger-soft hover:text-danger cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              Sign out
            </button>
          </form>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-border bg-surface lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block">
        {sidebarContent}
      </aside>

      {/* Mobile & tablet drawer */}
      {mobileOpen ? (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
        >
          <button
            type="button"
            className="fixed inset-0 bg-foreground/25 transition-opacity"
            aria-label="Close navigation overlay"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-64 max-w-[85vw] border-r border-border bg-surface">
            {sidebarContent}
          </aside>
        </div>
      ) : null}

      <div className="flex min-h-screen flex-col lg:pl-64">
        <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center justify-between gap-3 border-b border-border bg-surface px-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-border text-foreground-secondary hover:bg-surface-muted hover:text-foreground lg:hidden"
              aria-label="Open navigation menu"
            >
              <Menu className="h-4 w-4" aria-hidden="true" />
            </button>
            <div className="flex min-w-0 items-center gap-2">
              <p className="truncate text-sm font-medium text-foreground">
                {roleSubtitle[role]}
              </p>
              {isDevAuth ? (
                <Badge variant="warning" className="hidden sm:inline-flex">
                  Dev Auth
                </Badge>
              ) : null}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2.5">
            <span
              className="hidden items-center gap-1.5 rounded border border-border bg-background px-2 py-1 text-xs font-medium text-foreground-secondary md:inline-flex"
              title={isOnline ? "Network connected" : "Offline mode active"}
            >
              {isOnline ? (
                <>
                  <Wifi
                    className="h-3.5 w-3.5 text-success"
                    aria-hidden="true"
                  />
                  <span>Online</span>
                </>
              ) : (
                <>
                  <WifiOff
                    className="h-3.5 w-3.5 text-warning"
                    aria-hidden="true"
                  />
                  <span>Offline</span>
                </>
              )}
            </span>
            <UserProfileMenu user={user} />
          </div>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto w-full max-w-6xl">{children}</div>
        </main>

        <footer className="border-t border-border bg-surface px-4 py-3 text-xs text-foreground-muted sm:px-6 lg:px-8">
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
            <span>
              {siteConfig.name} &middot; {roleSubtitle[role]}
            </span>
            <span>
              Signed in as {ROLE_LABELS[role]} ({user.email})
            </span>
          </div>
        </footer>
      </div>
    </div>
  );
}
