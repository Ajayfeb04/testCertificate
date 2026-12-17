import { describe, expect, it } from "vitest";
import { loginSchema, registerSchema } from "@/lib/validations/auth";
import { createTicketSchema, ticketQuerySchema } from "@/lib/validations/ticket";

describe("Authentication validation schemas", () => {
  it("normalizes valid login emails and rejects short passwords", () => {
    const valid = loginSchema.parse({
      email: "  Demo@PulseDesk.AI ",
      password: "Password123!",
    });
    expect(valid.email).toBe("demo@pulsedesk.ai");

    const invalid = loginSchema.safeParse({
      email: "not-an-email",
      password: "123",
    });
    expect(invalid.success).toBe(false);
  });

  it("validates registration fields properly", () => {
    const valid = registerSchema.safeParse({
      name: "Aarav Mehta",
      email: "aarav@acme.io",
      password: "StrongPassword123",
      workspaceName: "Acme Support",
    });
    expect(valid.success).toBe(true);
  });
});

describe("Ticket validation schemas", () => {
  it("applies default status, priority, category, and sentiment on create", () => {
    const parsed = createTicketSchema.parse({
      title: "Billing export missing PDF attachment",
      description: "Customer cannot download monthly invoice PDF from billing tab.",
      customerName: "Elena Rostova",
      customerEmail: "ELENA@northstar.io",
    });

    expect(parsed.customerEmail).toBe("elena@northstar.io");
    expect(parsed.status).toBe("OPEN");
    expect(parsed.priority).toBe("MEDIUM");
    expect(parsed.category).toBe("GENERAL");
    expect(parsed.sentiment).toBe("NEUTRAL");
  });

  it("rejects out-of-bounds pagination parameters", () => {
    const result = ticketQuerySchema.safeParse({
      page: "0",
      pageSize: "500",
    });
    expect(result.success).toBe(false);
  });
});
