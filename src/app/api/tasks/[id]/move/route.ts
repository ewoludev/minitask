import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/modules/auth/lib/session";
import { prisma } from "@/shared/lib/db";
import { MoveTaskSchema } from "@/modules/task/lib/schemas";
import type { TaskStatus } from "@prisma/client";

interface RouteParams {
  params: Promise<{ id: string }>;
}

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

export async function PATCH(
  request: NextRequest,
  { params }: RouteParams
): Promise<NextResponse> {
  const session = await getSession();
  if (!session.user) {
    return NextResponse.json(
      { code: "UNAUTHORIZED", message: "Not authenticated" },
      { status: 401 }
    );
  }

  const { id } = await params;

  const body = await request.json().catch(() => null);
  if (!body) {
    return NextResponse.json(
      { code: "BAD_REQUEST", message: "Invalid JSON" },
      { status: 400 }
    );
  }

  const parsed = MoveTaskSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { code: "BAD_REQUEST", message: parsed.error.issues[0]?.message ?? "Validation failed" },
      { status: 400 }
    );
  }

  const existing = await prisma.task.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json(
      { code: "NOT_FOUND", message: "Task not found" },
      { status: 404 }
    );
  }

  const { status, position } = parsed.data;

  // Rebalance if positions are too close
  const neighbors = await prisma.task.findMany({
    where: {
      status: status as TaskStatus,
      id: { not: id },
      position: { gte: position - 1, lte: position + 1 },
    },
  });

  if (neighbors.length > 0) {
    await rebalancePositions(status as TaskStatus);
  }

  const task = await prisma.task.update({
    where: { id },
    data: { status: status as TaskStatus, position },
    include: { assignee: { select: { id: true, name: true, email: true } } },
  });

  return NextResponse.json(task, { status: 200 });
}
