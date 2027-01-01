// Scans the Docker shop with OWASP ZAP: the site, and every route of the API as
// an admin. Reports go to docs/evidence/security.
//   npm run test:zap
// It sends thousands of attacks, so it only ever runs on this computer's copy.
import { spawn } from "node:child_process";
import { copyFileSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const folder = fileURLToPath(new URL("../../docs/evidence/security/", import.meta.url));
const SHOP = "http://host.docker.internal:8080";
const password = readFileSync(new URL("../../.env", import.meta.url), "utf8").match(/^DEMO_PASSWORD=(.+)$/m)[1].trim();
const login = await fetch("http://localhost:8080/api/auth/login", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ email: "admin@demo.test", password }),
});
const { token } = await login.json();
if (!token) throw new Error("Could not sign in. Is the demo shop running?");

const scan = (name, args) =>
  new Promise((done) => {
    const zap = spawn("docker", ["run", "--rm", "-v", `${folder}:/zap/wrk:rw`, "zaproxy/zap-stable", ...args, "-I", "-r", `zap-${name}.html`, "-J", `zap-${name}.json`]);
    let output = "";
    zap.stdout.on("data", (data) => (output += data));
    zap.stderr.on("data", (data) => (output += data));
    zap.on("close", (code) => {
      writeFileSync(`${folder}zap-${name}.txt`, output.replaceAll(token, "<token>"));
      console.log(`${name}: ${output.trim().split("\n").at(-1)} (exit ${code})`);
      done();
    });
  });

const header = (key, value) => `-config replacer.full_list(0).${key}=${value}`;
copyFileSync(new URL("../../docs/openapi.json", import.meta.url), `${folder}openapi.json`);
await Promise.all([
  scan("site", ["zap-full-scan.py", "-t", SHOP, "-m", "1", "-T", "10"]),
  scan("api", [
    "zap-api-scan.py", "-t", "openapi.json", "-f", "openapi", "-O", SHOP, "-T", "10",
    "-z", [header("description", "auth"), header("enabled", "true"), header("matchtype", "REQ_HEADER"), header("matchstr", "Authorization"), header("regex", "false"), header("replacement", `Bearer\\ ${token}`)].join(" "),
  ]),
]);
rmSync(`${folder}openapi.json`);
