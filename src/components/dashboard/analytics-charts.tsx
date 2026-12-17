import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { DashboardMetrics } from "@/types";

export function AnalyticsCharts({ metrics }: { metrics: DashboardMetrics }) {
  const maxTrend = Math.max(
    1,
    ...metrics.weeklyTrend.map((item) => Math.max(item.created, item.resolved))
  );
  const maxPriority = Math.max(1, ...metrics.byPriority.map((item) => item.value));

  return (
    <div className="grid gap-6 lg:grid-cols-7">
      <Card className="lg:col-span-4">
        <CardHeader>
          <CardTitle>7-Day Ticket Volume</CardTitle>
          <CardDescription>Created vs. resolved support requests across the past week</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-end gap-3 h-52 pt-4" role="img" aria-label="7-day ticket trend chart">
            {metrics.weeklyTrend.map((day) => {
              const createdPct = Math.round((day.created / maxTrend) * 100);
              const resolvedPct = Math.round((day.resolved / maxTrend) * 100);
              return (
                <div key={day.day} className="flex flex-1 flex-col items-center gap-2 h-full">
                  <div className="flex w-full flex-1 items-end justify-center gap-1.5">
                    <div
                      className="w-3.5 rounded-t-md bg-primary transition-all sm:w-5"
                      style={{ height: `${Math.max(createdPct, day.created > 0 ? 12 : 4)}%` }}
                      title={`${day.day}: ${day.created} created`}
                    />
                    <div
                      className="w-3.5 rounded-t-md bg-emerald-500/80 transition-all sm:w-5"
                      style={{ height: `${Math.max(resolvedPct, day.resolved > 0 ? 12 : 4)}%` }}
                      title={`${day.day}: ${day.resolved} resolved`}
                    />
                  </div>
                  <span className="text-xs font-medium text-muted-foreground">{day.day}</span>
                </div>
              );
            })}
          </div>
          <div className="mt-4 flex items-center gap-5 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-xs bg-primary" /> Created
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-xs bg-emerald-500/80" /> Resolved
            </span>
          </div>
        </CardContent>
      </Card>

      <Card className="lg:col-span-3">
        <CardHeader>
          <CardTitle>Priority & Sentiment Breakdown</CardTitle>
          <CardDescription>Distribution across urgency levels and customer tone</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2.5">
            {metrics.byPriority.map((item) => {
              const pct = Math.round((item.value / maxPriority) * 100);
              return (
                <div key={item.key} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium">{item.label}</span>
                    <span className="text-muted-foreground">{item.value}</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-primary transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="border-t border-border pt-4">
            <p className="mb-2.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Customer Sentiment
            </p>
            <div className="grid grid-cols-3 gap-2">
              {metrics.bySentiment.map((item) => (
                <div
                  key={item.key}
                  className="rounded-lg border border-border bg-muted/40 p-2.5 text-center"
                >
                  <p className="text-lg font-bold">{item.value}</p>
                  <p className="text-[11px] text-muted-foreground">{item.label}</p>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
