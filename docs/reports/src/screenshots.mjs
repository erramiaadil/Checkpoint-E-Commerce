// Takes the screenshots of the reports from the running Docker shop.
//   node docs/reports/src/screenshots.mjs
import { chromium, devices } from "@playwright/test";
import { readFileSync } from "node:fs";

const env = (name) => readFileSync(".env", "utf8").match(new RegExp(`^${name}=(.+)$`, "m"))[1].trim();
const SHOP = "http://localhost:8080";
const browser = await chromium.launch();
const open = async (options, theme) => {
  const context = await browser.newContext({ baseURL: SHOP, deviceScaleFactor: 1.5, reducedMotion: "reduce", ...options });
  await context.addInitScript((mode) => localStorage.setItem("mui-mode", mode), theme);
  return context.newPage();
};
const shot = async (page, name, options) => {
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(1200);
  await page.screenshot({ path: `docs/reports/images/${name}.jpg`, type: "jpeg", quality: 82, ...options });
  console.log(name);
};
const signIn = async (page, email) => {
  await page.goto("/login");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel(/^Password/).fill(env("DEMO_PASSWORD"));
  await page.getByRole("main").getByRole("button", { name: "Sign in" }).click();
  await page.waitForURL((url) => !url.pathname.includes("login"));
};
const size = { viewport: { width: 1280, height: 800 } };

const visit = async () => {
  const page = await open(size, "dark");
  await page.goto("/");
  await shot(page, "home-dark");
  await page.goto("/?category=All");
  await shot(page, "catalogue");
  await page.getByRole("main").getByText(/Keychron K2/).first().click();
  await shot(page, "product");
  await page.goto("/");
  await page.getByPlaceholder("Search products").filter({ visible: true }).fill("so");
  await page.getByRole("option").first().waitFor();
  await shot(page, "search");
  await page.goto("/register");
  await shot(page, "register");
  await page.context().close();
  const light = await open(size, "light");
  await light.goto("/");
  await shot(light, "home-light");
  await light.context().close();
};
const buy = async () => {
  const page = await open(size, "light");
  await signIn(page, "omar@demo.test");
  await page.goto("/?category=Accessories");
  await page.getByRole("main").getByText(/Bellroy/).first().click();
  await page.getByRole("main").getByRole("button", { name: "Add to cart" }).first().click();
  await shot(page, "cart");
  await page.goto("/checkout");
  await page.getByLabel("Street address").fill("12 Demo Street");
  await page.getByLabel("City").fill("Demo City");
  await page.getByLabel("Postal code").fill("10000");
  await page.getByLabel("Country").fill("Morocco");
  await shot(page, "checkout");
  await page.getByRole("button", { name: /place order/i }).click();
  await page.getByText(/Your order has been placed/).waitFor();
  await shot(page, "order");
  await page.goto("/profile");
  await shot(page, "account");
  await page.goto("/?category=All");
  await page.getByRole("main").getByText(/Keychron K2/).first().click();
  await page.locator("#reviews").scrollIntoViewIfNeeded();
  await page.locator("#reviews").evaluate((el) => el.scrollIntoView());
  await shot(page, "reviews");
  await page.context().close();
};
const manage = async () => {
  const staff = await open(size, "light");
  await signIn(staff, "staff@demo.test");
  await shot(staff, "staff");
  await staff.getByRole("button", { name: /^Mark shipped/ }).last().click();
  await staff.waitForTimeout(500);
  await staff.getByRole("button", { name: /^Mark delivered/ }).last().click();
  await staff.waitForTimeout(500);
  await staff.context().close();
  const page = await open(size, "light");
  await signIn(page, "admin@demo.test");
  await shot(page, "admin-sales", { fullPage: true });
  for (const [tab, name] of [[/Orders/, "admin-orders"], [/Products/, "admin-products"], ["Reviews", "admin-reviews"], ["Users", "admin-users"], ["Audit log", "admin-audit"]]) {
    await page.getByRole("tab", { name: tab }).click();
    await shot(page, name);
  }
  await page.getByRole("button", { name: "Add product" }).click();
  await shot(page, "admin-form");
  await page.context().close();
};
const phone = async () => {
  const page = await open({ ...devices["Pixel 7"], deviceScaleFactor: 2 }, "dark");
  await page.goto("/");
  await shot(page, "phone-home");
  await page.goto("/?category=All");
  await page.getByRole("main").getByText(/Apple Watch/).first().click();
  await page.locator("#reviews").evaluate((el) => el.scrollIntoView());
  await shot(page, "phone-product");
  await page.context().close();
};
await visit();
await buy();
await Promise.all([manage(), phone()]);
await browser.close();
