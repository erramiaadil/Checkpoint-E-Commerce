//   node docs/reports/src/iso.mjs
import { bars } from "./draw.mjs";
import * as d from "./diagrams.mjs";
import { facts as f } from "./facts.mjs";
import { blank, Report } from "./page.mjs";
import { DEFECTS, RULES } from "./shared.mjs";

const r = new Report();
const ok = (words = "Passed") => `<span class="ok">✓ ${words}</span>`;
const tests = f.server + f.e2e;
const names = (alerts) => [...new Set(alerts.map((a) => a.alert ?? a.name))].join("; ") || "none";

r.add(`<h1 style="font-size:25pt;margin-bottom:4pt">Afterlit: ISO/IEC 25010 quality report</h1>
<p style="color:#5b6270">Online shop built with MongoDB, Express, React and Node. Team: ${blank("names of the 2 or 3 students")}. Instructor: ${blank("name")}. Date: ${blank("date")}.</p>
<div class="numbers"><div><b>${tests}</b>automated tests, all passed</div><div><b>${f.statements}%</b>of the server's statements are tested</div><div><b>${f.p95} ms</b>or less for 95% of requests, with 55 users</div><div><b>${f.attacks} of ${f.attacks + f.through}</b>attacks blocked</div></div>`);
r.p(`This report checks Afterlit against the eight quality characteristics of ISO/IEC 25010:2011. Every figure comes from a real run on the Docker version of the shop, and the raw outputs are in <code>docs/evidence/</code>. The tests used demo data, never the real database.`);

r.h2("1. What was tested");
r.p(`Afterlit lets customers find products, order them and review them. Staff prepare the orders, and admins run the shop. It has six entities: users, products, orders, reviews, photos and the audit log.`);
r.table(["Role", "Can do", "Can't do"], [
  ["Customer", "Shop, follow own orders, write reviews, edit own account", "See other customers' orders or the dashboard"],
  ["Staff", "View, ship and deliver orders, change stock", "Cancel orders, edit products, see sales, users or the audit log"],
  ["Admin", "Everything above, plus cancel orders and manage products, reviews, users and roles", "Change their own role, edit the audit log"],
], "The three roles", { widths: ["13%", "47%"] });
r.figure(d.states, "The steps of an order");
r.h3("Required features");
r.table(["Requirement", "In Afterlit", "Status"], [
  ["Sign-in and 3 or more roles", "Customer, staff and admin, checked by the server on every request", ok("Met")],
  ["4 or more related entities with CRUD", "Products, reviews and users can be created, read, changed and deleted. Orders are cancelled, not deleted, because they are sales records.", ok("Met")],
  ["Workflow with statuses", "Processing, shipped, delivered, cancelled", ok("Met")],
  ["Dashboard and analytics", "Sales by week, month and year, best sellers, sales by category", ok("Met")],
  ["Search and filters", "Products, orders, reviews, users and the audit log, all filtered by the server", ok("Met")],
  ["Audit log", "15 kinds of action with person, role, target and time; it can't be edited", ok("Met")],
  ["5 or more business rules", "10 rules, listed in section 7", ok("Met")],
], "Requirements of the project", { widths: ["28%", "59%"] });

r.h2("2. Architecture");
r.figure(d.architecture, "One command starts seven services. Only the shop, Grafana and Prometheus can be reached, and only from this computer.");
r.table(["Choice", "Why"], [
  ["React 19 and Material UI", "Accessible components, one theme file for the light and dark designs"],
  ["Express 5 and Mongoose 9", "Same language as the client; rules sit next to the data"],
  ["MongoDB 8", "An order keeps its items and address in one document, so old orders don't change when a product does"],
  ["nginx", "Serves the site and passes API calls on, so both share one address and the metrics stay private"],
  ["Prometheus, Loki, Grafana", "Figures, logs and alerts in one dashboard"],
], "Main technology choices", { widths: ["30%"] });

r.h2("3. Test strategy");
r.figure(d.pyramid(f.unit, f.integration, f.e2e), "Tests by layer");
r.table(["Kind", "Tool", "What it covers", "Where"], [
  ["Unit", "Vitest", "Money, input checks, roles, model rules", "server/tests/unit"],
  ["Integration", "Vitest, Supertest", "Every API route with a real MongoDB", "server/tests/integration"],
  ["End to end", "Playwright", "Customer, staff and admin journeys", "e2e"],
  ["Accessibility", "axe-core", "WCAG 2.1 A and AA, both themes", "e2e/accessibility.spec.js"],
  ["Performance", "k6", "55 users at once for 55 seconds", "tests/load"],
  ["Reliability", "Own script", "Database and API switched off", "tests/reliability"],
  ["Security", "OWASP ZAP, own script", "Automatic scan and seven kinds of attack", "tests/security"],
  ["Code quality", "ESLint", "Style, complexity, unsafe patterns", "eslint.config.js"],
], "Kinds of test", { widths: ["15%", "20%", "38%"] });

r.h2("4. Results");
r.table(["Check", "Result", "Evidence", "Status"], [
  ["Unit and integration tests", `${f.server} of ${f.server} passed`, "tests/server.txt", ok()],
  ["Code covered by tests", `${f.statements}% of statements, ${f.branches}% of branches, ${f.functions}% of functions`, "tests/server.txt", ok()],
  ["Browser tests", `${f.e2e} of ${f.e2e + f.e2eFailed} passed: ${f.browser("chromium")} in Chromium, ${f.browser("firefox")} in Firefox, ${f.browser("phone")} on a phone, ${f.browser("accessibility")} for accessibility`, "tests/e2e.txt", ok()],
  ["Load test", `${f.requests.toLocaleString("en-US")} requests, ${f.failedRequests} failed, 95% within ${f.p95} ms`, "performance/k6.txt", ok()],
  ["Outage test", "Site stays up, service returns by itself", "performance/outage.txt", ok()],
  ["Attack script", `${f.attacks} of ${f.attacks + f.through} blocked`, "security/attacks.txt", ok()],
  ["OWASP ZAP", `${f.zapSite.high.length + f.zapApi.high.length} high, ${f.zapSite.medium.length + f.zapApi.medium.length} medium warnings`, "security/zap-*.html", ok("Reviewed")],
  ["Known weaknesses in packages", "0 in the packages that run in production", "quality/audit.txt", ok()],
  ["Code rules", "0 errors, 0 warnings", "quality/lint.txt", ok()],
], "Summary of the results", { widths: ["22%", "44%", "21%"] });
r.p("The coverage figures describe the server. The client has no unit tests: the browser tests check it through real use, and its coverage was not measured.");

r.h2("5. Security");
r.figure(d.pipeline, "What a request passes before it reaches the data");
r.h3("Live attacks");
r.p(`<code>npm run test:attacks</code> sends real attacks to the running shop. This is part of its output:`);
const sections = f.attackText.split(/\n(?=\d\. )/).slice(1);
const pick = (i, lines) => { const all = sections[i].trim().split("\n"); return [all[0], ...lines.flatMap((n) => [all[1 + n * 2], all[2 + n * 2]])].join("\n"); };
r.add(`<pre>${[pick(0, [0, 3]), pick(1, [1, 3]), pick(2, [0, 1]), pick(3, [0, 4]), pick(4, [1]), pick(5, [0, 4, 5]), pick(6, [0])].join("\n\n").replaceAll("<", "&lt;")}</pre>`);
r.table(["Attack", "Why it fails", "ISO 25010 quality"], [
  ["Injection (database commands, SQL)", "Keys starting with <code>$</code> are refused and values are read as text. There is no SQL.", "Integrity, confidentiality"],
  ["Cross-site scripting", "React shows text as text. The Content-Security-Policy only runs the shop's own files.", "Integrity"],
  ["Cross-site request forgery", "No cookies: the token is added by the shop's own code. Other sites get no permission.", "Authenticity"],
  ["Path traversal", "nginx only serves the built site. Photos are read from the database by id.", "Confidentiality"],
  ["Command injection", "The server never starts a shell.", "Integrity"],
  ["Taking other rights", "Role and ownership are checked on every request, and tokens are signed.", "Confidentiality, accountability"],
  ["Guessing passwords", "10 refused tries per minute, then 429. Passwords are stored with bcrypt.", "Authenticity"],
], "Seven kinds of attack", { widths: ["25%", "50%"] });
r.h3("OWASP ZAP scan");
r.p(`ZAP attacked the site and, signed in as an admin, every route of the API. It passed ${f.zapSite.pass} checks on the site and ${f.zapApi.pass} on the API.`);
r.table(["Level", "Site", "API"], [["High", "high"], ["Medium", "medium"], ["Low", "low"]].map(([n, k]) => [n, names(f.zapSite[k]), names(f.zapApi[k])]), "Warnings from ZAP", { widths: ["12%", "44%"] });
r.list([
  "<b>Medium, accepted.</b> Both concern the Content-Security-Policy. Material UI writes its styles into the page, so inline styles must be allowed. Photos may come from any web address, because admins can enter one. Scripts are limited to the shop's own files.",
  "<b>Low, accepted.</b> The two Cross-Origin headers protect against very specific attacks between sites. One of them would also block photos from other addresses.",
  "<b>Low, false alarms.</b> The \"timestamps\" are numbers inside photo addresses, and the \"unexpected content type\" is the website itself, which shares its address with the API.",
]);

r.h2("6. Defects found and fixed");
r.table(["Found", "How", "Fix", "Proof"], DEFECTS, "Real defects found during this work", { widths: ["34%", "13%", "31%"] });

r.h2("7. Business rules");
r.table(["Rule", "Tested in"], RULES, "The ten business rules", { widths: ["68%"] });

r.h2("8. Performance and reliability");
r.p(`For 55 seconds, 50 visitors browsed while 5 customers ordered. The shop answered ${f.rate} requests a second. The slowest single answer took ${f.slowest} ms. The target was 500 ms for 95% of requests.`);
r.figure(bars(f.times, { unit: " ms", label: 110 }), `Time within which 95% of requests were answered. The target is 500 ms, far outside this scale.`);
r.table(["Scenario", "Expected", "Measured"], [
  ["10 orders at once for the last 3 items", "3 succeed, stock ends at 0", "3 orders, 7 refusals, stock 0"],
  ["5 admins cancel one order together", "Stock returns once", "1 success, 4 refusals, stock correct"],
  ["Saving an order fails halfway", "Stock comes back", "Stock back at its old value, no order"],
  ["Database stops", "Clear answer, site stays up", `503 after ${f.databaseDown} ms`],
  ["Database returns", "No restart needed", `Ready again after ${f.databaseBack} s`],
  ["API stops", "Clear answer and an alert", `503 after ${f.apiDown} s, alert after ${f.alertAfter} s`],
], "Behaviour under pressure", { widths: ["36%", "30%"] });
r.shot("grafana.png", "The live Grafana dashboard after a load test and the attack script. The refused sign-ins set off an alert.", "84%");

r.h2("9. The eight characteristics");
r.table(["Characteristic", "How it was checked", "Proof", "Verdict"], [
  ["Functional suitability", "Requirements and 10 rules against tests", `${tests} tests passed`, ok("Met")],
  ["Performance efficiency", "k6 with 55 users", `95% within ${f.p95} ms, target 500 ms`, ok("Met")],
  ["Compatibility", "Chromium, Firefox, phone size; API described with OpenAPI", `${f.browser("chromium") + f.browser("firefox") + f.browser("phone")} browser tests, docs/openapi.json`, ok("Met")],
  ["Usability", "axe on every kind of page in both themes, keyboard sign-in", "0 violations of WCAG 2.1 A and AA rules that axe can check", ok("Met")],
  ["Reliability", "Parallel orders, outages", "Stock stays correct, service returns by itself", ok("Met")],
  ["Security", "ZAP, attack script, role tests, package audit", `${f.attacks} attacks blocked, every protected route tested with each role`, ok("Met, with accepted risks")],
  ["Maintainability", "ESLint, coverage, layers, CI file", `${f.statements}% covered, 0 lint errors`, ok("Met")],
  ["Portability", "Docker Compose, settings outside the code", "Three commands to a running shop, on any system with Docker", ok("Met")],
], "Verdict for each characteristic", { widths: ["19%", "31%", "34%"] });
r.h3("Accepted risks and limits");
r.list([
  "<b>The session token is kept in the browser's storage.</b> A script running in the page could read it. The Content-Security-Policy makes that hard. An HttpOnly cookie would be safer, but would need protection against forged requests.",
  "<b>Payments are simulated.</b> No card details are asked for, stored or sent.",
  "<b>Everything ran on one computer.</b> The load test shared its processor and had no internet delay, so real visitors will see longer times.",
  "<b>The local version uses HTTP.</b> A public version needs HTTPS and database backups.",
  "<b>Accessibility was checked automatically.</b> Nobody has tested it with a screen reader yet. Safari was not tested.",
  "<b>The CI file has not run on GitHub yet.</b> It runs the same commands as the ones used here.",
  "<b>Passwords need only 6 characters.</b> The limit on tries reduces the risk; a longer minimum is a simple next step.",
]);

r.h2("Conclusion");
r.p(`Afterlit meets the project's requirements and the eight characteristics within the limits above. The tests did more than confirm the work: they found ${DEFECTS.filter(([, how]) => how !== "Code review").length} defects that reading the code had missed, and each one now has a test or a measurement that would show its return.`);
r.h3("Repeat these results");
r.add(`<pre>npm run docker:setup      # new passwords, once
npm run docker:up         # shop :8080, Grafana :3000
npm run test:db           # database for the tests
npm run test:coverage --prefix server
npm run test:e2e
npm run test:load
npm run test:outage
npm run test:attacks
npm run test:zap</pre>`);

await r.save("docs/reports/Afterlit_ISO_25010_Report.pdf", { title: "Afterlit: ISO/IEC 25010 quality report", lists: false });
console.log("ISO report written");
