import type { AiTone, TicketDTO } from "@/types";

const TONE_INSTRUCTIONS: Record<AiTone, string> = {
  empathetic: "Warm, reassuring, and customer-centric while staying actionable.",
  concise: "Direct, crisp, and bulleted where helpful without fluff.",
  technical: "Precise, engineering-focused, and diagnostic with clear next steps.",
  executive: "Polished, high-level, and outcome-oriented for key stakeholders.",
};

/**
 * Builds the system prompt for the PulseDesk AI Copilot chat interface.
 */
export function buildCopilotSystemPrompt(
  workspaceName: string,
  tone: AiTone,
  tickets: Pick<
    TicketDTO,
    "id" | "title" | "status" | "priority" | "category" | "sentiment" | "customerName" | "createdAt"
  >[]
): string {
  const toneGuide = TONE_INSTRUCTIONS[tone] ?? TONE_INSTRUCTIONS.empathetic;
  const ticketLines =
    tickets.length === 0
      ? "No tickets exist in this workspace yet."
      : tickets
          .slice(0, 20)
          .map(
            (t, idx) =>
              `${idx + 1}. [${t.priority} | ${t.status} | ${t.category} | ${t.sentiment}] "${t.title}" (Customer: ${t.customerName})`
          )
          .join("\n");

  return [
    `You are PulseDesk AI, a senior customer support & product insights copilot for "${workspaceName}".`,
    `Communication tone: ${toneGuide}`,
    `Rules:`,
    `- Ground answers strictly in the workspace ticket snapshot below when summarizing or prioritizing.`,
    `- Never invent ticket IDs, metrics, or customer promises that are not in the context.`,
    `- Provide concrete, prioritized recommendations (next actions, draft responses, root-cause themes).`,
    ``,
    `Workspace Ticket Snapshot (most recent ${Math.min(tickets.length, 20)} items):`,
    ticketLines,
  ].join("\n");
}

/**
 * Builds a structured JSON prompt for single-ticket AI triage and draft reply generation.
 */
export function buildTriagePrompt(
  ticket: Pick<TicketDTO, "title" | "description" | "customerName" | "category">,
  tone: AiTone
): string {
  const toneGuide = TONE_INSTRUCTIONS[tone] ?? TONE_INSTRUCTIONS.empathetic;

  return [
    `Analyze the following SaaS customer support ticket and respond with ONLY valid JSON (no markdown fences).`,
    `Tone for draftReply: ${toneGuide}`,
    `Required JSON schema:`,
    `{`,
    `  "summary": "1-2 sentence executive summary of the issue",`,
    `  "priority": "LOW" | "MEDIUM" | "HIGH" | "URGENT",`,
    `  "category": "BILLING" | "BUG" | "FEATURE" | "ACCOUNT" | "GENERAL",`,
    `  "sentiment": "POSITIVE" | "NEUTRAL" | "NEGATIVE",`,
    `  "draftReply": "Ready-to-send customer email reply addressed to the customer by first name"`,
    `}`,
    ``,
    `Customer Name: ${ticket.customerName}`,
    `Current Category Hint: ${ticket.category}`,
    `Ticket Subject: ${ticket.title}`,
    `Ticket Description: ${ticket.description}`,
  ].join("\n");
}
