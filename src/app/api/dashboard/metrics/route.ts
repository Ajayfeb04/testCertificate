import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-response";
import { requireAuth } from "@/lib/auth";
import { getUserDashboardMetrics } from "@/lib/tickets";

export async function GET() {
  try {
    const user = await requireAuth();
    const metrics = await getUserDashboardMetrics(user.id);
    return NextResponse.json(metrics);
  } catch (error) {
    return handleApiError(error, "dashboard.metrics");
  }
}
