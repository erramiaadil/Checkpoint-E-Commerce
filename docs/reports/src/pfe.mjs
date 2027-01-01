//   node docs/reports/src/pfe.mjs
import { bars } from "./draw.mjs";
import * as d from "./diagrams.mjs";
import { facts as f } from "./facts.mjs";
import { blank, image, Report } from "./page.mjs";
import { DEFECTS, RULES } from "./shared.mjs";
import { SPRINTS } from "./stories.mjs";

const r = new Report();
const tests = f.server + f.e2e;

const cover = `<div style="height:255mm;display:flex;flex-direction:column">
<p style="color:#5b6270">${blank("university or school")}<br>${blank("master's programme")}, academic year ${blank("year")}</p>
<div style="margin:38mm 0 0"><p style="font-weight:650;font-size:13pt;margin:0 0 8pt">Final Project Report</p>
<h1 style="font-size:44pt;letter-spacing:-.02em;margin:0 0 8pt">After<span style="background:#c8f542;padding:0 4pt">lit</span></h1>
<p style="font-size:15pt;line-height:1.35;max-width:130mm">Design, development, testing and operation of an online shop with MongoDB, Express, React and Node</p></div>
<img src="${image("home-dark.jpg")}" style="width:100%;border-radius:6px;margin:12mm 0" alt="">
<table style="margin-top:auto"><tbody><tr><td style="width:32%">Realised by</td><td>${blank("names of the 2 or 3 students")}</td></tr><tr><td>Supervised by</td><td>${blank("instructor")}</td></tr><tr><td>Host organisation</td><td>${blank("company, or \"academic project\"")}</td></tr><tr><td>Presented on</td><td>${blank("date")}</td></tr></tbody></table></div>`;

// ---------- Introduction
r.h1("General introduction");
r.p(
  "Buying online is now an ordinary habit, and customers expect a small shop to work as well as a large one. They want to find a product quickly, trust what they read about it, pay the price they saw, and know where their order is. Behind the scenes, the people who run the shop need correct stock, clear orders and a system that stays up.",
  "This report presents <b>Afterlit</b>, a complete online shop built during this project. The name joins \"after dark\" and \"lit\": the design borrows from a photo studio at night, where the room is dark and one lamp shows the product.",
  "The project had two goals. The first was to build a shop that customers, staff and admins can really use. The second was to prove its quality: with automated tests, real attacks, load tests and live monitoring, measured against the ISO/IEC 25010 standard.",
  "The report has seven chapters. Chapter I presents the context, the problem and the business idea. Chapter II describes the requirements and the design. Chapter III compares the possible technologies and explains our choices. Chapters IV to VII follow the four sprints: accounts and catalogue, cart and orders, administration, and finally quality, deployment and monitoring. A conclusion sums up what was achieved and what comes next.",
);

// ---------- Chapter I
r.h1("Project context", "Chapter I");
r.p("This chapter explains why the project exists, who it is for, and how the work was organised.");
r.h2("1. Framework of the project");
r.p(`This project was carried out as part of ${blank("master's programme and course")} at ${blank("university or school")}, with a team of ${blank("2 or 3")} students over ${blank("number, 4 to 6")} weeks, from ${blank("start date")} to ${blank("end date")}.`);
r.h3("Host organisation");
r.p(`${blank("Present the company in 5 to 10 lines: name, activity, size, place, the team that hosted you. Delete this section for a purely academic project.")}`);
r.h2("2. Problem");
r.p("Small shops that want to sell online often meet the same problems:");
r.list([
  "<b>Customers give up.</b> The Baymard Institute puts the average share of abandoned carts at 70.22%, based on 50 studies [1]. Slow pages, unclear prices and complicated forms all add to this.",
  "<b>Stock is wrong.</b> When two customers order the last item together, a simple system sells it twice.",
  "<b>Customers don't trust reviews</b> when nobody can tell who really bought the product.",
  "<b>Too many people can do everything.</b> If every employee has full access, mistakes and abuse can't be traced.",
  "<b>Problems are found by customers.</b> Without monitoring, the owner learns about an outage from a complaint.",
]);
r.h2("3. Existing solutions");
r.table(["Solution", "Strengths", "Limits for a small shop"], [
  ["Marketplaces, such as Amazon", "Large audience, delivery included", "Commission on each sale, little control over the brand and the customer relationship"],
  ["Hosted shops, such as Shopify", "Ready in hours, no server to manage", "Monthly cost, limited changes to the way orders work, data held by the provider"],
  ["Plugins, such as WooCommerce", "Free core, many extensions", "Quality depends on many plugins that must be kept up to date"],
  ["Own development", "Full control of rules, data and design", "Needs skills, tests and care over time"],
], "Existing solutions", { widths: ["25%", "32%"] });
r.h3("Critique");
r.p("Ready-made solutions are a good choice when a shop can adapt to them. They are less suitable when a shop wants its own rules for stock, roles and traceability, or wants to own its data. For a master's project they also hide exactly what we wanted to learn: how a complete system is designed, secured, tested and operated.");
r.h2("4. Proposed solution");
r.p("Afterlit is our own online shop. It answers each problem above with one clear decision:");
r.table(["Problem", "Answer in Afterlit"], [
  ["Customers give up", "Search while typing, short checkout, a total that never changes at the end, 95% of answers within " + f.p95 + " ms in our load test"],
  ["Stock is wrong", "The database takes stock and checks it in one operation, so an item is never sold twice"],
  ["Reviews aren't trusted", "Reviews from real buyers carry a \"Verified purchase\" mark"],
  ["Too much access", "Three roles, and an audit log that nobody can edit"],
  ["Problems found by customers", "Live dashboard, logs and alerts"],
], "From problems to answers", { widths: ["28%"] });
r.h2("5. Business view");
r.h3("Target users");
r.table(["User", "Needs", "What Afterlit offers"], [
  ["Online shoppers", "Find, compare, order, follow", "Filters, specifications, reviews, order tracking, phone version"],
  ["Small shops and brands", "Sell under their own name", "Own design, own data, no commission"],
  ["Shop employees", "Prepare orders without mistakes", "Order list with one button for the next step, stock in the list"],
  ["Shop owners", "Understand and control the business", "Sales overview, roles, audit log, monitoring"],
], "Target users", { widths: ["22%", "30%"] });
r.h3("Benefits");
r.list(["<b>For customers:</b> less time to find a product, honest prices and reviews.", "<b>For the owner:</b> correct stock, a clear view of sales, and proof of who changed what.", "<b>For the technical team:</b> tests and monitoring that make changes safe."]);
r.h3("Business model");
r.p("The shop earns the margin between the purchase and the selling price of its products. Two other sources are possible later: a monthly fee for other small shops that want to use the same platform, and paid places for brands on the home page. The main costs are products, delivery, payment fees, hosting and maintenance.");
r.h3("Market opportunity");
r.p(`We take Morocco as the example market ${blank("confirm, or replace with your own market and source")}. According to figures of the Ministry of Industry and Commerce reported by Le360, online trade there reached 22 billion dirhams in 2023 and grew by more than 30% a year on average over five years. The same article reports 3.7 million new online shoppers since 2019, a rise of 65% [2].`);
r.h2("6. Work method");
r.h3("Scrum or Kanban");
r.table(["", "Scrum", "Kanban"], [
  ["Rhythm", "Sprints of fixed length", "Continuous flow"],
  ["Roles", "Product owner, Scrum master, developers", "None required"],
  ["Planning", "At the start of each sprint", "When there is room for a new task"],
  ["Changes", "Preferably between sprints", "At any time"],
  ["Measure", "Points finished per sprint", "Time from start to finish of a task"],
  ["Best for", "A product built in steps", "Support and maintenance"],
], "Scrum and Kanban", { widths: ["16%", "42%"] });
r.h3("Why Scrum");
r.p("The project has a fixed end and a product that can be shown in steps, so Scrum suits it better. Each sprint ends with something that works: first a catalogue, then orders, then administration, then a tested and monitored system. The feedback on one sprint can change the next.");
r.p(`The work is presented here in four sprints, grouped by feature. ${blank("Check the sprint dates, points and events against how your team really worked")}`);
r.h2("Conclusion");
r.p("The problem, the users and the method are now clear. The next chapter turns them into requirements and a design.");

// ---------- Chapter II
r.h1("Requirements and design", "Chapter II");
r.p("This chapter lists who uses the shop, what it must do, and how it is designed.");
r.h2("1. Actors");
r.table(["Actor", "Description"], [
  ["Visitor", "Anyone who opens the site. Can browse, search, read reviews and fill a cart."],
  ["Customer", "A visitor with an account. Can also order, follow orders and write reviews."],
  ["Staff", "An employee who prepares orders and keeps the stock correct."],
  ["Admin", "Runs the shop: products, prices, users, roles, sales and the audit log."],
], "Actors", { widths: ["18%"] });
r.h2("2. Functional requirements");
r.list(["<b>Accounts:</b> register, sign in, edit name and password, three roles.", "<b>Catalogue:</b> search, filters, sorting, pages, product details, similar products.", "<b>Orders:</b> cart, checkout, tracking, and the steps processing, shipped, delivered or cancelled.", "<b>Reviews:</b> one per customer and product, with stars and a comment.", "<b>Administration:</b> orders, products, stock, photos, reviews, users, roles, sales overview.", "<b>Traceability:</b> an audit log of every important action."]);
r.h3("Business rules");
r.table(["No.", "Rule"], RULES.map(([rule], i) => [i + 1, rule]), "Business rules", { widths: ["7%"] });
r.h2("3. Non-functional requirements");
r.p("We used the eight characteristics of ISO/IEC 25010 and gave each one a goal that can be checked.");
r.table(["Characteristic", "Goal"], [
  ["Functional suitability", "Every requirement and business rule has a test"],
  ["Performance efficiency", "95% of answers within 500 ms with 50 visitors"],
  ["Compatibility", "Works in Chromium and Firefox, and on a phone"],
  ["Usability", "No violation found by automatic WCAG 2.1 AA checks; usable with the keyboard"],
  ["Reliability", "Stock is never wrong; the service returns by itself after an outage"],
  ["Security", "No high warning from OWASP ZAP; every attack of our script is blocked"],
  ["Maintainability", "At least 85% of the server covered by tests; no lint errors"],
  ["Portability", "Starts with one command on any system with Docker"],
], "Non-functional requirements", { widths: ["28%"] });
r.h2("4. Scrum team");
r.table(["Role", "Person", "Responsibility"], [
  ["Product owner", blank("name"), "Orders the backlog and accepts the results"],
  ["Scrum master", blank("name"), "Removes obstacles and keeps to the method"],
  ["Developers", blank("names"), "Design, build, test and deploy"],
], "Scrum team", { widths: ["22%", "28%"] });
r.h2("5. Product backlog");
const total = Object.values(SPRINTS).flatMap((s) => s.stories).reduce((sum, s) => sum + s[5], 0);
r.p(`The backlog has ${Object.values(SPRINTS).flatMap((s) => s.stories).length} user stories and ${total} story points. Points follow the Fibonacci series: 2 is small, 8 is large. ${blank("Points are estimates made from the finished work: adjust them to your team's own")}`);
r.table(["No.", "User story", "Priority", "Points"], Object.values(SPRINTS).flatMap((s) => s.stories).map(([n, who, what, , priority, points]) => [n, `As a${/^[aeo]/.test(who) ? "n" : ""} ${who}, I want to ${what}`, priority, points]), "Product backlog", { widths: ["7%", "70%"], numbers: [3] });
r.h2("6. Global use case diagram");
r.figure(d.globalCases, "Global use case diagram");
r.p("A customer can do everything a visitor can, and an admin everything a member of staff can. Staff prepare orders but can't cancel them, because cancelling has a financial effect.");
r.h2("7. Global class diagram");
r.figure(d.classDiagram, "Global class diagram");
r.table(["Class", "Explanation"], [
  ["User", "An account. The password is stored as a bcrypt hash. <code>tokenVersion</code> changes with the password, which ends older sessions."],
  ["Product", "An article for sale with price, stock, photos and up to 20 specifications. The average rating is stored, so lists don't have to calculate it."],
  ["Order", "A purchase. It holds its items and address, so it stays correct when a product is changed later."],
  ["OrderItem", "A copy of the product's name, photo and price at the time of the order."],
  ["Review", "Stars and a comment. An index on product and user allows only one."],
  ["Image", "An uploaded photo, checked by its content and not by its name."],
  ["AuditLog", "Who did what, to what, and when. Entries are only added."],
], "Explanation of the classes", { widths: ["18%"] });
r.h3("Relations between the entities");
r.p("A user places many orders and writes many reviews. An order contains one or more items, and each item refers to a product. A product has many reviews. Ratings are updated whenever a review is added, changed or deleted.");
r.h2("8. Architecture");
r.h3("Logical architecture");
r.figure(d.layers, "Layers of the application");
r.p("The client shows and collects information, but decides nothing important. The server checks each request again, calculates every price, and is the only part that talks to the database. Filters, sorting and pages are also handled by the server, so the client never loads more than it shows.");
r.h3("Physical architecture");
r.figure(d.architecture, "Services and how they communicate");
r.p("Seven services run in Docker. nginx serves the site and passes calls to <code>/api</code> on to the server, so the browser only sees one address. The database, the API and the logs can't be reached from outside. An extra container fills an empty database with demo data and then stops.");
r.h3("Order workflow");
r.figure(d.states, "State diagram of an order");
r.h2("9. Main API routes");
r.table(["Route", "Purpose", "Who"], [
  ["POST /api/auth/register, /login", "Create an account, sign in", "Anyone"],
  ["PUT /api/auth/profile", "Edit name or password", "Signed in"],
  ["GET /api/products", "Search, filter, sort, page", "Anyone"],
  ["POST, PUT, DELETE /api/products", "Manage products", "Admin"],
  ["PUT /api/products/:id/stock", "Change stock", "Staff, admin"],
  ["POST /api/cart", "Price a cart", "Anyone"],
  ["POST /api/orders", "Place an order", "Signed in"],
  ["PUT /api/orders/:id/status", "Next step, or cancel", "Staff; cancel: admin"],
  ["GET, POST, PUT, DELETE …/reviews", "Reviews of a product", "Read: anyone; write: author"],
  ["GET /api/admin/sales", "Sales by period", "Admin"],
  ["PUT /api/users/:id/role", "Change a role", "Admin"],
  ["GET /api/audit", "Read the audit log", "Admin"],
  ["GET /api/health, /api/ready", "Is the server up, and can it work?", "Anyone"],
], "Main API routes. The full description is in docs/openapi.json.", { widths: ["41%", "33%"] });
r.h2("Conclusion");
r.p("The requirements can be checked and the design is ready. The next chapter explains which technologies carry it out.");

// ---------- Chapter III
r.h1("Preliminary study", "Chapter III");
r.p("This chapter introduces the main concepts, compares the candidates and presents the working environment.");
r.h2("1. Concepts");
r.h3("The MERN stack");
r.p("MERN stands for MongoDB, Express, React and Node. All four use JavaScript, so the team works in one language from the browser to the database. Data travels as JSON without being converted on the way.");
r.h3("REST API");
r.p("A REST API gives every resource an address and uses the HTTP methods for actions: GET reads, POST creates, PUT changes and DELETE removes. The status code tells the result. Afterlit uses 409, for example, when someone else has already changed an order.");
r.h3("DevOps and continuous integration");
r.p("DevOps brings development and operation together: the people who write the code also care about how it runs. With continuous integration, every change is checked automatically. Our file <code>.github/workflows/ci.yml</code> checks the code style, runs the tests, looks for known weaknesses and builds the images.");
r.h3("Containers");
r.p("A container holds a program with everything it needs, so it runs the same on every computer. Docker Compose describes several containers and their links in one file.");
r.h3("Monitoring");
r.p("Monitoring answers two questions: is the system healthy, and if not, why? Metrics are numbers over time, such as requests per second. Logs are single events with details. Alerts turn a metric into a warning.");
r.h3("ISO/IEC 25010");
r.p("This standard describes the quality of software with characteristics. We use the eight of the 2011 edition, as required by the project. The 2023 edition renames some of them and adds safety.");
r.h2("2. Comparative study");
r.table(["Criterion", "React", "Angular", "Vue"], [["Type", "Library", "Full framework", "Framework that grows with the project"], ["Learning", "Moderate", "Steeper, uses TypeScript", "Gentle"], ["Freedom", "High", "Low, many fixed rules", "Medium"], ["Component kits", "Very many", "Many", "Many"]], "Client technologies", { widths: ["19%"] });
r.p("<b>Choice: React</b>, for its large ecosystem and Material UI, whose components handle keyboard and screen readers well.");
r.table(["Criterion", "MongoDB", "PostgreSQL"], [["Model", "Documents", "Tables with relations"], ["Structure", "Flexible, rules in Mongoose", "Fixed, rules in the database"], ["Nested data", "Natural: an order with its items", "Several tables and joins, or JSON columns"], ["Several changes at once", "Safe on one document; transactions need a replica set", "Transactions are standard"]], "Databases", { widths: ["24%", "38%"] });
r.p("<b>Choice: MongoDB</b>, because products have different specifications and an order is naturally one document. In return, we had to take care with stock: it is changed with a condition in one operation, and returned if a later step fails.");
r.table(["Criterion", "REST", "GraphQL"], [["Requests", "One address per resource", "One address, the client describes the data"], ["Limits and monitoring", "Simple, per route", "Harder, every query is different"], ["Best for", "Clear resources", "Many clients with different needs"]], "API styles", { widths: ["24%", "38%"] });
r.p("<b>Choice: REST</b>, because there is one client and the resources are clear.");
r.table(["Criterion", "Docker Compose", "Kubernetes"], [["Scale", "One machine", "Many machines"], ["Setup", "One file", "A cluster and many objects"], ["Recovery", "Restarts a failed container", "Also moves work to another machine"], ["Best for", "Development, demo, small shop", "Large systems with changing traffic"]], "Running the containers", { widths: ["24%", "38%"] });
r.p("<b>Choice: Docker Compose.</b> It fits one shop on one machine. The same images could later run on Kubernetes: the API keeps no session in memory and already has the health routes that Kubernetes needs. Only the sign-in limit, which is counted in memory, would have to move to a shared store.");
r.h2("3. Working environment");
r.h3("Hardware");
r.p(`The tests ran on a computer with Windows 11, a processor with 12 threads and 16 GB of memory. ${blank("Add the other computers of the team")}`);
r.h3("Languages and frameworks");
r.table(["Technology", "Version", "Use"], [["JavaScript", "ES modules", "Client, server, tests"], ["Node", "22", "Runs the server"], ["Express", "5", "Routes and middleware"], ["Mongoose", "9", "Data models and rules"], ["MongoDB", "8", "Database"], ["React", "19", "User interface"], ["Material UI", "9", "Components and themes"], ["React Router", "7", "Pages of the site"], ["Vite", "8", "Development server and build"]], "Languages and frameworks", { widths: ["28%", "20%"] });
r.h3("Tools");
r.table(["Tool", "Use"], [["Git and GitHub", "Versions of the code"], ["ESLint", "Code rules, with a plugin for unsafe patterns"], ["Vitest and Supertest", "Unit and integration tests"], ["Playwright and axe-core", "Browser and accessibility tests"], ["k6", "Load test"], ["OWASP ZAP", "Security scan"], ["Docker Compose and nginx", "Deployment"], ["Prometheus, Loki, Grafana", "Metrics, logs, dashboard"]], "Tools", { widths: ["35%"] });
r.h2("Conclusion");
r.p("The technologies are chosen. The next four chapters show how the shop was built with them, one sprint at a time.");

// ---------- Sprints
const sprint = (n, chapter, { intro, needs, cases, caseText, classText, sequences, screens, tested, end }) => {
  const { title, stories } = SPRINTS[n];
  r.h1(`Sprint ${n}: ${title}`, chapter);
  r.p(intro);
  r.h2("1. Sprint specification");
  r.h3("Sprint backlog");
  r.p(`Dates: ${blank("start")} to ${blank("end")}. Points: ${stories.reduce((s, x) => s + x[5], 0)}.`);
  r.table(["No.", "User story", "So that", "Points"], stories.map(([no, who, what, why, , p]) => [no, `As a${/^[aeo]/.test(who) ? "n" : ""} ${who}, I want to ${what}`, why, p]), `Backlog of sprint ${n}`, { widths: ["7%", "45%", "39%"], numbers: [3] });
  r.h3("Scrum board");
  r.p(`At the end of the sprint all ${stories.length} stories were done. ${blank("Add a screenshot of your board, for example from Trello or Jira")}`);
  r.h3("Detailed requirements");
  r.list(needs);
  r.h2("2. Design");
  r.h3("Use case diagram");
  r.figure(d.sprintCases[n], `Use case diagram of sprint ${n}`);
  r.h3("Textual description of the use cases");
  for (const [name, actor, before, steps, other, after] of cases) {
    r.table(["Use case", name], [["Actor", actor], ["Before", before], ["Main scenario", `<ol style="margin:0">${steps.map((s) => `<li>${s}</li>`).join("")}</ol>`], ["Other scenarios", other], ["After", after]], `Use case "${name}"`, { widths: ["20%"] });
  }
  if (caseText) r.p(caseText);
  r.h3(n === 4 ? "Parts concerned" : "Classes concerned");
  r.p(...classText);
  r.h3(sequences.length > 1 ? "Sequence diagrams" : "Sequence diagram");
  for (const [drawing, caption, explanation] of sequences) {
    r.figure(drawing, caption);
    r.p(explanation);
  }
  r.h2("3. Result");
  screens();
  if (tested) {
    r.h2("4. Tests of this sprint");
    r.list(tested);
  }
  r.h2("Conclusion");
  r.p(end);
};
const pair = (a, b, caption) => r.figure(`<div class="pair"><img src="${image(a)}" alt=""><img src="${image(b)}" alt=""></div>`, caption);

sprint(1, "Chapter IV", {
  intro: "The first sprint gives visitors a shop they can look around in, and lets them create an account.",
  needs: ["An email can only be used once, whatever its capital letters.", "A wrong email and a wrong password get the same answer, so nobody can find out who has an account.", "After 10 refused sign-ins in a minute, the next tries must wait.", "The search starts by itself when the visitor stops typing.", "Filters, sorting and the page number are kept in the address, so a list can be shared or bookmarked.", "The chosen theme is remembered, and the page never flashes in the wrong one."],
  cases: [
    ["Sign in", "Visitor", "The visitor has an account", ["The visitor enters an email and a password.", "The system checks both.", "The system records the sign-in and returns a session valid for 7 days.", "The visitor goes back to the page they came from. Staff and admins go to the dashboard."], "Wrong details: a message appears and the attempt is recorded. Too many tries: the system asks the visitor to wait.", "The visitor is signed in"],
    ["Filter the catalogue", "Visitor", "None", ["The visitor chooses a category, a price range, availability or an order.", "The system searches the database.", "The page shows the products, their number and the page links."], "Nothing found: the page says so and offers to clear the filters.", "The address holds the chosen filters"],
    ["Edit name and password", "Customer, staff, admin", "The user is signed in", ["The user opens the account page and chooses Edit details.", "The user changes the name, or enters a new and the current password.", "The system checks and saves."], "Wrong current password: nothing is changed.", "With a new password, all other sessions have ended"],
  ],
  classText: ["This sprint uses <b>User</b>, <b>Product</b>, <b>Specification</b> and <b>Image</b> from the class diagram of chapter II."],
  sequences: [
    [d.signInSequence, "Sequence diagram: sign in", "The password is compared with its hash and is never stored or logged. Both results are written to the audit log."],
    [d.catalogueSequence, "Sequence diagram: search the catalogue", "The client waits for a pause in the typing, so one word doesn't cause ten requests. Special characters are searched as plain text."],
  ],
  screens: () => {
    pair("home-dark.jpg", "home-light.jpg", "Home page in the dark and the light theme");
    r.shot("search.jpg", "Search with suggestions", "80%");
    r.shot("catalogue.jpg", "Catalogue with filters, sorting and number of products", "80%");
    r.shot("product.jpg", "Product page", "80%");
    r.shot("register.jpg", "Create an account", "74%");
    r.figure(`<div class="pair" style="width:76%;margin:0 auto"><img src="${image("phone-home.jpg")}" alt=""><img src="${image("phone-product.jpg")}" alt=""></div>`, "The shop on a phone. On the product page, the buy bar follows the visitor.");
  },
  tested: ["Accounts: new account, taken email, wrong details, made-up token, deleted account, new password.", "Catalogue: search, each filter, sorting, pages, an empty shop.", "In the browser: search with suggestions, filters, sign-in with the keyboard only, theme after a reload."],
  end: "Visitors can now find products and create an account. The next sprint lets them buy.",
});

sprint(2, "Chapter V", {
  intro: "The second sprint turns the catalogue into a shop: cart, checkout, order tracking and reviews.",
  needs: ["The cart only holds product numbers and quantities. The server adds names, prices and totals.", "An order with a changed price is charged at the real price.", "If one product of an order has sold out, no stock is taken for the others.", "An order keeps the price of the day, even if the product changes later.", "Only the first name and an initial are shown with a review.", "Payment is simulated. The site says so and never asks for card details."],
  cases: [
    ["Place an order", "Customer", "The cart holds at least one product and the customer is signed in", ["The customer opens the checkout and enters an address.", "The customer chooses a payment method and confirms.", "The system reads the prices and takes the stock.", "The system saves the order as Processing.", "The customer sees the confirmation with the order number."], "Not signed in: the sign-in page opens first, then the checkout. Sold out: the order is refused, all stock is returned, and the message names the product.", "The stock is lower, the order exists, the audit log has an entry"],
    ["Write a review", "Customer", "The customer is signed in and hasn't reviewed this product yet", ["The customer chooses 1 to 5 stars and writes a comment.", "The system checks whether the customer bought the product.", "The system saves the review and updates the average."], "A second review for the same product is refused. The customer can edit the first one.", "The review is visible, with a mark if it was a purchase"],
    ["Follow an order", "Customer", "The customer has an order", ["The customer opens the account page.", "The customer chooses an order.", "The page shows its steps, products, address and total."], "An order of another customer is refused.", "None"],
  ],
  classText: ["This sprint adds <b>Order</b>, <b>OrderItem</b>, <b>ShippingAddress</b> and <b>Review</b>."],
  sequences: [
    [d.orderSequence, "Sequence diagram: place an order", "Taking stock is one operation with a condition: \"take 2 if at least 2 are left\". The database runs these one after the other, so two customers can't both get the last item. We tested this with 10 orders at once for 3 items: 3 succeeded."],
    [d.reviewSequence, "Sequence diagram: write a review", "An index in the database refuses a second review for the same product, even if the customer clicks twice very quickly."],
  ],
  screens: () => {
    r.shot("cart.jpg", "The cart opens beside the page", "80%");
    r.shot("checkout.jpg", "Checkout with address, payment method and total", "80%");
    r.shot("order.jpg", "Confirmation and steps of an order", "80%");
    r.shot("account.jpg", "Account page with order history", "80%");
    r.shot("reviews.jpg", "Reviews with average, distribution and purchase mark", "80%");
  },
  tested: ["Orders: real price, too many items, missing address, deleted product, 10 orders at once, an error while saving.", "Reviews: one per customer, purchase mark, average after each change, rights of the author.", "In the browser: a new customer registers, orders and writes a review in one test."],
  end: "Customers can buy and share their opinion. The next sprint gives the people behind the shop their tools.",
});

sprint(3, "Chapter VI", {
  intro: "The third sprint builds the dashboard for staff and admins.",
  needs: ["Staff see orders and products, but no sales figures, users or audit log.", "The server checks the role on every request. Hiding a button is never the only protection.", "Orders can only move to the next step.", "Cancelling returns the stock exactly once.", "An admin can't change their own role or delete their own account.", "A user with an open order can't be deleted.", "The audit log can be searched, but not changed."],
  cases: [
    ["Ship and deliver an order", "Staff, admin", "The order is Processing", ["The employee finds the order by number, customer, status or date.", "The employee chooses Mark shipped.", "The system changes the status and records the action.", "After delivery, the employee chooses Mark delivered."], "Someone else was faster: the system says so and shows the current status.", "The customer sees the new step"],
    ["Cancel an order", "Admin", "The order is Processing", ["The admin chooses Cancel order.", "The system asks for confirmation.", "The system cancels the order and returns the stock."], "Already shipped: refused. Staff don't see the button, and the server refuses the request.", "The stock is back and sales no longer count the order"],
    ["Add a product", "Admin", "The admin is signed in", ["The admin enters name, price, stock, category and description.", "The admin uploads a photo or enters its web address.", "The admin adds more photos and specifications if needed.", "The system checks and saves."], "A file that isn't a photo, or a negative price, is refused.", "The product is in the shop"],
    ["Change a role", "Admin", "The user exists and isn't the admin themself", ["The admin searches the user.", "The admin chooses a role and confirms.", "The new role applies to the next request."], "Unknown role or own account: refused.", "The audit log holds the old and the new role"],
  ],
  classText: ["This sprint adds <b>AuditLog</b> and the role <b>Staff</b> in <b>User</b>. Entries copy the name and the role of the person, so they stay readable after an account is deleted."],
  sequences: [
    [d.statusSequence, "Sequence diagram: move an order to the next step", "The change only happens if the order still has the expected status. When five admins cancelled one order at the same moment in our test, one succeeded and the stock came back once."],
    [d.roleSequence, "Sequence diagram: change a role", "The role is read from the database on each request, so taking a right away works immediately."],
  ],
  screens: () => {
    r.shot("admin-sales.jpg", "Sales overview with best sellers and categories", "76%");
    r.shot("admin-orders.jpg", "Orders, seen by an admin", "80%");
    r.shot("staff.jpg", "The same dashboard, seen by staff: no sales, no other sections, no cancelling", "80%");
    r.shot("admin-products.jpg", "Products with stock that can be changed in the list", "80%");
    r.shot("admin-form.jpg", "Add a product", "80%");
    r.shot("admin-users.jpg", "Users and roles", "80%");
    r.shot("admin-audit.jpg", "Audit log", "80%");
  },
  tested: ["Roles: every protected route, tried by a visitor, a customer, staff and an admin.", "Orders: each step, steps in the wrong order, five cancellations at once.", "Sales: totals by week, month and year, without cancelled orders.", "In the browser: staff ship and deliver, an admin cancels and finds the entry in the audit log, adds, edits and deletes a product, changes a role and deletes a user."],
  end: "The shop is complete. The last sprint proves its quality and prepares it for operation.",
});

sprint(4, "Chapter VII", {
  intro: "The fourth sprint answers a simple question: how do we know that the shop is good? It covers tests, security, deployment and monitoring.",
  needs: ["Tests never touch the real database. They refuse to start on a database that isn't local.", "Passwords for Docker are created at random and never stored in Git.", "The metrics can't be read from the internet.", "Unexpected errors are logged with details, but visitors only see a general message.", "The server finishes running requests before it stops."],
  cases: [
    ["Start the shop", "Developer", "Docker is running", ["The developer runs <code>npm run docker:setup</code> once.", "The developer runs <code>npm run docker:up</code>.", "Docker builds the images and starts the services in the right order.", "Demo products, accounts and orders are added to the empty database."], "No passwords yet: the command says which step is missing.", "The shop is at localhost:8080, Grafana at localhost:3000"],
    ["React to an outage", "Owner", "Monitoring is running", ["The API stops.", "The site stays visible and says that the shop is taking a short break.", "Prometheus sets off the alert.", "The owner sees it in Grafana and reads the logs.", "The owner starts the API again."], "The database stops: the API stays up, answers 503 at once, and connects again by itself.", "The alert clears by itself"],
  ],
  classText: ["No new class was needed. This sprint adds security steps in front of the routes, metrics, logs, health routes, tests and the Docker files."],
  sequences: [[d.alertSequence, "Sequence diagram: from a problem to an alert", `In our outage test the alert came ${f.alertAfter} seconds after the API stopped. It is set to wait 15 seconds, so a short restart doesn't raise a false alarm.`]],
  screens: () => {
    r.h3("Tests");
    r.figure(d.pyramid(f.unit, f.integration, f.e2e), "Automated tests by layer");
    r.table(["Result", "Value"], [["Automated tests", `${tests}, all passed`], ["Server code covered", `${f.statements}% of statements, ${f.branches}% of branches, ${f.functions}% of functions, ${f.lines}% of lines`], ["Browsers", `${f.browser("chromium")} tests in Chromium, ${f.browser("firefox")} in Firefox, ${f.browser("phone")} on a phone`], ["Accessibility", `${f.browser("accessibility")} tests, no violations of the WCAG 2.1 A and AA rules that axe can check`]], "Results of the tests", { widths: ["30%"] });
    r.p("To show the browser tests live, <code>npm run test:e2e:watch</code> opens a browser and plays a customer's journey.");
    r.h3("Defects found and fixed");
    r.table(["Found", "How", "Fix"], DEFECTS.map(([a, b, c]) => [a, b, c]), "Defects found and fixed", { widths: ["43%", "15%"] });
    r.h3("Security");
    r.figure(d.pipeline, "Protection steps for each request");
    r.table(["Attack", "Example", "Result"], [["Database and SQL injection", "<code>{\"$gt\": \"\"}</code> or <code>' OR '1'='1' --</code> as email", "Refused"], ["Cross-site scripting", "A script inside a review", "Shown as text, never run"], ["Cross-site request forgery", "An order sent from another site", "401, no permission"], ["Path traversal", "<code>/..%2f..%2fetc%2fpasswd</code>", "No file"], ["Command injection", "<code>$(sleep 5)</code> as a search", "No products, no delay"], ["Taking rights", "Role \"admin\" in a name change, changed token", "Ignored or refused"], ["Guessing passwords", "14 tries in a row", "Blocked after 10 refused tries in a minute"]], "Attacks on the running shop", { widths: ["27%", "43%"] });
    r.p(`The script <code>npm run test:attacks</code> made ${f.attacks + f.through} attempts and ${f.attacks} were blocked. OWASP ZAP also scanned the site and every API route: it reported ${f.zapSite.high.length + f.zapApi.high.length} high and ${f.zapSite.medium.length + f.zapApi.medium.length} medium warnings. The ISO 25010 report discusses them.`);
    r.h3("Performance");
    r.figure(bars(f.times, { unit: " ms", label: 110 }), "Time within which 95% of requests were answered, with 55 users at once");
    r.p(`k6 sent ${f.requests.toLocaleString("en-US")} requests in under a minute, and ${f.failedRequests} failed. 95% were answered within ${f.p95} ms, and the slowest took ${f.slowest} ms. The test ran on the same computer as the shop, so internet delay is not included.`);
    r.h3("Deployment");
    r.p("Each image only holds what it needs: the website's image has no source code and no Node, and the server runs without administrator rights. Each service has a health check, and the next one waits for it. Data stays in a Docker volume when containers are replaced.");
    r.p("For a public version, the same images would run on a rented server behind HTTPS, with MongoDB Atlas as the database. GitHub Actions checks each push to GitHub, and its first run passed.");
    r.h3("Monitoring");
    r.shot("grafana.png", "Live Grafana dashboard after a load test and the attack script");
    r.table(["Alert", "When"], [["ApiDown", "No answer for 15 seconds"], ["ManyServerErrors", "More than 5% of requests fail for 30 seconds"], ["SlowApi", "5% of requests take longer than half a second, for one minute"], ["PasswordGuessing", "More than 5 refused sign-ins in one minute"]], "Alerts", { widths: ["30%"] });
    r.p("The alerts appear in Prometheus and on the dashboard. Sending them by email is a next step.");
  },
  end: "The shop is tested, attacked, measured, and visible on a dashboard. The weaknesses that this sprint found have been fixed.",
});

// ---------- Conclusion
r.h1("General conclusion");
r.p(
  "This project produced a complete online shop: customers find, order and review products, staff prepare orders, and admins run the business. Three roles, ten business rules and an audit log keep the work correct and traceable.",
  `The second goal was proof. ${tests} automated tests pass, ${f.attacks} attacks were blocked, and 95% of requests are answered within ${f.p95} ms with 55 users on our test computer. The shop starts with one command and can be watched live.`,
  "The most useful lesson came from the tests that failed. Reading the code had not shown us that visitors would wait many seconds during an outage, or that voice control missed two buttons. Measuring did.",
);
r.h2("Limits");
r.list(["Payments are simulated and nothing is delivered.", "The shop runs on one computer. It isn't online yet, and has no HTTPS or database backups there.", "Accessibility was only checked automatically, and Safari was not tested.", "The client has no unit tests. Browser tests cover it instead."]);
r.h2("Future work");
r.list(["Put the shop online with HTTPS, backups and alerts by email.", "Connect a real payment provider in test mode, then live.", "Move the session from the browser's storage to a protected cookie.", "Send emails for orders and forgotten passwords.", "Add sizes and colours to products, and more languages.", "Test with real customers, including users of screen readers."]);
r.h2("Personal view");
r.p(blank("Add what each team member learned, in a few lines"));

r.h1("Webography");
r.list([
  "Baymard Institute, <i>Cart Abandonment Rate Statistics</i>. <a href=\"https://baymard.com/lists/cart-abandonment-rate\">baymard.com/lists/cart-abandonment-rate</a>, read on 1 January 2027.",
  "L. Oudoud, <i>Un quart des Marocains achètent désormais en ligne, en hausse de 65% en cinq ans</i>, Le360, 3 November 2025. <a href=\"https://fr.le360.ma/economie/un-quart-des-marocains-achetent-desormais-en-ligne-en-hausse-de-65-en-cinq-ans_NJBP7FBCGJF4TCG4MKYEVOJMU4/\">fr.le360.ma</a>, read on 1 January 2027.",
  "ISO, <i>ISO/IEC 25010:2011, System and software quality models</i>. <a href=\"https://www.iso.org/standard/35733.html\">iso.org/standard/35733.html</a>",
  "OWASP, <i>Top 10 web application security risks</i>. <a href=\"https://owasp.org/www-project-top-ten/\">owasp.org/www-project-top-ten</a>",
  "W3C, <i>Web Content Accessibility Guidelines 2.1</i>. <a href=\"https://www.w3.org/TR/WCAG21/\">w3.org/TR/WCAG21</a>",
  "K. Schwaber, J. Sutherland, <i>The Scrum Guide</i>. <a href=\"https://scrumguides.org\">scrumguides.org</a>",
  ...[["React", "react.dev"], ["Express", "expressjs.com"], ["Mongoose", "mongoosejs.com"], ["MongoDB", "mongodb.com/docs"], ["Playwright", "playwright.dev"], ["Vitest", "vitest.dev"], ["k6", "grafana.com/docs/k6"], ["OWASP ZAP", "zaproxy.org"], ["Docker Compose", "docs.docker.com/compose"], ["Prometheus", "prometheus.io/docs"], ["Grafana", "grafana.com/docs"]].map(([n, u]) => `${n}, documentation. <a href="https://${u}">${u}</a>`),
], "ol");

await r.save("docs/reports/Afterlit_PFE_Report.pdf", { title: "Afterlit: final project report", cover, footer: "Afterlit, final project report" });
console.log("PFE report written");
