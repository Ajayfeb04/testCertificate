import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-response";
import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { updateProfileSchema } from "@/lib/validations/auth";

export async function GET() {
  try {
    const user = await requireAuth();
    return NextResponse.json({ user });
  } catch (error) {
    return handleApiError(error, "auth.me.get");
  }
}

export async function PATCH(request: Request) {
  try {
    const sessionUser = await requireAuth();
    const body = await request.json();
    const parsed = updateProfileSchema.parse(body);

    const updated = await prisma.user.update({
      where: { id: sessionUser.id },
      data: {
        name: parsed.name,
        workspaceName: parsed.workspaceName,
        aiTone: parsed.aiTone,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        workspaceName: true,
        aiTone: true,
      },
    });

    return NextResponse.json({ user: updated });
  } catch (error) {
    return handleApiError(error, "auth.me.patch");
  }
}
