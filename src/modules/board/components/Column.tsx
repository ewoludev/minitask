"use client";

import { useDroppable } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { TaskCard } from "./TaskCard";

interface Task {
  id: string;
  title: string;
  assignee: { id: string; name: string; email: string } | null;
}

interface ColumnProps {
  id: string;
  title: string;
  tasks: Task[];
  accentColor: string;
  onTaskClick: (taskId: string) => void;
  onAddTask: () => void;
}

export function Column({
  id,
  title,
  tasks,
  accentColor,
  onTaskClick,
  onAddTask,
}: ColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id });

  return (
    <div className="flex flex-col w-full min-w-[280px] max-w-[340px] flex-shrink-0">
      {/* Column header */}
      <div className="mb-3 flex items-center justify-between px-1">
        <div className="flex items-center gap-2">
          <span
            className="h-2.5 w-2.5 rounded-full"
            style={{ backgroundColor: accentColor }}
          />
          <h2 className="text-sm font-semibold text-gray-700">{title}</h2>
          <span className="rounded-full bg-gray-100 px-1.5 py-0.5 text-xs font-medium text-gray-500">
            {tasks.length}
          </span>
        </div>
        <button
          onClick={onAddTask}
          className="flex h-6 w-6 items-center justify-center rounded-md text-gray-400 hover:bg-gray-100 hover:text-violet-600 transition-colors"
          aria-label={`Add task to ${title}`}
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
        </button>
      </div>

      {/* Drop zone */}
      <div
        ref={setNodeRef}
        className={[
          "flex flex-col gap-2 rounded-xl p-3 min-h-[120px] transition-colors duration-100",
          isOver ? "bg-violet-50 ring-2 ring-violet-200" : "bg-[#F3F4F6]",
        ].join(" ")}
      >
        <SortableContext
          items={tasks.map((t) => t.id)}
          strategy={verticalListSortingStrategy}
        >
          {tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onClick={() => onTaskClick(task.id)}
            />
          ))}
        </SortableContext>
        {tasks.length === 0 && (
          <p className="text-center text-xs text-gray-400 py-4">No tasks</p>
        )}
      </div>
    </div>
  );
}
