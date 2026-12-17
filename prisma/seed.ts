import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const demoEmail = "demo@pulsedesk.ai";
  const passwordHash = await bcrypt.hash("DemoPass123!", 10);

  const user = await prisma.user.upsert({
    where: { email: demoEmail },
    update: {
      name: "Aarav Mehta",
      workspaceName: "Acme Cloud Support",
      aiTone: "empathetic",
    },
    create: {
      name: "Aarav Mehta",
      email: demoEmail,
      passwordHash,
      role: "ADMIN",
      workspaceName: "Acme Cloud Support",
      aiTone: "empathetic",
    },
  });

  const existingTickets = await prisma.ticket.count({
    where: { userId: user.id },
  });

  if (existingTickets === 0) {
    const now = Date.now();
    const dayMs = 24 * 60 * 60 * 1000;

    const sampleTickets = [
      {
        title: "Charged twice on annual Pro renewal invoice #INV-4092",
        description:
          "Customer reports two identical $290 charges on their corporate Visa card after switching from monthly to annual billing. They need an immediate refund for the duplicate transaction and a corrected PDF receipt.",
        customerName: "Elena Rostova",
        customerEmail: "elena@northstar.io",
        status: "OPEN",
        priority: "URGENT",
        category: "BILLING",
        sentiment: "NEGATIVE",
        aiSummary: "Duplicate $290 annual renewal charge requires urgent refund and updated PDF invoice.",
        createdAt: new Date(now - 1 * dayMs),
      },
      {
        title: "SSO SAML login fails with 500 error for Okta workspace",
        description:
          "After updating our Okta X.509 certificate, all 45 team members receive an HTTP 500 error on callback. Blocking entire engineering team from signing in.",
        customerName: "Marcus Vance",
        customerEmail: "marcus@finscale.dev",
        status: "IN_PROGRESS",
        priority: "URGENT",
        category: "ACCOUNT",
        sentiment: "NEGATIVE",
        aiSummary: "Okta SAML callback 500 error is locking out 45 workspace members.",
        createdAt: new Date(now - 1 * dayMs),
      },
      {
        title: "CSV export drops UTF-8 characters in customer feedback notes",
        description:
          "When exporting filtered support logs to CSV, accented characters and Japanese kanji become garbled in Excel. Needs UTF-8 BOM header.",
        customerName: "Kenji Takahashi",
        customerEmail: "kenji@kurocloud.jp",
        status: "OPEN",
        priority: "HIGH",
        category: "BUG",
        sentiment: "NEUTRAL",
        createdAt: new Date(now - 2 * dayMs),
      },
      {
        title: "Add Slack webhook notifications for URGENT AI triaged tickets",
        description:
          "Our on-call team would love a native Slack webhook alert whenever PulseDesk AI classifies an incoming ticket as URGENT.",
        customerName: "Priya Nair",
        customerEmail: "priya@verveops.com",
        status: "OPEN",
        priority: "MEDIUM",
        category: "FEATURE",
        sentiment: "POSITIVE",
        aiSummary: "Feature request to trigger Slack alerts when AI flags a ticket as URGENT.",
        createdAt: new Date(now - 2 * dayMs),
      },
      {
        title: "Dashboard analytics load speed improved significantly!",
        description:
          "Just wanted to share positive feedback — the new Q4 metrics table loads instantaneously even with 12,000 tickets. Great work by the team!",
        customerName: "Liam O'Connor",
        customerEmail: "liam@brightpath.co",
        status: "RESOLVED",
        priority: "LOW",
        category: "GENERAL",
        sentiment: "POSITIVE",
        aiSummary: "Customer praised fast loading performance on large ticket datasets.",
        createdAt: new Date(now - 3 * dayMs),
      },
      {
        title: "API rate limit headers missing on v2 webhooks endpoint",
        description:
          "We are integrating PulseDesk events into our internal BI warehouse and noticed X-RateLimit-Remaining headers are absent on /v2/webhooks.",
        customerName: "Sofia Lindqvist",
        customerEmail: "sofia@nordicdata.se",
        status: "IN_PROGRESS",
        priority: "MEDIUM",
        category: "BUG",
        sentiment: "NEUTRAL",
        createdAt: new Date(now - 3 * dayMs),
      },
      {
        title: "Need VAT ID added to historical monthly invoices",
        description:
          "Our finance audit requires our EU VAT registration number on invoices from August through November. Can you regenerate them?",
        customerName: "Lukas Weber",
        customerEmail: "lukas@alpineware.de",
        status: "RESOLVED",
        priority: "LOW",
        category: "BILLING",
        sentiment: "NEUTRAL",
        createdAt: new Date(now - 4 * dayMs),
      },
      {
        title: "Mobile sidebar drawer closes unexpectedly on iOS Safari",
        description:
          "On iPhone 15 Pro running iOS 18, tapping the priority filter inside the mobile view sometimes closes the navigation overlay.",
        customerName: "Maya Lin",
        customerEmail: "maya@studiopulse.design",
        status: "OPEN",
        priority: "HIGH",
        category: "BUG",
        sentiment: "NEGATIVE",
        createdAt: new Date(now - 4 * dayMs),
      },
      {
        title: "Request for role-based read-only auditor seats",
        description:
          "We want compliance reviewers to inspect ticket history and AI drafts without permission to delete records or alter billing.",
        customerName: "David Chen",
        customerEmail: "david@trustgrid.ai",
        status: "OPEN",
        priority: "MEDIUM",
        category: "FEATURE",
        sentiment: "POSITIVE",
        createdAt: new Date(now - 5 * dayMs),
      },
      {
        title: "2FA recovery codes worked smoothly during device upgrade",
        description:
          "Switched phones yesterday and used backup recovery codes without any lockout. Smooth onboarding experience.",
        customerName: "Hannah Brooks",
        customerEmail: "hannah@clearlane.org",
        status: "CLOSED",
        priority: "LOW",
        category: "ACCOUNT",
        sentiment: "POSITIVE",
        createdAt: new Date(now - 6 * dayMs),
      },
      {
        title: "Webhook signature verification failing with trailing newline",
        description:
          "HMAC-SHA256 signature verification fails in Node 22 when raw body parser trims trailing whitespace. Need documentation update and payload test tool.",
        customerName: "Carlos Mendez",
        customerEmail: "carlos@paybridge.mx",
        status: "RESOLVED",
        priority: "HIGH",
        category: "BUG",
        sentiment: "NEUTRAL",
        createdAt: new Date(now - 6 * dayMs),
      },
      {
        title: "Custom AI reply tone presets per product line",
        description:
          "We manage both B2B enterprise and consumer mobile apps under one workspace and want separate AI tone templates.",
        customerName: "Nadia Al-Mansoor",
        customerEmail: "nadia@oasisapps.ae",
        status: "OPEN",
        priority: "LOW",
        category: "FEATURE",
        sentiment: "POSITIVE",
        createdAt: new Date(now - 6 * dayMs),
      },
    ];

    await prisma.ticket.createMany({
      data: sampleTickets.map((ticket) => ({
        ...ticket,
        userId: user.id,
      })),
    });

    await prisma.aiMessage.createMany({
      data: [
        {
          userId: user.id,
          role: "user",
          content: "Give me a quick overview of urgent tickets right now.",
        },
        {
          userId: user.id,
          role: "assistant",
          provider: "demo",
          content:
            "You currently have **2 URGENT tickets**:\n\n1. **Charged twice on annual Pro renewal invoice #INV-4092** (Elena Rostova) — Billing duplicate charge.\n2. **SSO SAML login fails with 500 error for Okta workspace** (Marcus Vance) — 45 team members blocked.\n\nRecommendation: Prioritize the Okta SAML outage and issue Elena's duplicate charge refund first.",
        },
      ],
    });
  }

  console.log(`Seeded demo account: ${demoEmail} (password: DemoPass123!)`);
}

main()
  .catch((error) => {
    console.error("Seed error:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
