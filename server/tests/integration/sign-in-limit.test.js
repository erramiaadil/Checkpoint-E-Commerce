import request from "supertest";
import { expect, it } from "vitest";
import { createApp } from "../../app.js";
import { signIn, useDatabase } from "./helpers.js";

// On its own, because it uses up the limit for the rest of the file
useDatabase("limit");

it("locks out password guessing after 10 tries, but not normal sign-ins", async () => {
  const { email } = await signIn();
  const app = createApp();
  const attempt = (password) =>
    request(app).post("/api/auth/login").send({ email, password });
  for (let i = 0; i < 12; i++) {
    expect((await attempt("test-password")).status).toBe(200);
  }
  const guesses = [];
  for (let i = 0; i < 12; i++) guesses.push((await attempt(`guess-${i}`)).status);
  expect(guesses).toEqual([...Array(10).fill(401), 429, 429]);
  expect((await attempt("test-password")).status).toBe(429);
});
