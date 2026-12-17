# AI-Assisted Development & Prompt Engineering Documentation

## 1. AI-Assisted Engineering Workflow

This project was developed using an AI-assisted workflow focused on iterative design, strict TypeScript contracts, and manual code review before accepting generated code.

### Workflow Stages Used
1. **Architecture & Schema Design:** Defined the Prisma data model (`User`, `Ticket`, `AiMessage`), Zod validation boundaries, and Next.js App Router route map before generating UI components.
2. **Prompted Scaffolding:** Generated modular API handlers, `shadcn/ui`-compatible primitives, and Vitest/Playwright specs in focused increments.
3. **Human Code Review & Hardening:**
   - **SQLite Prisma Compatibility Fix:** Removed Postgres-only `mode: "insensitive"` from Prisma `contains` filters so local SQLite queries compile and execute cleanly.
   - **Backend Authorization Check:** Verified every `/api/tickets/[id]` and `/api/ai/triage` handler enforces both `requireAuth()` and `ticket.userId === user.id` ownership checks (returning `403 Forbidden` on cross-user access).
   - **Fail-Closed Auth Secret:** Added production guard in `src/lib/auth.ts` so `AUTH_SECRET` cannot silently fall back to a dev string when `NODE_ENV === "production"`.
   - **Resilient AI Streaming:** Built SSE frame parsing with safe JSON recovery and a zero-crash Demo fallback mode so evaluators can test streaming workflows even without configuring a paid API key.

---

## 2. Example Development Prompts Used

- **Prompt 1 (Validation & API Contracts):**
  > "Create Zod v4 schemas for ticket creation, partial updates, and paginated query filtering (`search`, `status`, `priority`, `sentiment`, `sortBy`, `sortOrder`, `page`, `pageSize`) in TypeScript with sensible defaults and strict bounds."
- **Prompt 2 (AI Streaming Route):**
  > "Implement a Next.js App Router `POST /api/ai/chat` endpoint that authenticates the user, loads up to 20 recent workspace tickets as grounded context, streams chunks from Gemini SSE or OpenAI SSE as `ReadableStream`, and persists the completed message to Prisma."
- **Prompt 3 (Testing Coverage):**
  > "Write Vitest + React Testing Library tests for `TicketTable` (empty state + badge rendering) and `AiChatWindow` (mocked ReadableStream chunk accumulation), plus Playwright E2E specs covering login redirect, ticket CRUD, AI triage, and chat streaming."

---

## 3. Application-Level Prompt Engineering (`src/lib/ai/prompts.ts`)

PulseDesk AI applies two structured prompt templates:

1. **`buildCopilotSystemPrompt(workspaceName, tone, tickets)`**
   - Injects workspace identity and user-configured tone (`empathetic`, `concise`, `technical`, `executive`).
   - Grounds responses in a snapshot of the user's 20 most recent tickets.
   - Explicitly instructs the model **never to invent ticket IDs, metrics, or customer promises** absent from the context.
2. **`buildTriagePrompt(ticket, tone)`**
   - Enforces a strict JSON schema (`summary`, `priority`, `category`, `sentiment`, `draftReply`) and disables markdown fences for deterministic parsing.
   - Validates returned enums via `coerceEnum()` in `src/lib/ai/client.ts` before persisting to the database.
