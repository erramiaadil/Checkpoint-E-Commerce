import { defineConfig, devices } from "@playwright/test";

const API = "http://localhost:5057";
const SITE = "http://localhost:4173";

// A database, server and site of their own, so the tests never touch real data
export const E2E = {
  PORT: "5057",
  MONGO_URI: `${process.env.TEST_MONGO_URL || "mongodb://127.0.0.1:27018"}/afterlit_e2e`,
  JWT_SECRET: "only-for-tests",
  CLIENT_URL: SITE,
  DEMO_PASSWORD: "demo-password",
  LOG_LEVEL: "warn",
};

// E2E_CHANNEL=chrome uses the Chrome on this computer instead of Playwright's own
const channel = process.env.E2E_CHANNEL;
const journeys = /(shop|admin)\.spec\.js/;

export default defineConfig({
  testDir: "e2e",
  globalSetup: "./e2e/setup.js",
  fullyParallel: true,
  workers: 4,
  retries: 0, // A test that only passes sometimes is a problem to look at
  timeout: 20_000,

  forbidOnly: Boolean(process.env.CI),
  reporter: [["list"], ["html", { open: "never" }]],
  use: { baseURL: SITE, actionTimeout: 7_000, screenshot: "only-on-failure", trace: "retain-on-failure" },
  projects: [
    { name: "chromium", testMatch: journeys, use: { ...devices["Desktop Chrome"], channel } },
    // Firefox starts and draws more slowly
    { name: "firefox", testMatch: journeys, timeout: 40_000, use: devices["Desktop Firefox"] },
    { name: "accessibility", testMatch: /accessibility\.spec\.js/, use: { ...devices["Desktop Chrome"], channel } },
    { name: "phone", testMatch: /phone\.spec\.js/, use: { ...devices["Pixel 7"], channel } },
  ],
  webServer: [
    { command: "node server.js", cwd: "server", env: E2E, url: `${API}/api/health` },
    {
      command: "npx vite build --outDir ../test-results/site --emptyOutDir && npx vite preview --outDir ../test-results/site --port 4173 --strictPort",
      cwd: "client",
      env: { VITE_API_URL: `${API}/api` },
      url: SITE,
    },
  ],
});
