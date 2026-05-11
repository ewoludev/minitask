"use client";

import { useState, useTransition } from "react";
import {
  DndContext,
  DragEndEvent,
  DragOverEvent,
  DragOverlay,
  DragStartEvent,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  closestCorners,
} from "@dnd-kit/core";
import { arrayMove } from "@dnd-kit/sortable";
import { Column } from "./Column";
import { TaskCardOverlay } from "./TaskCard";
import { TaskForm } from "@/modules/task/components/TaskForm";
import { TaskDetail } from "@/modules/task/components/TaskDetail";
import type { BoardData, TaskWithAssignee } from "@/modules/board/lib/queries";

type TaskStatus = "TODO" | "IN_PROGRESS" | "DONE";

const COLUMN_CONFIG: {
  id: TaskStatus;
  title: string;
  color: string;
}[] = [
  { id: "TODO", title: "To Do", color: "#6366F1" },
  { id: "IN_PROGRESS", title: "In Progress", color: "#F59E0B" },
  { id: "DONE", title: "Done", color: "#22C55E" },
];

interface BoardProps {
  initialData: BoardData;
}

type Columns = BoardData["columns"];

function getTaskById(columns: Columns, id: string): TaskWithAssignee | null {
  for (const col of Object.values(columns)) {
    const task = col.find((t) => t.id === id);
    if (task) return task;
  }
  return null;
}

function getTaskStatus(columns: Columns, id: string): TaskStatus | null {
  for (const [status, col] of Object.entries(columns)) {
    if (col.find((t) => t.id === id)) return status as TaskStatus;
  }
  return null;
}

const POSITION_GAP = 1000;

function computePosition(tasks: TaskWithAssignee[], overIndex: number): number {
  const prev = tasks[overIndex - 1]?.position ?? 0;
  const next = tasks[overIndex + 1]?.position ?? (tasks[overIndex]?.position ?? 0) + POSITION_GAP * 2;
  return Math.floor((prev + next) / 2);
}

export function Board({ initialData }: BoardProps) {
  const [data, setData] = useState<BoardData>(initialData);
  const [activeTask, setActiveTask] = useState<TaskWithAssignee | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [detailTask, setDetailTask] = useState<TaskWithAssignee | null>(null);
  const [formStatus, setFormStatus] = useState<TaskStatus>("TODO");
  const [, startTransition] = useTransition();

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 200, tolerance: 5 },
    })
  );

  function handleDragStart(event: DragStartEvent) {
    const task = getTaskById(data.columns, String(event.active.id));
    setActiveTask(task);
  }

  function handleDragOver(event: DragOverEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const activeStatus = getTaskStatus(data.columns, String(active.id));
    if (!activeStatus) return;

    // over could be a column id or a task id
    const overStatus = (COLUMN_CONFIG.find((c) => c.id === over.id)?.id ??
      getTaskStatus(data.columns, String(over.id))) as TaskStatus | null;

    if (!overStatus || activeStatus === overStatus) return;

    setData((prev) => {
      const sourceCol = [...prev.columns[activeStatus]];
      const destCol = [...prev.columns[overStatus]];
      const taskIdx = sourceCol.findIndex((t) => t.id === active.id);
      if (taskIdx === -1) return prev;

      const [movedTask] = sourceCol.splice(taskIdx, 1);
      const updatedTask = { ...movedTask, status: overStatus as TaskWithAssignee["status"] };
      destCol.push(updatedTask);

      return {
        columns: {
          ...prev.columns,
          [activeStatus]: sourceCol,
          [overStatus]: destCol,
        },
      };
    });
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    setActiveTask(null);

    if (!over) return;

    const activeStatus = getTaskStatus(data.columns, String(active.id));
    if (!activeStatus) return;

    const overStatus = (COLUMN_CONFIG.find((c) => c.id === over.id)?.id ??
      getTaskStatus(data.columns, String(over.id))) as TaskStatus | null;

    if (!overStatus) return;

    const persistStatus = overStatus;
    let persistPosition = POSITION_GAP;

    setData((prev) => {
      const col = [...prev.columns[overStatus]];
      const oldIdx = col.findIndex((t) => t.id === active.id);
      const newIdx = col.findIndex((t) => t.id === over.id);

      let reordered = col;
      if (oldIdx !== -1 && newIdx !== -1 && oldIdx !== newIdx) {
        reordered = arrayMove(col, oldIdx, newIdx);
      }

      const insertIdx = reordered.findIndex((t) => t.id === active.id);
      const newPosition =
        insertIdx !== -1 ? computePosition(reordered, insertIdx) : POSITION_GAP;

      persistPosition = newPosition;

      const updatedCol = reordered.map((t) =>
        t.id === active.id
          ? { ...t, status: overStatus as TaskWithAssignee["status"], position: newPosition }
          : t
      );

      return {
        columns: {
          ...prev.columns,
          [overStatus]: updatedCol,
        },
      };
    });

    // Persist after state update (outside setData to avoid calling startTransition during render)
    startTransition(async () => {
      await fetch(`/api/tasks/${active.id}/move`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: persistStatus, position: persistPosition }),
      });
    });
  }

  function refreshBoard() {
    fetch("/api/tasks")
      .then((r) => r.json())
      .then((d: BoardData) => setData(d))
      .catch(() => {});
  }

  function handleTaskClick(taskId: string) {
    const task = getTaskById(data.columns, taskId);
    setDetailTask(task);
  }

  function openTaskForm(status: TaskStatus) {
    setFormStatus(status);
    setFormOpen(true);
  }

  return (
    <>
      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
      >
        <div className="flex gap-6 overflow-x-auto pb-4">
          {COLUMN_CONFIG.map(({ id, title, color }) => (
            <Column
              key={id}
              id={id}
              title={title}
              tasks={data.columns[id]}
              accentColor={color}
              onTaskClick={handleTaskClick}
              onAddTask={() => openTaskForm(id)}
            />
          ))}
        </div>

        <DragOverlay>
          {activeTask ? <TaskCardOverlay task={activeTask} /> : null}
        </DragOverlay>
      </DndContext>

      <TaskForm
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onCreated={refreshBoard}
        defaultStatus={formStatus}
      />

      <TaskDetail
        task={
          detailTask
            ? {
                ...detailTask,
                createdAt: detailTask.createdAt.toString(),
                updatedAt: detailTask.updatedAt.toString(),
              }
            : null
        }
        onClose={() => setDetailTask(null)}
        onUpdated={refreshBoard}
        onDeleted={() => setDetailTask(null)}
      />
    </>
  );
}
