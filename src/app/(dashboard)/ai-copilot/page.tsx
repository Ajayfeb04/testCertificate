import { AiChatWindow } from "@/components/ai/ai-chat-window";
import { getActiveAiProvider } from "@/lib/ai/client";
import { requirePageSession } from "@/lib/auth";
import { prisma } from "@/lib/db";

export const metadata = {
  title: "AI Copilot",
};

export default async function AiCopilotPage() {
  const user = await requirePageSession();
  const messages = await prisma.aiMessage.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "asc" },
    take: 50,
  });

  const serialized = messages.map((m) => ({
    id: m.id,
    role: m.role as "user" | "assistant",
    content: m.content,
    provider: m.provider,
    createdAt: m.createdAt.toISOString(),
  }));

  return (
    <AiChatWindow initialMessages={serialized} activeProvider={getActiveAiProvider()} />
  );
}
