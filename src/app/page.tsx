import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  Bot,
  CheckCircle2,
  ShieldCheck,
  Sparkles,
  Zap,
} from "lucide-react";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const FEATURES = [
  {
    icon: Bot,
    title: "Streaming AI Copilot",
    description:
      "Ask natural-language questions over live workspace tickets and receive real-time streamed action plans.",
  },
  {
    icon: Sparkles,
    title: "1-Click AI Triage & Drafts",
    description:
      "Automatically detect urgency, category, and customer sentiment while drafting tone-calibrated replies.",
  },
  {
    icon: BarChart3,
    title: "Executive Support Analytics",
    description:
      "Track 7-day ticket velocity, priority distribution, and positive sentiment trends at a glance.",
  },
  {
    icon: ShieldCheck,
    title: "Workspace Isolation & Auth",
    description:
      "Protected dashboard routes, HTTP-only signed session cookies, and strict backend ownership checks.",
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <header className="sticky top-0 z-30 border-b border-border bg-card/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
            </div>
            <span className="text-base font-bold tracking-tight">PulseDesk AI</span>
          </Link>

          <nav aria-label="Public navigation" className="flex items-center gap-2 sm:gap-3">
            <ThemeToggle />
            <Button asChild variant="ghost" size="sm">
              <Link href="/login">Sign in</Link>
            </Button>
            <Button asChild size="sm">
              <Link href="/register">Get Started</Link>
            </Button>
          </nav>
        </div>
      </header>

      <main className="flex-1">
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <Badge className="mb-4 px-3 py-1">AI-Powered Support Operations SaaS</Badge>
            <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
              Resolve customer tickets{" "}
              <span className="text-primary">3x faster with AI Triage</span>
            </h1>
            <p className="mt-5 text-base text-muted-foreground sm:text-lg">
              PulseDesk AI combines an interactive support queue, live sentiment analytics, and a
              streaming Generative AI Copilot so lean SaaS teams never miss an urgent escalation.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Button asChild size="lg">
                <Link href="/login">
                  Launch Demo Workspace
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link href="/register">Create Free Account</Link>
              </Button>
            </div>
            <p className="mt-4 text-xs text-muted-foreground">
              Demo credentials included on the sign-in screen for instant evaluation.
            </p>
          </div>

          <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map((feature) => {
              const Icon = feature.icon;
              return (
                <Card key={feature.title} className="h-full">
                  <CardHeader>
                    <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <CardTitle>{feature.title}</CardTitle>
                    <CardDescription>{feature.description}</CardDescription>
                  </CardHeader>
                </Card>
              );
            })}
          </div>
        </section>

        <section className="border-t border-border bg-muted/40 py-16">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
            <Card>
              <CardContent className="grid gap-6 p-8 md:grid-cols-2 md:items-center">
                <div className="space-y-3">
                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-primary">
                    <Zap className="h-3.5 w-3.5" aria-hidden="true" />
                    Production-Ready Architecture
                  </div>
                  <h2 className="text-2xl font-bold tracking-tight">
                    Built with Next.js, TypeScript, Prisma & Streaming AI
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    Designed for accessibility, responsive mobile workflows, end-to-end Playwright
                    verification, and secure server-side API authorization.
                  </p>
                </div>
                <ul className="space-y-2.5 text-sm">
                  {[
                    "Search, multi-filter, sort & paginated ticket management",
                    "Real-time Gemini / OpenAI SSE streaming with demo fallback",
                    "Unit, component & Playwright E2E test coverage",
                    "Dark & light design tokens with WCAG-friendly focus states",
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>
        </section>
      </main>

      <footer className="border-t border-border py-6 text-center text-xs text-muted-foreground">
        PulseDesk AI — AI-Powered SaaS Dashboard Certification Project
      </footer>
    </div>
  );
}
