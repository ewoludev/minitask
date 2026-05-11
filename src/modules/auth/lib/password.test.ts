import { describe, it, expect } from "vitest";
import { hashPassword, verifyPassword } from "./password";

describe("hashPassword", () => {
  it("should return a hash different from the input", async () => {
    const hash = await hashPassword("secret123");
    expect(hash).not.toBe("secret123");
  });

  it("should return a bcrypt hash", async () => {
    const hash = await hashPassword("secret123");
    expect(hash).toMatch(/^\$2[aby]\$/);
  });
});

describe("verifyPassword", () => {
  it("should return true for correct password", async () => {
    const hash = await hashPassword("correct-password");
    const result = await verifyPassword("correct-password", hash);
    expect(result).toBe(true);
  });

  it("should return false for wrong password", async () => {
    const hash = await hashPassword("correct-password");
    const result = await verifyPassword("wrong-password", hash);
    expect(result).toBe(false);
  });

  it("should return false for empty password", async () => {
    const hash = await hashPassword("correct-password");
    const result = await verifyPassword("", hash);
    expect(result).toBe(false);
  });
});
