"use client";

import React, { useEffect, useRef, useState } from "react";
import { Bot, Send, Sparkles, Trash2, User } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { AiChatMessageDTO } from "@/types";

const QUICK_PROMPTS = [
  "Summarize urgent and high-priority tickets right now",
  "Give me a customer sentiment overview across open tickets",
  "What top 3 actions should our support team take today?",
];

interface AiChatWindowProps {
  initialMessages: AiChatMessageDTO[];
  activeProvider: string;
}

export function AiChatWindow({ initialMessages, activeProvider }: AiChatWindowProps) {
  const [messages, setMessages] = useState<AiChatMessageDTO[]>(initialMessages);
  const [input, setInput] = useState("");
  const [includeContext, setIncludeContext] = useState(true);
  const [streaming, setStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [provider, setProvider] = useState(activeProvider);
  const bottomRef = useRef<HTMLDivElement>(null);
  const idCounterRef = useRef(0);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function handleSendPrompt(promptText: string) {
    const trimmed = promptText.trim();
    if (!trimmed || streaming) return;

    setError(null);
    setInput("");
    setStreaming(true);

    idCounterRef.current += 1;
    const seq = idCounterRef.current;
    const timestamp = new Date().toISOString();
    const userMsg: AiChatMessageDTO = {
      id: `user-${seq}`,
      role: "user",
      content: trimmed,
      createdAt: timestamp,
    };

    const assistantId = `assistant-${seq}`;
    const placeholderAssistant: AiChatMessageDTO = {
      id: assistantId,
      role: "assistant",
      content: "",
      createdAt: timestamp,
    };

    setMessages((prev) => [...prev, userMsg, placeholderAssistant]);

    try {
      const response = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: trimmed, includeContext }),
      });

      const headerProvider = response.headers.get("X-AI-Provider");
      if (headerProvider) {
        setProvider(headerProvider);
      }

      if (!response.ok || !response.body) {
        const payload = await response.json().catch(() => ({}));
        throw new Error(payload.error || "AI Copilot request failed");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunkText = decoder.decode(value, { stream: true });
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === assistantId ? { ...msg, content: msg.content + chunkText } : msg
          )
        );
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to stream AI response");
      setMessages((prev) => prev.filter((msg) => msg.id !== assistantId));
    } finally {
      setStreaming(false);
    }
  }

  async function handleClear() {
    setError(null);
    try {
      await fetch("/api/ai/chat", { method: "DELETE" });
      setMessages([]);
    } catch {
      setError("Failed to clear conversation history.");
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <Bot className="h-6 w-6 text-primary" aria-hidden="true" />
            AI Support Copilot
          </h1>
          <p className="text-sm text-muted-foreground">
            Ask questions about live support tickets, spot trends, and generate action plans.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant={provider === "demo" ? "warning" : "success"}>
            {provider === "demo" ? "Demo Fallback Mode" : `${provider.toUpperCase()} Connected`}
          </Badge>
          <Button
            variant="outline"
            size="sm"
            onClick={handleClear}
            disabled={streaming || messages.length === 0}
          >
            <Trash2 className="h-4 w-4" />
            Clear Chat
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {QUICK_PROMPTS.map((prompt) => (
          <Button
            key={prompt}
            type="button"
            variant="secondary"
            size="sm"
            disabled={streaming}
            onClick={() => handleSendPrompt(prompt)}
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            {prompt}
          </Button>
        ))}
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-600 dark:text-rose-300"
        >
          {error}
        </div>
      )}

      <Card className="flex h-[540px] flex-col">
        <CardHeader className="border-b border-border py-3.5">
          <div className="flex items-center justify-between gap-2">
            <CardTitle className="text-sm font-medium">Conversation Stream</CardTitle>
            <label className="inline-flex items-center gap-2 text-xs text-muted-foreground cursor-pointer">
              <input
                type="checkbox"
                checked={includeContext}
                onChange={(e) => setIncludeContext(e.target.checked)}
                className="rounded border-border"
              />
              Include live ticket context
            </label>
          </div>
        </CardHeader>

        <CardContent className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center px-4">
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Bot className="h-6 w-6" aria-hidden="true" />
              </div>
              <p className="font-semibold">Start a conversation with PulseDesk AI</p>
              <p className="mt-1 max-w-md text-xs text-muted-foreground">
                Choose a quick prompt above or type your own question below to stream insights from
                your workspace tickets.
              </p>
            </div>
          ) : (
            messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-3 ${msg.role === "user" ? "justify-end" : "justify-start"}`}
              >
                {msg.role === "assistant" && (
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Bot className="h-4 w-4" aria-hidden="true" />
                  </div>
                )}

                <div
                  className={`max-w-[82%] rounded-xl px-4 py-3 text-sm whitespace-pre-wrap leading-relaxed ${
                    msg.role === "user"
                      ? "bg-primary text-primary-foreground"
                      : "border border-border bg-muted/40 text-foreground"
                  }`}
                >
                  {msg.content || (
                    <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                      <span className="h-2 w-2 animate-pulse rounded-full bg-primary" />
                      Streaming response...
                    </span>
                  )}
                </div>

                {msg.role === "user" && (
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-muted text-foreground">
                    <User className="h-4 w-4" aria-hidden="true" />
                  </div>
                )}
              </div>
            ))
          )}
          <div ref={bottomRef} />
        </CardContent>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendPrompt(input);
          }}
          className="border-t border-border p-3 flex gap-2"
        >
          <Input
            aria-label="Message AI Copilot"
            placeholder="Ask AI Copilot about tickets, blockers, or draft strategies..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={streaming}
          />
          <Button type="submit" disabled={streaming || !input.trim()}>
            <Send className="h-4 w-4" aria-hidden="true" />
            <span className="sr-only sm:not-sr-only">Send</span>
          </Button>
        </form>
      </Card>
    </div>
  );
}
