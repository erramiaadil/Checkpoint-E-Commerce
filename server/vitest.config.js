import { defineConfig } from "vitest/config";

const env = {
  JWT_SECRET: "only-for-tests",
  LOG_LEVEL: "silent",
};

export default defineConfig({
  test: {
    coverage: {
      provider: "v8",
      include: ["app.js", "controllers", "middleware", "models", "routes", "utils"],
      reporter: ["text", "json-summary", "html"],
      thresholds: { statements: 85, branches: 75, functions: 85, lines: 85 },
    },
    projects: [
      { test: { name: "unit", include: ["tests/unit/**/*.test.js"], env } },
      {
        test: {
          name: "integration",
          include: ["tests/integration/**/*.test.js"],
          env,
          testTimeout: 20_000,
          hookTimeout: 30_000,
        },
      },
    ],
  },
});
