import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-response";
import { runTicketTriage } from "@/lib/ai/client";
import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { serializeTicket } from "@/lib/tickets";
import { aiTriageRequestSchema } from "@/lib/validations/ticket";
import type { AiTone } from "@/types";

export async function POST(request: Request) {
  try {
    const user = await requireAuth();
    const body = await request.json();
    const parsed = aiTriageRequestSchema.parse(body);

    const ticket = await prisma.ticket.findUnique({
      where: { id: parsed.ticketId },
    });

    if (!ticket) {
      return NextResponse.json({ error: "Ticket not found" }, { status: 404 });
    }
    if (ticket.userId !== user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const dto = serializeTicket(ticket);
    const tone = (parsed.tone ?? user.aiTone ?? "empathetic") as AiTone;
    const result = await runTicketTriage(dto, tone);

    const updated = await prisma.ticket.update({
      where: { id: ticket.id },
      data: {
        aiSummary: result.summary,
        aiDraftReply: result.draftReply,
        priority: result.priority,
        category: result.category,
        sentiment: result.sentiment,
      },
    });

    return NextResponse.json({
      triage: result,
      ticket: serializeTicket(updated),
    });
  } catch (error) {
    return handleApiError(error, "ai.triage");
  }
}
