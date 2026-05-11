import { NextResponse } from "next/server";
import { getSession } from "@/modules/auth/lib/session";

export async function GET(): Promise<NextResponse> {
  const session = await getSession();

  if (!session.user) {
    return NextResponse.json(
      { code: "UNAUTHORIZED", message: "Not authenticated" },
      { status: 401 }
    );
  }

  return NextResponse.json(session.user, { status: 200 });
}
