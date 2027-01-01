// Switches off parts of the running Docker shop and measures how it copes.
//   npm run test:outage
import { execFileSync } from "node:child_process";

const SHOP = "http://localhost:8080";
const compose = (...args) => execFileSync("docker", ["compose", ...args], { stdio: "ignore" });
const sleep = (ms) => new Promise((done) => setTimeout(done, ms));
const ask = async (url) => {
  const started = Date.now();
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(15000) });
    const text = await res.text();
    return { status: res.status, text, ms: Date.now() - started };
  } catch (error) {
    return { status: error.name, text: "", ms: Date.now() - started };
  }
};
const until = async (test, started = Date.now(), limit = 60) => {
  while (!(await test())) {
    if (Date.now() - started > limit * 1000) return "not within the limit";
    await sleep(500);
  }
  return `after ${((Date.now() - started) / 1000).toFixed(1)} s`;
};
const ready = async () => (await ask(`${SHOP}/api/ready`)).status === 200;
const firing = async (name) =>
  (await ask("http://localhost:9090/api/v1/alerts")).text.includes(`"alertname":"${name}"`) &&
  /"state":"firing"/.test((await ask("http://localhost:9090/api/v1/alerts")).text);
const show = async (name, path) => {
  const { status, text, ms } = await ask(SHOP + path);
  console.log(`  ${name}: ${status} in ${ms} ms${/^\{/.test(text) ? `  ${text.slice(0, 90)}` : ""}`);
};
const everything = async () => {
  await show("Website ", "/");
  await show("Alive?  ", "/api/health");
  await show("Ready?  ", "/api/ready");
  await show("Products", "/api/products?limit=1");
};

console.log("Before");
await everything();

console.log("\nDatabase stopped");
compose("stop", "-t", "2", "db");
await sleep(1000);
await everything();
compose("start", "db");
console.log(`  Database started again: ready ${await until(ready)}, without restarting the API`);

console.log("\nAPI stopped");
compose("stop", "-t", "5", "api");
const stopped = Date.now();
await show("Website ", "/");
await show("Products", "/api/products?limit=1");
console.log(`  Alert "ApiDown" fired ${await until(() => firing("ApiDown"), stopped)}`);
compose("start", "api");
console.log(`  API started again: ready ${await until(ready)}`);
console.log(`  Alert cleared ${await until(async () => !(await firing("ApiDown")))}`);
