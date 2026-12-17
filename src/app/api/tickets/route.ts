import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-response";
import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { queryUserTickets, serializeTicket } from "@/lib/tickets";
import { createTicketSchema, ticketQuerySchema } from "@/lib/validations/ticket";

export async function GET(request: Request) {
  try {
    const user = await requireAuth();
    const { searchParams } = new URL(request.url);

    const parsedQuery = ticketQuerySchema.parse({
      search: searchParams.get("search") ?? undefined,
      status: searchParams.get("status") ?? undefined,
      priority: searchParams.get("priority") ?? undefined,
      sentiment: searchParams.get("sentiment") ?? undefined,
      sortBy: searchParams.get("sortBy") ?? undefined,
      sortOrder: searchParams.get("sortOrder") ?? undefined,
      page: searchParams.get("page") ?? undefined,
      pageSize: searchParams.get("pageSize") ?? undefined,
    });

    const data = await queryUserTickets(user.id, parsedQuery);
    return NextResponse.json(data);
  } catch (error) {
    return handleApiError(error, "tickets.get");
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireAuth();
    const body = await request.json();
    const parsed = createTicketSchema.parse(body);

    const ticket = await prisma.ticket.create({
      data: {
        ...parsed,
        userId: user.id,
      },
    });

    return NextResponse.json({ ticket: serializeTicket(ticket) }, { status: 201 });
  } catch (error) {
    return handleApiError(error, "tickets.post");
  }
}
