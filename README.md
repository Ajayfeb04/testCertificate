# PulseDesk AI — AI-Powered Customer Support & Triage SaaS

PulseDesk AI is a full-stack, responsive SaaS dashboard built with **Next.js (App Router)**, **React**, **TypeScript**, **Tailwind CSS**, **Prisma**, and **Generative AI streaming**. It enables lean SaaS support and product teams to manage customer tickets, monitor real-time sentiment analytics, auto-triage urgency with AI, and chat with a workspace-aware AI Copilot.

---

## Quick Evaluation Links

- **Live Deployed App:** [https://test-certificate.vercel.app/](https://test-certificate.vercel.app/)
- **Project Walkthrough & Presentation:** [docs/PRESENTATION.md](docs/PRESENTATION.md)
- **UI/UX Design System:** [docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md)
- **AI Development & Prompt Engineering Docs:** [docs/AI_DEVELOPMENT.md](docs/AI_DEVELOPMENT.md)
- **Testing Report:** [docs/TESTING_REPORT.md](docs/TESTING_REPORT.md)

### Demo Account for Evaluators
Use the **Sign in with Demo Account** button on `/login` or enter:
- **Email:** `demo@pulsedesk.ai`
- **Password:** `DemoPass123!`

---

## Application Screenshots

| Dashboard Overview | Support Queue & Filters |
|---|---|
| ![Dashboard Overview](docs/screenshots/02-dashboard.png) | ![Tickets Table](docs/screenshots/03-tickets.png) |

| AI Ticket Triage | Streaming AI Copilot |
|---|---|
| ![AI Triage](docs/screenshots/04-ai-triage.png) | ![AI Copilot](docs/screenshots/05-ai-copilot.png) |

---

## Key Features

1. **Executive Analytics Overview (`/dashboard`)**
   - Real-time KPI cards (Active Queue, High/Urgent Count, Positive Sentiment %, AI Triaged Count).
   - 7-Day Ticket Volume trend chart (Created vs. Resolved) and Priority/Sentiment distributions.
2. **Interactive Support Queue (`/tickets`)**
   - Full CRUD modal (create/edit/delete tickets) with Zod schema validation.
   - Server-backed search (debounced), multi-filtering (Status, Priority, Sentiment), column sorting, and pagination.
   - Loading skeletons, empty states, and accessible alert banners.
3. **1-Click AI Ticket Triage & Reply Draft (`/tickets/[id]`)**
   - Automatically generates an executive summary, classifies priority/category/sentiment, and drafts a tone-calibrated customer reply (`empathetic`, `concise`, `technical`, or `executive`).
   - Supports **Google Gemini** (`GEMINI_API_KEY`), **OpenAI** (`OPENAI_API_KEY`), and a deterministic **Demo AI Fallback** mode when no API key is configured.
4. **Streaming AI Support Copilot (`/ai-copilot`)**
   - Real-time streaming chat grounded in the authenticated user's workspace tickets.
   - Persists conversation history per user with toggleable live ticket context and quick-prompt starters.
5. **Authentication & Backend Authorization**
   - HTTP-only JWT session cookies (`jose`) + `bcryptjs` password hashing.
   - Route middleware protection on `/dashboard`, `/tickets`, `/ai-copilot`, `/settings` plus strict `requireAuth()` and `ticket.userId === user.id` ownership checks on every API route.

---

## Architecture Overview

```mermaid
flowchart LR
  User["Browser (Next.js App Router UI)"] --> MW["Next.js Middleware (Session Check)"]
  MW --> Pages["Protected Server & Client Pages"]
  Pages --> API["REST & Streaming API Routes (/api/*)"]
  API --> Zod["Zod Validation + requireAuth()"]
  Zod --> Prisma["Prisma ORM (SQLite / PostgreSQL)"]
  Zod --> AI["AI Client (Gemini SSE / OpenAI SSE / Demo Fallback)"]
```

---

## Technology Stack

- **Frontend:** Next.js 16 (App Router), React 19, TypeScript 5, Tailwind CSS v4, Radix UI + shadcn/ui-pattern components, Lucide Icons
- **Backend & Validation:** Next.js Route Handlers, Zod v4, `jose` JWT cookies, `bcryptjs`
- **Database:** Prisma 6 with PostgreSQL (Neon / Supabase / Docker Postgres)
- **Generative AI:** Google Gemini REST SSE (`gemini-3.5-flash-lite`), OpenAI Chat Completions SSE (`gpt-4o-mini`), Demo fallback
- **Testing & CI/CD:** Vitest, React Testing Library, Playwright, GitHub Actions

---

## Local Setup Instructions

### 1. Clone & Install Dependencies
```bash
git clone <YOUR_GITHUB_REPO_URL>
cd pulsedesk-ai
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```
Update `.env` values:
- `DATABASE_URL`: Your PostgreSQL connection string (e.g., Neon or Supabase pooled connection string).
- `AUTH_SECRET`: A secure 32+ character random string.
- `GEMINI_API_KEY` *(optional for local demo)*: Your Google Gemini API key for live AI streaming.
- `OPENAI_API_KEY` *(optional fallback)*: Your OpenAI API key if not using Gemini.

### 3. Initialize Database & Seed Sample Data
```bash
npx prisma generate
npx prisma db push
npm run db:seed
```

### 4. Start Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000).

---

## Quality Checks & Testing

```bash
npm run lint        # ESLint checks
npm run typecheck   # TypeScript strict check
npm test            # Vitest unit & component tests
npm run test:e2e    # Playwright end-to-end tests
npm run build       # Production Next.js build verification
```

---

## Deployment Guide (Vercel + Neon PostgreSQL)

1. Provision a free PostgreSQL database on **Neon** or **Supabase**.
2. Push your repository to GitHub and import it into **Vercel**.
3. Configure production environment variables in Vercel Project Settings:
   - `DATABASE_URL`
   - `AUTH_SECRET`
   - `GEMINI_API_KEY` (or `OPENAI_API_KEY`)
   - `GEMINI_MODEL` (`gemini-3.5-flash-lite`)
   - `NEXT_PUBLIC_APP_URL`
4. Set Vercel Build Command to:
   ```bash
   npx prisma generate && npx prisma db push && npm run build
   ```
5. Seed production demo data once via `npm run db:seed` (pointing `DATABASE_URL` to production) so evaluators can use the Demo Account immediately.
