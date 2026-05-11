"use server";

import { prisma } from "@/shared/lib/db";
import { UpdateTaskSchema } from "@/modules/task/lib/schemas";
import { getSession } from "@/modules/auth/lib/session";
import { revalidatePath } from "next/cache";

export interface UpdateTaskResult {
  error?: string;
}

export async function updateTask(
  id: string,
  data: Record<string, unknown>
): Promise<UpdateTaskResult> {
  const session = await getSession();
  if (!session.user) {
    return { error: "Not authenticated" };
  }

  const parsed = UpdateTaskSchema.safeParse(data);
  if (!parsed.success) {
    const firstError = parsed.error.issues[0]?.message ?? "Validation failed";
    return { error: firstError };
  }

  const existing = await prisma.task.findUnique({ where: { id } });
  if (!existing) {
    return { error: "Task not found" };
  }

  await prisma.task.update({
    where: { id },
    data: {
      ...(parsed.data.title !== undefined && { title: parsed.data.title }),
      ...(parsed.data.description !== undefined && {
        description: parsed.data.description,
      }),
      ...(parsed.data.assigneeId !== undefined && {
        assigneeId: parsed.data.assigneeId,
      }),
    },
  });

  revalidatePath("/");
  return {};
}
