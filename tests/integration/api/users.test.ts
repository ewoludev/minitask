import { describe, it, expect, vi, beforeEach } from "vitest";

const { mockSession, mockPrisma } = vi.hoisted(() => ({
  mockSession: { user: { id: "user-1", email: "test@test.com", name: "Test" } },
  mockPrisma: {
    user: {
      findMany: vi.fn(),
    },
  },
}));

vi.mock("@/modules/auth/lib/session", () => ({
  getSession: vi.fn(() => Promise.resolve(mockSession)),
}));
vi.mock("@/shared/lib/db", () => ({ prisma: mockPrisma }));

import { GET } from "@/app/api/users/route";
import { getSession } from "@/modules/auth/lib/session";

describe("GET /api/users", () => {
  beforeEach(() => vi.clearAllMocks());

  it("should return array of users with id, name, email", async () => {
    const users = [
      { id: "user-1", name: "Alice", email: "alice@test.com" },
      { id: "user-2", name: "Bob", email: "bob@test.com" },
    ];
    mockPrisma.user.findMany.mockResolvedValue(users);

    const res = await GET();
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(body).toHaveLength(2);
    expect(body[0]).toEqual({ id: "user-1", name: "Alice", email: "alice@test.com" });
    expect(body[1]).toEqual({ id: "user-2", name: "Bob", email: "bob@test.com" });
  });

  it("should order users by name ascending", async () => {
    mockPrisma.user.findMany.mockResolvedValue([]);

    await GET();

    expect(mockPrisma.user.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        orderBy: { name: "asc" },
      })
    );
  });

  it("should return 401 when not authenticated", async () => {
    vi.mocked(getSession).mockResolvedValueOnce({} as never);

    const res = await GET();
    expect(res.status).toBe(401);
  });

  it("should return empty array when no users exist", async () => {
    mockPrisma.user.findMany.mockResolvedValue([]);

    const res = await GET();
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(body).toEqual([]);
  });
});
