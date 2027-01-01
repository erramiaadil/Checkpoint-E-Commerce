// Attacks the shop on this computer and checks that each attack fails.
//   npm run test:attacks
// Start the shop first with "npm run docker:up". It only ever talks to localhost.
import { readFileSync } from "node:fs";

const SHOP = "http://localhost:8080";
const API = `${SHOP}/api`;
const PASSWORD = readFileSync(new URL("../../.env", import.meta.url), "utf8").match(
  /^DEMO_PASSWORD=(.+)$/m,
)[1].trim();

const call = async (method, path, { token, body, headers } = {}) => {
  const res = await fetch(path.startsWith("http") ? path : API + path, {
    method,
    redirect: "manual",
    headers: {
      ...(body !== undefined && { "Content-Type": "application/json" }),
      ...(token && { Authorization: `Bearer ${token}` }),
      ...headers,
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await res.text();
  let json = {};
  try {
    json = JSON.parse(text);
  } catch {
    // Not every answer is JSON
  }
  return { status: res.status, headers: res.headers, text, json };
};
const signIn = async (email) =>
  (await call("POST", "/auth/login", { body: { email, password: PASSWORD } })).json.token;

let failed = 0;
const attack = (name) => console.log(`\n${name}`);
const check = (sent, answer, safe) => {
  if (!safe) failed++;
  console.log(`  ${safe ? "BLOCKED" : "!! GOT THROUGH"}  ${sent}\n           -> ${answer}`);
};

const admin = await signIn("admin@demo.test");
const customer = await signIn("lena@demo.test");
if (!admin || !customer) {
  throw new Error(
    "Could not sign in to the demo accounts. After an earlier run, wait one minute.",
  );
}
const { items } = (await call("GET", "/products?limit=20")).json;
const product = items[0];

attack("1. Injection: database commands or SQL instead of text");
for (const email of [{ $gt: "" }, { $ne: null }, { $where: "sleep(5000)" }]) {
  const r = await call("POST", "/auth/login", { body: { email, password: PASSWORD } });
  check(`sign in with email ${JSON.stringify(email)}`, `${r.status} ${r.json.message}`, r.status === 400 && !r.json.token);
}
{
  const sql = "' OR '1'='1' --";
  const login = await call("POST", "/auth/login", { body: { email: sql, password: sql } });
  check(`sign in with ${sql}`, `${login.status} ${login.json.message}`, login.status === 401);
  const search = await call("GET", `/products?keyword=${encodeURIComponent(sql)}`);
  check(`search for ${sql}`, `${search.status}, ${search.json.total} products`, search.json.total === 0);
  const range = await call("GET", "/products?category[$ne]=x&keyword[$regex]=.*");
  check("search with category[$ne]=x", `${range.status}, treated as no filter`, range.status === 200 && range.json.total === items.length);
}

attack("2. Cross-site scripting (XSS): a script inside a review or a photo");
{
  const script = "<img src=x onerror=alert(document.cookie)><script>alert(1)</script>";
  const path = `/products/${product._id}/reviews`;
  const old = (await call("GET", path, { token: customer })).json.mine;
  if (old) await call("DELETE", `${path}/${old._id}`, { token: customer });
  const r = await call("POST", path, { token: customer, body: { rating: 1, comment: script } });
  const page = await call("GET", SHOP);
  const csp = page.headers.get("content-security-policy");
  check("post a review holding a script", `${r.status}, stored as plain text (e2e/shop.spec.js proves it never runs)`, r.status === 201 && r.json.comment === script);
  check("run a script written in the page", `Content-Security-Policy: ${csp.match(/script-src[^;]*/)[0]}`, /script-src 'self'(;|$)/.test(csp));
  await call("DELETE", `${path}/${r.json._id}`, { token: customer });
  const photo = await call("PUT", `/products/${product._id}`, { token: admin, body: { images: ["javascript:alert(1)"] } });
  check("use javascript:alert(1) as a photo", `${photo.status} ${photo.json.message}`, photo.status === 400);
  const upload = await fetch(`${API}/images`, { method: "POST", headers: { Authorization: `Bearer ${admin}`, "Content-Type": "image/png" }, body: script });
  check("upload a web page named as a PNG", `${upload.status} ${(await upload.json()).message}`, upload.status === 400);
}

attack("3. Cross-site request forgery (CSRF): another site acts as the customer");
{
  const evil = { Origin: "https://evil.example" };
  const form = await call("POST", "/orders", { headers: evil, body: { orderItems: [{ _id: product._id, qty: 1 }] } });
  check("order from evil.example, as the customer's browser would send it", `${form.status} ${form.json.message} (no cookie exists that a browser could add by itself)`, form.status === 401);
  const ask = await call("OPTIONS", "/orders", { headers: { ...evil, "Access-Control-Request-Method": "POST", "Access-Control-Request-Headers": "authorization" } });
  const allowed = ask.headers.get("access-control-allow-origin");
  check("ask permission to send a token from evil.example", `allowed origin: ${allowed ?? "none"}`, allowed !== "https://evil.example" && allowed !== "*");
  const r = await call("GET", "/products");
  check("look for a session cookie to abuse", `Set-Cookie: ${r.headers.get("set-cookie") ?? "none"}`, !r.headers.get("set-cookie"));
}

attack("4. Path traversal: reading files outside the site");
for (const path of ["/..%2f..%2f..%2fetc%2fpasswd", "/assets/..%2f..%2f..%2fetc/passwd", "/api/images/..%2f..%2f.env", "/api/images/%2e%2e%2fserver.js", "/.env", "/assets/../../.git/config"]) {
  const r = await call("GET", SHOP + path);
  const leaked = /root:|JWT_SECRET|createApp|\[core\]/.test(r.text);
  check(`GET ${path}`, `${r.status}, ${leaked ? "a private file" : r.text.includes("<div id=\"root\"") ? "the normal shop page" : "no file"}`, !leaked);
}

attack("5. Command injection: shell commands where text is expected");
for (const command of ["; cat /etc/passwd", "$(sleep 5)", "`sleep 5`", "| whoami"]) {
  const started = Date.now();
  const r = await call("GET", `/products?keyword=${encodeURIComponent(command)}`);
  const ms = Date.now() - started;
  check(`search for ${command}`, `${r.status}, ${r.json.total} products, ${ms < 1000 ? "no delay" : `${ms} ms`}`, r.json.total === 0 && ms < 2000 && !/root:/.test(r.text));
}

attack("6. Taking rights that belong to others");
{
  const order = (await call("GET", "/orders?search=omar", { token: admin })).json.items[0];
  const read = await call("GET", `/orders/${order._id}`, { token: customer });
  check("read another customer's order", `${read.status} ${read.json.message}`, read.status === 403);
  const users = await call("GET", "/users", { token: customer });
  check("list every user as a customer", `${users.status} ${users.json.message}`, users.status === 403);
  const edit = await call("PUT", "/auth/profile", { token: customer, body: { name: "Lena Demo", role: "admin" } });
  check('send role "admin" with a name change', `${edit.status}, role is still ${edit.json.role}`, edit.json.role === "customer");
  const [head, body, sign] = customer.split(".");
  const none = Buffer.from('{"alg":"none","typ":"JWT"}').toString("base64url");
  const unsigned = await call("GET", "/auth/profile", { token: `${none}.${body}.` });
  check("use a token without a signature", `${unsigned.status} ${unsigned.json.message}`, unsigned.status === 401);
  const data = { ...JSON.parse(Buffer.from(body, "base64url")), id: "f".repeat(24) };
  const changed = await call("GET", "/auth/profile", { token: `${head}.${Buffer.from(JSON.stringify(data)).toString("base64url")}.${sign}` });
  check("change the user inside a token", `${changed.status} ${changed.json.message}`, changed.status === 401);
  const before = product.price;
  const order2 = await call("POST", "/orders", {
    token: customer,
    body: { orderItems: [{ _id: product._id, qty: 1, price: 0.01 }], totalPrice: 0.01, paymentMethod: "PayPal", shippingAddress: { address: "1 Attack St", city: "X", postalCode: "1", country: "X" } },
  });
  check("order with a price of $0.01", `${order2.status}, charged $${order2.json.totalPrice}`, order2.json.totalPrice === before);
  await call("PUT", `/orders/${order2.json._id}/status`, { token: admin, body: { status: "cancelled" } });
}

attack("7. Guessing a password");
{
  const answers = [];
  for (let i = 0; i < 14; i++) {
    answers.push((await call("POST", "/auth/login", { body: { email: "admin@demo.test", password: `guess-${i}` } })).status);
  }
  check("14 wrong passwords in a row", answers.join(" "), answers.at(-1) === 429);
}

console.log(failed ? `\n${failed} attack(s) got through.` : "\nEvery attack was blocked.");
process.exitCode = failed ? 1 : 0;
