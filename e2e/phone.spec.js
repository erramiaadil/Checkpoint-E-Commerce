import { expect, test } from "@playwright/test";
import { signIn } from "./helpers.js";

const fits = (page) =>
  page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);

test("pages fit a phone without scrolling sideways", async ({ page }) => {
  for (const path of ["/", "/?category=All", "/about", "/cart", "/login", "/register"]) {
    await page.goto(path);
    await expect(page.getByRole("heading").first()).toBeVisible();
    expect(await fits(page), path).toBe(true);
  }
});

test("the buy bar appears after scrolling, and adds to the cart", async ({ page }) => {
  await page.goto("/?category=Wearables");
  await page.getByRole("main").getByText("Apple Watch Series 9").first().click();
  const bar = page.getByRole("region", { name: "Buy this product" });
  await expect(bar).toBeHidden();
  await page.locator("#reviews").scrollIntoViewIfNeeded();
  await page.locator("#reviews").evaluate((el) => el.scrollIntoView());
  await bar.getByRole("button", { name: "Add to cart" }).click();
  await expect(page.getByRole("dialog", { name: "Shopping cart" })).toContainText("Apple Watch");
});

test("the dashboard works on a phone", async ({ page }) => {
  await signIn(page, "admin@demo.test");
  for (const tab of [/Orders/, /Products/, "Reviews", "Users", "Audit log"]) {
    await page.getByRole("tab", { name: tab }).click();
    await expect(page.getByRole("tab", { name: tab })).toHaveAttribute("aria-selected", "true");
    await page.waitForLoadState("networkidle");
    expect(await fits(page), String(tab)).toBe(true);
  }
});
