import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { AiChatWindow } from "@/components/ai/ai-chat-window";

describe("AiChatWindow component", () => {
  it("renders empty prompt suggestions and streams AI response chunks", async () => {
    const user = userEvent.setup();
    const encoder = new TextEncoder();

    const mockStream = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(encoder.encode("Top urgent item: "));
        controller.enqueue(encoder.encode("Okta SSO outage."));
        controller.close();
      },
    });

    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        headers: new Headers({ "X-AI-Provider": "demo" }),
        body: mockStream,
      })
    );

    render(<AiChatWindow initialMessages={[]} activeProvider="demo" />);

    expect(screen.getByText("Start a conversation with PulseDesk AI")).toBeInTheDocument();

    const input = screen.getByLabelText("Message AI Copilot");
    await user.type(input, "What is urgent?");
    await user.click(screen.getByRole("button", { name: /send/i }));

    await waitFor(() => {
      expect(screen.getByText("Top urgent item: Okta SSO outage.")).toBeInTheDocument();
    });
  });
});
