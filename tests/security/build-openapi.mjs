// Writes docs/openapi.json, the description of the API. ZAP reads it, so the
// scan reaches every address.
import { writeFileSync } from "node:fs";

const ID = { name: "id", in: "path", required: true, schema: { type: "string" }, example: "000000000000000000000001" };
const text = (example) => ({ type: "string", example });
const number = (example) => ({ type: "number", example });
const object = (properties) => ({ type: "object", properties });

const product = object({ name: text("Lamp"), description: text("A lamp"), price: number(5), category: text("Electronics"), stock: number(1), image: text("https://example.com/a.jpg") });
const review = object({ rating: number(5), comment: text("Good") });
const line = { type: "array", items: object({ _id: text(ID.example), qty: number(1) }) };
const address = object({ address: text("1 Test St"), city: text("Town"), postalCode: text("1000"), country: text("Morocco") });

// method, path, what it does, who may use it, query names, body
const ROUTES = [
  ["post", "/auth/register", "Create an account", "anyone", [], object({ name: text("Zap"), email: text("zap@example.test"), password: text("zap-password") })],
  ["post", "/auth/login", "Sign in", "anyone", [], object({ email: text("zap@example.test"), password: text("zap-password") })],
  ["get", "/auth/profile", "Your account", "signed in"],
  ["get", "/products", "Search and filter products", "anyone", ["keyword", "category", "min", "max", "stock", "sort", "page", "limit"]],
  ["get", "/products/home", "Products of the home page", "anyone"],
  ["get", "/products/categories", "Categories", "anyone"],
  ["get", "/products/{id}", "One product", "anyone"],
  ["get", "/products/{id}/related", "Similar products", "anyone"],
  ["post", "/products", "Add a product", "admin", [], product],
  ["put", "/products/{id}", "Edit a product", "admin", [], product],
  ["put", "/products/{id}/stock", "Change the stock", "staff", [], object({ stock: number(5), previous: number(4) })],
  ["delete", "/products/{id}", "Delete a product", "admin"],
  ["get", "/products/{id}/reviews", "Reviews of a product", "anyone"],
  ["post", "/products/{id}/reviews", "Write a review", "signed in", [], review],
  ["put", "/products/{id}/reviews/{reviewId}", "Edit your review", "its author", [], review],
  ["delete", "/products/{id}/reviews/{reviewId}", "Delete a review", "its author, admin"],
  ["get", "/reviews", "All reviews", "admin", ["search", "rating", "page"]],
  ["post", "/cart", "Price a cart", "anyone", [], object({ items: line })],
  ["post", "/orders", "Place an order", "signed in", [], object({ orderItems: line, shippingAddress: address, paymentMethod: text("PayPal") })],
  ["get", "/orders/myorders", "Your orders", "signed in"],
  ["get", "/orders", "All orders", "staff", ["search", "status", "from", "to", "page"]],
  ["get", "/orders/{id}", "One order", "its customer, staff"],
  ["put", "/orders/{id}/status", "Move an order to its next step", "staff; cancelling: admin", [], object({ status: text("shipped") })],
  ["get", "/admin/stats", "Figures of the dashboard", "staff"],
  ["get", "/admin/sales", "Sales of a period", "admin", ["range"]],
  ["get", "/users", "All users", "admin", ["search", "role", "page"]],
  ["put", "/users/{id}/role", "Change a role", "admin", [], object({ role: text("staff") })],
  ["delete", "/users/{id}", "Delete a user", "admin"],
  ["get", "/audit", "The audit log", "admin", ["search", "action", "page"]],
  ["get", "/images/{id}", "An uploaded photo", "anyone"],
  ["get", "/health", "Is the server up?", "anyone"],
  ["get", "/ready", "Is the database reachable too?", "anyone"],
];

const paths = {};
for (const [method, path, summary, who, query = [], body] of ROUTES) {
  paths[path] ??= {};
  paths[path][method] = {
    summary,
    description: `Who may use it: ${who}`,
    parameters: [
      ...["id", "reviewId"]
        .filter((name) => path.includes(`{${name}}`))
        .map((name) => ({ ...ID, name })),
      ...query.map((name) => ({ name, in: "query", schema: { type: "string" }, example: "1" })),
    ],
    ...(body && { requestBody: { content: { "application/json": { schema: body } } } }),
    responses: { default: { description: "JSON" } },
  };
}
writeFileSync(
  new URL("../../docs/openapi.json", import.meta.url),
  JSON.stringify({ openapi: "3.0.3", info: { title: "Afterlit API", version: "1.0.0" }, servers: [{ url: "http://localhost:8080/api" }], paths }, null, 2) + "\n",
);
