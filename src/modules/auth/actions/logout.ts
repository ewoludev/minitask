"use server";

import { getSession } from "@/modules/auth/lib/session";
import { redirect } from "next/navigation";

export async function logout(): Promise<void> {
  const session = await getSession();
  session.destroy();
  redirect("/login");
}
