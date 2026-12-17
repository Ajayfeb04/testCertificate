"use client";

import React, { useState } from "react";
import { Check, Copy, Sparkles } from "lucide-react";
import {
  CategoryBadge,
  PriorityBadge,
  SentimentBadge,
} from "@/components/tickets/ticket-badges";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { AI_TONES, type AiTone, type TicketDTO } from "@/types";

export function AiTriagePanel({
  ticket,
  defaultTone,
}: {
  ticket: TicketDTO;
  defaultTone: AiTone;
}) {
  const [currentTicket, setCurrentTicket] = useState<TicketDTO>(ticket);
  const [tone, setTone] = useState<AiTone>(defaultTone);
  const [draftReply, setDraftReply] = useState(ticket.aiDraftReply ?? "");
  const [loading, setLoading] = useState(false);
  const [savingDraft, setSavingDraft] = useState(false);
  const [copied, setCopied] = useState(false);
  const [providerLabel, setProviderLabel] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleRunTriage = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/ai/triage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ticketId: currentTicket.id, tone }),
      });

      const payload = await response.json();
      if (!response.ok) {
        setError(payload.error || "Failed to run AI triage");
        return;
      }

      setCurrentTicket(payload.ticket);
      setDraftReply(payload.triage.draftReply);
      setProviderLabel(
        payload.triage.isDemoMode
          ? "Demo AI Fallback"
          : `${payload.triage.provider.toUpperCase()} Live AI`
      );
    } catch {
      setError("Network error while running AI triage.");
    } finally {
      setLoading(false);
    }
  };

  const handleSaveDraft = async () => {
    setSavingDraft(true);
    setError(null);
    try {
      const response = await fetch(`/api/tickets/${currentTicket.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ aiDraftReply: draftReply }),
      });
      if (!response.ok) {
        const payload = await response.json().catch(() => ({}));
        setError(payload.error || "Could not save draft reply");
        return;
      }
      const payload = await response.json();
      setCurrentTicket(payload.ticket);
    } catch {
      setError("Network error while saving draft.");
    } finally {
      setSavingDraft(false);
    }
  };

  const handleCopy = async () => {
    if (!draftReply) return;
    await navigator.clipboard.writeText(draftReply);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <Card className="border-primary/25">
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-primary" aria-hidden="true" />
              AI Triage & Draft Reply
            </CardTitle>
            <CardDescription>
              Auto-classify urgency, sentiment, and draft a tailored customer response.
            </CardDescription>
          </div>
          {providerLabel && (
            <span className="rounded-full bg-secondary px-2.5 py-1 text-xs font-medium text-secondary-foreground">
              {providerLabel}
            </span>
          )}
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {error && (
          <div
            role="alert"
            className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-sm text-rose-600 dark:text-rose-300"
          >
            {error}
          </div>
        )}

        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="flex-1 space-y-1.5">
            <Label htmlFor="triage-tone">Reply Tone</Label>
            <Select
              id="triage-tone"
              value={tone}
              onChange={(e) => setTone(e.target.value as AiTone)}
            >
              {AI_TONES.map((item) => (
                <option key={item} value={item}>
                  {item.charAt(0).toUpperCase() + item.slice(1)}
                </option>
              ))}
            </Select>
          </div>
          <Button onClick={handleRunTriage} disabled={loading}>
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            {loading ? "Analyzing Ticket..." : "Run AI Triage"}
          </Button>
        </div>

        <div className="rounded-lg border border-border bg-muted/40 p-3.5 space-y-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-muted-foreground">Classification:</span>
            <PriorityBadge priority={currentTicket.priority} />
            <CategoryBadge category={currentTicket.category} />
            <SentimentBadge sentiment={currentTicket.sentiment} />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              AI Summary
            </p>
            <p className="mt-1 text-sm">
              {currentTicket.aiSummary ||
                "No AI summary generated yet. Click 'Run AI Triage' above to analyze."}
            </p>
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <Label htmlFor="ai-draft-reply">Suggested Customer Reply</Label>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleCopy}
              disabled={!draftReply}
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-500" /> Copied
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" /> Copy Reply
                </>
              )}
            </Button>
          </div>
          <Textarea
            id="ai-draft-reply"
            rows={7}
            value={draftReply}
            onChange={(e) => setDraftReply(e.target.value)}
            placeholder="Run AI Triage to generate an editable customer reply draft..."
          />
          <div className="flex justify-end pt-1">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleSaveDraft}
              disabled={savingDraft || !draftReply}
            >
              {savingDraft ? "Saving..." : "Save Draft"}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
