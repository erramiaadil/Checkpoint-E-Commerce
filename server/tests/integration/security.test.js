import { describe, expect, it, vi } from "vitest";
import request from "supertest";
import mongoose from "mongoose";
import { createApp } from "../../app.js";
import AuditLog from "../../models/AuditLog.js";
import { addProduct, api, placeOrder, signIn, useDatabase } from "./helpers.js";

useDatabase("security");

// Every protected address, and who may use it. 401 and 403 mean refused.
const ID = "f".repeat(24);
const everyone = ["customer", "staff", "admin"];
const staff = ["staff", "admin"];
const admin = ["admin"];
const ADDRESSES = [
  ["get", "/api/auth/profile", everyone],
  ["get", "/api/orders/myorders", everyone],
  ["post", "/api/orders", everyone],
  ["post", `/api/products/${ID}/reviews`, everyone],
  ["get", "/api/admin/stats", staff],
  ["get", "/api/orders", staff],
  ["put", `/api/orders/${ID}/status`, staff],
  ["put", `/api/products/${ID}/stock`, staff],
  ["get", "/api/admin/sales?range=week", admin],
  ["get", "/api/audit", admin],
  ["get", "/api/users", admin],
  ["put", `/api/users/${ID}/role`, admin],
  ["delete", `/api/users/${ID}`, admin],
  ["get", "/api/reviews", admin],
  ["post", "/api/products", admin],
  ["put", `/api/products/${ID}`, admin],
  ["delete", `/api/products/${ID}`, admin],
  ["post", "/api/images", admin],
];

describe("who can do what", () => {
  it.each(
    ADDRESSES.flatMap(([method, path, allowed]) =>
      ["visitor", ...everyone].map((role) => [
        role,
        allowed.includes(role) ? "may use" : "is refused",
        method.toUpperCase(),
        path,
      ]),
    ),
  )("a %s %s %s %s", async (role, verdict, method, path) => {
    const call = api()[method.toLowerCase()](path);
    if (role !== "visitor") call.set("Authorization", (await signIn(role)).auth);
    const { status } = await call;
    if (verdict === "may use") expect([401, 403]).not.toContain(status);
    else expect(status).toBe(role === "visitor" ? 401 : 403);
  });

  it("hides the sales from staff", async () => {
    const read = async (role) =>
      (await api().get("/api/admin/stats").set("Authorization", (await signIn(role)).auth)).body;
    expect(await read("staff")).not.toHaveProperty("totalSales");
    expect(await read("admin")).toHaveProperty("totalSales", 0);
  });
});

describe("protection", () => {
  it("sends protective headers and doesn't name its software", async () => {
    const { headers } = await api().get("/api/health");
    expect(headers["content-security-policy"]).toBeTruthy();
    expect(headers["x-content-type-options"]).toBe("nosniff");
    expect(headers["x-frame-options"]).toBe("SAMEORIGIN");
    expect(headers["x-powered-by"]).toBeUndefined();
  });

  it("only lets the shop's own site read answers", async () => {
    const from = async (origin) =>
      (await api().get("/api/health").set("Origin", origin)).headers["access-control-allow-origin"];
    expect(await from("http://localhost:5173")).toBe("http://localhost:5173");
    expect(await from("https://evil.example")).toBeUndefined();
  });

  it("refuses NUL characters, broken JSON and very large requests", async () => {
    const send = (body) =>
      api().post("/api/auth/login").set("Content-Type", "application/json").send(body);
    expect((await send('{"email":"a\\u0000b","password":"x"}')).status).toBe(400);
    expect((await send("{broken")).status).toBe(400);
    expect((await send(JSON.stringify({ email: "x".repeat(200_000) }))).status).toBe(413);
  });
});

describe("the audit log", () => {
  it("can be searched, and has no route to change it", async () => {
    const { auth } = await signIn("admin", "Ada");
    await placeOrder(auth, await addProduct());
    const read = async (query) =>
      (await api().get(`/api/audit?${query}`).set("Authorization", auth)).body;
    expect((await read("action=order.placed")).items[0]).toMatchObject({
      label: "Order placed",
      actor: { name: "Ada", role: "admin" },
    });
    expect((await read("search=ada")).total).toBe(2);
    expect((await read("search=nobody")).total).toBe(0);
    for (const method of ["post", "put", "delete"]) {
      expect((await api()[method]("/api/audit").set("Authorization", auth)).status).toBe(404);
    }
  });

  it("never breaks the action it records", async () => {
    const { auth } = await signIn();
    const product = await addProduct();
    const create = vi.spyOn(AuditLog, "create").mockRejectedValue(new Error("full"));
    expect((await placeOrder(auth, product)).status).toBe(201);
    create.mockRestore();
  });
});

describe("sales", () => {
  it("add up, without cancelled orders", async () => {
    const { auth } = await signIn("admin");
    const product = await addProduct({ price: 20, stock: 9 });
    await placeOrder(auth, product, 2);
    const { body: second } = await placeOrder(auth, product, 1);
    await api().put(`/api/orders/${second._id}/status`).set("Authorization", auth).send({ status: "cancelled" });
    for (const [range, periods] of [["week", 7], ["month", 30], ["year", 12]]) {
      const { body } = await api().get(`/api/admin/sales?range=${range}`).set("Authorization", auth);
      expect(body).toMatchObject({ sales: 40, orders: 1 });
      expect(body.periods).toHaveLength(periods);
      expect(body.bestSellers[0]).toMatchObject({ name: "Test lamp", units: 2 });
    }
    const wrong = await api().get("/api/admin/sales?range=constructor").set("Authorization", auth);
    expect(wrong.status).toBe(400);
  });
});

describe("monitoring", () => {
  it("measures requests by route, not by address", async () => {
    const app = createApp();
    await request(app).get(`/api/products/${ID}`);
    await request(app).get("/wp-login.php");
    const { text } = await request(app).get("/metrics");
    expect(text).toContain('route="/api/products/:id"');
    expect(text).toContain('route="unknown"');
    expect(text).not.toContain("wp-login");
    expect(text).toContain("shop_orders_placed_total");
  });

  it("says when the database is down, while the server stays up", async () => {
    expect((await api().get("/api/ready")).status).toBe(200);
    const state = vi.spyOn(mongoose.connection, "readyState", "get").mockReturnValue(0);
    const ready = await api().get("/api/ready");
    expect([ready.status, ready.body.status]).toEqual([503, "database unavailable"]);
    expect((await api().get("/api/health")).status).toBe(200);
    const products = await api().get("/api/products");
    expect(products.status).toBe(503);
    expect(products.headers["retry-after"]).toBe("10");
    state.mockRestore();
  });
});
