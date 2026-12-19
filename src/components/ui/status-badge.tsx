import { Badge, type BadgeVariant } from "@/components/ui/badge";

const statusMap: Record<string, { label: string; variant: BadgeVariant }> = {
  active: { label: "Active", variant: "success" },
  inactive: { label: "Inactive", variant: "neutral" },
  on_leave: { label: "On Leave", variant: "warning" },
  graduated: { label: "Graduated", variant: "primary" },
  draft: { label: "Draft", variant: "neutral" },
  ready: { label: "Ready", variant: "primary" },
  scheduled: { label: "Scheduled", variant: "neutral" },
  uploaded: { label: "Uploaded", variant: "neutral" },
  queued: { label: "Queued", variant: "warning" },
  evaluating: { label: "Evaluating", variant: "warning" },
  ai_evaluated: { label: "AI Evaluated", variant: "primary" },
  reviewed: { label: "Reviewed", variant: "success" },
  completed: { label: "Completed", variant: "primary" },
  published: { label: "Published", variant: "success" },
  pending_approval: { label: "Pending Approval", variant: "warning" },
  withheld: { label: "Withheld", variant: "danger" },
  not_submitted: { label: "Not Submitted", variant: "neutral" },
  submitted: { label: "Submitted", variant: "primary" },
  processing: { label: "Processing", variant: "warning" },
  under_teacher_review: { label: "Under Teacher Review", variant: "warning" },
  result_published: { label: "Result Published", variant: "success" },
};

export function StatusBadge({ status }: { status: string }) {
  const entry = statusMap[status] ?? {
    label: status.replaceAll("_", " "),
    variant: "neutral" as BadgeVariant,
  };

  return <Badge variant={entry.variant}>{entry.label}</Badge>;
}
