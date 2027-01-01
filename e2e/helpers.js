import { expect } from "@playwright/test";

export const PASSWORD = "demo-password";

export const signIn = async (page, email) => {
  await page.goto("/login");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel(/^Password/).fill(PASSWORD);
  await page.getByRole("main").getByRole("button", { name: "Sign in" }).click();
  await expect(page).not.toHaveURL(/login/);
};

// A new customer, so tests running at the same time don't get in each other's way
export const register = async (page, name) => {
  const email = `${name.replaceAll(" ", ".")}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}@example.test`;
  await page.goto("/register");
  await page.getByLabel("Full name").fill(name);
  await page.getByLabel("Email").fill(email);
  await page.getByLabel(/^Password/).fill(PASSWORD);
  await page.getByRole("main").getByRole("button", { name: "Create account" }).click();
  await expect(page).not.toHaveURL(/register/);
  return email;
};
