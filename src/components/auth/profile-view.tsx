import Link from "next/link";
import {
  BadgeCheck,
  Building2,
  Clock,
  IdCard,
  KeyRound,
  LogOut,
  Mail,
  ShieldCheck,
} from "lucide-react";
import { DevModeNotice } from "@/components/forms";
import { PageHeader } from "@/components/layout/page-header";
import {
  Badge,
  Button,
  buttonClasses,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui";
import { logoutAction } from "@/lib/auth/actions";
import {
  ROLE_DESCRIPTIONS,
  ROLE_LABELS,
  ROLE_PERMISSIONS,
} from "@/lib/auth/constants";
import type { AuthUser, SessionPayload } from "@/types/auth";

interface ProfileViewProps {
  user: AuthUser;
  session: SessionPayload;
}

function formatUnixTimestamp(seconds: number): string {
  return new Date(seconds * 1000).toLocaleString("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC",
  });
}

export function ProfileView({ user, session }: ProfileViewProps) {
  const permissions = ROLE_PERMISSIONS[user.role];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Profile & Account"
        description="Review your identity, assigned role permissions, and active session details."
        actions={
          <form action={logoutAction}>
            <Button type="submit" variant="outline" size="sm">
              <LogOut className="h-4 w-4" aria-hidden="true" />
              Sign out
            </Button>
          </form>
        }
      />

      {session.provider === "development" ? (
        <DevModeNotice>
          <p>
            You are signed in using the local development authentication
            provider. Profile records will load from MySQL once connected.
          </p>
        </DevModeNotice>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Identity Summary */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <CardTitle>Personal Information</CardTitle>
              <Badge variant="primary">{ROLE_LABELS[user.role]}</Badge>
            </div>
            <CardDescription>{ROLE_DESCRIPTIONS[user.role]}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg border border-primary-border bg-primary-soft text-lg font-semibold text-primary">
                {user.avatarInitials}
              </div>
              <div className="min-w-0">
                <p className="truncate text-base font-semibold text-foreground">
                  {user.name}
                </p>
                <p className="truncate text-sm text-foreground-secondary">
                  {user.email}
                </p>
              </div>
            </div>

            <dl className="grid gap-4 border-t border-border pt-5 sm:grid-cols-2">
              <div className="rounded-md border border-border bg-background p-3.5">
                <dt className="flex items-center gap-1.5 text-xs font-medium text-foreground-muted">
                  <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                  Email address
                </dt>
                <dd className="mt-1 truncate text-sm font-medium text-foreground">
                  {user.email}
                </dd>
              </div>
              <div className="rounded-md border border-border bg-background p-3.5">
                <dt className="flex items-center gap-1.5 text-xs font-medium text-foreground-muted">
                  <IdCard className="h-3.5 w-3.5" aria-hidden="true" />
                  Institutional ID
                </dt>
                <dd className="mt-1 font-mono text-sm font-medium text-foreground">
                  {user.identifier}
                </dd>
              </div>
              <div className="rounded-md border border-border bg-background p-3.5">
                <dt className="flex items-center gap-1.5 text-xs font-medium text-foreground-muted">
                  <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Department / Program
                </dt>
                <dd className="mt-1 text-sm font-medium text-foreground">
                  {user.department}
                </dd>
              </div>
              <div className="rounded-md border border-border bg-background p-3.5">
                <dt className="flex items-center gap-1.5 text-xs font-medium text-foreground-muted">
                  <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  Assigned role
                </dt>
                <dd className="mt-1 text-sm font-medium text-foreground">
                  {ROLE_LABELS[user.role]}
                </dd>
              </div>
            </dl>
          </CardContent>
        </Card>

        {/* Security & Session Details */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Clock
                  className="h-4 w-4 text-foreground-secondary"
                  aria-hidden="true"
                />
                <CardTitle>Active Session</CardTitle>
              </div>
              <CardDescription>
                Signed HttpOnly cookie verified on the server.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="text-foreground-muted">Provider</span>
                <Badge
                  variant={
                    session.provider === "mysql" ? "success" : "warning"
                  }
                >
                  {session.provider === "mysql" ? "MySQL" : "Development"}
                </Badge>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-foreground-muted">Issued (UTC)</span>
                <span className="font-mono text-[11px] text-foreground">
                  {formatUnixTimestamp(session.iat)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-foreground-muted">Expires (UTC)</span>
                <span className="font-mono text-[11px] text-foreground">
                  {formatUnixTimestamp(session.exp)}
                </span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <KeyRound
                  className="h-4 w-4 text-foreground-secondary"
                  aria-hidden="true"
                />
                <CardTitle>Password &amp; Security</CardTitle>
              </div>
              <CardDescription>
                Request a password reset link at any time.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2.5">
              <Link
                href="/forgot-password"
                className={buttonClasses({
                  variant: "outline",
                  size: "sm",
                  className: "w-full",
                })}
              >
                Request password reset
              </Link>
              <form action={logoutAction}>
                <Button
                  type="submit"
                  variant="secondary"
                  size="sm"
                  className="w-full"
                >
                  <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                  Sign out of this device
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Role Permissions */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <ShieldCheck
              className="h-4 w-4 text-primary"
              aria-hidden="true"
            />
            <CardTitle>Role Capabilities</CardTitle>
          </div>
          <CardDescription>
            Authorized actions for {ROLE_LABELS[user.role]} accounts.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="grid gap-2.5 sm:grid-cols-2">
            {permissions.map((permission) => (
              <li
                key={permission}
                className="flex items-start gap-2 rounded-md border border-border bg-background px-3 py-2.5 text-xs text-foreground-secondary"
              >
                <BadgeCheck
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-success"
                  aria-hidden="true"
                />
                <span>{permission}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
