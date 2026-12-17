import type {
  AiTone,
  AiTriageResult,
  TicketCategory,
  TicketDTO,
  TicketPriority,
  TicketSentiment,
} from "@/types";
import { TICKET_CATEGORIES, TICKET_PRIORITIES, TICKET_SENTIMENTS } from "@/types";
import { buildCopilotSystemPrompt, buildTriagePrompt } from "./prompts";

export type ActiveAiProvider = "gemini" | "openai" | "demo";

export class AiProviderError extends Error {
  status: number;
  constructor(message: string, status = 502) {
    super(message);
    this.name = "AiProviderError";
    this.status = status;
  }
}

const DEFAULT_GEMINI_MODEL = "gemini-3.5-flash-lite";
const DEFAULT_OPENAI_MODEL = "gpt-4o-mini";

async function parseUpstreamAiError(response: Response, providerLabel: string): Promise<string> {
  const fallback = `${providerLabel} API request failed (${response.status}).`;
  try {
    const raw = await response.text();
    const parsed = JSON.parse(raw);
    const msg = parsed?.error?.message;
    if (typeof msg === "string" && msg.trim()) {
      return `${providerLabel} error (${response.status}): ${msg.trim()}`;
    }
    return raw ? `${providerLabel} error (${response.status}): ${raw.slice(0, 200)}` : fallback;
  } catch {
    return fallback;
  }
}

/**
 * Returns which Generative AI provider is configured in server environment variables.
 */
export function getActiveAiProvider(): ActiveAiProvider {
  if (process.env.GEMINI_API_KEY?.trim()) {
    return "gemini";
  }
  if (process.env.OPENAI_API_KEY?.trim()) {
    return "openai";
  }
  return "demo";
}

function createDemoStream(text: string): ReadableStream<string> {
  const words = text.split(/(\s+)/);
  return new ReadableStream<string>({
    async start(controller) {
      for (const chunk of words) {
        controller.enqueue(chunk);
        await new Promise((resolve) => setTimeout(resolve, 18));
      }
      controller.close();
    },
  });
}

function buildDemoCopilotReply(
  userMessage: string,
  tickets: Pick<
    TicketDTO,
    "id" | "title" | "status" | "priority" | "category" | "sentiment" | "customerName" | "createdAt"
  >[]
): string {
  const lower = userMessage.toLowerCase();
  const urgent = tickets.filter((t) => t.priority === "URGENT" || t.priority === "HIGH");
  const open = tickets.filter((t) => t.status === "OPEN" || t.status === "IN_PROGRESS");
  const negative = tickets.filter((t) => t.sentiment === "NEGATIVE");

  if (lower.includes("urgent") || lower.includes("priority") || lower.includes("critical")) {
    const topItems = urgent.slice(0, 4);
    const list =
      topItems.length > 0
        ? topItems
            .map((t) => `- **${t.title}** (${t.priority}, ${t.status}) — Customer: ${t.customerName}`)
            .join("\n")
        : "- No urgent or high-priority tickets are currently open.";

    return [
      `### Urgent & High-Priority Triage Summary`,
      `You currently have **${urgent.length}** high/urgent tickets out of **${tickets.length}** total items:`,
      ``,
      list,
      ``,
      `**Recommended Next Step:** Assign immediate engineering follow-up to any \`URGENT\` billing or outage reports and send a proactive status update within 30 minutes.`,
      ``,
      `_Running in Demo AI fallback mode. Set \`GEMINI_API_KEY\` or \`OPENAI_API_KEY\` in \`.env\` for live model streaming._`,
    ].join("\n");
  }

  if (lower.includes("sentiment") || lower.includes("summary") || lower.includes("overview")) {
    return [
      `### Workspace Support Pulse`,
      `- **Total Tickets:** ${tickets.length}`,
      `- **Active (Open / In Progress):** ${open.length}`,
      `- **High / Urgent Priority:** ${urgent.length}`,
      `- **Negative Sentiment Watchlist:** ${negative.length}`,
      ``,
      negative.length > 0
        ? `**Top Friction Area:** "${negative[0].title}" (${negative[0].category}) from ${negative[0].customerName}.`
        : `**Sentiment Health:** Customer feedback is stable with no negative escalations detected.`,
      ``,
      `_Running in Demo AI fallback mode. Set \`GEMINI_API_KEY\` or \`OPENAI_API_KEY\` in \`.env\` for live model streaming._`,
    ].join("\n");
  }

  return [
    `Here is an actionable insight based on your **${tickets.length}** workspace tickets:`,
    ``,
    `1. **Queue Health:** ${open.length} active tickets (${urgent.length} high/urgent priority).`,
    `2. **Customer Focus:** ${negative.length} ticket(s) currently show negative sentiment and benefit from an empathetic follow-up.`,
    `3. **Suggestion for "${userMessage.slice(0, 80)}":** Open the highest-priority ticket in the **Tickets** tab and run **AI Triage & Draft Reply** to generate a tailored response.`,
    ``,
    `_Running in Demo AI fallback mode. Set \`GEMINI_API_KEY\` or \`OPENAI_API_KEY\` in \`.env\` for live model streaming._`,
  ].join("\n");
}

async function streamGeminiResponse(systemPrompt: string, userMessage: string): Promise<ReadableStream<string>> {
  const apiKey = process.env.GEMINI_API_KEY!.trim();
  const model = process.env.GEMINI_MODEL?.trim() || DEFAULT_GEMINI_MODEL;
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:streamGenerateContent?alt=sse&key=${encodeURIComponent(apiKey)}`;

  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: systemPrompt }] },
      contents: [{ role: "user", parts: [{ text: userMessage }] }],
      generationConfig: { temperature: 0.4, maxOutputTokens: 900 },
    }),
  });

  if (!response.ok || !response.body) {
    const msg = await parseUpstreamAiError(response, "Gemini");
    throw new AiProviderError(msg, response.status === 401 || response.status === 403 ? 400 : 502);
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();

  return new ReadableStream<string>({
    async start(controller) {
      let buffer = "";
      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() ?? "";

          for (const line of lines) {
            const trimmed = line.trim();
            if (!trimmed.startsWith("data:")) continue;
            const jsonStr = trimmed.slice(5).trim();
            if (!jsonStr || jsonStr === "[DONE]") continue;
            try {
              const parsed = JSON.parse(jsonStr);
              const textChunk = parsed?.candidates?.[0]?.content?.parts?.[0]?.text;
              if (typeof textChunk === "string" && textChunk.length > 0) {
                controller.enqueue(textChunk);
              }
            } catch {
              // Ignore partial SSE JSON frames safely.
            }
          }
        }
        controller.close();
      } catch (err) {
        controller.error(err);
      }
    },
  });
}

async function streamOpenAiResponse(systemPrompt: string, userMessage: string): Promise<ReadableStream<string>> {
  const apiKey = process.env.OPENAI_API_KEY!.trim();
  const model = process.env.OPENAI_MODEL?.trim() || DEFAULT_OPENAI_MODEL;

  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      stream: true,
      temperature: 0.4,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userMessage },
      ],
    }),
  });

  if (!response.ok || !response.body) {
    const msg = await parseUpstreamAiError(response, "OpenAI");
    throw new AiProviderError(msg, response.status === 401 || response.status === 403 ? 400 : 502);
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();

  return new ReadableStream<string>({
    async start(controller) {
      let buffer = "";
      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() ?? "";

          for (const line of lines) {
            const trimmed = line.trim();
            if (!trimmed.startsWith("data:")) continue;
            const jsonStr = trimmed.slice(5).trim();
            if (!jsonStr || jsonStr === "[DONE]") continue;
            try {
              const parsed = JSON.parse(jsonStr);
              const delta = parsed?.choices?.[0]?.delta?.content;
              if (typeof delta === "string" && delta.length > 0) {
                controller.enqueue(delta);
              }
            } catch {
              // Ignore partial SSE JSON frames safely.
            }
          }
        }
        controller.close();
      } catch (err) {
        controller.error(err);
      }
    },
  });
}

/**
 * Streams a Copilot response using the configured AI provider or Demo fallback.
 */
export async function streamCopilotChat(params: {
  workspaceName: string;
  tone: AiTone;
  userMessage: string;
  tickets: Pick<
    TicketDTO,
    "id" | "title" | "status" | "priority" | "category" | "sentiment" | "customerName" | "createdAt"
  >[];
}): Promise<{ stream: ReadableStream<string>; provider: ActiveAiProvider }> {
  const provider = getActiveAiProvider();
  const systemPrompt = buildCopilotSystemPrompt(params.workspaceName, params.tone, params.tickets);

  if (provider === "gemini") {
    return {
      stream: await streamGeminiResponse(systemPrompt, params.userMessage),
      provider: "gemini",
    };
  }

  if (provider === "openai") {
    return {
      stream: await streamOpenAiResponse(systemPrompt, params.userMessage),
      provider: "openai",
    };
  }

  return {
    stream: createDemoStream(buildDemoCopilotReply(params.userMessage, params.tickets)),
    provider: "demo",
  };
}

function coerceEnum<T extends string>(value: unknown, allowed: readonly T[], fallback: T): T {
  return typeof value === "string" && allowed.includes(value as T) ? (value as T) : fallback;
}

function buildDemoTriageResult(
  ticket: Pick<TicketDTO, "title" | "description" | "customerName" | "category" | "priority" | "sentiment">,
  tone: AiTone
): AiTriageResult {
  const text = `${ticket.title} ${ticket.description}`.toLowerCase();
  const firstName = ticket.customerName.split(" ")[0] || "there";

  let priority: TicketPriority = ticket.priority;
  if (text.includes("down") || text.includes("outage") || text.includes("charged twice") || text.includes("cannot login")) {
    priority = "URGENT";
  } else if (text.includes("error") || text.includes("broken") || text.includes("fail")) {
    priority = "HIGH";
  }

  let category: TicketCategory = ticket.category;
  if (text.includes("invoice") || text.includes("charge") || text.includes("refund") || text.includes("billing")) {
    category = "BILLING";
  } else if (text.includes("bug") || text.includes("crash") || text.includes("error") || text.includes("500")) {
    category = "BUG";
  } else if (text.includes("feature") || text.includes("export") || text.includes("dark mode")) {
    category = "FEATURE";
  } else if (text.includes("password") || text.includes("sso") || text.includes("login")) {
    category = "ACCOUNT";
  }

  let sentiment: TicketSentiment = ticket.sentiment;
  if (text.includes("love") || text.includes("great") || text.includes("thanks") || text.includes("helpful")) {
    sentiment = "POSITIVE";
  } else if (text.includes("frustrated") || text.includes("urgent") || text.includes("charged twice") || text.includes("broken")) {
    sentiment = "NEGATIVE";
  }

  const opening =
    tone === "concise"
      ? `Hi ${firstName},\n\nThanks for flagging "${ticket.title}".`
      : `Hi ${firstName},\n\nThank you for reaching out and letting us know about "${ticket.title}". We understand how disruptive this can be and are prioritizing it right away.`;

  const draftReply = `${opening}\n\nOur ${category.toLowerCase()} team has reviewed your request (${priority} priority) and is actively verifying the fix on your account. We will follow up with a confirmed resolution shortly.\n\nBest regards,\nPulseDesk Support Team`;

  return {
    summary: `${ticket.customerName} reported a ${category.toLowerCase()} issue regarding "${ticket.title}", triaged as ${priority} priority with ${sentiment.toLowerCase()} sentiment.`,
    priority,
    category,
    sentiment,
    draftReply,
    provider: "demo",
    isDemoMode: true,
  };
}

/**
 * Generates structured AI triage classification and a draft customer reply for a ticket.
 */
export async function runTicketTriage(
  ticket: Pick<TicketDTO, "title" | "description" | "customerName" | "category" | "priority" | "sentiment">,
  tone: AiTone
): Promise<AiTriageResult> {
  const provider = getActiveAiProvider();
  if (provider === "demo") {
    return buildDemoTriageResult(ticket, tone);
  }

  const prompt = buildTriagePrompt(ticket, tone);
  let rawText = "";

  if (provider === "gemini") {
    const apiKey = process.env.GEMINI_API_KEY!.trim();
    const model = process.env.GEMINI_MODEL?.trim() || DEFAULT_GEMINI_MODEL;
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.2, responseMimeType: "application/json" },
      }),
    });
    if (!res.ok) {
      const msg = await parseUpstreamAiError(res, "Gemini");
      throw new AiProviderError(msg, res.status === 401 || res.status === 403 ? 400 : 502);
    }
    const data = await res.json();
    rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
  } else {
    const apiKey = process.env.OPENAI_API_KEY!.trim();
    const model = process.env.OPENAI_MODEL?.trim() || DEFAULT_OPENAI_MODEL;
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.2,
        response_format: { type: "json_object" },
        messages: [{ role: "user", content: prompt }],
      }),
    });
    if (!res.ok) {
      const msg = await parseUpstreamAiError(res, "OpenAI");
      throw new AiProviderError(msg, res.status === 401 || res.status === 403 ? 400 : 502);
    }
    const data = await res.json();
    rawText = data?.choices?.[0]?.message?.content ?? "";
  }

  const cleaned = rawText.replace(/```json|```/g, "").trim();
  const parsed = JSON.parse(cleaned);

  return {
    summary: typeof parsed.summary === "string" && parsed.summary.trim() ? parsed.summary.trim() : ticket.title,
    priority: coerceEnum(parsed.priority, TICKET_PRIORITIES, ticket.priority),
    category: coerceEnum(parsed.category, TICKET_CATEGORIES, ticket.category),
    sentiment: coerceEnum(parsed.sentiment, TICKET_SENTIMENTS, ticket.sentiment),
    draftReply:
      typeof parsed.draftReply === "string" && parsed.draftReply.trim()
        ? parsed.draftReply.trim()
        : buildDemoTriageResult(ticket, tone).draftReply,
    provider,
    isDemoMode: false,
  };
}
