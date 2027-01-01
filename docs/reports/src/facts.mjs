// Reads the results of the tests, so the reports can't disagree with them
import { existsSync, readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(`../../evidence/${path}`, import.meta.url), "utf8").replaceAll("\r", "");
const find = (words, pattern) => {
  const found = words.match(pattern);
  if (!found) throw new Error(`Not in the evidence: ${pattern}`);
  return found[1];
};

const server = read("tests/server.txt");
const e2e = read("tests/e2e.txt");
const k6 = read("performance/k6.txt");
const outage = read("performance/outage.txt");
const attacks = read("security/attacks.txt");
const count = (words, pattern) => [...words.matchAll(pattern)].length;
const time = (name) => Number(find(k6, new RegExp(`\\{ name:${name} \\}\\.*: .*?p\\(95\\)=([\\d.]+)ms`)));

const zap = (name) => {
  const path = new URL(`../../evidence/security/zap-${name}.json`, import.meta.url);
  const alerts = existsSync(path) ? JSON.parse(readFileSync(path, "utf8")).site.flatMap((s) => s.alerts) : [];
  const level = (code) => alerts.filter((a) => a.riskcode === code && a.confidence !== "0");
  const summary = read(`security/zap-${name}.txt`).match(/PASS: (\d+)/);
  return { high: level("3"), medium: level("2"), low: level("1"), info: level("0"), pass: summary?.[1] };
};

export const facts = {
  unit: count(server, /✓ +\|?unit\|?/g),
  integration: count(server, /✓ +\|?integration\|?/g),
  server: Number(find(server, /Tests +(\d+) passed/)),
  statements: find(server, /Statements +: ([\d.]+)%/),
  branches: find(server, /Branches +: ([\d.]+)%/),
  functions: find(server, /Functions +: ([\d.]+)%/),
  lines: find(server, /Lines +: ([\d.]+)%/),
  e2e: Number(find(e2e, /(\d+) passed/)),
  e2eFailed: count(e2e, /^ +x /gm),
  browser: (name) => count(e2e, new RegExp(`^ +ok +\\d+ \\[${name}\\]`, "gm")),
  requests: Number(find(k6, /http_reqs\.*: (\d+)/)),
  rate: Math.round(Number(find(k6, /http_reqs\.*: \d+ +([\d.]+)\/s/))),
  failedRequests: Number(find(k6, /http_req_failed\.*: [\d.]+% +(\d+) out/)),
  p95: find(k6, /http_req_duration\.*: .*?p\(95\)=([\d.]+)ms/),
  p99: find(k6, /http_req_duration\.*: .*?p\(99\)=([\d.]+)ms/),
  slowest: find(k6, /http_req_duration\.*: .*?max=([\d.]+)ms/),
  times: ["home", "catalogue", "product", "cart", "order"].map((n) => [n[0].toUpperCase() + n.slice(1), time(n)]),
  attacks: count(attacks, /BLOCKED/g),
  through: count(attacks, /GOT THROUGH/g),
  attackText: attacks,
  databaseBack: find(outage, /Database started again: ready after ([\d.]+) s/),
  databaseDown: find(outage, /Database stopped[\s\S]*?Products: 503 in (\d+) ms/),
  apiDown: (Number(find(outage, /API stopped[\s\S]*?Products: 503 in (\d+) ms/)) / 1000).toFixed(1),
  alertAfter: find(outage, /fired after ([\d.]+) s/),
  apiBack: find(outage, /API started again: ready after ([\d.]+) s/),
  zapSite: zap("site"),
  zapApi: zap("api"),
};
