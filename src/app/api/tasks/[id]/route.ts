import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/modules/auth/lib/session";
import { prisma } from "@/shared/lib/db";
import { UpdateTaskSchema } from "@/modules/task/lib/schemas";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(
  _request: NextRequest,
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

  const task = await prisma.task.findUnique({
    where: { id },
    include: { assignee: { select: { id: true, name: true, email: true } } },
  });

  if (!task) {
    return NextResponse.json(
      { code: "NOT_FOUND", message: "Task not found" },
      { status: 404 }
    );
  }

  return NextResponse.json(task, { status: 200 });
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

  const parsed = UpdateTaskSchema.safeParse(body);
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

  const task = await prisma.task.update({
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
    include: { assignee: { select: { id: true, name: true, email: true } } },
  });

  return NextResponse.json(task, { status: 200 });
}

export async function DELETE(
  _request: NextRequest,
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

  const existing = await prisma.task.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json(
      { code: "NOT_FOUND", message: "Task not found" },
      { status: 404 }
    );
  }

  await prisma.task.delete({ where: { id } });
  return new NextResponse(null, { status: 204 });
}
