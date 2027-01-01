import mongoose from "mongoose";
import request from "supertest";
import { afterAll, beforeAll, beforeEach } from "vitest";
import { createApp } from "../../app.js";
import Order from "../../models/Order.js";
import Product from "../../models/Product.js";
import User from "../../models/User.js";

// Each test file gets a database of its own, which is emptied before every
// test. That must never happen to a real one, so only this computer is allowed.
const SERVER = process.env.TEST_MONGO_URL || "mongodb://127.0.0.1:27018";
if (!/^mongodb:\/\/(127\.0\.0\.1|localhost):\d+$/.test(SERVER)) {
  throw new Error("Integration tests only run on a local test database");
}

export const PASSWORD = "test-password";
export const PHOTO = "https://example.com/photo.jpg";
export const ADDRESS = {
  address: "1 Test Street",
  city: "Testville",
  postalCode: "10000",
  country: "Morocco",
};

export const useDatabase = (name) => {
  beforeAll(async () => {
    try {
      await mongoose.connect(`${SERVER}/afterlit_test_${name}`, {
        serverSelectionTimeoutMS: 5_000,
      });
    } catch (cause) {
      throw new Error(
        `No test database at ${SERVER}. Open Docker Desktop, then run "npm run test:db" from the project folder.`,
        { cause },
      );
    }
    await Promise.all(Object.values(mongoose.models).map((m) => m.init()));
  });
  beforeEach(async () => {
    await Promise.all(
      Object.values(mongoose.models).map((m) => m.deleteMany({})),
    );
  });
  afterAll(async () => {
    if (mongoose.connection.readyState !== 1) return;
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  });
};

export const api = () => request(createApp());

export const signIn = async (role = "customer", name = `Test ${role}`) => {
  const email = `${name.toLowerCase().replaceAll(" ", ".")}@example.test`;
  const user = await User.create({ name, email, password: PASSWORD, role });
  const { body } = await api()
    .post("/api/auth/login")
    .send({ email, password: PASSWORD });
  return { user, email, token: body.token, auth: `Bearer ${body.token}` };
};

export const addProduct = (fields = {}) =>
  Product.create({
    name: "Test lamp",
    description: "A lamp for tests",
    price: 20,
    category: "Electronics",
    stock: 5,
    image: PHOTO,
    ...fields,
  });

export const placeOrder = (auth, product, qty = 1) =>
  api()
    .post("/api/orders")
    .set("Authorization", auth)
    .send({
      orderItems: [{ _id: String(product._id), qty }],
      shippingAddress: ADDRESS,
      paymentMethod: "Cash on delivery",
    });

export const stockOf = async (product) =>
  (await Product.findById(product._id)).stock;
export const countOrders = () => Order.countDocuments();
