import { expect, test } from "@playwright/test";
import { PASSWORD, register, signIn } from "./helpers.js";

test("a visitor finds a product by searching", async ({ page }) => {
  await page.goto("/");
  const box = page.getByPlaceholder("Search products").filter({ visible: true });
  await box.fill("keychron");
  await page.getByRole("option", { name: /Keychron K2/ }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/Keychron K2/);
  await expect(page.getByRole("rowheader", { name: "Layout" })).toBeVisible();
});

test("a visitor filters by category", async ({ page }) => {
  await page.goto("/?category=Footwear");
  const main = page.getByRole("main");
  await expect(main.getByText("1 product", { exact: true })).toBeVisible();
  await expect(main.getByText("Nike Air Zoom Pegasus 40").first()).toBeVisible();
});

test("a new customer registers, orders and reviews a product", async ({ page }) => {
  await register(page, "Nora Shopper");

  await page.goto("/?category=Accessories");
  await page.getByRole("main").getByText("Bellroy Classic Backpack Plus").first().click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/Bellroy/);
  await page.getByRole("main").getByRole("button", { name: "Increase quantity" }).click();
  await page.getByRole("main").getByRole("button", { name: "Add to cart" }).first().click();
  const cart = page.getByRole("dialog", { name: "Shopping cart" });
  await expect(cart).toContainText("$358.00");

  await page.goto("/checkout");
  await page.getByLabel("Street address").fill("1 Test Street");
  await page.getByLabel("City").fill("Testville");
  await page.getByLabel("Postal code").fill("10000");
  await page.getByLabel("Country").fill("Morocco");
  await page.getByRole("button", { name: /place order/i }).click();
  await expect(page.getByText(/Your order has been placed/)).toBeVisible();
  await expect(page.getByRole("main")).toContainText("$358.00");

  await page.goto("/?category=Accessories");
  await page.getByRole("main").getByText("Bellroy Classic Backpack Plus").first().click();
  await page.getByLabel("Your rating").locator("label").nth(3).click();
  await page.getByLabel("Your comment").fill("Holds more than it looks.");
  await page.getByRole("button", { name: "Post review" }).click();
  const reviews = page.locator("#reviews");
  await expect(reviews.getByText("Holds more than it looks.").first()).toBeVisible();
  await expect(reviews.getByText("Nora S.").first()).toBeVisible();
});

test("a wrong password is refused with a clear message", async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel("Email").fill("lena@demo.test");
  await page.getByLabel(/^Password/).fill("not-the-password");
  await page.getByRole("main").getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("alert")).toHaveText(/Invalid email or password/);
});

test("signing in works with the keyboard alone", async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel("Email").focus();
  await page.keyboard.type("lena@demo.test");
  await page.keyboard.press("Tab");
  await page.keyboard.type(PASSWORD);
  await page.keyboard.press("Enter");
  await expect(page).not.toHaveURL(/login/);
});

test("checkout asks visitors to sign in, and customers can't open the dashboard", async ({ page }) => {
  await page.goto("/checkout");
  await expect(page).toHaveURL(/login/);
  await signIn(page, "mia@demo.test");
  await page.goto("/admin");
  await expect(page).not.toHaveURL(/admin/);
});

test("a customer changes their name", async ({ page }) => {
  await register(page, "Old Name");
  await page.goto("/profile");
  await page.getByRole("button", { name: "Edit details" }).click();
  await page.getByLabel("Name").fill("New Name");
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByRole("main")).toContainText("New Name");
  await page.reload();
  await expect(page.getByRole("main")).toContainText("New Name");
});

test("the chosen theme is kept", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Switch to light theme" }).click();
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
});

test("an unknown address explains itself", async ({ page }) => {
  await page.goto("/no/such/page");
  await expect(page.getByRole("main").getByRole("link").first()).toBeVisible();
  await expect(page).toHaveTitle(/not found/i);
});

test("a script inside a review is shown as text and never runs", async ({ page }) => {
  const script = "<img src=x onerror=alert(1)><script>alert(2)</script>";
  let ran = false;
  page.on("dialog", (dialog) => {
    ran = true;
    return dialog.dismiss();
  });
  await register(page, "Mal Lory");
  await page.goto("/?category=Wearables");
  await page.getByRole("main").getByText("Apple Watch Series 9").first().click();
  await page.getByLabel("Your rating").locator("label").nth(0).click();
  await page.getByLabel("Your comment").fill(script);
  await page.getByRole("button", { name: "Post review" }).click();
  await expect(page.locator("#reviews").getByText(script).first()).toBeVisible();
  await page.reload();
  await expect(page.locator("#reviews").getByText(script).first()).toBeVisible();
  expect(ran).toBe(false);
});
