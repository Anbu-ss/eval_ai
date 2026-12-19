"use client";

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
  X,
  type LucideIcon,
} from "lucide-react";
import { navigationGroups, type NavItemIcon } from "@/config/navigation";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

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

interface SidebarProps {
  mobileOpen: boolean;
  onClose: () => void;
}

export function Sidebar({ mobileOpen, onClose }: SidebarProps) {
  const pathname = usePathname();

  const content = (
    <div className="flex h-full flex-col bg-surface">
      {/* Brand Header */}
      <div className="flex h-14 shrink-0 items-center justify-between border-b border-border px-4">
        <Link
          href="/"
          onClick={onClose}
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
              Evaluation Suite
            </span>
          </div>
        </Link>
        <button
          type="button"
          onClick={onClose}
          className="inline-flex h-8 w-8 items-center justify-center rounded-md text-foreground-secondary hover:bg-surface-muted hover:text-foreground lg:hidden"
          aria-label="Close navigation menu"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Navigation Groups */}
      <nav
        aria-label="Main navigation"
        className="flex-1 overflow-y-auto px-3 py-4"
      >
        <div className="space-y-6">
          {navigationGroups.map((group) => (
            <div key={group.label}>
              <p className="mb-1.5 px-2.5 text-[11px] font-medium uppercase tracking-wider text-foreground-muted">
                {group.label}
              </p>
              <ul className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = iconMap[item.icon];
                  const isActive =
                    item.href === "/"
                      ? pathname === "/"
                      : !item.href.startsWith("#") &&
                        pathname.startsWith(item.href);

                  return (
                    <li key={item.label}>
                      <Link
                        href={item.href}
                        onClick={onClose}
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

      {/* Footer Info */}
      <div className="shrink-0 border-t border-border p-4">
        <div className="rounded-md border border-border bg-background px-3 py-2.5">
          <p className="text-xs font-medium text-foreground">
            Foundation Build
          </p>
          <p className="mt-0.5 text-[11px] leading-4 text-foreground-muted">
            v{siteConfig.version} &middot; Bun + Next.js App Router
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-border bg-surface lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block">
        {content}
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
            onClick={onClose}
          />
          <aside className="relative z-10 w-64 max-w-[85vw] border-r border-border bg-surface">
            {content}
          </aside>
        </div>
      ) : null}
    </>
  );
}
