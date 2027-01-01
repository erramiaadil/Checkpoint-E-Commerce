import mongoose from "mongoose";
import { describe, expect, it } from "vitest";
import Order from "../../models/Order.js";
import Product from "../../models/Product.js";
import Review from "../../models/Review.js";
import User from "../../models/User.js";

const id = () => new mongoose.Types.ObjectId();
const product = {
  name: "Lamp",
  description: "A lamp",
  price: 5,
  category: "Electronics",
  stock: 1,
  image: "https://example.com/a.jpg",
};
const user = { name: "Sam", email: "sam@example.test", password: "123456" };
const review = { product: id(), user: id(), rating: 5, comment: "Good" };

const problems = async (Model, fields) => {
  try {
    await new Model(fields).validate();
    return [];
  } catch (error) {
    return Object.keys(error.errors);
  }
};

describe("rules of the models", () => {
  it.each([
    ["a good product", Product, product, []],
    ["a negative price", Product, { ...product, price: -1 }, ["price"]],
    ["a negative stock", Product, { ...product, stock: -1 }, ["stock"]],
    ["an unknown category", Product, { ...product, category: "Electronics;cat /etc/passwd;" }, ["category"]],
    ["too many photos", Product, { ...product, images: Array(8).fill(product.image) }, ["images"]],
    ["a script as photo", Product, { ...product, images: ["javascript:alert(1)"] }, ["images"]],
    ["a good user", User, user, []],
    ["a wrong email", User, { ...user, email: "sam" }, ["email"]],
    ["a short password", User, { ...user, password: "123" }, ["password"]],
    ["an unknown role", User, { ...user, role: "owner" }, ["role"]],
    ["a good review", Review, review, []],
    ["six stars", Review, { ...review, rating: 6 }, ["rating"]],
    ["half a star", Review, { ...review, rating: 4.5 }, ["rating"]],
    ["an empty comment", Review, { ...review, comment: "  " }, ["comment"]],
  ])("checks %s", async (_, Model, fields, expected) => {
    expect(await problems(Model, fields)).toEqual(expected);
  });

  it("starts orders as processing, and understands older delivered ones", () => {
    expect(new Order({}).status).toBe("processing");
    expect(new Order({ isDelivered: true }).status).toBe("delivered");
  });
});
