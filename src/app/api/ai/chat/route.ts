import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-response";
import { getActiveAiProvider, streamCopilotChat } from "@/lib/ai/client";
import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { serializeTicket } from "@/lib/tickets";
import { aiChatRequestSchema } from "@/lib/validations/ticket";
import type { AiTone } from "@/types";

export async function GET() {
  try {
    const user = await requireAuth();
    const messages = await prisma.aiMessage.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "asc" },
      take: 50,
    });

    return NextResponse.json({
      activeProvider: getActiveAiProvider(),
      messages: messages.map((m) => ({
        id: m.id,
        role: m.role as "user" | "assistant",
        content: m.content,
        provider: m.provider,
        createdAt: m.createdAt.toISOString(),
      })),
    });
  } catch (error) {
    return handleApiError(error, "ai.chat.get");
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireAuth();
    const body = await request.json();
    const parsed = aiChatRequestSchema.parse(body);

    await prisma.aiMessage.create({
      data: {
        userId: user.id,
        role: "user",
        content: parsed.message,
      },
    });

    const tickets = parsed.includeContext
      ? (
          await prisma.ticket.findMany({
            where: { userId: user.id },
            orderBy: { createdAt: "desc" },
            take: 20,
          })
        ).map(serializeTicket)
      : [];

    const { stream, provider } = await streamCopilotChat({
      workspaceName: user.workspaceName,
      tone: (user.aiTone || "empathetic") as AiTone,
      userMessage: parsed.message,
      tickets,
    });

    const encoder = new TextEncoder();
    let fullAssistantReply = "";

    const byteStream = new ReadableStream<Uint8Array>({
      async start(controller) {
        const reader = stream.getReader();
        try {
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            fullAssistantReply += value;
            controller.enqueue(encoder.encode(value));
          }
          if (fullAssistantReply.trim()) {
            await prisma.aiMessage.create({
              data: {
                userId: user.id,
                role: "assistant",
                content: fullAssistantReply,
                provider,
              },
            });
          }
          controller.close();
        } catch (err) {
          controller.error(err);
        }
      },
    });

    return new Response(byteStream, {
      status: 200,
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
        "X-AI-Provider": provider,
        "X-AI-Demo-Mode": String(provider === "demo"),
      },
    });
  } catch (error) {
    return handleApiError(error, "ai.chat.post");
  }
}

export async function DELETE() {
  try {
    const user = await requireAuth();
    await prisma.aiMessage.deleteMany({
      where: { userId: user.id },
    });
    return NextResponse.json({ cleared: true });
  } catch (error) {
    return handleApiError(error, "ai.chat.delete");
  }
}
