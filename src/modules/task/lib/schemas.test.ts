import { describe, it, expect } from "vitest";
import { CreateTaskSchema, UpdateTaskSchema, MoveTaskSchema } from "./schemas";

describe("CreateTaskSchema", () => {
  it("should accept valid task with title only", () => {
    const result = CreateTaskSchema.safeParse({ title: "My task" });
    expect(result.success).toBe(true);
  });

  it("should accept task with all fields", () => {
    const result = CreateTaskSchema.safeParse({
      title: "My task",
      description: "Some description",
      assigneeId: "550e8400-e29b-41d4-a716-446655440000",
    });
    expect(result.success).toBe(true);
  });

  it("should reject empty title", () => {
    const result = CreateTaskSchema.safeParse({ title: "" });
    expect(result.success).toBe(false);
  });

  it("should reject title longer than 255 characters", () => {
    const result = CreateTaskSchema.safeParse({ title: "a".repeat(256) });
    expect(result.success).toBe(false);
  });

  it("should reject missing title", () => {
    const result = CreateTaskSchema.safeParse({});
    expect(result.success).toBe(false);
  });

  it("should accept null description", () => {
    const result = CreateTaskSchema.safeParse({ title: "Task", description: null });
    expect(result.success).toBe(true);
  });
});

describe("UpdateTaskSchema", () => {
  it("should accept partial update with only title", () => {
    const result = UpdateTaskSchema.safeParse({ title: "Updated" });
    expect(result.success).toBe(true);
  });

  it("should accept empty object (all fields optional)", () => {
    const result = UpdateTaskSchema.safeParse({});
    expect(result.success).toBe(true);
  });

  it("should reject empty string title", () => {
    const result = UpdateTaskSchema.safeParse({ title: "" });
    expect(result.success).toBe(false);
  });
});

describe("MoveTaskSchema", () => {
  it("should accept valid move request", () => {
    const result = MoveTaskSchema.safeParse({ status: "IN_PROGRESS", position: 1000 });
    expect(result.success).toBe(true);
  });

  it("should reject invalid status", () => {
    const result = MoveTaskSchema.safeParse({ status: "INVALID", position: 0 });
    expect(result.success).toBe(false);
  });

  it("should reject negative position", () => {
    const result = MoveTaskSchema.safeParse({ status: "TODO", position: -1 });
    expect(result.success).toBe(false);
  });
});
