# PulseDesk AI — Project Walkthrough & Presentation

**Live Application:** [https://test-certificate.vercel.app/](https://test-certificate.vercel.app/)  
**Repository:** [https://github.com/Ajayfeb04/testCertificate](https://github.com/Ajayfeb04/testCertificate)  
**Demo Evaluator Credentials:** `demo@pulsedesk.ai` / `DemoPass123!` (or click **Sign in with Demo Account** on `/login`)

---

## Slide 1: Problem & Target Users
- **Target Users:** Lean SaaS founders, product managers, and customer support teams.
- **Problem:** Growing SaaS teams lose hours manually triaging support tickets, identifying urgent billing/auth regressions, and writing repetitive customer replies.
- **Solution:** **PulseDesk AI** centralizes support queues, visualizes ticket health & sentiment trends, and embeds Generative AI directly into triage and support workflows.

---

## Slide 2: System Architecture & Tech Stack
- **Frontend:** Next.js 16 (App Router), React 19, TypeScript 5, Tailwind CSS v4, Radix UI + `shadcn/ui`-pattern components.
- **Backend-for-Frontend & Auth:** Next.js Route Handlers (`src/app/api/*`), Zod v4 request validation, `jose` HTTP-only JWT session cookies, `bcryptjs` password hashing, and route protection via `src/proxy.ts` + `requirePageSession()` / `requireAuth()`.
- **Database:** Prisma 6 ORM connected to **Neon PostgreSQL** (`User`, `Ticket`, `AiMessage` models with per-user foreign-key isolation).
- **Generative AI:** Google Gemini (`gemini-3.5-flash-lite`) via server-side SSE streaming, with optional OpenAI support and deterministic Demo fallback for CI/offline testing.

```mermaid
flowchart LR
  Client["Next.js App Router UI"] --> Proxy["proxy.ts (Route Guard)"]
  Proxy --> ServerPages["Protected Server Pages"]
  Client --> API["API Routes (/api/tickets, /api/ai/*)"]
  API --> Auth["requireAuth() + Zod Validation"]
  Auth --> DB["Prisma ORM -> Neon PostgreSQL"]
  Auth --> AI["Gemini SSE Streaming / Triage"]
```

---

## Slide 3: UI/UX & Design System Walkthrough

### Public Landing Page (`/`)
![Landing Page](screenshots/01-landing.png)

### Executive Analytics Dashboard (`/dashboard`)
- Real-time KPI cards (Active Queue, High/Urgent Count, Positive Sentiment %, AI Triaged Count).
- 7-Day Ticket Volume chart (Created vs. Resolved) and Priority/Sentiment breakdown.
![Dashboard Overview](screenshots/02-dashboard.png)

### Interactive Support Queue (`/tickets`)
- Debounced search, status/priority/sentiment multi-filters, sortable columns, server-backed pagination, and accessible modal CRUD.
![Tickets Table](screenshots/03-tickets.png)

### Responsive Mobile Experience
- Collapsible slide-over navigation drawer and stacked single-column KPI cards on `390px` mobile viewports.
![Mobile Dashboard](screenshots/06-mobile-dashboard.png)

---

## Slide 4: Generative AI Features & Prompt Engineering

### 1. 1-Click AI Ticket Triage & Reply Draft (`/tickets/[id]`)
- `buildTriagePrompt()` instructs Gemini to return strict JSON (`summary`, `priority`, `category`, `sentiment`, `draftReply`) calibrated to the workspace's selected tone (`empathetic`, `concise`, `technical`, `executive`).
- Server-side `coerceEnum()` validates AI output before updating PostgreSQL.
![AI Triage Panel](screenshots/04-ai-triage.png)

### 2. Streaming AI Support Copilot (`/ai-copilot`)
- `buildCopilotSystemPrompt()` grounds the assistant in the user's 20 most recent workspace tickets and explicitly prohibits inventing ticket IDs or metrics.
- Streams real-time chunks via `ReadableStream` and persists conversation history per user.
![AI Copilot](screenshots/05-ai-copilot.png)

---

## Slide 5: Security, Quality Assurance & CI/CD
- **Security & Authorization:** API keys (`GEMINI_API_KEY`, `DATABASE_URL`, `AUTH_SECRET`) remain strictly server-side; every ticket read/update/delete checks `ticket.userId === user.id`.
- **Automated Verification:**
  - `npm run typecheck` (`tsc --noEmit`) — 0 errors
  - `npm run lint` (`eslint`) — 0 errors, 0 warnings
  - `npm test` (`vitest`) — 4 test files, 9/9 unit & component tests passing
  - `npm run test:e2e` (`playwright`) — 4/4 Chromium end-to-end flows passing
  - GitHub Actions CI (`.github/workflows/ci.yml`) runs full validation on every push with a Postgres 16 service container.

---

## Slide 6: Limitations & Future Roadmap
- **Current Limitations:**
  1. Single-user workspace model (multi-member team invitations and RBAC seat management are not yet implemented).
  2. Automated CI E2E runs exercise Demo AI fallback mode so paid API secrets are not exposed in public CI logs.
  3. Email delivery from the AI Draft Reply panel uses one-click clipboard copy rather than an external SMTP/Resend integration.
- **Next Steps:** Add team invite links, webhook ingestion for live inbound customer emails, and Slack escalation alerts.
