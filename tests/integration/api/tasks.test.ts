import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";

const { mockSession, mockPrisma } = vi.hoisted(() => ({
  mockSession: { user: { id: "user-1", email: "test@test.com", name: "Test" } },
  mockPrisma: {
    task: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
      aggregate: vi.fn(),
    },
  },
}));

vi.mock("@/modules/auth/lib/session", () => ({
  getSession: vi.fn(() => Promise.resolve(mockSession)),
}));
vi.mock("@/shared/lib/db", () => ({ prisma: mockPrisma }));

import { GET, POST } from "@/app/api/tasks/route";
import {
  GET as GET_BY_ID,
  PATCH,
  DELETE,
} from "@/app/api/tasks/[id]/route";
import { getSession } from "@/modules/auth/lib/session";

function makeRequest(method: string, body?: unknown): NextRequest {
  if (body) {
    return new NextRequest("http://localhost:3000/api/tasks", {
      method,
      body: JSON.stringify(body),
      headers: { "Content-Type": "application/json" },
    });
  }
  return new NextRequest("http://localhost:3000/api/tasks", { method });
}

function makeParams(id: string) {
  return { params: Promise.resolve({ id }) };
}

const sampleTask = {
  id: "task-1",
  title: "Test Task",
  description: "desc",
  status: "TODO",
  position: 1000,
  createdAt: new Date(),
  updatedAt: new Date(),
  assignee: null,
};

describe("GET /api/tasks", () => {
  beforeEach(() => vi.clearAllMocks());

  it("should return board data grouped by status", async () => {
    mockPrisma.task.findMany.mockResolvedValue([
      { ...sampleTask, status: "TODO" },
      { ...sampleTask, id: "task-2", status: "IN_PROGRESS" },
      { ...sampleTask, id: "task-3", status: "DONE" },
    ]);

    const res = await GET();
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(body.columns).toHaveProperty("TODO");
    expect(body.columns).toHaveProperty("IN_PROGRESS");
    expect(body.columns).toHaveProperty("DONE");
    expect(body.columns.TODO).toHaveLength(1);
    expect(body.columns.IN_PROGRESS).toHaveLength(1);
    expect(body.columns.DONE).toHaveLength(1);
  });

  it("should include assignee info in tasks", async () => {
    mockPrisma.task.findMany.mockResolvedValue([
      {
        ...sampleTask,
        assignee: { id: "user-1", name: "Test", email: "test@test.com" },
      },
    ]);

    const res = await GET();
    const body = await res.json();

    expect(body.columns.TODO[0].assignee).toEqual({
      id: "user-1",
      name: "Test",
      email: "test@test.com",
    });
  });

  it("should return 401 when not authenticated", async () => {
    vi.mocked(getSession).mockResolvedValueOnce({} as never);

    const res = await GET();
    expect(res.status).toBe(401);
  });
});

describe("POST /api/tasks", () => {
  beforeEach(() => vi.clearAllMocks());

  it("should create task and return 201", async () => {
    mockPrisma.task.aggregate.mockResolvedValue({ _max: { position: 1000 } });
    mockPrisma.task.create.mockResolvedValue({ ...sampleTask, position: 2000 });

    const res = await POST(makeRequest("POST", { title: "New Task" }));
    const body = await res.json();

    expect(res.status).toBe(201);
    expect(body.title).toBe("Test Task");
    expect(mockPrisma.task.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ title: "New Task", status: "TODO", position: 2000 }),
      })
    );
  });

  it("should return 400 when title is missing", async () => {
    const res = await POST(makeRequest("POST", {}));
    expect(res.status).toBe(400);
  });

  it("should return 400 for invalid JSON", async () => {
    const req = new NextRequest("http://localhost:3000/api/tasks", {
      method: "POST",
      body: "not json",
    });
    const res = await POST(req);
    expect(res.status).toBe(400);
  });

  it("should return 401 when not authenticated", async () => {
    vi.mocked(getSession).mockResolvedValueOnce({} as never);

    const res = await POST(makeRequest("POST", { title: "Test" }));
    expect(res.status).toBe(401);
  });
});

describe("GET /api/tasks/:id", () => {
  beforeEach(() => vi.clearAllMocks());

  it("should return task by id", async () => {
    mockPrisma.task.findUnique.mockResolvedValue(sampleTask);

    const res = await GET_BY_ID(makeRequest("GET"), makeParams("task-1"));
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(body.id).toBe("task-1");
    expect(body.title).toBe("Test Task");
  });

  it("should return 404 when task not found", async () => {
    mockPrisma.task.findUnique.mockResolvedValue(null);

    const res = await GET_BY_ID(makeRequest("GET"), makeParams("nonexistent"));
    expect(res.status).toBe(404);
  });
});

describe("PATCH /api/tasks/:id", () => {
  beforeEach(() => vi.clearAllMocks());

  it("should update task and return 200", async () => {
    mockPrisma.task.findUnique.mockResolvedValue(sampleTask);
    mockPrisma.task.update.mockResolvedValue({ ...sampleTask, title: "Updated" });

    const res = await PATCH(
      makeRequest("PATCH", { title: "Updated" }),
      makeParams("task-1")
    );
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(body.title).toBe("Updated");
  });

  it("should return 404 when task not found", async () => {
    mockPrisma.task.findUnique.mockResolvedValue(null);

    const res = await PATCH(
      makeRequest("PATCH", { title: "Updated" }),
      makeParams("nonexistent")
    );
    expect(res.status).toBe(404);
  });

  it("should return 400 for invalid update data", async () => {
    const res = await PATCH(
      makeRequest("PATCH", { title: "" }),
      makeParams("task-1")
    );
    expect(res.status).toBe(400);
  });
});

describe("DELETE /api/tasks/:id", () => {
  beforeEach(() => vi.clearAllMocks());

  it("should delete task and return 204", async () => {
    mockPrisma.task.findUnique.mockResolvedValue(sampleTask);
    mockPrisma.task.delete.mockResolvedValue(sampleTask);

    const res = await DELETE(makeRequest("DELETE"), makeParams("task-1"));
    expect(res.status).toBe(204);
  });

  it("should return 404 when task not found", async () => {
    mockPrisma.task.findUnique.mockResolvedValue(null);

    const res = await DELETE(makeRequest("DELETE"), makeParams("nonexistent"));
    expect(res.status).toBe(404);
  });

  it("should return 401 when not authenticated", async () => {
    vi.mocked(getSession).mockResolvedValueOnce({} as never);

    const res = await DELETE(makeRequest("DELETE"), makeParams("task-1"));
    expect(res.status).toBe(401);
  });
});
