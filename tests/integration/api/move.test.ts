import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";

const { mockSession, mockPrisma } = vi.hoisted(() => ({
  mockSession: { user: { id: "user-1", email: "test@test.com", name: "Test" } },
  mockPrisma: {
    task: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
      update: vi.fn(),
    },
    $transaction: vi.fn((ops: unknown[]) => Promise.resolve(ops)),
  },
}));

vi.mock("@/modules/auth/lib/session", () => ({
  getSession: vi.fn(() => Promise.resolve(mockSession)),
}));
vi.mock("@/shared/lib/db", () => ({ prisma: mockPrisma }));

import { PATCH } from "@/app/api/tasks/[id]/move/route";
import { getSession } from "@/modules/auth/lib/session";

function makeRequest(body: unknown): NextRequest {
  return new NextRequest("http://localhost:3000/api/tasks/task-1/move", {
    method: "PATCH",
    body: JSON.stringify(body),
    headers: { "Content-Type": "application/json" },
  });
}

function makeParams(id: string) {
  return { params: Promise.resolve({ id }) };
}

const sampleTask = {
  id: "task-1",
  title: "Test Task",
  description: null,
  status: "TODO",
  position: 1000,
  createdAt: new Date(),
  updatedAt: new Date(),
  assignee: null,
};

describe("PATCH /api/tasks/:id/move", () => {
  beforeEach(() => vi.clearAllMocks());

  it("should move task to different column (cross-column move)", async () => {
    mockPrisma.task.findUnique.mockResolvedValue(sampleTask);
    mockPrisma.task.findMany.mockResolvedValue([]); // no neighbors
    mockPrisma.task.update.mockResolvedValue({
      ...sampleTask,
      status: "IN_PROGRESS",
      position: 2000,
    });

    const res = await PATCH(
      makeRequest({ status: "IN_PROGRESS", position: 2000 }),
      makeParams("task-1")
    );
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(body.status).toBe("IN_PROGRESS");
    expect(mockPrisma.task.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: "task-1" },
        data: { status: "IN_PROGRESS", position: 2000 },
      })
    );
  });

  it("should reorder within same column", async () => {
    mockPrisma.task.findUnique.mockResolvedValue(sampleTask);
    mockPrisma.task.findMany.mockResolvedValue([]); // no close neighbors
    mockPrisma.task.update.mockResolvedValue({
      ...sampleTask,
      position: 500,
    });

    const res = await PATCH(
      makeRequest({ status: "TODO", position: 500 }),
      makeParams("task-1")
    );

    expect(res.status).toBe(200);
    expect(mockPrisma.task.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: { status: "TODO", position: 500 },
      })
    );
  });

  it("should rebalance positions when gap is too small", async () => {
    mockPrisma.task.findUnique.mockResolvedValue(sampleTask);
    // Simulate a neighbor at a close position
    mockPrisma.task.findMany
      .mockResolvedValueOnce([{ id: "task-2", position: 1000 }]) // neighbors check
      .mockResolvedValueOnce([ // rebalance fetch
        { id: "task-2" },
        { id: "task-1" },
      ]);
    mockPrisma.task.update.mockResolvedValue({
      ...sampleTask,
      position: 1000,
    });

    const res = await PATCH(
      makeRequest({ status: "TODO", position: 1000 }),
      makeParams("task-1")
    );

    expect(res.status).toBe(200);
    // $transaction called for rebalancing
    expect(mockPrisma.$transaction).toHaveBeenCalled();
  });

  it("should return 404 when task not found", async () => {
    mockPrisma.task.findUnique.mockResolvedValue(null);

    const res = await PATCH(
      makeRequest({ status: "IN_PROGRESS", position: 1000 }),
      makeParams("nonexistent")
    );

    expect(res.status).toBe(404);
  });

  it("should return 400 for invalid status", async () => {
    const res = await PATCH(
      makeRequest({ status: "INVALID", position: 1000 }),
      makeParams("task-1")
    );

    expect(res.status).toBe(400);
  });

  it("should return 400 for negative position", async () => {
    const res = await PATCH(
      makeRequest({ status: "TODO", position: -1 }),
      makeParams("task-1")
    );

    expect(res.status).toBe(400);
  });

  it("should return 400 for missing fields", async () => {
    const res = await PATCH(makeRequest({}), makeParams("task-1"));

    expect(res.status).toBe(400);
  });

  it("should return 401 when not authenticated", async () => {
    vi.mocked(getSession).mockResolvedValueOnce({} as never);

    const res = await PATCH(
      makeRequest({ status: "IN_PROGRESS", position: 1000 }),
      makeParams("task-1")
    );

    expect(res.status).toBe(401);
  });
});
