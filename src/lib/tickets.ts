import type { Prisma, Ticket } from "@prisma/client";
import { prisma } from "@/lib/db";
import type { TicketQueryInput } from "@/lib/validations/ticket";
import {
  TICKET_PRIORITIES,
  TICKET_SENTIMENTS,
  TICKET_STATUSES,
  type DashboardMetrics,
  type PaginatedTicketsResponse,
  type TicketCategory,
  type TicketDTO,
  type TicketPriority,
  type TicketSentiment,
  type TicketStatus,
} from "@/types";

/**
 * Serializes a Prisma Ticket record into a JSON-safe DTO.
 */
export function serializeTicket(ticket: Ticket): TicketDTO {
  return {
    id: ticket.id,
    title: ticket.title,
    description: ticket.description,
    customerName: ticket.customerName,
    customerEmail: ticket.customerEmail,
    status: ticket.status as TicketStatus,
    priority: ticket.priority as TicketPriority,
    category: ticket.category as TicketCategory,
    sentiment: ticket.sentiment as TicketSentiment,
    aiSummary: ticket.aiSummary,
    aiDraftReply: ticket.aiDraftReply,
    userId: ticket.userId,
    createdAt: ticket.createdAt.toISOString(),
    updatedAt: ticket.updatedAt.toISOString(),
  };
}

/**
 * Fetches paginated, filtered, and sorted tickets owned by the specified user.
 */
export async function queryUserTickets(
  userId: string,
  query: TicketQueryInput
): Promise<PaginatedTicketsResponse> {
  const where: Prisma.TicketWhereInput = { userId };

  if (query.status !== "ALL") {
    where.status = query.status;
  }
  if (query.priority !== "ALL") {
    where.priority = query.priority;
  }
  if (query.sentiment !== "ALL") {
    where.sentiment = query.sentiment;
  }
  if (query.search) {
    where.OR = [
      { title: { contains: query.search, mode: "insensitive" } },
      { description: { contains: query.search, mode: "insensitive" } },
      { customerName: { contains: query.search, mode: "insensitive" } },
      { customerEmail: { contains: query.search, mode: "insensitive" } },
    ];
  }

  const orderBy: Prisma.TicketOrderByWithRelationInput = {
    [query.sortBy]: query.sortOrder,
  };

  const skip = (query.page - 1) * query.pageSize;

  const [total, rows] = await Promise.all([
    prisma.ticket.count({ where }),
    prisma.ticket.findMany({
      where,
      orderBy,
      skip,
      take: query.pageSize,
    }),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / query.pageSize));

  return {
    items: rows.map(serializeTicket),
    total,
    page: Math.min(query.page, totalPages),
    pageSize: query.pageSize,
    totalPages,
  };
}

const STATUS_LABELS: Record<TicketStatus, string> = {
  OPEN: "Open",
  IN_PROGRESS: "In Progress",
  RESOLVED: "Resolved",
  CLOSED: "Closed",
};

const PRIORITY_LABELS: Record<TicketPriority, string> = {
  LOW: "Low",
  MEDIUM: "Medium",
  HIGH: "High",
  URGENT: "Urgent",
};

const SENTIMENT_LABELS: Record<TicketSentiment, string> = {
  POSITIVE: "Positive",
  NEUTRAL: "Neutral",
  NEGATIVE: "Negative",
};

/**
 * Computes dashboard KPIs, breakdowns, and 7-day trend metrics for a single user.
 */
export async function getUserDashboardMetrics(userId: string): Promise<DashboardMetrics> {
  const tickets = await prisma.ticket.findMany({
    where: { userId },
    select: {
      status: true,
      priority: true,
      sentiment: true,
      aiSummary: true,
      createdAt: true,
    },
  });

  const totalTickets = tickets.length;
  const openTickets = tickets.filter(
    (t) => t.status === "OPEN" || t.status === "IN_PROGRESS"
  ).length;
  const urgentTickets = tickets.filter(
    (t) => t.priority === "URGENT" || t.priority === "HIGH"
  ).length;
  const resolvedTickets = tickets.filter(
    (t) => t.status === "RESOLVED" || t.status === "CLOSED"
  ).length;
  const positiveCount = tickets.filter((t) => t.sentiment === "POSITIVE").length;
  const positiveSentimentRate =
    totalTickets === 0 ? 0 : Math.round((positiveCount / totalTickets) * 100);
  const aiTriagedCount = tickets.filter((t) => Boolean(t.aiSummary)).length;

  const byStatus = TICKET_STATUSES.map((key) => ({
    key,
    label: STATUS_LABELS[key],
    value: tickets.filter((t) => t.status === key).length,
  }));

  const byPriority = TICKET_PRIORITIES.map((key) => ({
    key,
    label: PRIORITY_LABELS[key],
    value: tickets.filter((t) => t.priority === key).length,
  }));

  const bySentiment = TICKET_SENTIMENTS.map((key) => ({
    key,
    label: SENTIMENT_LABELS[key],
    value: tickets.filter((t) => t.sentiment === key).length,
  }));

  const today = new Date();
  const weeklyTrend = Array.from({ length: 7 }, (_, index) => {
    const dayDate = new Date(today);
    dayDate.setDate(today.getDate() - (6 - index));
    const dateKey = dayDate.toISOString().slice(0, 10);
    const label = new Intl.DateTimeFormat("en-US", { weekday: "short" }).format(dayDate);

    const dayTickets = tickets.filter(
      (t) => t.createdAt.toISOString().slice(0, 10) === dateKey
    );

    return {
      day: label,
      created: dayTickets.length,
      resolved: dayTickets.filter(
        (t) => t.status === "RESOLVED" || t.status === "CLOSED"
      ).length,
    };
  });

  return {
    totalTickets,
    openTickets,
    urgentTickets,
    resolvedTickets,
    positiveSentimentRate,
    aiTriagedCount,
    byStatus,
    byPriority,
    bySentiment,
    weeklyTrend,
  };
}
