import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Mail, User } from "lucide-react";
import { AiTriagePanel } from "@/components/ai/ai-triage-panel";
import {
  CategoryBadge,
  PriorityBadge,
  SentimentBadge,
  StatusBadge,
} from "@/components/tickets/ticket-badges";
import { TicketStatusBar } from "@/components/tickets/ticket-status-bar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { requirePageSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { serializeTicket } from "@/lib/tickets";
import { formatDate } from "@/lib/utils";
import type { AiTone } from "@/types";

export const metadata = {
  title: "Ticket Details",
};

export default async function TicketDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requirePageSession();
  const { id } = await params;

  const ticket = await prisma.ticket.findUnique({ where: { id } });
  if (!ticket || ticket.userId !== user.id) {
    notFound();
  }

  const dto = serializeTicket(ticket);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button asChild variant="outline" size="sm">
          <Link href="/tickets">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Tickets
          </Link>
        </Button>

        <TicketStatusBar ticketId={dto.id} initialStatus={dto.status} />
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-6">
          <CardHeader>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <StatusBadge status={dto.status} />
              <PriorityBadge priority={dto.priority} />
              <CategoryBadge category={dto.category} />
              <SentimentBadge sentiment={dto.sentiment} />
            </div>
            <CardTitle className="text-xl">{dto.title}</CardTitle>
            <CardDescription>Logged on {formatDate(dto.createdAt)}</CardDescription>
          </CardHeader>

          <CardContent className="space-y-5">
            <div className="rounded-lg border border-border bg-muted/40 p-4 text-sm leading-relaxed whitespace-pre-wrap">
              {dto.description}
            </div>

            <div className="grid gap-3 rounded-lg border border-border p-4 sm:grid-cols-2">
              <div className="flex items-center gap-2.5 text-sm">
                <User className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                <div>
                  <p className="text-xs text-muted-foreground">Customer</p>
                  <p className="font-medium">{dto.customerName}</p>
                </div>
              </div>
              <div className="flex items-center gap-2.5 text-sm">
                <Mail className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                <div>
                  <p className="text-xs text-muted-foreground">Email</p>
                  <p className="font-medium break-all">{dto.customerEmail}</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="lg:col-span-6">
          <AiTriagePanel ticket={dto} defaultTone={(user.aiTone || "empathetic") as AiTone} />
        </div>
      </div>
    </div>
  );
}
