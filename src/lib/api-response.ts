import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { AiProviderError } from "@/lib/ai/client";
import { AuthError } from "@/lib/auth";

/**
 * Converts route handler errors into consistent JSON HTTP responses.
 */
export function handleApiError(error: unknown, context: string): NextResponse {
  if (error instanceof AuthError) {
    return NextResponse.json({ error: error.message }, { status: error.status });
  }

  if (error instanceof AiProviderError) {
    return NextResponse.json({ error: error.message }, { status: error.status });
  }

  if (error instanceof ZodError) {
    const firstIssue = error.issues[0];
    return NextResponse.json(
      {
        error: firstIssue?.message || "Invalid request payload",
        issues: error.issues.map((issue) => ({
          path: issue.path.join("."),
          message: issue.message,
        })),
      },
      { status: 400 }
    );
  }

  console.error(`[API:${context}]`, error);
  return NextResponse.json(
    { error: "An unexpected server error occurred. Please try again." },
    { status: 500 }
  );
}
