// Turns the text of a report into a PDF with numbered pages and a contents list
import { chromium } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const ROOT = new URL("../../../", import.meta.url);
const file = (path) => readFileSync(new URL(path, ROOT));
const font = file("client/node_modules/@fontsource-variable/archivo/files/archivo-latin-wght-normal.woff2").toString("base64");

export const image = (name) => `data:image/${name.endsWith("png") ? "png" : "jpeg"};base64,${file(`docs/reports/images/${name}`).toString("base64")}`;
export const blank = (words) => `<mark>[${words}]</mark>`;
export const list = (items, tag = "ul") => `<${tag}>${items.map((i) => `<li>${i}</li>`).join("")}</${tag}>`;

const CSS = `
@font-face{font-family:Archivo;src:url(data:font/woff2;base64,${font}) format("woff2");font-weight:100 900}
*{box-sizing:border-box}
html{font:10.3pt/1.55 Archivo,sans-serif;color:#14171f;-webkit-print-color-adjust:exact}
body{margin:0}
h1,h2,h3,h4{line-height:1.2;break-after:avoid;text-wrap:balance}
h1{font-size:23pt;margin:0 0 14pt;font-weight:750}
h2{font-size:15pt;margin:20pt 0 7pt;font-weight:700}
h3{font-size:11.8pt;margin:14pt 0 5pt;font-weight:680}
h4{font-size:10.4pt;margin:10pt 0 3pt;font-weight:680}
p{margin:0 0 7pt;orphans:3;widows:3}
ul,ol{margin:0 0 8pt;padding-left:16pt}li{margin-bottom:2.5pt}
code{font:8.8pt/1.4 Consolas,monospace;background:#f1f3f6;padding:.5pt 3pt;border-radius:3px;overflow-wrap:anywhere}
pre{font:7.9pt/1.45 Consolas,monospace;background:#14171f;color:#e8ebf0;padding:9pt 11pt;border-radius:6px;white-space:pre-wrap;break-inside:avoid;margin:5pt 0 9pt}
table{border-collapse:collapse;width:100%;font-size:8.9pt;line-height:1.4;margin:5pt 0 4pt}
th{text-align:left;border-bottom:1.3pt solid #14171f;padding:4pt 7pt 4pt 0;font-weight:680;vertical-align:bottom}
td{border-bottom:.5pt solid #cfd3da;padding:4pt 7pt 4pt 0;vertical-align:top}
tr{break-inside:avoid}thead{display:table-header-group}
td.n,th.n{text-align:right;font-variant-numeric:tabular-nums}
figure{margin:9pt 0 12pt;break-inside:avoid;text-align:center}
figure svg,figure img{max-width:100%;height:auto;display:block;margin:0 auto}
figure svg{width:100%}
figure img{border:.5pt solid #cfd3da;border-radius:5px}
figcaption,.caption{font-size:8.6pt;color:#5b6270;margin:5pt 0 11pt;text-align:center}
.pair{display:grid;grid-template-columns:1fr 1fr;gap:10pt;align-items:start}
mark{background:#ffe066;padding:0 2pt}
.note{background:#f1f3f6;padding:8pt 11pt;border-radius:6px;margin:6pt 0 10pt;break-inside:avoid}.note p:last-child{margin:0}
.chapter{break-before:page}.chapter .over{color:#5b6270;font-weight:600;margin-bottom:3pt}
.numbers{display:grid;grid-template-columns:repeat(4,1fr);gap:0;border-block:1pt solid #14171f;margin:12pt 0}
.numbers div{padding:9pt 10pt 9pt 0;font-size:8.8pt;line-height:1.35;color:#5b6270}
.numbers b{display:block;font-size:19pt;line-height:1.15;color:#14171f;font-weight:740}
.ok{color:#0b6b3a;font-weight:650}
.contents{list-style:none;padding:0}.contents li{display:flex;gap:5pt;margin:0 0 3pt}
.contents li::before{order:1;content:"";flex:1;border-bottom:.8pt dotted #8b92a0;margin-bottom:3.5pt}
.contents b,.contents span{order:0}.contents i{order:2;font-style:normal;font-variant-numeric:tabular-nums}
.contents .l1{font-weight:680;margin-top:7pt}.contents .l3{padding-left:14pt;color:#3c424e}
.contents a{color:inherit;text-decoration:none}
.caption{break-before:avoid}table.keep{break-inside:avoid}table{break-after:avoid}.tight li{margin-bottom:1.6pt}
.pin{position:absolute;font-size:1pt;color:#fff}
a{color:#2b47b8;overflow-wrap:anywhere}
`;

export class Report {
  constructor() {
    this.parts = [];
    this.contents = [];
    this.figures = [];
    this.tables = [];
  }
  add(...html) {
    this.parts.push(...html);
    return this;
  }
  pin(where, title, level) {
    const id = `p${this.contents.length + this.figures.length + this.tables.length}x`;
    where.push({ id, title, level });
    return `<span class="pin" id="${id}"><!--${id}--></span>`;
  }
  h1(title, over = "") {
    const pin = this.pin(this.contents, over ? `${over}. ${title}` : title, 1);
    return this.add(`<div class="chapter">${over ? `<p class="over">${over}</p>` : ""}<h1>${pin}${title}</h1></div>`);
  }
  h2(title) {
    return this.add(`<h2>${this.pin(this.contents, title, 2)}${title}</h2>`);
  }
  h3(title) {
    return this.add(`<h3>${this.pin(this.contents, title, 3)}${title}</h3>`);
  }
  h4(title) {
    return this.add(`<h4>${title}</h4>`);
  }
  p(...lines) {
    return this.add(...lines.map((l) => `<p>${l}</p>`));
  }
  list(items, tag) {
    return this.add(list(items, tag));
  }
  figure(content, caption) {
    const n = this.figures.length + 1;
    const pin = this.pin(this.figures, `Figure ${n}. ${caption}`, 2);
    return this.add(`<figure>${pin}${content}<figcaption>Figure ${n}. ${caption}</figcaption></figure>`);
  }
  shot(name, caption, width = "100%") {
    return this.figure(`<img src="${image(name)}" style="width:${width}" alt="${caption}">`, caption);
  }
  table(head, rows, caption, { widths = [], numbers = [] } = {}) {
    const cls = (i) => (numbers.includes(i) ? ' class="n"' : "");
    const html = `<table${rows.length < 8 ? ' class="keep"' : ""}><thead><tr>${head.map((h, i) => `<th${cls(i)}${widths[i] ? ` style="width:${widths[i]}"` : ""}>${h}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c, i) => `<td${cls(i)}>${c}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
    if (!caption) return this.add(html);
    const n = this.tables.length + 1;
    return this.add(`${this.pin(this.tables, `Table ${n}. ${caption}`, 2)}${html}<p class="caption">Table ${n}. ${caption}</p>`);
  }

  async save(path, { title, cover = "", lists = true, footer = title, margin = "19mm" }) {
    const index = (name, items) => `<div class="chapter"><h1>${name}</h1><ol class="contents${name === "Contents" ? "" : " tight"}">${items.map((i) => `<li class="l${i.level}"><span><a href="#${i.id}">${i.title}</a></span><i>{{${i.id}}}</i></li>`).join("")}</ol></div>`;
    const front = lists ? index("Contents", this.contents) + index("List of figures", this.figures) + index("List of tables", this.tables) : "";
    const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${title}</title><style>${CSS}</style></head><body>${cover}${front}${this.parts.join("\n")}</body></html>`;
    const browser = await chromium.launch();
    const page = await browser.newPage();
    const print = async (content) => {
      await page.setContent(content);
      await page.evaluate(() => document.fonts.ready);
      return page.pdf({
        format: "A4",
        printBackground: true,
        tagged: true,
        outline: true,
        displayHeaderFooter: true,
        headerTemplate: "<span></span>",
        footerTemplate: `<div style="font:8px Arial;color:#5b6270;width:100%;padding:0 ${margin};display:flex;justify-content:space-between"><span>${footer}</span><span class="pageNumber"></span></div>`,
        margin: { top: "17mm", bottom: "18mm", left: margin, right: margin },
      });
    };
    let pages = {};
    if (lists) {
      // First print: every heading carries a tiny mark, to learn its page
      const draft = join(mkdtempSync(join(tmpdir(), "report-")), "draft.pdf");
      writeFileSync(draft, await print(html.replaceAll(/<!--(p\d+x)-->/g, "@$1@").replaceAll(/\{\{p\d+x\}\}/g, "00")));
      execFileSync("pdftotext", ["-raw", draft, `${draft}.txt`]);
      readFileSync(`${draft}.txt`, "utf8").split("\f").forEach((words, i) => {
        for (const [, id] of words.matchAll(/@(p\d+x)@/g)) pages[id] ??= i + 1;
      });
    }
    writeFileSync(new URL(path, ROOT), await print(html.replaceAll(/\{\{(p\d+x)\}\}/g, (_, id) => pages[id] ?? "?")));
    await browser.close();
  }
}
