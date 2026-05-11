"use server";

import { prisma } from "@/shared/lib/db";
import { MoveTaskSchema } from "@/modules/task/lib/schemas";
import { getSession } from "@/modules/auth/lib/session";
import { revalidatePath } from "next/cache";
import type { TaskStatus } from "@prisma/client";

const REBALANCE_THRESHOLD = 1;
const POSITION_GAP = 1000;

async function rebalancePositions(status: TaskStatus): Promise<void> {
  const tasks = await prisma.task.findMany({
    where: { status },
    orderBy: { position: "asc" },
    select: { id: true },
  });

  await prisma.$transaction(
    tasks.map((task, index) =>
      prisma.task.update({
        where: { id: task.id },
        data: { position: (index + 1) * POSITION_GAP },
      })
    )
  );
}

export interface MoveTaskResult {
  error?: string;
}

export async function moveTask(
  id: string,
  data: Record<string, unknown>
): Promise<MoveTaskResult> {
  const session = await getSession();
  if (!session.user) {
    return { error: "Not authenticated" };
  }

  const parsed = MoveTaskSchema.safeParse(data);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Validation failed" };
  }

  const { status, position } = parsed.data;

  const existing = await prisma.task.findUnique({ where: { id } });
  if (!existing) {
    return { error: "Task not found" };
  }

  // Check if gap is too small and rebalance if needed
  const neighbors = await prisma.task.findMany({
    where: {
      status,
      id: { not: id },
      position: {
        gte: position - REBALANCE_THRESHOLD,
        lte: position + REBALANCE_THRESHOLD,
      },
    },
  });

  if (neighbors.length > 0) {
    await rebalancePositions(status as TaskStatus);
  }

  await prisma.task.update({
    where: { id },
    data: { status: status as TaskStatus, position },
  });

  revalidatePath("/");
  return {};
}
