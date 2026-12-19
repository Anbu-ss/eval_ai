"use client";

import Link from "next/link";
import {
  ArrowRight,
  Award,
  BarChart3,
  BookOpen,
  Building2,
  CheckCircle2,
  ClipboardList,
  Clock,
  GraduationCap,
  Settings,
  UserCog,
} from "lucide-react";
import { useAdminStore } from "@/components/admin/admin-store";
import { PageHeader } from "@/components/layout/page-header";
import {
  Badge,
  buttonClasses,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  StatCard,
  StatusBadge,
} from "@/components/ui";

const quickLinks = [
  { label: "Manage Teachers", href: "/admin/teachers", icon: UserCog },
  { label: "Manage Students", href: "/admin/students", icon: GraduationCap },
  { label: "Departments", href: "/admin/departments", icon: Building2 },
  { label: "Subjects", href: "/admin/subjects", icon: BookOpen },
  { label: "Examinations", href: "/admin/exams", icon: ClipboardList },
  { label: "Results", href: "/admin/results", icon: Award },
  { label: "Reports & Analytics", href: "/admin/reports", icon: BarChart3 },
  { label: "Settings", href: "/admin/settings", icon: Settings },
];

export function AdminOverviewView({
  adminName,
  dbConfigured,
}: {
  adminName: string;
  dbConfigured: boolean;
}) {
  const {
    students,
    teachers,
    exams,
    departments,
    activities,
    getDepartmentCode,
  } = useAdminStore();

  const totalScripts = exams.reduce((sum, exam) => sum + exam.totalScripts, 0);
  const completedEvaluations = exams.reduce(
    (sum, exam) => sum + exam.evaluatedScripts,
    0
  );
  const pendingEvaluations = Math.max(0, totalScripts - completedEvaluations);
  const completionRate =
    totalScripts > 0
      ? Math.round((completedEvaluations / totalScripts) * 100)
      : 0;

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Welcome, ${adminName}`}
        description="Institution-wide overview of students, faculty, examinations, and automated evaluation progress."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={dbConfigured ? "success" : "warning"}>
              {dbConfigured ? "MySQL Configured" : "Sample UI Data"}
            </Badge>
            <Link
              href="/admin/exams"
              className={buttonClasses({ variant: "primary", size: "sm" })}
            >
              Manage Exams
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        }
      />

      {/* Core required KPI metrics */}
      <section aria-label="Key metrics">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          <StatCard
            label="Total Students"
            value={students.length.toLocaleString()}
            description={`${departments.length} active departments`}
            icon={GraduationCap}
          />
          <StatCard
            label="Total Teachers"
            value={teachers.length.toLocaleString()}
            description={`${teachers.filter((t) => t.status === "active").length} active faculty`}
            icon={UserCog}
          />
          <StatCard
            label="Total Examinations"
            value={exams.length.toLocaleString()}
            description={`${exams.filter((e) => e.status === "published").length} published`}
            icon={ClipboardList}
          />
          <StatCard
            label="Completed Evaluations"
            value={completedEvaluations.toLocaleString()}
            description={`${completionRate}% of ${totalScripts} scripts`}
            icon={CheckCircle2}
          />
          <StatCard
            label="Pending Evaluations"
            value={pendingEvaluations.toLocaleString()}
            description={`${exams.filter((e) => e.status === "evaluating").length} exams in progress`}
            icon={Clock}
          />
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Evaluation progress across examinations */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <div>
                <CardTitle>Examination Evaluation Progress</CardTitle>
                <CardDescription>
                  Handwritten answer script completion by examination.
                </CardDescription>
              </div>
              <Link
                href="/admin/exams"
                className="text-xs font-medium text-primary hover:underline whitespace-nowrap"
              >
                View all
              </Link>
            </div>
          </CardHeader>
          <CardContent className="divide-y divide-border p-0">
            {exams.slice(0, 5).map((exam) => {
              const pct =
                exam.totalScripts > 0
                  ? Math.round((exam.evaluatedScripts / exam.totalScripts) * 100)
                  : 0;
              return (
                <div key={exam.id} className="px-5 py-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-foreground">
                        {exam.title}
                      </p>
                      <p className="mt-0.5 text-xs text-foreground-muted">
                        <span className="font-mono">{exam.code}</span> &middot;{" "}
                        {getDepartmentCode(exam.departmentId)} &middot;{" "}
                        {exam.examDate}
                      </p>
                    </div>
                    <StatusBadge status={exam.status} />
                  </div>
                  <div className="mt-2.5 flex items-center gap-3">
                    <div className="h-2 flex-1 overflow-hidden rounded-sm bg-surface-muted">
                      <div
                        className="h-full bg-primary transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="w-24 shrink-0 text-right font-mono text-xs text-foreground-secondary">
                      {exam.evaluatedScripts}/{exam.totalScripts} ({pct}%)
                    </span>
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>

        {/* Recent Activities */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Activities</CardTitle>
            <CardDescription>
              Latest updates across faculty, students, and exams.
            </CardDescription>
          </CardHeader>
          <CardContent className="divide-y divide-border p-0">
            {activities.slice(0, 6).map((item) => (
              <div key={item.id} className="px-5 py-3">
                <p className="text-xs leading-5 text-foreground-secondary">
                  <span className="font-semibold text-foreground">
                    {item.actor}
                  </span>{" "}
                  {item.action}{" "}
                  <span className="font-medium text-foreground">
                    {item.target}
                  </span>
                </p>
                <p className="mt-1 text-[11px] text-foreground-muted">
                  {item.timestamp}
                </p>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Quick navigation */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Access Modules</CardTitle>
          <CardDescription>
            Jump directly to any administration workspace section.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          {quickLinks.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center justify-between gap-2 rounded-md border border-border bg-background px-3.5 py-2.5 text-sm font-medium text-foreground-secondary transition-colors hover:border-primary-border hover:bg-primary-soft hover:text-primary"
              >
                <span className="flex min-w-0 items-center gap-2.5">
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">{item.label}</span>
                </span>
                <ArrowRight className="h-3.5 w-3.5 shrink-0 opacity-60" aria-hidden="true" />
              </Link>
            );
          })}
        </CardContent>
      </Card>
    </div>
  );
}
