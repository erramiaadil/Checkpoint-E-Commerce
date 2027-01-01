import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { signIn } from "./helpers.js";

// Checks every kind of page against WCAG 2.1 level AA, in both themes
const check = async (page, name) => {
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  const found = violations.map(
    ({ id, impact, nodes }) => `${impact} ${id}: ${nodes.map((n) => n.target).join(" | ")}`,
  );
  expect.soft(found, name).toEqual([]);
};

for (const theme of ["dark", "light"]) {
  // One test for each page, so they can run side by side
  for (const path of ["/", "/?category=All", "/about", "/cart", "/login", "/register", "product"]) {
    test(`${path} is accessible in the ${theme} theme`, async ({ page }) => {
      await page.addInitScript((mode) => localStorage.setItem("mui-mode", mode), theme);
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto(path === "product" ? "/?category=Electronics" : path);
      if (path === "product") {
        await page.getByRole("main").getByText(/Sony WH-1000XM5/).first().click();
      }
      await page.waitForLoadState("networkidle");
      await check(page, path);
    });
  }

  test(`checkout and order pages are accessible in the ${theme} theme`, async ({ page }) => {
    await page.addInitScript((mode) => localStorage.setItem("mui-mode", mode), theme);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await signIn(page, "lena@demo.test");
    await page.goto("/?category=Footwear");
    await page.getByRole("button", { name: /^Add to cart: Nike/ }).click();
    await expect(page.getByRole("dialog", { name: "Shopping cart" })).toContainText("Nike");
    await page.goto("/checkout");
    await page.waitForLoadState("networkidle");
    await expect(page.getByRole("button", { name: "Place order" })).toBeVisible();
    await check(page, "checkout");
    await page.goto("/profile");
    await page.getByRole("link", { name: /View order/ }).first().click();
    await expect(page.getByRole("heading", { name: /^Order #/ })).toBeVisible();
    await page.waitForLoadState("networkidle");
    await check(page, "order");
  });

  test(`signed-in pages are accessible in the ${theme} theme`, async ({ page }) => {
    await page.addInitScript((mode) => localStorage.setItem("mui-mode", mode), theme);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await signIn(page, "admin@demo.test");
    for (const tab of ["Sales", /Orders/, /Products/, "Reviews", "Users", "Audit log"]) {
      await page.getByRole("tab", { name: tab }).click();
      await page.waitForLoadState("networkidle");
      await check(page, `dashboard ${tab}`);
    }
    await page.goto("/profile");
    await page.waitForLoadState("networkidle");
    await check(page, "account");
  });
}
