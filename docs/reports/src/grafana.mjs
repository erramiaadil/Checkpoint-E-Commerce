// Takes the screenshot of the Grafana dashboard
import { chromium } from "@playwright/test";
import { readFileSync } from "node:fs";

const password = readFileSync(".env", "utf8").match(/^GRAFANA_PASSWORD=(.+)$/m)[1].trim();
const browser = await chromium.launch();
const page = await browser.newPage({
  viewport: { width: 1500, height: 1330 },
  extraHTTPHeaders: { Authorization: `Basic ${Buffer.from(`admin:${password}`).toString("base64")}` },
});
await page.goto("http://localhost:3000/d/afterlit/afterlit?kiosk&theme=light&from=now-3m&to=now");
await page.waitForTimeout(6000);
await page.screenshot({ path: "docs/reports/images/grafana.png" });
await browser.close();
