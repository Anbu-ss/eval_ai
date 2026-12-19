import type { AuthRole } from "@/types/auth";

export type NavItemIcon =
  | "layout-dashboard"
  | "clipboard-list"
  | "file-scan"
  | "sparkles"
  | "bar-chart-3"
  | "users"
  | "settings"
  | "user-circle"
  | "book-open"
  | "check-square"
  | "graduation-cap"
  | "shield-check"
  | "building-2"
  | "award"
  | "user-cog"
  | "plus-circle"
  | "file-text"
  | "sliders-horizontal"
  | "upload"
  | "send"
  | "download"
  | "history"
  | "message-square";

export interface NavItem {
  label: string;
  href: string;
  icon: NavItemIcon;
  description: string;
  status: "ready" | "planned";
}

export interface NavGroup {
  label: string;
  items: NavItem[];
}

export const roleNavigationGroups: Record<AuthRole, NavGroup[]> = {
  admin: [
    {
      label: "Overview",
      items: [
        {
          label: "Dashboard",
          href: "/admin",
          icon: "layout-dashboard",
          description: "Institution-wide evaluation metrics and recent activity.",
          status: "ready",
        },
      ],
    },
    {
      label: "People & Academics",
      items: [
        {
          label: "Teachers",
          href: "/admin/teachers",
          icon: "user-cog",
          description: "Manage faculty accounts, assignments, and details.",
          status: "ready",
        },
        {
          label: "Students",
          href: "/admin/students",
          icon: "graduation-cap",
          description: "Manage student records, register numbers, and years.",
          status: "ready",
        },
        {
          label: "Departments",
          href: "/admin/departments",
          icon: "building-2",
          description: "Organize academic departments and department heads.",
          status: "ready",
        },
        {
          label: "Subjects",
          href: "/admin/subjects",
          icon: "book-open",
          description: "Manage subject catalogs, credits, and teacher mapping.",
          status: "ready",
        },
      ],
    },
    {
      label: "Examinations",
      items: [
        {
          label: "Exams",
          href: "/admin/exams",
          icon: "clipboard-list",
          description: "Schedule exams and monitor script evaluation progress.",
          status: "ready",
        },
        {
          label: "Results",
          href: "/admin/results",
          icon: "award",
          description: "Approve, publish, withhold, and export student results.",
          status: "ready",
        },
        {
          label: "Reports & Analytics",
          href: "/admin/reports",
          icon: "bar-chart-3",
          description: "Review performance trends and evaluation accuracy.",
          status: "ready",
        },
      ],
    },
    {
      label: "System",
      items: [
        {
          label: "Admin Profile",
          href: "/admin/profile",
          icon: "user-circle",
          description: "View account identity, role capabilities, and session.",
          status: "ready",
        },
        {
          label: "Settings",
          href: "/admin/settings",
          icon: "settings",
          description: "Institution profile, AI thresholds, and DB status.",
          status: "ready",
        },
      ],
    },
  ],
  teacher: [
    {
      label: "Workspace",
      items: [
        {
          label: "Dashboard",
          href: "/teacher",
          icon: "layout-dashboard",
          description: "Summary of assigned exams and evaluation queues.",
          status: "ready",
        },
        {
          label: "Create Exam",
          href: "/teacher/create-exam",
          icon: "plus-circle",
          description: "7-step examination creation wizard.",
          status: "ready",
        },
      ],
    },
    {
      label: "Exam Setup",
      items: [
        {
          label: "Question Papers",
          href: "/teacher/question-papers",
          icon: "file-text",
          description: "Manage PDF/image papers, questions, and marks.",
          status: "ready",
        },
        {
          label: "Model Answers",
          href: "/teacher/model-answers",
          icon: "book-open",
          description: "Configure reference answers and key concepts.",
          status: "ready",
        },
        {
          label: "Rubrics",
          href: "/teacher/rubrics",
          icon: "sliders-horizontal",
          description: "Configure question-specific marking criteria.",
          status: "ready",
        },
      ],
    },
    {
      label: "Evaluation & Results",
      items: [
        {
          label: "Submissions",
          href: "/teacher/submissions",
          icon: "upload",
          description: "Manage handwritten student answer scripts.",
          status: "ready",
        },
        {
          label: "AI Evaluation",
          href: "/teacher/ai-evaluation",
          icon: "sparkles",
          description: "Run automated evaluation batches on submissions.",
          status: "ready",
        },
        {
          label: "Evaluation Review",
          href: "/teacher/review",
          icon: "check-square",
          description: "Moderate AI-suggested scores question by question.",
          status: "ready",
        },
        {
          label: "Publish Results",
          href: "/teacher/publish-results",
          icon: "send",
          description: "Approve and publish finalized student marks.",
          status: "ready",
        },
        {
          label: "Export Marksheet",
          href: "/teacher/export-marksheet",
          icon: "download",
          description: "Download CSV or print formatted marksheets.",
          status: "ready",
        },
      ],
    },
    {
      label: "Account",
      items: [
        {
          label: "Profile",
          href: "/teacher/profile",
          icon: "user-circle",
          description: "View account identity, role capabilities, and session.",
          status: "ready",
        },
      ],
    },
  ],
  student: [
    {
      label: "Student Portal",
      items: [
        {
          label: "Dashboard",
          href: "/student",
          icon: "layout-dashboard",
          description: "Your examination summary, status, and results.",
          status: "ready",
        },
        {
          label: "My Examinations",
          href: "/student/exams",
          icon: "clipboard-list",
          description: "View enrolled exams and submission statuses.",
          status: "ready",
        },
        {
          label: "Upload Answer Sheet",
          href: "/student/upload",
          icon: "upload",
          description: "Submit multi-page handwritten images or PDFs.",
          status: "ready",
        },
        {
          label: "Submission History",
          href: "/student/submissions",
          icon: "history",
          description: "Track submitted scripts through evaluation.",
          status: "ready",
        },
      ],
    },
    {
      label: "Results & Feedback",
      items: [
        {
          label: "My Results",
          href: "/student/results",
          icon: "graduation-cap",
          description: "View published grades and score summaries.",
          status: "ready",
        },
        {
          label: "Question-wise Feedback",
          href: "/student/feedback",
          icon: "message-square",
          description: "Inspect detailed per-question marks and remarks.",
          status: "ready",
        },
      ],
    },
    {
      label: "Account",
      items: [
        {
          label: "Student Profile",
          href: "/student/profile",
          icon: "user-circle",
          description: "View account identity, role capabilities, and session.",
          status: "ready",
        },
      ],
    },
  ],
};

/** Default workspace navigation list used by the public overview reference. */
export const navigationGroups: NavGroup[] = roleNavigationGroups.admin;
