"use server";

import { prisma } from "@/shared/lib/db";
import { getSession } from "@/modules/auth/lib/session";
import { revalidatePath } from "next/cache";

export interface DeleteTaskResult {
  error?: string;
}

export async function deleteTask(id: string): Promise<DeleteTaskResult> {
  const session = await getSession();
  if (!session.user) {
    return { error: "Not authenticated" };
  }

  const existing = await prisma.task.findUnique({ where: { id } });
  if (!existing) {
    return { error: "Task not found" };
  }

  await prisma.task.delete({ where: { id } });
  revalidatePath("/");
  return {};
}
