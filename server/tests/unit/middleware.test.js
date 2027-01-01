import { describe, expect, it, vi } from "vitest";
import { allow, adminOnly, staffOnly } from "../../middleware/authMiddleware.js";
import { errorHandler } from "../../middleware/errorMiddleware.js";
import { checkId, isUnsafe } from "../../middleware/inputMiddleware.js";

const fakeResponse = () => {
  const res = { headersSent: false };
  res.status = vi.fn(() => res);
  res.json = vi.fn(() => res);
  return res;
};

describe("roles", () => {
  it.each([
    ["adminOnly", "admin", true, adminOnly],
    ["adminOnly", "staff", false, adminOnly],
    ["adminOnly", "customer", false, adminOnly],
    ["staffOnly", "admin", true, staffOnly],
    ["staffOnly", "staff", true, staffOnly],
    ["staffOnly", "customer", false, staffOnly],
    ["allow(customer)", undefined, false, allow("customer")],
  ])("%s with the role %s: %s", (_, role, allowed, check) => {
    const res = fakeResponse();
    const next = vi.fn();
    check({ user: role && { role } }, res, next);
    expect(next).toHaveBeenCalledTimes(allowed ? 1 : 0);
    if (!allowed) expect(res.status).toHaveBeenCalledWith(403);
  });
});

describe("isUnsafe", () => {
  it.each([
    ["ordinary text", { name: "Lamp", price: 5, tags: ["a"], none: null }, false],
    ["a price in dollars", { text: "costs $5" }, false],
    ["a database command", { email: { $gt: "" } }, true],
    ["a command inside a list", { items: [{ a: { $where: "1" } }] }, true],
    ["a NUL character", { email: "a\0b" }, true],
    ["a NUL character in a name", { "a\0b": 1 }, true],
  ])("checks %s", (_, value, unsafe) => {
    expect(isUnsafe(value)).toBe(unsafe);
  });

  it("refuses data nested too deeply", () => {
    let value = "end";
    for (let i = 0; i < 20; i++) value = { value };
    expect(isUnsafe(value)).toBe(true);
  });
});

describe("checkId", () => {
  it("answers 404 for an id that can't exist", () => {
    const res = fakeResponse();
    const next = vi.fn();
    checkId({}, res, next, "not-an-id");
    expect(res.status).toHaveBeenCalledWith(404);
    expect(next).not.toHaveBeenCalled();
    checkId({}, res, next, "a".repeat(24));
    expect(next).toHaveBeenCalledOnce();
  });
});

describe("errorHandler", () => {
  it("hides the details of unexpected errors", () => {
    const res = fakeResponse();
    const log = { error: vi.fn() };
    errorHandler(new Error("secret host db.internal"), { log }, res, vi.fn());
    expect(res.status).toHaveBeenCalledWith(500);
    expect(JSON.stringify(res.json.mock.calls)).not.toContain("secret");
    expect(log.error).toHaveBeenCalledOnce();
  });

  it("explains mistakes in the request", () => {
    const res = fakeResponse();
    const error = Object.assign(new Error("x"), {
      status: 400,
      type: "entity.parse.failed",
    });
    errorHandler(error, {}, res, vi.fn());
    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ message: "Invalid JSON" });
  });

  it("leaves an answer that has already started", () => {
    const next = vi.fn();
    const error = new Error("late");
    errorHandler(error, {}, { headersSent: true }, next);
    expect(next).toHaveBeenCalledWith(error);
  });
});
