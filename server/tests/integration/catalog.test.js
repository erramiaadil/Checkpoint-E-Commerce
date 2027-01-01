import { describe, expect, it } from "vitest";
import AuditLog from "../../models/AuditLog.js";
import Product from "../../models/Product.js";
import { addProduct, api, PHOTO, placeOrder, signIn, stockOf, useDatabase } from "./helpers.js";

useDatabase("catalog");

const as = (auth) => ({
  get: (path) => api().get(path).set("Authorization", auth),
  post: (path, body) => api().post(path).set("Authorization", auth).send(body),
  put: (path, body) => api().put(path).set("Authorization", auth).send(body),
  delete: (path) => api().delete(path).set("Authorization", auth),
});

describe("products", () => {
  const lamp = {
    name: "Lamp",
    description: "Bright",
    price: 10,
    category: "Electronics",
    stock: 3,
    image: PHOTO,
  };

  it("can be added, edited and deleted by an admin", async () => {
    const admin = as((await signIn("admin")).auth);
    const added = await admin.post("/api/products", { ...lamp, rating: 5, numReviews: 99 });
    expect(added.status).toBe(201);
    expect(added.body).toMatchObject({ name: "Lamp", rating: 0, numReviews: 0 });
    const path = `/api/products/${added.body._id}`;
    const edited = await admin.put(path, { price: 12, rating: 5 });
    expect(edited.body).toMatchObject({ price: 12, rating: 0 });
    expect((await admin.put(path, { price: -1 })).status).toBe(400);
    expect((await admin.delete(path)).status).toBe(200);
    expect((await api().get(path)).status).toBe(404);
    expect((await admin.put(path, { price: 1 })).status).toBe(404);
    expect((await admin.delete(path)).status).toBe(404);
    const log = (await AuditLog.find({ target: "Lamp" }).sort({ createdAt: 1 })).map(
      ({ action, details }) => [action, details],
    );
    expect(log).toEqual([
      ["product.created", ""],
      ["product.updated", "price"],
      ["product.deleted", ""],
    ]);
  });

  it("only accept the shop's own categories", async () => {
    const admin = as((await signIn("admin")).auth);
    const attack = { category: "Electronics;cat /etc/passwd;" };
    const refused = await admin.post("/api/products", { ...lamp, ...attack });
    expect(refused.status).toBe(400);
    expect(refused.body.message).toContain("Choose one of these categories");
    const { body } = await admin.post("/api/products", lamp);
    const path = `/api/products/${body._id}`;
    expect((await admin.put(path, attack)).status).toBe(400);
    expect((await admin.put(path, { category: "Footwear" })).status).toBe(200);
    expect(await Product.distinct("category")).toEqual(["Footwear"]);

    // A product saved before this rule can still get a new price
    await Product.collection.updateOne({}, { $set: { category: "Old" } });
    expect((await admin.put(path, { price: 11 })).status).toBe(200);
  });

  it("explains what is missing", async () => {
    const admin = as((await signIn("admin")).auth);
    expect((await admin.post("/api/products", { name: "Lamp" })).status).toBe(400);
  });

  it("can be searched, filtered, sorted and paged", async () => {
    await addProduct({ name: "Desk lamp", price: 30 });
    await addProduct({ name: "Floor lamp", price: 90, stock: 0 });
    await addProduct({ name: "Running shoes", price: 60, category: "Footwear" });
    const names = async (query) =>
      (await api().get("/api/products").query(query)).body.items.map((p) => p.name);
    expect(await names({ keyword: "LAMP", sort: "priceLow" })).toEqual(["Desk lamp", "Floor lamp"]);
    expect(await names({ keyword: "lamp", stock: "in" })).toEqual(["Desk lamp"]);
    expect(await names({ category: "Footwear" })).toEqual(["Running shoes"]);
    expect(await names({ min: 50, max: 70 })).toEqual(["Running shoes"]);
    expect(await names({ sort: "priceHigh", limit: 1, page: 2 })).toEqual(["Running shoes"]);
    expect(await names({ keyword: ".*" })).toEqual([]);
  });

  it("fill the home page, categories and related products", async () => {
    const { auth } = await signIn();
    const sold = await addProduct({ name: "Sold", rating: 5 });
    const other = await addProduct({ name: "Other" });
    await placeOrder(auth, sold);
    const { body } = await api().get("/api/products/home");
    expect(body.featured.name).toBe("Sold");
    expect(body.bestSellers.map((p) => p.name)).toEqual(["Sold"]);
    expect(body.newArrivals).toHaveLength(2);
    const categories = await api().get("/api/products/categories");
    expect(categories.body.inUse).toEqual(["Electronics"]);
    const related = await api().get(`/api/products/${sold._id}/related`);
    expect(related.body.map((p) => p._id)).toEqual([String(other._id)]);
  });

  it("work in an empty shop", async () => {
    expect((await api().get("/api/products")).body.total).toBe(0);
    expect((await api().get("/api/products/home")).body.featured).toBeNull();
  });
});

describe("stock", () => {
  it("can be changed by staff, unless a customer just bought one", async () => {
    const staff = as((await signIn("staff")).auth);
    const product = await addProduct({ stock: 5 });
    const path = `/api/products/${product._id}/stock`;
    expect((await staff.put(path, { stock: 9, previous: 5 })).body.stock).toBe(9);
    expect((await staff.put(path, { stock: 20, previous: 5 })).status).toBe(409);
    expect((await staff.put(path, { stock: -1, previous: 9 })).status).toBe(400);
    expect(await stockOf(product)).toBe(9);
    expect(await AuditLog.findOne({ action: "product.stock" })).toMatchObject({
      details: "5 to 9",
      actor: { role: "staff" },
    });
  });
});

describe("the cart", () => {
  const price = (items) => api().post("/api/cart").send({ items });

  it("is priced by the server", async () => {
    const product = await addProduct({ price: 19.99, stock: 2 });
    const gone = await addProduct();
    await gone.deleteOne();
    const { body } = await price([
      { _id: String(product._id), qty: 10, price: 1 },
      { _id: String(gone._id), qty: 1 },
    ]);
    expect(body.items).toHaveLength(1);
    expect(body.items[0]).toMatchObject({ qty: 2, lineTotal: 39.98 });
    expect(body.totalPrice).toBe(39.98);
  });

  it("refuses lines that make no sense", async () => {
    expect((await price([{ _id: "x", qty: 1 }])).status).toBe(400);
    expect((await price("all")).status).toBe(400);
  });
});

describe("reviews", () => {
  it("allow one per customer, and keep the product's rating right", async () => {
    const product = await addProduct();
    const sam = await signIn("customer", "Sam Tester");
    const eve = await signIn("customer", "Eve");
    const path = `/api/products/${product._id}/reviews`;
    await placeOrder(sam.auth, product);
    const mine = await as(sam.auth).post(path, { rating: 5, comment: "Great" });
    expect(mine.body.verifiedPurchase).toBe(true);
    expect((await as(sam.auth).post(path, { rating: 1, comment: "Again" })).status).toBe(409);
    const hers = await as(eve.auth).post(path, { rating: 2, comment: "Dim" });
    expect(hers.body.verifiedPurchase).toBe(false);

    const { body } = await api().get(path);
    expect(body).toMatchObject({ total: 2, average: 3.5 });
    expect(body.reviews.map((r) => r.user.name)).toContain("Sam T.");

    // Only the author edits; the author or an admin deletes
    const own = `${path}/${mine.body._id}`;
    expect((await as(eve.auth).put(own, { rating: 1, comment: "x" })).status).toBe(403);
    expect((await as(eve.auth).delete(own)).status).toBe(403);
    expect((await as(sam.auth).put(own, { rating: 4, comment: "Good" })).status).toBe(200);
    expect((await Product.findById(product._id)).rating).toBe(3);
    const admin = await signIn("admin");
    expect((await as(admin.auth).delete(own)).status).toBe(200);
    expect(await Product.findById(product._id)).toMatchObject({ rating: 2, numReviews: 1 });
    expect((await as(admin.auth).get("/api/reviews")).body.total).toBe(1);
  });

  it("refuse a wrong rating, a missing product and a missing review", async () => {
    const { auth } = await signIn();
    const product = await addProduct();
    const path = `/api/products/${product._id}/reviews`;
    expect((await as(auth).post(path, { rating: 9, comment: "x" })).status).toBe(400);
    const missing = "f".repeat(24);
    const none = await as(auth).post(`/api/products/${missing}/reviews`, { rating: 5, comment: "x" });
    expect(none.status).toBe(404);
    expect((await as(auth).delete(`${path}/${missing}`)).status).toBe(404);
  });
});

describe("photos", () => {
  const png = Buffer.from("89504e470d0a1a0a00000000", "hex");
  const upload = (auth, file, type = "image/png") =>
    api().post("/api/images").set("Authorization", auth).set("Content-Type", type).send(file);

  it("are stored and shown, whatever their declared type", async () => {
    const { auth } = await signIn("admin");
    const { status, body } = await upload(auth, png, "image/webp");
    expect(status).toBe(201);
    const shown = await api().get(`/api${body.image}`);
    expect(shown.headers["content-type"]).toBe("image/png");
    expect(shown.headers["x-content-type-options"]).toBe("nosniff");
  });

  it("must be real photos", async () => {
    const { auth } = await signIn("admin");
    const html = Buffer.from("<script>alert(1)</script>");
    expect((await upload(auth, html)).status).toBe(400);
    expect((await api().get("/api/images/nope")).status).toBe(404);
  });
});
