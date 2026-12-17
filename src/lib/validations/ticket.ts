import { z } from "zod";
import {
  TICKET_CATEGORIES,
  TICKET_PRIORITIES,
  TICKET_SENTIMENTS,
  TICKET_STATUSES,
} from "@/types";

export const createTicketSchema = z.object({
  title: z
    .string()
    .trim()
    .min(4, "Title must be at least 4 characters")
    .max(140, "Title cannot exceed 140 characters"),
  description: z
    .string()
    .trim()
    .min(10, "Description must be at least 10 characters")
    .max(3000, "Description cannot exceed 3000 characters"),
  customerName: z
    .string()
    .trim()
    .min(2, "Customer name must be at least 2 characters")
    .max(80),
  customerEmail: z.string().trim().email("Enter a valid customer email").toLowerCase(),
  status: z.enum(TICKET_STATUSES).default("OPEN"),
  priority: z.enum(TICKET_PRIORITIES).default("MEDIUM"),
  category: z.enum(TICKET_CATEGORIES).default("GENERAL"),
  sentiment: z.enum(TICKET_SENTIMENTS).default("NEUTRAL"),
});

export const updateTicketSchema = createTicketSchema.partial().extend({
  aiSummary: z.string().max(1000).nullable().optional(),
  aiDraftReply: z.string().max(4000).nullable().optional(),
});

export const ticketQuerySchema = z.object({
  search: z.string().trim().max(120).optional().default(""),
  status: z.enum(["ALL", ...TICKET_STATUSES]).optional().default("ALL"),
  priority: z.enum(["ALL", ...TICKET_PRIORITIES]).optional().default("ALL"),
  sentiment: z.enum(["ALL", ...TICKET_SENTIMENTS]).optional().default("ALL"),
  sortBy: z.enum(["createdAt", "updatedAt", "priority", "status", "title"]).optional().default("createdAt"),
  sortOrder: z.enum(["asc", "desc"]).optional().default("desc"),
  page: z.coerce.number().int().min(1).optional().default(1),
  pageSize: z.coerce.number().int().min(1).max(50).optional().default(8),
});

export const aiChatRequestSchema = z.object({
  message: z
    .string()
    .trim()
    .min(2, "Message cannot be empty")
    .max(1500, "Message is too long"),
  includeContext: z.boolean().optional().default(true),
});

export const aiTriageRequestSchema = z.object({
  ticketId: z.string().trim().min(1, "Ticket ID is required"),
  tone: z.enum(["empathetic", "concise", "technical", "executive"]).optional(),
});

export type CreateTicketInput = z.infer<typeof createTicketSchema>;
export type UpdateTicketInput = z.infer<typeof updateTicketSchema>;
export type TicketQueryInput = z.infer<typeof ticketQuerySchema>;
