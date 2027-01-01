import { expect, test } from "@playwright/test";
import { PASSWORD, register, signIn } from "./helpers.js";

const API = "http://localhost:5057/api";

// Places an order through the API and returns the short number the site shows
const placeOrder = async (request, email) => {
  const login = await request.post(`${API}/auth/login`, {
    data: { email, password: PASSWORD },
  });
  const { token } = await login.json();
  const { items } = await (await request.get(`${API}/products?keyword=logitech`)).json();
  const order = await request.post(`${API}/orders`, {
    headers: { Authorization: `Bearer ${token}` },
    data: {
      orderItems: [{ _id: items[0]._id, qty: 1 }],
      shippingAddress: { address: "1 Test St", city: "T", postalCode: "1", country: "M" },
      paymentMethod: "PayPal",
    },
  });
  expect(order.status()).toBe(201);
  return `#${(await order.json())._id.slice(-8).toUpperCase()}`;
};

test("staff ship and deliver an order, and see only their sections", async ({ page, request, browser }) => {
  const visitor = await browser.newPage();
  const email = await register(visitor, "Ivy Buyer");
  await visitor.close();
  const number = await placeOrder(request, email);

  await signIn(page, "staff@demo.test");
  await expect(page).toHaveURL(/admin/);
  await expect(page.getByRole("tab")).toHaveText([/^Orders/, /^Products/]);
  await expect(page.getByText("Total sales")).toHaveCount(0);

  await page.getByLabel("Customer or order number").fill(number);
  await expect(page.getByRole("row")).toHaveCount(2); // The heading and this order
  const row = page.getByRole("row").filter({ hasText: number });
  await expect(row).toContainText("Processing");
  await expect(page.getByRole("button", { name: /Cancel order/ })).toHaveCount(0);
  await row.getByRole("button", { name: `Mark shipped: order ${number}` }).click();
  await expect(row).toContainText("Shipped");
  await row.getByRole("button", { name: `Mark delivered: order ${number}` }).click();
  await expect(row).toContainText("Delivered");

  await page.getByRole("tab", { name: /Products/ }).click();
  await expect(page.getByLabel("Stock of Keychron K2 Mechanical Keyboard")).toBeVisible();
  await expect(page.getByRole("button", { name: /^(Edit|Delete)/ })).toHaveCount(0);
});

test("an admin cancels an order, and it appears in the audit log", async ({ page, request, browser }) => {
  const visitor = await browser.newPage();
  const email = await register(visitor, "Ned Buyer");
  await visitor.close();
  const number = await placeOrder(request, email);

  await signIn(page, "admin@demo.test");
  await page.getByRole("tab", { name: /Orders/ }).click();
  await page.getByLabel("Customer or order number").fill(number);
  await expect(page.getByRole("row")).toHaveCount(2); // The heading and this order
  await page.getByRole("button", { name: `Cancel order ${number}` }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Cancel order" }).click();
  await expect(page.getByRole("row").filter({ hasText: number })).toContainText("Cancelled");

  await page.getByRole("tab", { name: "Audit log" }).click();
  await page.getByLabel("Person, product or order").fill(number);
  const entries = page.getByRole("row").filter({ hasText: number });
  await expect(entries.filter({ hasText: "Order cancelled" })).toContainText("Ada Admin");
  await expect(entries.filter({ hasText: "Order placed" })).toContainText("Ned Buyer");
});

test("an admin adds, edits and deletes a product", async ({ page }, { project }) => {
  const name = `Test lamp ${project.name}`;
  await signIn(page, "admin@demo.test");
  await page.getByRole("button", { name: "Add product" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Name", { exact: false }).first().fill(name);
  await dialog.getByLabel(/^Price/).fill("25");
  await dialog.getByLabel(/^Stock/).fill("3");
  await dialog.getByLabel("Or paste an image URL").first().fill("https://example.com/lamp.jpg");
  await dialog.getByLabel(/^Description/).fill("Made by a test");
  await dialog.getByLabel(/^Category/).click();
  await page.getByRole("option", { name: "Accessories" }).click();
  await dialog.getByRole("button", { name: "Add product" }).click();
  await expect(dialog).toBeHidden();

  await page.getByRole("tab", { name: /Products/ }).click();
  const row = page.getByRole("row").filter({ hasText: name });
  await expect(row).toContainText("$25.00");
  await row.getByRole("button", { name: `Edit ${name}` }).click();
  await page.getByRole("dialog").getByLabel(/^Price/).fill("30");
  await page.getByRole("dialog").getByRole("button", { name: "Save changes" }).click();
  await expect(row).toContainText("$30.00");
  await row.getByRole("button", { name: `Delete ${name}` }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Delete" }).click();
  await expect(row).toHaveCount(0);
});

test("an admin makes a customer staff, then deletes them", async ({ page, browser }) => {
  const visitor = await browser.newPage();
  const email = await register(visitor, "Pat Promoted");
  await visitor.close();

  await signIn(page, "admin@demo.test");
  await page.getByRole("tab", { name: "Users" }).click();
  await page.getByLabel("Name or email").fill(email);
  const row = page.getByRole("row").filter({ hasText: email });
  await row.getByLabel("Role of Pat Promoted: Customer").click();
  await page.getByRole("option", { name: "Staff" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Change role" }).click();
  await expect(row.getByLabel("Role of Pat Promoted: Staff")).toBeVisible();
  await row.getByRole("button", { name: "Delete Pat Promoted" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Delete" }).click();
  await expect(row).toHaveCount(0);
});

test("the sales overview shows figures for each period", async ({ page }) => {
  await signIn(page, "admin@demo.test");
  await expect(page.getByText("Total sales")).toBeVisible();
  await expect(page.getByRole("main")).toContainText(/Best sellers/i);
});
