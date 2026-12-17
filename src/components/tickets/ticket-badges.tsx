import { Badge } from "@/components/ui/badge";
import type { TicketCategory, TicketPriority, TicketSentiment, TicketStatus } from "@/types";

const STATUS_CONFIG: Record<
  TicketStatus,
  { label: string; variant: "info" | "warning" | "success" | "neutral" }
> = {
  OPEN: { label: "Open", variant: "info" },
  IN_PROGRESS: { label: "In Progress", variant: "warning" },
  RESOLVED: { label: "Resolved", variant: "success" },
  CLOSED: { label: "Closed", variant: "neutral" },
};

const PRIORITY_CONFIG: Record<
  TicketPriority,
  { label: string; variant: "neutral" | "default" | "warning" | "danger" }
> = {
  LOW: { label: "Low", variant: "neutral" },
  MEDIUM: { label: "Medium", variant: "default" },
  HIGH: { label: "High", variant: "warning" },
  URGENT: { label: "Urgent", variant: "danger" },
};

const SENTIMENT_CONFIG: Record<
  TicketSentiment,
  { label: string; variant: "success" | "neutral" | "danger" }
> = {
  POSITIVE: { label: "Positive", variant: "success" },
  NEUTRAL: { label: "Neutral", variant: "neutral" },
  NEGATIVE: { label: "Negative", variant: "danger" },
};

const CATEGORY_LABELS: Record<TicketCategory, string> = {
  BILLING: "Billing",
  BUG: "Bug",
  FEATURE: "Feature",
  ACCOUNT: "Account",
  GENERAL: "General",
};

export function StatusBadge({ status }: { status: TicketStatus }) {
  const cfg = STATUS_CONFIG[status] ?? STATUS_CONFIG.OPEN;
  return <Badge variant={cfg.variant}>{cfg.label}</Badge>;
}

export function PriorityBadge({ priority }: { priority: TicketPriority }) {
  const cfg = PRIORITY_CONFIG[priority] ?? PRIORITY_CONFIG.MEDIUM;
  return <Badge variant={cfg.variant}>{cfg.label}</Badge>;
}

export function SentimentBadge({ sentiment }: { sentiment: TicketSentiment }) {
  const cfg = SENTIMENT_CONFIG[sentiment] ?? SENTIMENT_CONFIG.NEUTRAL;
  return <Badge variant={cfg.variant}>{cfg.label}</Badge>;
}

export function CategoryBadge({ category }: { category: TicketCategory }) {
  return <Badge variant="neutral">{CATEGORY_LABELS[category] ?? category}</Badge>;
}
