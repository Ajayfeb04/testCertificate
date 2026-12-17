import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getActiveAiProvider } from "@/lib/ai/client";

export async function GET() {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return NextResponse.json({
      status: "ok",
      database: "connected",
      aiProvider: getActiveAiProvider(),
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("[API:health]", error);
    return NextResponse.json(
      { status: "error", database: "disconnected" },
      { status: 503 }
    );
  }
}
