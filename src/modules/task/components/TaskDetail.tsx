"use client";

import { useState, useEffect } from "react";
import { Modal } from "@/shared/components/Modal";
import { Button } from "@/shared/components/Button";
import { Input } from "@/shared/components/Input";
import { Textarea } from "@/shared/components/Textarea";
import { Badge } from "@/shared/components/Badge";
import { Avatar } from "@/shared/components/Avatar";
import { useToast } from "@/shared/components/Toast";

interface User {
  id: string;
  name: string;
  email: string;
}

interface Task {
  id: string;
  title: string;
  description: string | null;
  status: "TODO" | "IN_PROGRESS" | "DONE";
  position: number;
  assignee: User | null;
  createdAt: string;
  updatedAt: string;
}

interface TaskDetailProps {
  task: Task | null;
  onClose: () => void;
  onUpdated: () => void;
  onDeleted: () => void;
}

const statusBadgeVariant: Record<Task["status"], "todo" | "in_progress" | "done"> = {
  TODO: "todo",
  IN_PROGRESS: "in_progress",
  DONE: "done",
};

const statusLabel: Record<Task["status"], string> = {
  TODO: "To Do",
  IN_PROGRESS: "In Progress",
  DONE: "Done",
};

export function TaskDetail({
  task,
  onClose,
  onUpdated,
  onDeleted,
}: TaskDetailProps) {
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [assigneeId, setAssigneeId] = useState("");
  const [users, setUsers] = useState<User[]>([]);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const { showToast } = useToast();

  useEffect(() => {
    if (!task) return;
    setTitle(task.title);
    setDescription(task.description ?? "");
    setAssigneeId(task.assignee?.id ?? "");
    setEditing(false);
    setConfirmDelete(false);
  }, [task]);

  useEffect(() => {
    if (!task) return;
    fetch("/api/users")
      .then((r) => r.json())
      .then((data: User[]) => setUsers(data))
      .catch(() => {});
  }, [task]);

  if (!task) return null;

  async function handleSave() {
    if (!task) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/tasks/${task.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim() || null,
          assigneeId: assigneeId || null,
        }),
      });

      if (!res.ok) {
        showToast("Failed to update task", "error");
        return;
      }

      showToast("Task updated", "success");
      setEditing(false);
      onUpdated();
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!task) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/tasks/${task.id}`, { method: "DELETE" });
      if (!res.ok) {
        showToast("Failed to delete task", "error");
        return;
      }
      showToast("Task deleted", "success");
      onDeleted();
      onClose();
    } finally {
      setDeleting(false);
    }
  }

  return (
    <Modal open={!!task} onClose={onClose} title="Task Details">
      <div className="flex flex-col gap-4">
        {editing ? (
          <>
            <Input
              label="Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
            <Textarea
              label="Description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
            />
            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium text-gray-700">Assignee</label>
              <select
                value={assigneeId}
                onChange={(e) => setAssigneeId(e.target.value)}
                className="h-10 w-full rounded-lg border border-gray-200 px-3 text-sm text-gray-900 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20 transition-colors"
              >
                <option value="">Unassigned</option>
                {users.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex justify-end gap-2">
              <Button
                variant="ghost"
                onClick={() => {
                  setEditing(false);
                  setTitle(task.title);
                  setDescription(task.description ?? "");
                  setAssigneeId(task.assignee?.id ?? "");
                }}
              >
                Cancel
              </Button>
              <Button onClick={handleSave} loading={saving}>
                Save
              </Button>
            </div>
          </>
        ) : (
          <>
            <div>
              <h3 className="text-base font-semibold text-gray-900">{task.title}</h3>
              {task.description && (
                <p className="mt-2 text-sm text-gray-600 whitespace-pre-wrap">
                  {task.description}
                </p>
              )}
            </div>
            <div className="flex items-center gap-4 text-sm text-gray-500">
              <span>
                Status:{" "}
                <Badge variant={statusBadgeVariant[task.status]}>
                  {statusLabel[task.status]}
                </Badge>
              </span>
              {task.assignee && (
                <span className="flex items-center gap-1.5">
                  Assignee: <Avatar name={task.assignee.name} size="sm" />
                  <span>{task.assignee.name}</span>
                </span>
              )}
            </div>
            <p className="text-xs text-gray-400">
              Updated {new Date(task.updatedAt).toLocaleString()}
            </p>
            {confirmDelete ? (
              <div className="rounded-lg border border-red-200 bg-red-50 p-3">
                <p className="mb-3 text-sm text-red-700">
                  Delete this task? This cannot be undone.
                </p>
                <div className="flex gap-2">
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={handleDelete}
                    loading={deleting}
                  >
                    Delete
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setConfirmDelete(false)}
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            ) : (
              <div className="flex justify-between pt-2">
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => setConfirmDelete(true)}
                >
                  Delete
                </Button>
                <Button size="sm" onClick={() => setEditing(true)}>
                  Edit
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </Modal>
  );
}
