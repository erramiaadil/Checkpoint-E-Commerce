import { describe, expect, it, vi } from "vitest";
import AuditLog from "../../models/AuditLog.js";
import Order from "../../models/Order.js";
import { ADDRESS, addProduct, api, countOrders, placeOrder, signIn, stockOf, useDatabase } from "./helpers.js";

useDatabase("orders");

const moveTo = (auth, order, status) =>
  api()
    .put(`/api/orders/${order._id}/status`)
    .set("Authorization", auth)
    .send({ status });

describe("placing an order", () => {
  it("uses the shop's price, not the visitor's", async () => {
    const { auth } = await signIn();
    const product = await addProduct({ price: 19.99, stock: 5 });
    const { status, body } = await api()
      .post("/api/orders")
      .set("Authorization", auth)
      .send({
        orderItems: [{ _id: String(product._id), qty: 3, price: 0.01 }],
        shippingAddress: ADDRESS,
        paymentMethod: "Cash on delivery",
        totalPrice: 0.03,
        status: "delivered",
      });
    expect(status).toBe(201);
    expect(body).toMatchObject({ totalPrice: 59.97, status: "processing" });
    expect(await stockOf(product)).toBe(2);
    expect(await AuditLog.countDocuments({ action: "order.placed" })).toBe(1);
  });

  it("refuses more than there is, and takes no stock", async () => {
    const { auth } = await signIn();
    const product = await addProduct({ stock: 2 });
    expect((await placeOrder(auth, product, 3)).status).toBe(400);
    expect(await stockOf(product)).toBe(2);
    expect(await countOrders()).toBe(0);
  });

  it("takes no stock for an order without an address", async () => {
    const { auth } = await signIn();
    const product = await addProduct({ stock: 2 });
    const { status } = await api()
      .post("/api/orders")
      .set("Authorization", auth)
      .send({ orderItems: [{ _id: String(product._id), qty: 1 }] });
    expect(status).toBe(400);
    expect(await stockOf(product)).toBe(2);
  });

  it("refuses a product that was deleted", async () => {
    const { auth } = await signIn();
    const product = await addProduct();
    await product.deleteOne();
    expect((await placeOrder(auth, product)).status).toBe(404);
  });
});

describe("reliability", () => {
  it("never oversells: 10 orders at once for the last 3 items", async () => {
    const { auth } = await signIn();
    const product = await addProduct({ stock: 3 });
    const answers = await Promise.all(
      Array.from({ length: 10 }, () => placeOrder(auth, product)),
    );
    const placed = answers.filter(({ status }) => status === 201);
    const refused = answers.filter(({ status }) => status === 400);
    expect([placed.length, refused.length]).toEqual([3, 7]);
    expect(await stockOf(product)).toBe(0);
    expect(await countOrders()).toBe(3);
  });

  it("puts stock back if the second product has just sold out", async () => {
    const { auth } = await signIn();
    const first = await addProduct({ name: "First", stock: 5 });
    const second = await addProduct({ name: "Second", stock: 1 });
    const order = () =>
      api()
        .post("/api/orders")
        .set("Authorization", auth)
        .send({
          orderItems: [first, second].map((p) => ({ _id: String(p._id), qty: 1 })),
          shippingAddress: ADDRESS,
          paymentMethod: "Cash on delivery",
        });
    const answers = await Promise.all(Array.from({ length: 5 }, order));
    expect(answers.filter(({ status }) => status === 201)).toHaveLength(1);
    expect(await stockOf(first)).toBe(4);
    expect(await stockOf(second)).toBe(0);
  });

  it("puts stock back if saving the order fails", async () => {
    const { auth } = await signIn();
    const product = await addProduct({ stock: 5 });
    const save = vi
      .spyOn(Order.prototype, "save")
      .mockRejectedValueOnce(new Error("disk full"));
    const { status, body } = await placeOrder(auth, product, 2);
    save.mockRestore();
    expect(status).toBe(500);
    expect(body.message).not.toContain("disk");
    expect(await stockOf(product)).toBe(5);
    expect(await countOrders()).toBe(0);
  });

  it("cancels once when 5 admins try together, so stock returns once", async () => {
    const admin = await signIn("admin");
    const product = await addProduct({ stock: 5 });
    const { body: order } = await placeOrder(admin.auth, product, 2);
    const answers = await Promise.all(
      Array.from({ length: 5 }, () => moveTo(admin.auth, order, "cancelled")),
    );
    const statuses = answers.map(({ status }) => status).sort();
    expect(statuses).toEqual([200, 409, 409, 409, 409]);
    expect(await stockOf(product)).toBe(5);
  });
});

describe("the steps of an order", () => {
  it("goes from processing to shipped to delivered, in that order", async () => {
    const staff = await signIn("staff");
    const sam = await signIn();
    const { body: order } = await placeOrder(sam.auth, await addProduct());
    expect((await moveTo(staff.auth, order, "delivered")).status).toBe(409);
    const shipped = await moveTo(staff.auth, order, "shipped");
    expect(shipped.body).toMatchObject({ status: "shipped" });
    expect(shipped.body.shippedAt).toBeTruthy();
    const delivered = await moveTo(staff.auth, order, "delivered");
    expect(delivered.body).toMatchObject({ status: "delivered", isDelivered: true });
    expect((await moveTo(staff.auth, order, "shipped")).status).toBe(409);
    const actions = (await AuditLog.find().sort({ createdAt: 1 })).map((e) => e.action);
    expect(actions.slice(-3)).toEqual(["order.placed", "order.shipped", "order.delivered"]);
  });

  it("lets only admins cancel, and only before shipping", async () => {
    const admin = await signIn("admin");
    const staff = await signIn("staff");
    const product = await addProduct({ stock: 5 });
    const { body: order } = await placeOrder(admin.auth, product);
    expect((await moveTo(staff.auth, order, "cancelled")).status).toBe(403);
    await moveTo(staff.auth, order, "shipped");
    expect((await moveTo(admin.auth, order, "cancelled")).status).toBe(409);
    expect(await stockOf(product)).toBe(4);
  });

  it("refuses unknown steps and orders", async () => {
    const { auth } = await signIn("admin");
    const { body: order } = await placeOrder(auth, await addProduct());
    expect((await moveTo(auth, order, "constructor")).status).toBe(400);
    expect((await moveTo(auth, { _id: "f".repeat(24) }, "shipped")).status).toBe(404);
    expect((await moveTo(auth, { _id: "x" }, "shipped")).status).toBe(404);
  });
});

describe("reading orders", () => {
  it("shows an order to its customer and to staff, and to nobody else", async () => {
    const sam = await signIn("customer", "Sam");
    const eve = await signIn("customer", "Eve");
    const staff = await signIn("staff");
    const { body: order } = await placeOrder(sam.auth, await addProduct());
    const read = async (auth) =>
      (await api().get(`/api/orders/${order._id}`).set("Authorization", auth)).status;
    expect(await read(sam.auth)).toBe(200);
    expect(await read(staff.auth)).toBe(200);
    expect(await read(eve.auth)).toBe(403);
    const mine = await api().get("/api/orders/myorders").set("Authorization", eve.auth);
    expect(mine.body).toEqual([]);
    const sams = await api().get("/api/orders/myorders").set("Authorization", sam.auth);
    expect(sams.body[0].itemCount).toBe(1);
  });

  it("searches by customer, number, status and day", async () => {
    const { auth } = await signIn("admin", "Ada");
    const sam = await signIn("customer", "Sam");
    const product = await addProduct();
    const { body: order } = await placeOrder(sam.auth, product);
    await placeOrder(auth, product);
    const find = async (query) =>
      (await api().get("/api/orders").query(query).set("Authorization", auth)).body.total;
    const today = new Date().toISOString().slice(0, 10);
    expect(await find({})).toBe(2);
    expect(await find({ search: "sam" })).toBe(1);
    expect(await find({ search: `#${order._id.slice(-8)}` })).toBe(1);
    expect(await find({ status: "shipped" })).toBe(0);
    expect(await find({ from: today, to: today })).toBe(2);
    expect(await find({ to: "2020-01-01" })).toBe(0);
  });
});
