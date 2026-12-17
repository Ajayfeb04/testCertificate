"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { AI_TONES, type AiTone, type SessionUser } from "@/types";

export function SettingsForm({ user }: { user: SessionUser }) {
  const router = useRouter();
  const [name, setName] = useState(user.name);
  const [workspaceName, setWorkspaceName] = useState(user.workspaceName);
  const [aiTone, setAiTone] = useState<AiTone>((user.aiTone as AiTone) || "empathetic");
  const [saving, setSaving] = useState(false);
  const [savedMessage, setSavedMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSavedMessage(null);

    try {
      const response = await fetch("/api/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, workspaceName, aiTone }),
      });

      const payload = await response.json();
      if (!response.ok) {
        setError(payload.error || "Failed to update settings");
        return;
      }

      setSavedMessage("Workspace preferences saved.");
      router.refresh();
    } catch {
      setError("Network error while saving settings.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card className="max-w-2xl">
      <CardHeader>
        <CardTitle>Profile & AI Workspace Settings</CardTitle>
        <CardDescription>
          Customize your workspace identity and default Generative AI response tone.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div
              role="alert"
              className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-sm text-rose-600 dark:text-rose-300"
            >
              {error}
            </div>
          )}

          {savedMessage && (
            <div
              role="status"
              className="flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-700 dark:text-emerald-300"
            >
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              {savedMessage}
            </div>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="settings-email">Account Email</Label>
            <Input id="settings-email" value={user.email} disabled />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="settings-name">Full Name</Label>
            <Input
              id="settings-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              minLength={2}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="settings-workspace">Workspace Name</Label>
            <Input
              id="settings-workspace"
              value={workspaceName}
              onChange={(e) => setWorkspaceName(e.target.value)}
              required
              minLength={2}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="settings-tone">Default AI Reply Tone</Label>
            <Select
              id="settings-tone"
              value={aiTone}
              onChange={(e) => setAiTone(e.target.value as AiTone)}
            >
              {AI_TONES.map((tone) => (
                <option key={tone} value={tone}>
                  {tone.charAt(0).toUpperCase() + tone.slice(1)}
                </option>
              ))}
            </Select>
          </div>

          <div className="pt-2">
            <Button type="submit" disabled={saving}>
              {saving ? "Saving..." : "Save Settings"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
