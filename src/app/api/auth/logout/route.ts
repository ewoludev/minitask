import { NextResponse } from "next/server";
import { getSession } from "@/modules/auth/lib/session";

export async function POST(): Promise<NextResponse> {
  const session = await getSession();
  session.destroy();
  return NextResponse.json({ ok: true }, { status: 200 });
}
