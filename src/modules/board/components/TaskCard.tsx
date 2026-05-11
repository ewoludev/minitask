"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Avatar } from "@/shared/components/Avatar";

interface TaskCardData {
  id: string;
  title: string;
  assignee: { id: string; name: string; email: string } | null;
}

interface TaskCardProps {
  task: TaskCardData;
  onClick: () => void;
}

export function TaskCard({ task, onClick }: TaskCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onClick={onClick}
      className={[
        "group rounded-xl bg-white px-4 py-3 shadow-sm border border-gray-100",
        "cursor-pointer hover:shadow-md hover:border-violet-100 transition-all duration-100",
        isDragging ? "opacity-40" : "",
      ].join(" ")}
    >
      <p className="text-sm font-medium text-gray-900 leading-snug line-clamp-2">
        {task.title}
      </p>
      {task.assignee && (
        <div className="mt-2 flex items-center gap-1.5">
          <Avatar name={task.assignee.name} size="sm" />
          <span className="text-xs text-gray-500">{task.assignee.name}</span>
        </div>
      )}
    </div>
  );
}

export function TaskCardOverlay({ task }: { task: TaskCardData }) {
  return (
    <div
      className="rounded-xl bg-white px-4 py-3 border border-violet-200 cursor-grabbing"
      style={{
        boxShadow:
          "0 16px 32px rgba(124,58,237,0.15), 0 4px 8px rgba(0,0,0,0.08)",
      }}
    >
      <p className="text-sm font-medium text-gray-900 leading-snug">
        {task.title}
      </p>
      {task.assignee && (
        <div className="mt-2 flex items-center gap-1.5">
          <Avatar name={task.assignee.name} size="sm" />
          <span className="text-xs text-gray-500">{task.assignee.name}</span>
        </div>
      )}
    </div>
  );
}
