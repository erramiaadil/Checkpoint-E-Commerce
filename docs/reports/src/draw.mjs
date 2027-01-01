// Small helpers that draw the diagrams of the reports as SVG
const INK = "#14171f";
const GREY = "#5b6270";
const LINE = "#8b92a0";
const SOFT = "#f1f3f6";
const LIME = "#dcf58a";
const esc = (text) => String(text).replaceAll("&", "&amp;").replaceAll("<", "&lt;");

let count = 0;
export const svg = (w, h, body) => {
  const id = `a${++count}`;
  return `<svg viewBox="0 0 ${w} ${h}" role="img" style="max-width:${w}px">
<defs>
<marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 10 5 0 10z" fill="${INK}"/></marker>
<marker id="${id}o" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto"><path d="M0 0 10 5 0 10" fill="none" stroke="${INK}" stroke-width="1.4"/></marker>
</defs>${body.replaceAll("url(#arrow)", `url(#${id})`).replaceAll("url(#open)", `url(#${id}o)`)}</svg>`;
};
export const text = (x, y, words, { size = 12, bold, color = INK, anchor = "middle", italic } = {}) =>
  `<text x="${x}" y="${y}" font-size="${size}" text-anchor="${anchor}" fill="${color}"${bold ? ' font-weight="650"' : ""}${italic ? ' font-style="italic"' : ""}>${esc(words)}</text>`;

export const box = (x, y, w, h, title, lines = [], { fill = "#fff", dash } = {}) => {
  const top = y + h / 2 - ((lines.length * 14) / 2) + 4;
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${fill}" stroke="${INK}" stroke-width="1.1"${dash ? ' stroke-dasharray="5 4"' : ""}/>${text(x + w / 2, top, title, { bold: true, size: 12.5 })}${lines.map((l, i) => text(x + w / 2, top + 15 + i * 14, l, { size: 10.5, color: GREY })).join("")}`;
};
export const group = (x, y, w, h, title) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="${SOFT}" stroke="${LINE}" stroke-dasharray="5 4"/>${text(x + 12, y + 18, title, { anchor: "start", size: 11, color: GREY, bold: true })}`;
export const arrow = (points, label = "", { dash, at, both, dy = -6, anchor = "middle" } = {}) => {
  const [a, b] = [points[0], points.at(-1)];
  const [lx, ly] = at ?? [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + dy];
  return `<polyline points="${points.map((p) => p.join(",")).join(" ")}" fill="none" stroke="${INK}" stroke-width="1.2"${dash ? ' stroke-dasharray="5 4"' : ""} marker-end="url(#arrow)"${both ? ' marker-start="url(#arrow)"' : ""}/>${label ? text(lx, ly, label, { size: 10.5, color: GREY, anchor }) : ""}`;
};

// UML sequence diagram. steps: [from, to, text, "back"?] or ["alt", text]
export const sequence = (actors, steps) => {
  const gap = Math.max(130, 700 / actors.length);
  const w = gap * actors.length;
  const at = (i) => gap * i + gap / 2;
  const h = 70 + steps.length * 32;
  let body = actors
    .map((name, i) => `<line x1="${at(i)}" y1="40" x2="${at(i)}" y2="${h - 8}" stroke="${LINE}" stroke-dasharray="4 4"/><rect x="${at(i) - gap / 2 + 8}" y="8" width="${gap - 16}" height="30" rx="5" fill="${i === 0 ? LIME : "#fff"}" stroke="${INK}"/>${text(at(i), 27, name, { bold: true, size: 11.5 })}`)
    .join("");
  steps.forEach(([from, to, words, back], i) => {
    const y = 68 + i * 32;
    if (from === "alt") {
      body += `<rect x="6" y="${y - 13}" width="${w - 12}" height="20" fill="${SOFT}" stroke="${LINE}" stroke-width=".6"/>${text(14, y + 1, words ? `${to}: ${words}` : to, { anchor: "start", size: 10.5, bold: true })}`;
    } else if (from === to) {
      const x = at(from);
      body += `<path d="M${x} ${y - 6}h26v12h-24" fill="none" stroke="${INK}" stroke-width="1.1" marker-end="url(#arrow)"/>${text(x + 32, y + 4, words, { anchor: "start", size: 10.5 })}`;
    } else {
      const [x1, x2] = [at(from), at(to)];
      body += `<line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke="${INK}" stroke-width="1.1"${back ? ' stroke-dasharray="5 3" marker-end="url(#open)"' : ' marker-end="url(#arrow)"'}/>${text((x1 + x2) / 2, y - 5, words, { size: 10.5 })}`;
    }
  });
  return svg(w, h, body);
};

const actor = (x, y, name) =>
  `<g fill="none" stroke="${INK}" stroke-width="1.5"><circle cx="${x}" cy="${y}" r="8"/><path d="M${x} ${y + 8}v20M${x - 13} ${y + 15}h26M${x} ${y + 28}l-11 15M${x} ${y + 28}l11 15"/></g>${text(x, y + 59, name, { bold: true, size: 11.5 })}`;

// UML use case diagram. actors: [{ name, side, uses: [case numbers], is?: actor it extends }]
export const useCases = (title, actors, cases, includes = []) => {
  const step = 38;
  const two = cases.length > 9;
  const rows = two ? Math.ceil(cases.length / 2) : cases.length;
  const h = Math.max(rows * step + 52, actors.length * 62 + 40);
  const cw = two ? 205 : 270;
  const left = 120;
  const width = two ? 2 * cw + 50 : cw + 130;
  const w = left * 2 + width;
  const place = cases.map((_, i) => {
    const column = two && i >= rows ? 1 : 0;
    const row = column ? i - rows : i;
    return [two ? left + 20 + cw / 2 + column * (cw + 10) : left + width / 2, 58 + row * step];
  });
  const seats = { left: actors.filter((a) => a.side !== "right"), right: actors.filter((a) => a.side === "right") };
  const spot = new Map();
  for (const side of ["left", "right"]) seats[side].forEach((a, i) => spot.set(a.name, [side === "left" ? 52 : w - 52, (h / (seats[side].length + 1)) * (i + 1) - 18]));
  let lines = "";
  for (const a of actors) {
    const [ax, ay] = spot.get(a.name);
    const dir = a.side === "right" ? -1 : 1;
    for (const c of a.uses) {
      const [cx, cy] = place[c];
      lines += `<line x1="${ax + 18 * dir}" y1="${ay + 15}" x2="${cx - dir * (cw / 2 - 4)}" y2="${cy}" stroke="${LINE}" stroke-width="1"/>`;
    }
    if (a.is) {
      const [bx, by] = spot.get(a.is);
      lines += `<line x1="${ax}" y1="${ay - 12}" x2="${bx}" y2="${by + 66}" stroke="${INK}" stroke-width="1.1" marker-end="url(#open)"/>`;
    }
  }
  for (const [from, to] of includes) {
    const [x, y1] = place[from];
    const y2 = place[to][1];
    const bend = x + cw / 2 + 34;
    lines += `<path d="M${x + cw / 2} ${y1}H${bend}V${y2}H${x + cw / 2 + 2}" fill="none" stroke="${INK}" stroke-dasharray="4 3" marker-end="url(#open)"/>${text(bend + 4, (y1 + y2) / 2 + 4, "«include»", { size: 9.5, anchor: "start", color: GREY })}`;
  }
  return svg(w, h, `<rect x="${left}" y="8" width="${width}" height="${h - 16}" rx="8" fill="${SOFT}" stroke="${INK}"/>${text(left + width / 2, 27, title, { bold: true })}${lines}${cases.map((c, i) => `<ellipse cx="${place[i][0]}" cy="${place[i][1]}" rx="${cw / 2 - 4}" ry="15" fill="#fff" stroke="${INK}"/>${text(place[i][0], place[i][1] + 4, c, { size: 10.8 })}`).join("")}${actors.map((a) => actor(...spot.get(a.name), a.name)).join("")}`);
};

// UML class diagram. classes: { Name: [x, y, width, [attributes], [methods]] }
export const classes = (w, h, list, links) => {
  const size = ([, , , a, m]) => 26 + a.length * 14 + (m?.length ? m.length * 14 + 10 : 0) + 8;
  const draw = Object.entries(list).map(([name, c]) => {
    const [x, y, cw, attributes, methods = []] = c;
    const middle = y + 30 + attributes.length * 14;
    return `<rect x="${x}" y="${y}" width="${cw}" height="${size(c)}" fill="#fff" stroke="${INK}"/><rect x="${x}" y="${y}" width="${cw}" height="22" fill="${LIME}" stroke="${INK}"/>${text(x + cw / 2, y + 15, name, { bold: true })}${attributes.map((a, i) => text(x + 7, y + 37 + i * 14, a, { anchor: "start", size: 10.3 })).join("")}${methods.length ? `<line x1="${x}" x2="${x + cw}" y1="${middle + 2}" y2="${middle + 2}" stroke="${INK}"/>${methods.map((m, i) => text(x + 7, middle + 16 + i * 14, m, { anchor: "start", size: 10.3 })).join("")}` : ""}`;
  });
  const lines = links.map(({ path, label, at, ends = [], owns }) => {
    const [a] = path;
    const diamond = owns !== undefined ? `<path d="M${a[0]} ${a[1]}l6 -5 6 5 -6 5z" transform="rotate(${owns} ${a[0]} ${a[1]})" fill="${INK}"/>` : "";
    return `<polyline points="${path.map((p) => p.join(",")).join(" ")}" fill="none" stroke="${INK}" stroke-width="1.1"/>${diamond}${label ? text(...at, label, { size: 10.3, italic: true, color: GREY }) : ""}${ends.map(([x, y, t]) => text(x, y, t, { size: 10.5 })).join("")}`;
  });
  return svg(w, h, lines.join("") + draw.join(""));
};

// Horizontal bars with the value at the end of each
export const bars = (rows, { unit = "", max, limit, w = 640, label = 150 } = {}) => {
  const top = max ?? Math.max(...rows.map(([, v]) => v));
  const scale = (v) => ((w - label - 90) * v) / top;
  const h = rows.length * 26 + (limit ? 22 : 4);
  return svg(w, h, rows.map(([name, v], i) => `${text(label - 8, i * 26 + 17, name, { anchor: "end", size: 11.5 })}<rect x="${label}" y="${i * 26 + 5}" width="${Math.max(2, scale(v))}" height="16" rx="3" fill="#3b5bdb"/>${text(label + scale(v) + 7, i * 26 + 17, `${v}${unit}`, { anchor: "start", size: 11.5, bold: true })}`).join("") + (limit ? `<line x1="${label + scale(limit[0])}" x2="${label + scale(limit[0])}" y1="0" y2="${h - 18}" stroke="#b42318" stroke-dasharray="4 3"/>${text(label + scale(limit[0]), h - 5, limit[1], { size: 10.5, color: "#b42318", anchor: "end" })}` : ""));
};
export { GREY, INK, LIME, SOFT };
