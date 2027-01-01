import { arrow, box, classes, group, LIME, sequence, svg, text, useCases } from "./draw.mjs";

export const architecture = svg(760, 330,
  group(150, 10, 600, 310, "Docker Compose") +
  box(8, 112, 104, 56, "Visitor", ["browser, phone"], { fill: LIME }) +
  box(180, 112, 130, 56, "web", ["nginx, React site"]) +
  box(372, 112, 130, 56, "api", ["Node, Express"]) +
  box(590, 112, 140, 56, "db", ["MongoDB 8, volume"]) +
  box(372, 236, 130, 56, "prometheus", ["figures, alerts"]) +
  box(590, 236, 140, 56, "loki", ["logs"]) +
  box(180, 236, 130, 56, "grafana", ["dashboard"]) +
  box(372, 40, 130, 40, "demo-data", ["runs once"], { dash: true }) +
  arrow([[112, 140], [180, 140]], ":8080") +
  arrow([[310, 140], [372, 140]], "/api/") +
  arrow([[502, 140], [590, 140]], "Mongoose") +
  arrow([[437, 236], [437, 168]], "reads /metrics, 5 s", { at: [444, 206], anchor: "start" }) +
  arrow([[502, 156], [548, 156], [548, 264], [590, 264]], "logs", { at: [553, 214], anchor: "start" }) +
  arrow([[310, 256], [372, 256]]) +
  arrow([[245, 292], [245, 308], [660, 308], [660, 292]]) +
  arrow([[502, 60], [660, 60], [660, 112]]) +
  arrow([[60, 168], [60, 264], [180, 264]], "owner, :3000", { at: [114, 257] }));

export const states = svg(700, 190,
  `<circle cx="20" cy="60" r="8" fill="#14171f"/>` + arrow([[28, 60], [88, 60]], "place order") +
  box(90, 38, 120, 44, "Processing", ["stock taken"], { fill: LIME }) + arrow([[210, 60], [310, 60]], "staff, admin") +
  box(310, 38, 120, 44, "Shipped", ["cannot be cancelled"]) + arrow([[430, 60], [530, 60]], "staff, admin") +
  box(530, 38, 120, 44, "Delivered", ["final"]) +
  arrow([[150, 82], [150, 128]], "admin only", { at: [158, 110], anchor: "start" }) + box(90, 128, 120, 44, "Cancelled", ["stock returned, final"]) +
  text(310, 146, "Every other step is refused with 409.", { anchor: "start", size: 11 }) +
  text(310, 162, "The check and the change happen in one database operation.", { anchor: "start", size: 11 }));

const gates = ["nginx|size, paths", "headers|helmet, CORS", "rate limit|sign-in only", "input check|$ keys, NUL", "protect|valid token", "allow|role", "controller|ownership", "model|rules"];
export const pipeline = svg(780, 92, gates.map((g, i) => {
  const [name, what] = g.split("|");
  return box(4 + i * 97, 12, 86, 46, name, [what], i === 0 ? { fill: LIME } : {}) + (i ? arrow([[4 + i * 97 - 11, 35], [4 + i * 97, 35]]) : "");
}).join("") + text(390, 82, "Each step can refuse the request: 400, 401, 403, 404, 409 or 429", { size: 11 }));

export const pyramid = (unit, integration, e2e) => svg(700, 190, [
  [250, 8, 200, `${e2e} browser tests`, "Playwright: whole journeys, phone, accessibility"],
  [165, 68, 370, `${integration} integration tests`, "Supertest: real API with a real MongoDB"],
  [80, 128, 540, `${unit} unit tests`, "Vitest: rules, roles, models, input checks"],
].map(([x, y, w, a, b], i) => `<rect x="${x}" y="${y}" width="${w}" height="52" rx="6" fill="${[LIME, "#eef6c8", "#f1f3f6"][i]}" stroke="#14171f"/>${text(350, y + 23, a, { bold: true, size: 13 })}${text(350, y + 39, b, { size: i ? 10.5 : 8.6 })}`).join(""));

export const globalCases = useCases("Afterlit", [
  { name: "Visitor", uses: [0, 1, 2, 3] },
  { name: "Customer", uses: [4, 5, 6, 7], is: "Visitor" },
  { name: "Staff", side: "right", uses: [8, 9, 10] },
  { name: "Admin", side: "right", uses: [11, 12, 13, 14, 15], is: "Staff" },
], ["Search and filter products", "View a product and its reviews", "Fill the cart", "Create an account, sign in", "Place an order", "Follow own orders", "Write, edit, delete a review", "Edit name and password", "View and search orders", "Ship and deliver orders", "Change stock", "Cancel an order", "Manage products and photos", "Manage users and roles", "View sales, moderate reviews", "Read the audit log"]);

export const classDiagram = classes(760, 545, {
  User: [20, 20, 190, ["name: String", "email: String {unique}", "password: String {hashed}", "role: customer | staff | admin", "tokenVersion: Number", "createdAt: Date"], ["matchPassword()"]],
  Order: [290, 20, 190, ["status: OrderStatus", "itemsPrice: Number", "shippingPrice: Number", "totalPrice: Number", "paymentMethod: String", "isPaid, paidAt", "shippedAt, deliveredAt", "cancelledAt, createdAt"]],
  ShippingAddress: [570, 20, 170, ["address: String", "city: String", "postalCode: String", "country: String"]],
  OrderItem: [570, 150, 170, ["name: String", "image: String", "price: Number", "qty: Number"]],
  Review: [20, 250, 190, ["rating: 1 to 5", "comment: String", "verifiedPurchase: Boolean", "createdAt: Date"]],
  Product: [290, 245, 190, ["name: String", "description: String", "price: Number {≥ 0}", "category: Category", "stock: Integer {≥ 0}", "image, images[0..7]", "rating, numReviews"]],
  Specification: [570, 290, 170, ["label: String", "value: String"]],
  Image: [290, 455, 190, ["data: Buffer", "contentType: String"]],
  AuditLog: [20, 400, 190, ["action: String", "actor: {id, name, role}", "target: String", "details: String", "createdAt: Date {never edited}"]],
}, [
  { path: [[210, 70], [290, 70]], label: "places", at: [250, 64], ends: [[218, 84, "1"], [280, 84, "*"]] },
  { path: [[480, 60], [570, 60]], owns: 0, ends: [[502, 54, "1"], [560, 54, "1"]] },
  { path: [[480, 120], [525, 120], [525, 185], [570, 185]], owns: 0, ends: [[502, 114, "1"], [556, 179, "1..*"]] },
  { path: [[115, 148], [115, 250]], label: "writes", at: [136, 204], ends: [[107, 176, "1"], [107, 244, "*"]] },
  { path: [[210, 290], [290, 290]], label: "is about", at: [250, 284], ends: [[218, 304, "*"], [280, 304, "1"]] },
  { path: [[655, 240], [655, 262], [480, 262]], label: "copies", at: [566, 256], ends: [[646, 254, "*"], [490, 256, "1"]] },
  { path: [[480, 318], [570, 318]], owns: 0, ends: [[502, 312, "1"], [556, 312, "0..20"]] },
  { path: [[385, 377], [385, 455]], label: "shows", at: [406, 420], ends: [[376, 392, "*"], [376, 449, "*"]] },
  { path: [[20, 100], [8, 100], [8, 440], [20, 440]], label: "actor", at: [32, 392] },
]);

export const layers = svg(700, 250, [
  ["Interface", "React pages and components, Material UI theme", "client/src/pages, components"],
  ["Client state", "signed-in user, cart, catalogue, request hooks", "client/src/context, hooks"],
  ["Routes and guards", "addresses, roles, limits, input checks", "server/routes, middleware"],
  ["Business logic", "prices, stock, order steps, sales figures", "server/controllers"],
  ["Data", "schemas, rules, indexes", "server/models, MongoDB"],
].map(([a, b, c], i) => `<rect x="10" y="${6 + i * 48}" width="680" height="40" rx="6" fill="${i < 2 ? "#eef6c8" : "#f1f3f6"}" stroke="#14171f"/>${text(24, 30 + i * 48, a, { anchor: "start", bold: true, size: 12.5 })}${text(190, 30 + i * 48, b, { anchor: "start", size: 11.5 })}${text(676, 30 + i * 48, c, { anchor: "end", size: 10, color: "#5b6270" })}`).join(""));

export const sprintCases = {
  1: useCases("Sprint 1: accounts and catalogue", [{ name: "Visitor", uses: [0, 1, 2, 3, 4] }, { name: "Customer", side: "right", uses: [5, 6] }], ["Search with suggestions", "Filter, sort and page the catalogue", "View a product", "Create an account", "Sign in", "Edit name and password", "Sign out"]),
  2: useCases("Sprint 2: cart, orders and reviews", [{ name: "Visitor", uses: [0, 1] }, { name: "Customer", side: "right", uses: [2, 3, 4, 5, 6] }], ["Fill and change the cart", "Read reviews", "Place an order", "Follow an order", "Write a review", "Edit own review", "Delete own review"]),
  3: useCases("Sprint 3: administration", [{ name: "Staff", uses: [0, 1, 2] }, { name: "Admin", side: "right", uses: [3, 4, 5, 6, 7, 8] }], ["Search orders", "Ship and deliver an order", "Change stock", "Cancel an order", "Add, edit, delete a product", "View the sales overview", "Delete any review", "Change a role, delete a user", "Search the audit log"]),
  4: useCases("Sprint 4: quality and operation", [{ name: "Developer", uses: [0, 1, 2, 3] }, { name: "Owner", side: "right", uses: [4, 5, 6] }], ["Run all tests", "Scan for weaknesses", "Measure the speed", "Start everything with one command", "Watch the dashboard", "Be warned of a problem", "Search the logs"]),
};

export const signInSequence = sequence(["User", "React site", "API", "MongoDB"], [
  [0, 1, "email, password"], [1, 2, "POST /api/auth/login"], [2, 2, "limit, input check"], [2, 3, "find the user by email"], [3, 2, "user with password hash", true], [2, 2, "compare with bcrypt"],
  ["alt", "correct"], [2, 3, "audit: signed in"], [2, 1, "200, token and role", true], [1, 0, "shop or dashboard", true],
  ["alt", "wrong"], [2, 3, "audit: sign-in refused"], [2, 1, "401, same text for both", true], [1, 0, "clear message", true],
]);
export const catalogueSequence = sequence(["Visitor", "React site", "API", "MongoDB"], [
  [0, 1, "types \"lamp\", picks a filter"], [1, 1, "waits until typing stops"], [1, 2, "GET /api/products?keyword=…"], [2, 2, "reads only plain text"], [2, 3, "find, sort, page, count"], [3, 2, "one page and the total", true], [2, 1, "items, total, pages", true], [1, 0, "products and page numbers", true],
]);
export const orderSequence = sequence(["Customer", "React site", "API", "MongoDB"], [
  [0, 1, "Place order"], [1, 2, "POST /api/orders (ids, quantities)"], [2, 2, "checks the lines"], [2, 3, "read products and prices"], [3, 2, "products", true], [2, 3, "take stock if stock ≥ quantity"],
  ["alt", "enough stock"], [2, 3, "save the order, audit entry"], [2, 1, "201, order with total", true], [1, 0, "confirmation", true],
  ["alt", "sold out meanwhile"], [2, 3, "give back stock already taken"], [2, 1, "400, which product", true], [1, 0, "asks to change the cart", true],
]);
export const reviewSequence = sequence(["Customer", "React site", "API", "MongoDB"], [
  [0, 1, "stars and comment"], [1, 2, "POST /api/products/:id/reviews"], [2, 3, "did this user order it?"], [3, 2, "yes or no", true], [2, 3, "save (one per product and user)"], [2, 3, "new average and count"], [2, 1, "201, review with mark", true], [1, 0, "review is shown", true],
]);
export const statusSequence = sequence(["Staff or admin", "React site", "API", "MongoDB"], [
  [0, 1, "Mark shipped"], [1, 2, "PUT /api/orders/:id/status"], [2, 2, "token, role"], [2, 3, "change only if still processing"],
  ["alt", "changed"], [2, 3, "audit: order shipped"], [2, 1, "200, updated order", true], [1, 0, "new status", true],
  ["alt", "someone was faster"], [2, 1, "409, current status", true], [1, 0, "message, list reloads", true],
]);
export const roleSequence = sequence(["Admin", "React site", "API", "MongoDB"], [
  [0, 1, "picks Staff for a user"], [1, 0, "Change role?", true], [0, 1, "confirms"], [1, 2, "PUT /api/users/:id/role"], [2, 2, "admin? not themself?"], [2, 3, "save the role"], [2, 3, "audit: customer to staff"], [2, 1, "200", true], [1, 0, "new role in the list", true],
]);
export const alertSequence = sequence(["API", "Prometheus", "Grafana", "Owner"], [
  [1, 0, "GET /metrics every 5 s"], [0, 1, "figures", true], [1, 0, "GET /metrics"], [0, 1, "no answer", true], [1, 1, "15 s without answer"], [2, 1, "reads figures and alerts"], [1, 2, "ApiDown is firing", true], [2, 3, "red panel"], [3, 0, "reads the logs, restarts"],
]);
