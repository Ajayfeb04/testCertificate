import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { TicketTable } from "@/components/tickets/ticket-table";
import type { PaginatedTicketsResponse } from "@/types";

vi.mock("next/link", () => ({
  default: ({ children, href }: { children: React.ReactNode; href: string }) => (
    <a href={href}>{children}</a>
  ),
}));

const MOCK_RESPONSE: PaginatedTicketsResponse = {
  items: [
    {
      id: "ticket-1",
      title: "Charged twice on renewal",
      description: "Duplicate invoice charge reported by customer.",
      customerName: "Elena Rostova",
      customerEmail: "elena@northstar.io",
      status: "OPEN",
      priority: "URGENT",
      category: "BILLING",
      sentiment: "NEGATIVE",
      aiSummary: "Duplicate billing charge",
      aiDraftReply: null,
      userId: "user-1",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: "ticket-2",
      title: "Add Slack webhook notifications",
      description: "Requesting Slack alerts for urgent tickets.",
      customerName: "Priya Nair",
      customerEmail: "priya@verveops.com",
      status: "IN_PROGRESS",
      priority: "MEDIUM",
      category: "FEATURE",
      sentiment: "POSITIVE",
      aiSummary: null,
      aiDraftReply: null,
      userId: "user-1",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  ],
  total: 2,
  page: 1,
  pageSize: 8,
  totalPages: 1,
};

describe("TicketTable component", () => {
  beforeEach(() => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => MOCK_RESPONSE,
      })
    );
  });

  it("renders initial tickets, badges, and pagination summary", async () => {
    render(<TicketTable initialData={MOCK_RESPONSE} />);

    expect(screen.getByText("Charged twice on renewal")).toBeInTheDocument();
    expect(screen.getByText("Add Slack webhook notifications")).toBeInTheDocument();
    expect(screen.getByText("AI Triaged")).toBeInTheDocument();
    expect(screen.getByText(/Page 1 of 1/i)).toBeInTheDocument();
  });

  it("shows empty state when filtered query returns zero tickets", async () => {
    const user = userEvent.setup();
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          items: [],
          total: 0,
          page: 1,
          pageSize: 8,
          totalPages: 1,
        }),
      })
    );

    render(<TicketTable initialData={MOCK_RESPONSE} />);

    const searchInput = screen.getByLabelText("Search tickets");
    await user.type(searchInput, "nonexistent-xyz");

    await waitFor(() => {
      expect(screen.getByText("No matching tickets found")).toBeInTheDocument();
    });
  });
});
