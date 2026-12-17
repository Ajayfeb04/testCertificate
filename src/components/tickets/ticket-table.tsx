"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Edit3,
  Inbox,
  Plus,
  Search,
  Sparkles,
  Trash2,
} from "lucide-react";
import {
  CategoryBadge,
  PriorityBadge,
  SentimentBadge,
  StatusBadge,
} from "@/components/tickets/ticket-badges";
import { TicketFormModal } from "@/components/tickets/ticket-form-modal";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useDebounce } from "@/hooks/use-debounce";
import { formatRelativeTime } from "@/lib/utils";
import {
  TICKET_PRIORITIES,
  TICKET_SENTIMENTS,
  TICKET_STATUSES,
  type PaginatedTicketsResponse,
  type TicketDTO,
} from "@/types";

interface TicketTableProps {
  initialData: PaginatedTicketsResponse;
}

interface QueryState {
  search: string;
  statusFilter: string;
  priorityFilter: string;
  sentimentFilter: string;
  sortBy: "createdAt" | "priority" | "status" | "title";
  sortOrder: "asc" | "desc";
  page: number;
}

export function TicketTable({ initialData }: TicketTableProps) {
  const [data, setData] = useState<PaginatedTicketsResponse>(initialData);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 250);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [priorityFilter, setPriorityFilter] = useState("ALL");
  const [sentimentFilter, setSentimentFilter] = useState("ALL");
  const [sortBy, setSortBy] = useState<"createdAt" | "priority" | "status" | "title">("createdAt");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTicket, setEditingTicket] = useState<TicketDTO | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const isFirstMount = useRef(true);

  const loadTickets = useCallback(
    async (query: QueryState) => {
      setLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams({
          search: query.search,
          status: query.statusFilter,
          priority: query.priorityFilter,
          sentiment: query.sentimentFilter,
          sortBy: query.sortBy,
          sortOrder: query.sortOrder,
          page: String(query.page),
          pageSize: String(initialData.pageSize),
        });

        const response = await fetch(`/api/tickets?${params.toString()}`);
        const payload = await response.json();
        if (!response.ok) {
          setError(payload.error || "Unable to load tickets.");
          return;
        }
        setData(payload);
      } catch {
        setError("Network error while loading tickets.");
      } finally {
        setLoading(false);
      }
    },
    [initialData.pageSize]
  );

  useEffect(() => {
    if (isFirstMount.current) {
      isFirstMount.current = false;
      return;
    }

    const controller = new AbortController();
    const params = new URLSearchParams({
      search: debouncedSearch,
      status: statusFilter,
      priority: priorityFilter,
      sentiment: sentimentFilter,
      sortBy,
      sortOrder,
      page: String(page),
      pageSize: String(initialData.pageSize),
    });

    fetch(`/api/tickets?${params.toString()}`, { signal: controller.signal })
      .then(async (response) => {
        const payload = await response.json();
        if (!response.ok) {
          setError(payload.error || "Unable to load tickets.");
          return;
        }
        setError(null);
        setData(payload);
      })
      .catch((err) => {
        if (err instanceof Error && err.name === "AbortError") return;
        setError("Network error while loading tickets.");
      });

    return () => controller.abort();
  }, [
    debouncedSearch,
    statusFilter,
    priorityFilter,
    sentimentFilter,
    sortBy,
    sortOrder,
    page,
    initialData.pageSize,
  ]);

  const currentQuery = (): QueryState => ({
    search,
    statusFilter,
    priorityFilter,
    sentimentFilter,
    sortBy,
    sortOrder,
    page,
  });

  const toggleSort = (column: "createdAt" | "priority" | "status" | "title") => {
    if (sortBy === column) {
      setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortBy(column);
      setSortOrder("asc");
    }
    setPage(1);
  };

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    setError(null);
    try {
      const response = await fetch(`/api/tickets/${id}`, { method: "DELETE" });
      if (!response.ok) {
        const payload = await response.json().catch(() => ({}));
        setError(payload.error || "Failed to delete ticket");
        return;
      }
      await loadTickets(currentQuery());
    } catch {
      setError("Failed to delete ticket");
    } finally {
      setDeletingId(null);
    }
  };

  const handleResetFilters = () => {
    setSearch("");
    setStatusFilter("ALL");
    setPriorityFilter("ALL");
    setSentimentFilter("ALL");
    setPage(1);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Support Tickets</h1>
          <p className="text-sm text-muted-foreground">
            Search, filter, sort, and triage customer requests with AI assistance.
          </p>
        </div>
        <Button
          onClick={() => {
            setEditingTicket(null);
            setModalOpen(true);
          }}
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          New Ticket
        </Button>
      </div>

      <Card>
        <CardContent className="p-4">
          <div className="grid gap-3 md:grid-cols-12">
            <div className="relative md:col-span-5">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                aria-label="Search tickets"
                placeholder="Search title, description, or customer..."
                className="pl-9"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
              />
            </div>

            <div className="md:col-span-2">
              <Select
                aria-label="Filter by status"
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setPage(1);
                }}
              >
                <option value="ALL">All Statuses</option>
                {TICKET_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status.replace("_", " ")}
                  </option>
                ))}
              </Select>
            </div>

            <div className="md:col-span-2">
              <Select
                aria-label="Filter by priority"
                value={priorityFilter}
                onChange={(e) => {
                  setPriorityFilter(e.target.value);
                  setPage(1);
                }}
              >
                <option value="ALL">All Priorities</option>
                {TICKET_PRIORITIES.map((priority) => (
                  <option key={priority} value={priority}>
                    {priority}
                  </option>
                ))}
              </Select>
            </div>

            <div className="md:col-span-3 flex gap-2">
              <Select
                aria-label="Filter by sentiment"
                value={sentimentFilter}
                onChange={(e) => {
                  setSentimentFilter(e.target.value);
                  setPage(1);
                }}
              >
                <option value="ALL">All Sentiments</option>
                {TICKET_SENTIMENTS.map((sentiment) => (
                  <option key={sentiment} value={sentiment}>
                    {sentiment}
                  </option>
                ))}
              </Select>

              {(search ||
                statusFilter !== "ALL" ||
                priorityFilter !== "ALL" ||
                sentimentFilter !== "ALL") && (
                <Button variant="outline" size="sm" className="h-10 shrink-0" onClick={handleResetFilters}>
                  Reset
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-600 dark:text-rose-300"
        >
          {error}
        </div>
      )}

      <Card>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border bg-muted/50 text-xs uppercase text-muted-foreground">
              <tr>
                <th className="px-4 py-3 font-medium">
                  <button
                    type="button"
                    onClick={() => toggleSort("title")}
                    className="inline-flex items-center gap-1 hover:text-foreground cursor-pointer"
                  >
                    Ticket <ArrowUpDown className="h-3.5 w-3.5" />
                  </button>
                </th>
                <th className="px-4 py-3 font-medium">
                  <button
                    type="button"
                    onClick={() => toggleSort("status")}
                    className="inline-flex items-center gap-1 hover:text-foreground cursor-pointer"
                  >
                    Status <ArrowUpDown className="h-3.5 w-3.5" />
                  </button>
                </th>
                <th className="px-4 py-3 font-medium">
                  <button
                    type="button"
                    onClick={() => toggleSort("priority")}
                    className="inline-flex items-center gap-1 hover:text-foreground cursor-pointer"
                  >
                    Priority <ArrowUpDown className="h-3.5 w-3.5" />
                  </button>
                </th>
                <th className="hidden px-4 py-3 font-medium md:table-cell">Sentiment</th>
                <th className="hidden px-4 py-3 font-medium lg:table-cell">
                  <button
                    type="button"
                    onClick={() => toggleSort("createdAt")}
                    className="inline-flex items-center gap-1 hover:text-foreground cursor-pointer"
                  >
                    Created <ArrowUpDown className="h-3.5 w-3.5" />
                  </button>
                </th>
                <th className="px-4 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {loading ? (
                Array.from({ length: 4 }).map((_, idx) => (
                  <tr key={idx}>
                    <td colSpan={6} className="px-4 py-4">
                      <Skeleton className="h-6 w-full" />
                    </td>
                  </tr>
                ))
              ) : data.items.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center">
                    <div className="mx-auto flex max-w-sm flex-col items-center">
                      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
                        <Inbox className="h-6 w-6" aria-hidden="true" />
                      </div>
                      <p className="font-semibold">No matching tickets found</p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        Try clearing your filters or create a new ticket to get started.
                      </p>
                      <Button
                        variant="outline"
                        size="sm"
                        className="mt-4"
                        onClick={handleResetFilters}
                      >
                        Clear filters
                      </Button>
                    </div>
                  </td>
                </tr>
              ) : (
                data.items.map((ticket) => (
                  <tr key={ticket.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-4 py-3.5">
                      <Link
                        href={`/tickets/${ticket.id}`}
                        className="font-medium text-foreground hover:text-primary hover:underline"
                      >
                        {ticket.title}
                      </Link>
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                        <span>{ticket.customerName}</span>
                        <span>•</span>
                        <CategoryBadge category={ticket.category} />
                        {ticket.aiSummary && (
                          <span className="inline-flex items-center gap-1 text-primary">
                            <Sparkles className="h-3 w-3" aria-hidden="true" /> AI Triaged
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={ticket.status} />
                    </td>
                    <td className="px-4 py-3.5">
                      <PriorityBadge priority={ticket.priority} />
                    </td>
                    <td className="hidden px-4 py-3.5 md:table-cell">
                      <SentimentBadge sentiment={ticket.sentiment} />
                    </td>
                    <td className="hidden px-4 py-3.5 text-xs text-muted-foreground lg:table-cell">
                      {formatRelativeTime(ticket.createdAt)}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex items-center justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={`Edit ${ticket.title}`}
                          onClick={() => {
                            setEditingTicket(ticket);
                            setModalOpen(true);
                          }}
                        >
                          <Edit3 className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={`Delete ${ticket.title}`}
                          disabled={deletingId === ticket.id}
                          onClick={() => handleDelete(ticket.id)}
                        >
                          <Trash2 className="h-4 w-4 text-rose-500" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col items-center justify-between gap-3 border-t border-border px-4 py-3 text-xs text-muted-foreground sm:flex-row">
          <p>
            Showing <span className="font-medium text-foreground">{data.items.length}</span> of{" "}
            <span className="font-medium text-foreground">{data.total}</span> tickets (Page{" "}
            {data.page} of {data.totalPages})
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={data.page <= 1 || loading}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              <ChevronLeft className="h-4 w-4" />
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={data.page >= data.totalPages || loading}
              onClick={() => setPage((p) => Math.min(data.totalPages, p + 1))}
            >
              Next
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </Card>

      <TicketFormModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        initialTicket={editingTicket}
        onSaved={() => {
          loadTickets(currentQuery());
        }}
      />
    </div>
  );
}
