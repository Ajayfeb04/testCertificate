# PulseDesk AI — UI/UX Design System

> **Visual Walkthrough & Live Screens:** [docs/PRESENTATION.md](PRESENTATION.md) | [Live App](https://test-certificate.vercel.app/)

## 1. Visual Identity & Color Tokens

PulseDesk AI uses a clean, high-contrast SaaS palette defined via CSS custom properties in `src/app/globals.css` supporting both **Light** and **Dark** themes.

| Token | Light Mode | Dark Mode | Usage |
|---|---|---|---|
| `--background` | `#f8fafc` | `#090d16` | Page canvas background |
| `--card` | `#ffffff` | `#111827` | Cards, modals, sidebar, header |
| `--foreground` | `#0f172a` | `#f1f5f9` | Primary headings & body copy |
| `--muted` | `#f1f5f9` | `#1e293b` | Subtle containers, table headers |
| `--muted-foreground` | `#475569` | `#94a3b8` | Secondary labels & metadata |
| `--primary` | `#4f46e5` | `#6366f1` | Primary CTAs, active nav, charts |
| `--border` | `#e2e8f0` | `#1f2937` | Card outlines & table dividers |
| `--destructive` | `#dc2626` | `#ef4444` | Urgent badges, errors, delete actions |

## 2. Typography & Spacing Scale

- **Primary Font:** `Geist Sans` (`--font-geist-sans`) for crisp UI legibility.
- **Monospace Font:** `Geist Mono` (`--font-geist-mono`) for code/credential snippets.
- **Scale:**
  - Page Titles: `text-2xl font-bold tracking-tight` (24px)
  - Card Titles: `text-base font-semibold` (16px)
  - Body / Table Cells: `text-sm` (14px)
  - Metadata / Labels: `text-xs` (12px)
- **Layout Rhythm:** `16px` (`p-4`) mobile padding scaling to `24px–32px` (`sm:px-6 lg:px-8`) on desktop, with `rounded-xl` cards and consistent `gap-4` / `gap-6` grids.

## 3. Reusable Component Inventory (`src/components/ui/`)

- `Button`: 5 variants (`default`, `secondary`, `outline`, `ghost`, `destructive`) and 4 sizes (`sm`, `default`, `lg`, `icon`) built with `class-variance-authority` and `@radix-ui/react-slot`.
- `Card`: Composable `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardContent`, `CardFooter`.
- `Badge`: Semantic status/priority/sentiment badges (`default`, `neutral`, `success`, `warning`, `danger`, `info`).
- `Dialog`: Accessible `@radix-ui/react-dialog` modal with focus trap and keyboard Escape handling.
- `Input`, `Textarea`, `Select`, `Label`, `Skeleton`: Form controls with `focus-visible:ring-2` indicators.

## 4. Responsive & Accessibility Standards

- **Breakpoints:**
  - Mobile (`< 640px`): Single-column stacked KPI cards, collapsible slide-over navigation drawer, horizontal-scroll-safe table.
  - Tablet (`640px–1023px`): 2-column KPI grid, responsive filter controls.
  - Desktop (`>= 1024px`): Persistent `256px` sidebar + 12-column analytics & detail layouts.
- **Accessibility:** Semantic landmarks (`<header>`, `<nav>`, `<main>`, `<aside>`), `aria-label` on icon-only controls, `role="alert"` on error banners, `role="status"` on save confirmations, and visible keyboard focus rings.

## 5. Key Screen Inventory

1. **Public Landing Page (`/`)** — Value proposition, feature cards, architecture highlights, CTA.
2. **Sign In & Registration (`/(auth)/login`, `/(auth)/register`)** — Validated auth forms + 1-click Demo evaluator login.
3. **Overview Dashboard (`/dashboard`)** — 4 KPI cards, 7-day trend chart, priority/sentiment breakdown, recent activity feed.
4. **Tickets Queue (`/tickets`)** — Debounced search, status/priority/sentiment filters, column sorting, pagination, create/edit modal.
5. **Ticket Detail & AI Triage (`/tickets/[id]`)** — Full customer context, quick status bar, AI Triage & editable draft reply panel.
6. **AI Support Copilot (`/ai-copilot`)** — Real-time streaming AI chat with quick prompts and live ticket context toggle.
7. **Workspace Settings (`/settings`)** — Profile, workspace title, and default AI tone configuration.

## 6. Captured Production Screens

| Screen | Preview |
|---|---|
| Landing Page | ![Landing](screenshots/01-landing.png) |
| Dashboard Overview | ![Dashboard](screenshots/02-dashboard.png) |
| Tickets Table | ![Tickets](screenshots/03-tickets.png) |
| AI Triage Panel | ![AI Triage](screenshots/04-ai-triage.png) |
| AI Copilot Stream | ![AI Copilot](screenshots/05-ai-copilot.png) |
| Mobile View (390px) | ![Mobile](screenshots/06-mobile-dashboard.png) |
