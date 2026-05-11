import { NextResponse } from "next/server";
import { getSession } from "@/modules/auth/lib/session";
import { prisma } from "@/shared/lib/db";

export async function GET(): Promise<NextResponse> {
  const session = await getSession();
  if (!session.user) {
    return NextResponse.json(
      { code: "UNAUTHORIZED", message: "Not authenticated" },
      { status: 401 }
    );
  }

  const users = await prisma.user.findMany({
    select: { id: true, name: true, email: true },
    orderBy: { name: "asc" },
  });

  return NextResponse.json(users, { status: 200 });
}
