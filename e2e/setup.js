import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import { E2E } from "../playwright.config.js";

// Starts each run from the same demo data
export default async function setup() {
  if (!/^mongodb:\/\/(127\.0\.0\.1|localhost):\d+\/afterlit_e2e$/.test(E2E.MONGO_URI)) {
    throw new Error("These tests only run on a local test database");
  }
  const mongoose = createRequire(
    new URL("../server/package.json", import.meta.url),
  )("mongoose");
  await mongoose.connect(E2E.MONGO_URI);
  await Promise.all(
    (await mongoose.connection.db.collections()).map((c) => c.deleteMany({})),
  );
  await mongoose.disconnect();
  execFileSync(process.execPath, ["demo.js"], {
    cwd: new URL("../server", import.meta.url),
    env: { ...process.env, ...E2E },
    stdio: "inherit",
  });
}
