import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-response";
import { hashPassword, setSessionCookie, signSessionToken } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { registerSchema } from "@/lib/validations/auth";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = registerSchema.parse(body);

    const existing = await prisma.user.findUnique({
      where: { email: parsed.email },
      select: { id: true },
    });

    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists" },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(parsed.password);
    const user = await prisma.user.create({
      data: {
        name: parsed.name,
        email: parsed.email,
        passwordHash,
        workspaceName: parsed.workspaceName || `${parsed.name.split(" ")[0]}'s Workspace`,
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

    const token = await signSessionToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });
    await setSessionCookie(token);

    return NextResponse.json({ user }, { status: 201 });
  } catch (error) {
    return handleApiError(error, "auth.register");
  }
}
