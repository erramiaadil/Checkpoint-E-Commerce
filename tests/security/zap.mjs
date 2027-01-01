// Scans the shop with OWASP ZAP: the site, and every route of the API as an
// admin. Reports go to docs/evidence/security once both scans are complete.
//   npm run test:zap
// ZAP saves thousands of attacks as products and orders. So it gets a copy of
// the shop with an empty database, which is deleted afterwards.
import { spawn, spawnSync } from "node:child_process";
import { copyFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../../", import.meta.url));
const work = `${root}test-results/zap/`;
const evidence = `${root}docs/evidence/security/`;
const SHOP = "http://host.docker.internal:8081";
const names = ["site", "api"];

const docker = (args, stdio = "ignore") => spawnSync("docker", args, { cwd: root, stdio }).status === 0;
const copy = (...args) =>
  docker(["compose", "-p", "afterlit-zap", "-f", "docker-compose.yml", "-f", "tests/security/zap.compose.yml", ...args], ["ignore", "ignore", "inherit"]);
const cleanUp = () => {
  docker(["rm", "-f", ...names.map((name) => `afterlit-zap-scan-${name}`)]);
  copy("--progress", "quiet", "down", "-v");
};

let stopped = false;
process.on("SIGINT", () => {
  if (stopped) return;
  stopped = true;
  console.log("Stopping. The saved results stay as they were.");
  cleanUp();
  process.exit(130);
});

const scan = (name, token, args) =>
  new Promise((done) => {
    const zap = spawn("docker", ["run", "--rm", "--name", `afterlit-zap-scan-${name}`, "-v", `${work}:/zap/wrk:rw`, "zaproxy/zap-stable", ...args, "-I", "-r", `zap-${name}.html`, "-J", `zap-${name}.json`]);
    let output = "";
    zap.stdout.on("data", (data) => (output += data));
    zap.stderr.on("data", (data) => (output += data));
    zap.on("close", (code) => {
      writeFileSync(`${work}zap-${name}.txt`, output.replaceAll(token, "<token>"));
      console.log(`${name}: ${output.trim().split("\n").at(-1)} (exit ${code})`);
      done(code === 0);
    });
  });

const header = (key, value) => `-config replacer.full_list(0).${key}=${value}`;

const scanBoth = async () => {
  console.log("Starting a separate copy of the shop...");
  if (!copy("--progress", "quiet", "up", "-d", "--build", "--wait", "web") || !copy("--progress", "quiet", "run", "--rm", "demo-data")) {
    throw new Error("The copy of the shop did not start. Is Docker running, and did you run \"npm run docker:setup\"?");
  }
  const password = readFileSync(`${root}.env`, "utf8").match(/^DEMO_PASSWORD=(.+)$/m)[1].trim();
  const login = await fetch("http://localhost:8081/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "admin@demo.test", password }),
  });
  const { token } = await login.json();
  if (!token) throw new Error("Could not sign in to the copy of the shop.");

  console.log("Scanning. This takes about 5 minutes and shows nothing until the end.");
  copyFileSync(`${root}docs/openapi.json`, `${work}openapi.json`);
  const complete = await Promise.all([
    scan("site", token, ["zap-full-scan.py", "-t", SHOP, "-m", "1", "-T", "10"]),
    scan("api", token, [
      "zap-api-scan.py", "-t", "openapi.json", "-f", "openapi", "-O", SHOP, "-T", "10",
      "-z", [header("description", "auth"), header("enabled", "true"), header("matchtype", "REQ_HEADER"), header("matchstr", "Authorization"), header("regex", "false"), header("replacement", `Bearer\\ ${token}`)].join(" "),
    ]),
  ]);
  if (!complete.every(Boolean)) throw new Error("A scan did not finish, so the saved results stay as they were.");
  for (const name of names) {
    for (const type of ["html", "json", "txt"]) {
      copyFileSync(`${work}zap-${name}.${type}`, `${evidence}zap-${name}.${type}`);
    }
  }
  console.log("Results saved in docs/evidence/security.");
};

rmSync(work, { recursive: true, force: true });
mkdirSync(work, { recursive: true });
cleanUp(); // in case an earlier scan was cut off
try {
  await scanBoth();
} catch (error) {
  if (!stopped) console.error(error.message);
  process.exitCode = 1;
} finally {
  if (!stopped) cleanUp();
}
