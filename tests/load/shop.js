// Load test with k6: 50 visitors browse while 5 customers order.
//   npm run test:load
import { check, sleep } from "k6";
import exec from "k6/execution";
import http from "k6/http";

const API = `${__ENV.SHOP || "http://host.docker.internal:8080"}/api`;

export const options = {
  scenarios: {
    browse: {
      executor: "ramping-vus",
      exec: "browse",
      startVUs: 0,
      stages: [
        { duration: "10s", target: 50 },
        { duration: "40s", target: 50 },
        { duration: "5s", target: 0 },
      ],
    },
    order: { executor: "constant-vus", exec: "order", vus: 5, duration: "55s" },
  },
  thresholds: {
    http_req_duration: ["p(95)<500"],
    "http_req_duration{name:home}": ["p(95)<500"],
    "http_req_duration{name:catalogue}": ["p(95)<500"],
    "http_req_duration{name:product}": ["p(95)<500"],
    "http_req_duration{name:cart}": ["p(95)<500"],
    "http_req_duration{name:order}": ["p(95)<800"],
    http_req_failed: ["rate<0.01"],
    checks: ["rate>0.99"],
  },
  summaryTrendStats: ["avg", "med", "p(95)", "p(99)", "max"],
};

const json = { "Content-Type": "application/json" };
const named = (name, headers = {}) => ({ headers, tags: { name } });
const ok = (res, status = 200) => check(res, { "expected answer": (r) => r.status === status });

export function setup() {
  const signIn = (email) =>
    http.post(`${API}/auth/login`, JSON.stringify({ email, password: __ENV.DEMO_PASSWORD }), named("sign in", json)).json("token");
  const admin = signIn("admin@demo.test");
  const customer = signIn("omar@demo.test");
  if (!admin || !customer) {
    exec.test.abort("Could not sign in. After the attack demo, wait one minute.");
  }
  const products = http.get(`${API}/products?limit=20`, named("catalogue")).json("items");
  // Enough stock for the whole test
  for (const { _id, stock } of products) {
    http.put(`${API}/products/${_id}/stock`, JSON.stringify({ stock: 100000, previous: stock }), named("stock", { ...json, Authorization: `Bearer ${admin}` }));
  }
  return { ids: products.map(({ _id }) => _id), token: customer };
}

const pick = (list) => list[Math.floor(Math.random() * list.length)];

export function browse({ ids }) {
  ok(http.get(`${API}/products/home`, named("home")));
  sleep(0.5);
  ok(http.get(`${API}/products?keyword=${pick(["", "nike", "key", "watch"])}&sort=priceLow`, named("catalogue")));
  sleep(0.5);
  const id = pick(ids);
  ok(http.get(`${API}/products/${id}`, named("product")));
  ok(http.post(`${API}/cart`, JSON.stringify({ items: [{ _id: id, qty: 1 }] }), named("cart", json)));
  sleep(0.5);
}

export function order({ ids, token }) {
  const body = {
    orderItems: [{ _id: pick(ids), qty: 1 }],
    shippingAddress: { address: "1 Load St", city: "Test", postalCode: "1", country: "Test" },
    paymentMethod: "PayPal",
  };
  ok(http.post(`${API}/orders`, JSON.stringify(body), named("order", { ...json, Authorization: `Bearer ${token}` })), 201);
  sleep(1);
}
