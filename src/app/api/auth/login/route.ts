import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/shared/lib/db";
import { verifyPassword } from "@/modules/auth/lib/password";
import { getSession } from "@/modules/auth/lib/session";
import { z } from "zod";

const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export async function POST(request: NextRequest): Promise<NextResponse> {
  const body = await request.json().catch(() => null);
  if (!body) {
    return NextResponse.json(
      { code: "BAD_REQUEST", message: "Invalid JSON" },
      { status: 400 }
    );
  }

  const parsed = LoginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { code: "BAD_REQUEST", message: "Invalid email or password format" },
      { status: 400 }
    );
  }

  const { email, password } = parsed.data;

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    return NextResponse.json(
      { code: "UNAUTHORIZED", message: "Invalid email or password" },
      { status: 401 }
    );
  }

  const valid = await verifyPassword(password, user.passwordHash);
  if (!valid) {
    return NextResponse.json(
      { code: "UNAUTHORIZED", message: "Invalid email or password" },
      { status: 401 }
    );
  }

  const session = await getSession();
  session.user = { id: user.id, email: user.email, name: user.name };
  await session.save();

  return NextResponse.json(
    { id: user.id, email: user.email, name: user.name },
    { status: 200 }
  );
}
