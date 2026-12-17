"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Select } from "@/components/ui/select";
import { TICKET_STATUSES, type TicketStatus } from "@/types";

export function TicketStatusBar({
  ticketId,
  initialStatus,
}: {
  ticketId: string;
  initialStatus: TicketStatus;
}) {
  const router = useRouter();
  const [status, setStatus] = useState<TicketStatus>(initialStatus);
  const [saving, setSaving] = useState(false);

  const handleChange = async (nextStatus: TicketStatus) => {
    setStatus(nextStatus);
    setSaving(true);
    try {
      await fetch(`/api/tickets/${ticketId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      router.refresh();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex items-center gap-2">
      <label htmlFor="detail-status-select" className="text-xs font-medium text-muted-foreground">
        Workflow Status:
      </label>
      <Select
        id="detail-status-select"
        className="h-9 w-40"
        value={status}
        disabled={saving}
        onChange={(e) => handleChange(e.target.value as TicketStatus)}
      >
        {TICKET_STATUSES.map((item) => (
          <option key={item} value={item}>
            {item.replace("_", " ")}
          </option>
        ))}
      </Select>
    </div>
  );
}
