import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/modules/auth/lib/session";
import { getBoardData } from "@/modules/board/lib/queries";
import { prisma } from "@/shared/lib/db";
import { CreateTaskSchema } from "@/modules/task/lib/schemas";

export async function GET(): Promise<NextResponse> {
  const session = await getSession();
  if (!session.user) {
    return NextResponse.json(
      { code: "UNAUTHORIZED", message: "Not authenticated" },
      { status: 401 }
    );
  }

  const boardData = await getBoardData();
  return NextResponse.json(boardData, { status: 200 });
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  const session = await getSession();
  if (!session.user) {
    return NextResponse.json(
      { code: "UNAUTHORIZED", message: "Not authenticated" },
      { status: 401 }
    );
  }

  const body = await request.json().catch(() => null);
  if (!body) {
    return NextResponse.json(
      { code: "BAD_REQUEST", message: "Invalid JSON" },
      { status: 400 }
    );
  }

  const parsed = CreateTaskSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { code: "BAD_REQUEST", message: parsed.error.issues[0]?.message ?? "Validation failed" },
      { status: 400 }
    );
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
    include: {
      assignee: { select: { id: true, name: true, email: true } },
    },
  });

  return NextResponse.json(task, { status: 201 });
}
