import { Suspense } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  FileCheck2,
  GraduationCap,
  ShieldCheck,
} from "lucide-react";
import {
  Badge,
  buttonClasses,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui";
import { siteConfig } from "@/config/site";
import { ROLE_HOME_PATH, ROLE_LABELS } from "@/lib/auth/constants";
import { getCurrentUser } from "@/lib/auth/dal";

async function HeaderAuthAction() {
  const user = await getCurrentUser();

  if (user) {
    return (
      <Link
        href={ROLE_HOME_PATH[user.role]}
        className={buttonClasses({ variant: "primary", size: "sm" })}
      >
        Open {ROLE_LABELS[user.role]} Dashboard
        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
      </Link>
    );
  }

  return (
    <Link
      href="/login"
      className={buttonClasses({ variant: "primary", size: "sm" })}
    >
      Sign in
      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
    </Link>
  );
}

const portals = [
  {
    title: "Administrator",
    description:
      "Manage institutional users, examination cycles, evaluation pipelines, security policies, and system settings.",
    route: "/admin",
    icon: ShieldCheck,
  },
  {
    title: "Teacher",
    description:
      "Configure assigned exams and rubrics, upload handwritten answer scripts, and moderate AI-suggested grades.",
    route: "/teacher",
    icon: BookOpen,
  },
  {
    title: "Student",
    description:
      "Track upcoming examinations, monitor evaluation progress, and view published results and transcripts.",
    route: "/student",
    icon: GraduationCap,
  },
];

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <header className="sticky top-0 z-20 border-b border-border bg-surface">
        <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <FileCheck2 className="h-4 w-4" aria-hidden="true" />
            </span>
            <div className="leading-tight">
              <span className="block text-sm font-semibold tracking-tight text-foreground">
                {siteConfig.name}
              </span>
              <span className="hidden text-[11px] text-foreground-muted sm:block">
                Evaluation Suite
              </span>
            </div>
          </Link>

          <Suspense
            fallback={
              <Link
                href="/login"
                className={buttonClasses({ variant: "primary", size: "sm" })}
              >
                Sign in
              </Link>
            }
          >
            <HeaderAuthAction />
          </Suspense>
        </div>
      </header>

      <main className="flex-1">
        <div className="mx-auto w-full max-w-6xl space-y-10 px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <section className="max-w-2xl space-y-4">
            <Badge variant="primary">Role-Based Access Enabled</Badge>
            <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
              {siteConfig.title}
            </h1>
            <p className="text-base leading-7 text-foreground-secondary">
              A structured educational platform for managing examinations,
              automated handwritten answer sheet evaluation, faculty moderation,
              and result publication across dedicated role workspaces.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href="/login"
                className={buttonClasses({ variant: "primary", size: "lg" })}
              >
                Sign in to workspace
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/forgot-password"
                className={buttonClasses({ variant: "outline", size: "lg" })}
              >
                Reset password
              </Link>
            </div>
          </section>

          <section aria-label="Role workspaces" className="grid gap-4 md:grid-cols-3">
            {portals.map((portal) => {
              const Icon = portal.icon;
              return (
                <Card key={portal.title}>
                  <CardHeader>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex h-9 w-9 items-center justify-center rounded-md border border-border bg-background text-primary">
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </div>
                      <Badge variant="neutral">Protected</Badge>
                    </div>
                    <CardTitle className="mt-2 text-base">
                      {portal.title} Portal
                    </CardTitle>
                    <CardDescription className="text-xs leading-5">
                      {portal.description}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="flex items-center justify-between py-3.5 text-xs">
                    <span className="font-mono text-foreground-muted">
                      {portal.route}
                    </span>
                    <Link
                      href={`/login?next=${encodeURIComponent(portal.route)}`}
                      className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
                    >
                      Sign in
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </CardContent>
                </Card>
              );
            })}
          </section>
        </div>
      </main>

      <footer className="border-t border-border bg-surface px-4 py-4 text-xs text-foreground-muted sm:px-6 lg:px-8">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <span>{siteConfig.name} &middot; {siteConfig.shortTitle}</span>
          <span>Authentication Foundation &middot; Development Mode Ready</span>
        </div>
      </footer>
    </div>
  );
}
