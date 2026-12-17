export const TICKET_STATUSES = ["OPEN", "IN_PROGRESS", "RESOLVED", "CLOSED"] as const;
export type TicketStatus = (typeof TICKET_STATUSES)[number];

export const TICKET_PRIORITIES = ["LOW", "MEDIUM", "HIGH", "URGENT"] as const;
export type TicketPriority = (typeof TICKET_PRIORITIES)[number];

export const TICKET_CATEGORIES = ["BILLING", "BUG", "FEATURE", "ACCOUNT", "GENERAL"] as const;
export type TicketCategory = (typeof TICKET_CATEGORIES)[number];

export const TICKET_SENTIMENTS = ["POSITIVE", "NEUTRAL", "NEGATIVE"] as const;
export type TicketSentiment = (typeof TICKET_SENTIMENTS)[number];

export const AI_TONES = ["empathetic", "concise", "technical", "executive"] as const;
export type AiTone = (typeof AI_TONES)[number];

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: string;
  workspaceName: string;
  aiTone: string;
}

export interface TicketDTO {
  id: string;
  title: string;
  description: string;
  customerName: string;
  customerEmail: string;
  status: TicketStatus;
  priority: TicketPriority;
  category: TicketCategory;
  sentiment: TicketSentiment;
  aiSummary: string | null;
  aiDraftReply: string | null;
  userId: string;
  createdAt: string;
  updatedAt: string;
}

export interface PaginatedTicketsResponse {
  items: TicketDTO[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface DashboardMetrics {
  totalTickets: number;
  openTickets: number;
  urgentTickets: number;
  resolvedTickets: number;
  positiveSentimentRate: number;
  aiTriagedCount: number;
  byStatus: { label: string; value: number; key: TicketStatus }[];
  byPriority: { label: string; value: number; key: TicketPriority }[];
  bySentiment: { label: string; value: number; key: TicketSentiment }[];
  weeklyTrend: { day: string; created: number; resolved: number }[];
}

export interface AiTriageResult {
  summary: string;
  priority: TicketPriority;
  category: TicketCategory;
  sentiment: TicketSentiment;
  draftReply: string;
  provider: string;
  isDemoMode: boolean;
}

export interface AiChatMessageDTO {
  id: string;
  role: "user" | "assistant";
  content: string;
  provider?: string | null;
  createdAt: string;
}
