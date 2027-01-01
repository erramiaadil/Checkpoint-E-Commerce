import { describe, expect, it } from "vitest";
import AuditLog from "../../models/AuditLog.js";
import User from "../../models/User.js";
import { addProduct, api, PASSWORD, placeOrder, signIn, useDatabase } from "./helpers.js";

useDatabase("accounts");

const register = (fields) =>
  api()
    .post("/api/auth/register")
    .send({ name: "Sam", email: "sam@example.test", password: PASSWORD, ...fields });

describe("creating an account", () => {
  it("creates a customer with a hashed password", async () => {
    const { status, body } = await register();
    expect(status).toBe(201);
    expect(body).toMatchObject({ email: "sam@example.test", role: "customer" });
    expect(body.password).toBeUndefined();
    const saved = await User.findOne({ email: "sam@example.test" });
    expect(saved.password).toMatch(/^\$2[aby]\$/);
  });

  it("ignores a role sent by the visitor", async () => {
    const { body } = await register({ role: "admin" });
    expect(body.role).toBe("customer");
  });

  it("refuses an email that is taken, whatever its capitals", async () => {
    await register();
    expect((await register({ email: "SAM@example.test" })).status).toBe(400);
  });

  it.each([
    ["no name", { name: "" }],
    ["a wrong email", { email: "sam" }],
    ["a short password", { password: "123" }],
    ["an object as email", { email: { a: 1 } }],
  ])("refuses %s", async (_, fields) => {
    expect((await register(fields)).status).toBe(400);
    expect(await User.countDocuments()).toBe(0);
  });
});

describe("signing in", () => {
  it("gives the same answer for a wrong email and a wrong password", async () => {
    const { email } = await signIn();
    const wrongPassword = await api()
      .post("/api/auth/login")
      .send({ email, password: "nope-nope" });
    const wrongEmail = await api()
      .post("/api/auth/login")
      .send({ email: "nobody@example.test", password: PASSWORD });
    expect(wrongPassword.status).toBe(401);
    expect(wrongEmail.status).toBe(401);
    expect(wrongEmail.body).toEqual(wrongPassword.body);
    expect(await AuditLog.countDocuments({ action: "signin.failed" })).toBe(2);
  });

  it("refuses database commands instead of an email", async () => {
    await signIn();
    const { status, body } = await api()
      .post("/api/auth/login")
      .send({ email: { $gt: "" }, password: PASSWORD });
    expect(status).toBe(400);
    expect(body.token).toBeUndefined();
  });

  it.each([
    ["no token", undefined],
    ["a made-up token", "Bearer abc.def.ghi"],
    ["another scheme", "Basic abc"],
  ])("refuses %s", async (_, header) => {
    const call = api().get("/api/auth/profile");
    if (header) call.set("Authorization", header);
    expect((await call).status).toBe(401);
  });

  it("stops working once the account is deleted", async () => {
    const { auth, user } = await signIn();
    await user.deleteOne();
    const { status } = await api().get("/api/auth/profile").set("Authorization", auth);
    expect(status).toBe(401);
  });
});

describe("editing your account", () => {
  const edit = (auth, fields) =>
    api().put("/api/auth/profile").set("Authorization", auth).send(fields);

  it("changes the name only", async () => {
    const { auth, user } = await signIn();
    const { status, body } = await edit(auth, { name: "New Name", role: "admin" });
    expect(status).toBe(200);
    expect(body).toMatchObject({ name: "New Name", role: "customer" });
    expect((await User.findById(user._id)).role).toBe("customer");
  });

  it("changes the password and signs out older sign-ins", async () => {
    const { auth, email } = await signIn();
    const { status, body } = await edit(auth, {
      name: "Sam",
      currentPassword: PASSWORD,
      newPassword: "another-password",
    });
    expect(status).toBe(200);
    const check = (header) =>
      api().get("/api/auth/profile").set("Authorization", header);
    expect((await check(auth)).status).toBe(401);
    expect((await check(`Bearer ${body.token}`)).status).toBe(200);
    const again = await api()
      .post("/api/auth/login")
      .send({ email, password: "another-password" });
    expect(again.status).toBe(200);
  });

  it.each([
    ["a wrong current password", { name: "S", currentPassword: "x", newPassword: "abcdef" }],
    ["a new password without the old one", { name: "S", newPassword: "abcdef" }],
    ["a short new password", { name: "S", currentPassword: PASSWORD, newPassword: "abc" }],
    ["an empty name", { name: " " }],
  ])("refuses %s", async (_, fields) => {
    const { auth } = await signIn();
    expect((await edit(auth, fields)).status).toBe(400);
  });
});

describe("managing users", () => {
  const setRole = (auth, id, role) =>
    api().put(`/api/users/${id}/role`).set("Authorization", auth).send({ role });
  const remove = (auth, id) =>
    api().delete(`/api/users/${id}`).set("Authorization", auth);

  it("changes a role at once, and records it", async () => {
    const admin = await signIn("admin");
    const sam = await signIn("customer", "Sam");
    const orders = () => api().get("/api/orders").set("Authorization", sam.auth);
    expect((await orders()).status).toBe(403);
    expect((await setRole(admin.auth, sam.user._id, "staff")).status).toBe(200);
    expect((await orders()).status).toBe(200);
    expect(await AuditLog.findOne({ action: "account.role" })).toMatchObject({
      target: sam.email,
      details: "customer to staff",
    });
  });

  it("keeps admins from changing or deleting themselves", async () => {
    const { auth, user } = await signIn("admin");
    expect((await setRole(auth, user._id, "customer")).status).toBe(400);
    expect((await remove(auth, user._id)).status).toBe(400);
  });

  it("refuses unknown roles and users", async () => {
    const { auth, user } = await signIn("admin");
    const other = await signIn();
    expect((await setRole(auth, other.user._id, "owner")).status).toBe(400);
    const missing = String(user._id).replace(/^.{8}/, "0".repeat(8));
    expect((await setRole(auth, missing, "staff")).status).toBe(404);
  });

  it("deletes a user, but not while an order is on its way", async () => {
    const admin = await signIn("admin");
    const sam = await signIn("customer", "Sam");
    const { body: order } = await placeOrder(sam.auth, await addProduct());
    expect((await remove(admin.auth, sam.user._id)).status).toBe(409);
    await api()
      .put(`/api/orders/${order._id}/status`)
      .set("Authorization", admin.auth)
      .send({ status: "cancelled" });
    expect((await remove(admin.auth, sam.user._id)).status).toBe(200);
    expect(await User.findById(sam.user._id)).toBeNull();
  });

  it("searches by name and role, without private fields", async () => {
    const { auth } = await signIn("admin");
    await signIn("customer", "Sam");
    await signIn("staff", "Lee");
    const find = async (query) =>
      (await api().get(`/api/users?${query}`).set("Authorization", auth)).body;
    const found = await find("search=sam");
    expect(found.items.map((u) => u.name)).toEqual(["Sam"]);
    expect(found.items[0].password).toBeUndefined();
    expect((await find("role=staff")).items.map((u) => u.name)).toEqual(["Lee"]);
    expect((await find("")).total).toBe(3);
  });
});
