"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  TICKET_CATEGORIES,
  TICKET_PRIORITIES,
  TICKET_SENTIMENTS,
  TICKET_STATUSES,
  type TicketCategory,
  type TicketDTO,
  type TicketPriority,
  type TicketSentiment,
  type TicketStatus,
} from "@/types";

interface TicketFormModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialTicket?: TicketDTO | null;
  onSaved: (ticket: TicketDTO) => void;
}

function TicketFormInner({
  initialTicket,
  onOpenChange,
  onSaved,
}: {
  initialTicket?: TicketDTO | null;
  onOpenChange: (open: boolean) => void;
  onSaved: (ticket: TicketDTO) => void;
}) {
  const isEditing = Boolean(initialTicket);

  const [title, setTitle] = useState(initialTicket?.title ?? "");
  const [description, setDescription] = useState(initialTicket?.description ?? "");
  const [customerName, setCustomerName] = useState(initialTicket?.customerName ?? "");
  const [customerEmail, setCustomerEmail] = useState(initialTicket?.customerEmail ?? "");
  const [status, setStatus] = useState<TicketStatus>(initialTicket?.status ?? "OPEN");
  const [priority, setPriority] = useState<TicketPriority>(initialTicket?.priority ?? "MEDIUM");
  const [category, setCategory] = useState<TicketCategory>(initialTicket?.category ?? "GENERAL");
  const [sentiment, setSentiment] = useState<TicketSentiment>(initialTicket?.sentiment ?? "NEUTRAL");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const endpoint = isEditing ? `/api/tickets/${initialTicket!.id}` : "/api/tickets";
      const method = isEditing ? "PATCH" : "POST";
      const response = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description,
          customerName,
          customerEmail,
          status,
          priority,
          category,
          sentiment,
        }),
      });

      const payload = await response.json();
      if (!response.ok) {
        setError(payload.error || "Failed to save ticket");
        return;
      }

      onSaved(payload.ticket);
      onOpenChange(false);
    } catch {
      setError("Network error while saving ticket. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mt-4 space-y-4">
      {error && (
        <div
          role="alert"
          className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-sm text-rose-600 dark:text-rose-300"
        >
          {error}
        </div>
      )}

      <div className="space-y-1.5">
        <Label htmlFor="ticket-title">Subject</Label>
        <Input
          id="ticket-title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g., Cannot export Q4 analytics CSV"
          required
          minLength={4}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="customer-name">Customer Name</Label>
          <Input
            id="customer-name"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            placeholder="Jane Doe"
            required
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="customer-email">Customer Email</Label>
          <Input
            id="customer-email"
            type="email"
            value={customerEmail}
            onChange={(e) => setCustomerEmail(e.target.value)}
            placeholder="jane@company.com"
            required
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="ticket-description">Description</Label>
        <Textarea
          id="ticket-description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Describe the customer issue, reproduction steps, or feedback..."
          rows={4}
          required
          minLength={10}
        />
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="ticket-status">Status</Label>
          <Select
            id="ticket-status"
            value={status}
            onChange={(e) => setStatus(e.target.value as TicketStatus)}
          >
            {TICKET_STATUSES.map((item) => (
              <option key={item} value={item}>
                {item.replace("_", " ")}
              </option>
            ))}
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="ticket-priority">Priority</Label>
          <Select
            id="ticket-priority"
            value={priority}
            onChange={(e) => setPriority(e.target.value as TicketPriority)}
          >
            {TICKET_PRIORITIES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="ticket-category">Category</Label>
          <Select
            id="ticket-category"
            value={category}
            onChange={(e) => setCategory(e.target.value as TicketCategory)}
          >
            {TICKET_CATEGORIES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="ticket-sentiment">Sentiment</Label>
          <Select
            id="ticket-sentiment"
            value={sentiment}
            onChange={(e) => setSentiment(e.target.value as TicketSentiment)}
          >
            {TICKET_SENTIMENTS.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </Select>
        </div>
      </div>

      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
          Cancel
        </Button>
        <Button type="submit" disabled={submitting}>
          {submitting ? "Saving..." : isEditing ? "Save Changes" : "Create Ticket"}
        </Button>
      </div>
    </form>
  );
}

export function TicketFormModal({
  open,
  onOpenChange,
  initialTicket,
  onSaved,
}: TicketFormModalProps) {
  const isEditing = Boolean(initialTicket);
  const formKey = initialTicket?.id ?? (open ? "create-open" : "create-closed");

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Edit Support Ticket" : "Create Support Ticket"}</DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Update ticket details, workflow status, or priority classification."
              : "Log a new customer support request or product feedback item."}
          </DialogDescription>
        </DialogHeader>

        <TicketFormInner
          key={formKey}
          initialTicket={initialTicket}
          onOpenChange={onOpenChange}
          onSaved={onSaved}
        />
      </DialogContent>
    </Dialog>
  );
}
