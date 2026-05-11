import { prisma } from "@/shared/lib/db";
import type { TaskStatus } from "@prisma/client";

export interface TaskWithAssignee {
  id: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  position: number;
  createdAt: Date;
  updatedAt: Date;
  assignee: {
    id: string;
    name: string;
    email: string;
  } | null;
}

export interface BoardData {
  columns: {
    TODO: TaskWithAssignee[];
    IN_PROGRESS: TaskWithAssignee[];
    DONE: TaskWithAssignee[];
  };
}

export async function getBoardData(): Promise<BoardData> {
  const tasks = await prisma.task.findMany({
    include: {
      assignee: {
        select: { id: true, name: true, email: true },
      },
    },
    orderBy: { position: "asc" },
  });

  const columns: BoardData["columns"] = {
    TODO: [],
    IN_PROGRESS: [],
    DONE: [],
  };

  for (const task of tasks) {
    columns[task.status].push(task);
  }

  return { columns };
}
