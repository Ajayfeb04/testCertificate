import { describe, expect, it } from "vitest";
import { buildCopilotSystemPrompt, buildTriagePrompt } from "@/lib/ai/prompts";

describe("AI prompt engineering helpers", () => {
  it("builds a grounded copilot system prompt with workspace ticket context", () => {
    const prompt = buildCopilotSystemPrompt("Acme Cloud", "concise", [
      {
        id: "t-1",
        title: "Okta SSO callback 500 error",
        status: "OPEN",
        priority: "URGENT",
        category: "ACCOUNT",
        sentiment: "NEGATIVE",
        customerName: "Marcus Vance",
        createdAt: "2026-12-16T10:00:00.000Z",
      },
    ]);

    expect(prompt).toContain('for "Acme Cloud"');
    expect(prompt).toContain("Okta SSO callback 500 error");
    expect(prompt).toContain("URGENT | OPEN | ACCOUNT | NEGATIVE");
  });

  it("builds a strict JSON triage prompt targeting the requested tone", () => {
    const prompt = buildTriagePrompt(
      {
        title: "Duplicate charge on renewal",
        description: "Customer was charged twice on invoice #4092.",
        customerName: "Elena Rostova",
        category: "BILLING",
      },
      "empathetic"
    );

    expect(prompt).toContain("ONLY valid JSON");
    expect(prompt).toContain("Elena Rostova");
    expect(prompt).toContain("Warm, reassuring, and customer-centric");
  });
});
