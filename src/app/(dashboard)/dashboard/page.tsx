import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Bot,
  CheckCircle2,
  Inbox,
  Smile,
  Sparkles,
} from "lucide-react";
import { AnalyticsCharts } from "@/components/dashboard/analytics-charts";
import { KpiCard } from "@/components/dashboard/kpi-card";
import { PriorityBadge, StatusBadge } from "@/components/tickets/ticket-badges";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { requirePageSession } from "@/lib/auth";
import { getUserDashboardMetrics, queryUserTickets } from "@/lib/tickets";
import { formatRelativeTime } from "@/lib/utils";

export const metadata = {
  title: "Overview",
};

export default async function DashboardOverviewPage() {
  const user = await requirePageSession();
  const [metrics, recent] = await Promise.all([
    getUserDashboardMetrics(user.id),
    queryUserTickets(user.id, {
      search: "",
      status: "ALL",
      priority: "ALL",
      sentiment: "ALL",
      sortBy: "createdAt",
      sortOrder: "desc",
      page: 1,
      pageSize: 5,
    }),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Welcome back, {user.name.split(" ")[0]}
          </h1>
          <p className="text-sm text-muted-foreground">
            Real-time health metrics and AI triage activity for {user.workspaceName}.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline">
            <Link href="/tickets">Manage Tickets</Link>
          </Button>
          <Button asChild>
            <Link href="/ai-copilot">
              <Bot className="h-4 w-4" aria-hidden="true" />
              Open AI Copilot
            </Link>
          </Button>
        </div>
      </div>

      <section aria-label="Key metrics" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          title="Active Queue"
          value={metrics.openTickets}
          subtitle={`${metrics.totalTickets} total workspace tickets`}
          icon={<Inbox className="h-5 w-5" />}
        />
        <KpiCard
          title="High / Urgent"
          value={metrics.urgentTickets}
          subtitle="Requires fast escalation"
          icon={<AlertTriangle className="h-5 w-5" />}
          accentClass="bg-amber-500/10 text-amber-600 dark:text-amber-300"
        />
        <KpiCard
          title="Positive Sentiment"
          value={`${metrics.positiveSentimentRate}%`}
          subtitle={`${metrics.resolvedTickets} resolved or closed`}
          icon={<Smile className="h-5 w-5" />}
          accentClass="bg-emerald-500/10 text-emerald-600 dark:text-emerald-300"
        />
        <KpiCard
          title="AI Triaged"
          value={metrics.aiTriagedCount}
          subtitle="Tickets analyzed by AI"
          icon={<Sparkles className="h-5 w-5" />}
        />
      </section>

      <AnalyticsCharts metrics={metrics} />

      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-2">
          <div>
            <CardTitle>Recent Support Activity</CardTitle>
            <CardDescription>Latest incoming customer requests requiring attention</CardDescription>
          </div>
          <Button asChild variant="ghost" size="sm">
            <Link href="/tickets">
              View all <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </CardHeader>
        <CardContent>
          {recent.items.length === 0 ? (
            <div className="flex flex-col items-center py-8 text-center">
              <CheckCircle2 className="mb-2 h-8 w-8 text-emerald-500" aria-hidden="true" />
              <p className="text-sm font-medium">No tickets yet</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Create your first ticket in the Tickets tab to start analyzing sentiment and AI
                drafts.
              </p>
              <Button asChild size="sm" className="mt-4">
                <Link href="/tickets">Create Ticket</Link>
              </Button>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {recent.items.map((ticket) => (
                <div
                  key={ticket.id}
                  className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <Link
                      href={`/tickets/${ticket.id}`}
                      className="truncate font-medium hover:text-primary hover:underline"
                    >
                      {ticket.title}
                    </Link>
                    <p className="text-xs text-muted-foreground">
                      {ticket.customerName} • {formatRelativeTime(ticket.createdAt)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <StatusBadge status={ticket.status} />
                    <PriorityBadge priority={ticket.priority} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
