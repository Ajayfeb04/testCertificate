import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-response";
import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { serializeTicket } from "@/lib/tickets";
import { updateTicketSchema } from "@/lib/validations/ticket";

interface RouteContext {
  params: Promise<{ id: string }>;
}

async function getAuthorizedTicket(ticketId: string, userId: string) {
  const ticket = await prisma.ticket.findUnique({ where: { id: ticketId } });
  if (!ticket) {
    return { error: NextResponse.json({ error: "Ticket not found" }, { status: 404 }) };
  }
  if (ticket.userId !== userId) {
    return { error: NextResponse.json({ error: "Forbidden" }, { status: 403 }) };
  }
  return { ticket };
}

export async function GET(_request: Request, context: RouteContext) {
  try {
    const user = await requireAuth();
    const { id } = await context.params;
    const result = await getAuthorizedTicket(id, user.id);
    if (result.error) return result.error;

    return NextResponse.json({ ticket: serializeTicket(result.ticket) });
  } catch (error) {
    return handleApiError(error, "tickets.id.get");
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const user = await requireAuth();
    const { id } = await context.params;
    const result = await getAuthorizedTicket(id, user.id);
    if (result.error) return result.error;

    const body = await request.json();
    const parsed = updateTicketSchema.parse(body);

    const updated = await prisma.ticket.update({
      where: { id: result.ticket.id },
      data: parsed,
    });

    return NextResponse.json({ ticket: serializeTicket(updated) });
  } catch (error) {
    return handleApiError(error, "tickets.id.patch");
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const user = await requireAuth();
    const { id } = await context.params;
    const result = await getAuthorizedTicket(id, user.id);
    if (result.error) return result.error;

    await prisma.ticket.delete({ where: { id: result.ticket.id } });
    return NextResponse.json({ deleted: true, id: result.ticket.id });
  } catch (error) {
    return handleApiError(error, "tickets.id.delete");
  }
}
