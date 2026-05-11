"use server";

import { prisma } from "@/shared/lib/db";
import { CreateTaskSchema } from "@/modules/task/lib/schemas";
import { getSession } from "@/modules/auth/lib/session";
import { revalidatePath } from "next/cache";
import type { Task } from "@prisma/client";

export interface CreateTaskResult {
  task?: Task;
  error?: string;
}

export async function createTask(
  formData: FormData | Record<string, unknown>
): Promise<CreateTaskResult> {
  const session = await getSession();
  if (!session.user) {
    return { error: "Not authenticated" };
  }

  const raw =
    formData instanceof FormData
      ? {
          title: formData.get("title"),
          description: formData.get("description") || null,
          assigneeId: formData.get("assigneeId") || null,
        }
      : formData;

  const parsed = CreateTaskSchema.safeParse(raw);
  if (!parsed.success) {
    const firstError = parsed.error.issues[0]?.message ?? "Validation failed";
    return { error: firstError };
  }

  const maxPositionResult = await prisma.task.aggregate({
    where: { status: "TODO" },
    _max: { position: true },
  });

  const nextPosition = (maxPositionResult._max.position ?? 0) + 1000;

  const task = await prisma.task.create({
    data: {
      title: parsed.data.title,
      description: parsed.data.description ?? null,
      assigneeId: parsed.data.assigneeId ?? null,
      status: "TODO",
      position: nextPosition,
    },
  });

  revalidatePath("/");
  return { task };
}
