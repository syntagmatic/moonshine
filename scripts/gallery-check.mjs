#!/usr/bin/env node
// Mechanical check of the gallery's rendered pages, for before/after comparison.
// Usage: node scripts/gallery-check.mjs [series[/NN-slug.html] ...] [--json out.json] [--stills DIR] [--drive] [--jobs N] [--quiet]
//   no series: the homepage and every series. Each page is loaded twice, at 1280x800 light and 390x844 dark.
//
// Hard problems (exit 1): script or load errors, KaTeX errors, broken relative links, NaN in the page text or
// in SVG attributes, sideways overflow. Measurements (reported, never fail): figures taller than the screen,
// single-color canvases, SVG labels under 10.5px, controls with no accessible name. A single-color canvas can
// be a deliberate overlay or an off-screen figure that has not started, so look before calling it empty.
//
// --drive pushes every visible slider to both ends, every select through its options and every button once,
// and reports errors, NaN or overflow that appear only then (as "driven: ...").
// --stills DIR saves every figure as it opens, before --drive touches it, as DIR/<series>/<page>/<width>-<n>.jpg.
// Serves docs/ itself on a free port: python's http.server drops connections under parallel load.
import { readdirSync, readFile, writeFileSync, existsSync, statSync, mkdirSync } from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

const FALLBACKS = [
  `${process.execPath.replace(/\/bin\/node$/, "")}/lib/node_modules/playwright/index.mjs`,
  "/Users/kai/git/node_modules/playwright/index.mjs",
  "/usr/local/share/npm-global/lib/node_modules/playwright/index.mjs",
];
let chromium;
for (const spec of ["playwright", ...FALLBACKS]) { try { ({ chromium } = await import(spec)); break; } catch {} }
if (!chromium) { console.error("gallery-check: playwright not found"); process.exit(2); }

const args = process.argv.slice(2);
const opt = (name, dflt) => { const i = args.indexOf(name); return i < 0 ? dflt : args.splice(i, 2)[1]; };
const jsonOut = opt("--json", null), stills = opt("--stills", null), jobs = +opt("--jobs", 6);
const drive = args.includes("--drive") && args.splice(args.indexOf("--drive"), 1).length > 0;
const quiet = args.includes("--quiet") && args.splice(args.indexOf("--quiet"), 1).length > 0;

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "docs");
const all = ["index.html"];
for (const d of readdirSync(root, { withFileTypes: true }))
  if (d.isDirectory() && !["vendor", "lib"].includes(d.name))
    for (const f of readdirSync(path.join(root, d.name))) if (f.endsWith(".html")) all.push(`${d.name}/${f}`);
const want = args.map((a) => a.replace(/^docs\//, "").replace(/\/$/, ""));
const pages = want.length ? all.filter((p) => want.some((w) => p === w || p.startsWith(w + "/"))) : all;
if (!pages.length) { console.error("gallery-check: no page matches " + want.join(" ")); process.exit(2); }

const TYPES = { html: "text/html", js: "text/javascript", mjs: "text/javascript", css: "text/css", json: "application/json",
  svg: "image/svg+xml", woff2: "font/woff2", csv: "text/csv", png: "image/png", jpg: "image/jpeg", wasm: "application/wasm" };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split("?")[0]);
  if (p.endsWith("/")) p += "index.html";
  if (p === "/favicon.ico") { res.writeHead(204); return res.end(); }
  readFile(path.join(root, path.normalize(p)), (err, body) => {
    res.writeHead(err ? 404 : 200, { "content-type": TYPES[p.split(".").pop()] || "application/octet-stream", "cache-control": "max-age=600" });
    res.end(err ? "" : body);
  });
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const base = `http://127.0.0.1:${server.address().port}/`;

const measure = () => {
  const vis = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  const figs = [...document.querySelectorAll("figure, .figure")].filter((e) => vis(e) && !e.parentElement.closest("figure, .figure"));
  const name = (el, i) => (el.innerText.match(/(?:Figure|図)\s*\d+/) || [`figure #${i + 1}`])[0];
  const flat = (c) => {
    // A 64px copy is enough to tell a drawn canvas from an empty one, and avoids reading back full-size pixels.
    try {
      const t = document.createElement("canvas"); t.width = t.height = 64;
      const g = t.getContext("2d", { willReadFrequently: true }); g.drawImage(c, 0, 0, 64, 64);
      const d = g.getImageData(0, 0, 64, 64).data;
      for (let i = 4; i < d.length; i += 4) for (let k = 0; k < 4; k++) if (d[i + k] !== d[k]) return false;
      return true;
    } catch { return false; }
  };
  const label = (e) => (e.labels && e.labels.length) || e.getAttribute("aria-label") || e.getAttribute("aria-labelledby") || e.title || e.textContent.trim();
  const text = document.body.innerText;
  return {
    figures: figs.map((f, i) => ({ name: name(f, i), height: Math.round(f.getBoundingClientRect().height),
      flat: [...f.querySelectorAll("canvas")].filter((c) => vis(c) && flat(c)).length })),
    small: [...document.querySelectorAll("svg text")].filter(vis).filter((e) => {
      const m = e.getScreenCTM(); const px = m ? parseFloat(getComputedStyle(e).fontSize) * Math.hypot(m.a, m.b) : 99;
      return px > 0 && px < 10.5; }).length,
    unlabeled: [...document.querySelectorAll("input, select, button")].filter((e) => vis(e) && !label(e))
      .map((e) => e.tagName.toLowerCase() + (e.id ? "#" + e.id : e.className ? "." + String(e.className).split(" ")[0] : "")),
    nan: (text.match(/\bNaN\b/g) || []).length +
      [...document.querySelectorAll("svg *")].filter((e) => [...e.attributes].some((a) => /\bNaN\b/.test(a.value) && !/^data:/.test(a.value))).length,
    overflow: Math.max(0, document.documentElement.scrollWidth - innerWidth),
    words: text.split(/\s+/).length,
    katex: [...document.querySelectorAll(".katex-error")].map((e) => (e.title || e.textContent).slice(0, 120)),
    links: [...document.querySelectorAll("a[href]")].map((a) => a.getAttribute("href")).filter((h) => !/^([a-z]+:|#|\/\/)/i.test(h)),
  };
};

const t0 = Date.now(), results = [], queue = [];
for (const p of pages) for (const [width, height, scheme] of [[1280, 800, "light"], [390, 844, "dark"]]) queue.push({ p, width, height, scheme });
const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || undefined });
async function worker() {
  while (queue.length) {
    const { p, width, height, scheme } = queue.shift(), start = Date.now(), errors = [];
    const page = await browser.newPage({ viewport: { width, height }, colorScheme: scheme });
    page.on("console", (m) => { if (m.type() === "error") errors.push(m.text().slice(0, 160)); });
    page.on("pageerror", (e) => errors.push("page error: " + e.message.slice(0, 160)));
    page.on("response", (r) => { if (r.status() >= 400) errors.push(`${r.status()} ${r.url().replace(base, "")}`); });
    const r = { page: p, width, height };
    try {
      await page.goto(base + p, { waitUntil: "load", timeout: 30000 });
      await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += innerHeight) { scrollTo(0, y); await new Promise((f) => setTimeout(f, 40)); } });
      await page.waitForTimeout(400);
      Object.assign(r, await page.evaluate(measure));
      r.broken = [...new Set(r.links)].filter((h) => {
        let f = path.join(root, path.dirname(p), decodeURIComponent(h.split(/[?#]/)[0]));
        if (existsSync(f) && statSync(f).isDirectory()) f = path.join(f, "index.html");
        return !existsSync(f);
      });
      delete r.links;
      if (stills) {
        const dir = path.join(stills, p.replace(/\.html$/, "")); mkdirSync(dir, { recursive: true });
        const figs = await page.$$("figure, .figure"); let n = 0;
        for (const f of figs) {
          if (!(await f.evaluate((e) => e.getBoundingClientRect().height > 0 && !e.parentElement.closest("figure, .figure")))) continue;
          await f.scrollIntoViewIfNeeded(); await page.waitForTimeout(600);
          await f.screenshot({ path: path.join(dir, `${width}-${++n}.jpg`), type: "jpeg", quality: 60, timeout: 15000 });
        }
      }
      if (drive) {
        const before = errors.length, seen = new Set(), found = [];
        const n = await page.$$eval("input[type=range], select, button", (els) => { els.forEach((e, i) => (e.dataset.gc = i)); return els.length; });
        for (let i = 0; i < n; i++) {
          const did = await page.evaluate(async (i) => {
            const e = document.querySelector(`[data-gc="${i}"]`);
            if (!e || e.disabled || !e.getBoundingClientRect().width || e.closest("#site-controls, #motion-banner, nav")) return null;
            const fire = () => { e.dispatchEvent(new Event("input", { bubbles: true })); e.dispatchEvent(new Event("change", { bubbles: true })); };
            const rest = (ms) => new Promise((f) => setTimeout(f, ms)), bad = [];
            const look = (what) => { if (/NaN|\bundefined\b/.test((e.closest("figure, .figure") || document.body).innerText)) bad.push(what + ": NaN or undefined in text"); };
            e.scrollIntoView({ block: "center" });
            if (e.type === "range") { const v = e.value; for (const x of [e.min || 0, e.max || 100, v]) { e.value = x; fire(); await rest(60); look(`at ${x}`); } }
            else if (e.tagName === "SELECT") { const v = e.value; for (const o of [...e.options].filter((o) => !o.hidden && !o.disabled)) { e.value = o.value; fire(); await rest(60); look(o.text.trim()); } e.value = v; fire(); }
            else { e.click(); await rest(90); look("clicked"); }
            return { name: e.id || e.getAttribute("aria-label") || e.textContent.trim().slice(0, 30), bad, over: document.documentElement.scrollWidth - innerWidth };
          }, i).catch((err) => ({ name: `control ${i}`, bad: [err.message.split("\n")[0].slice(0, 120)], over: 0 }));
          if (!did) continue;
          for (const b of did.bad) found.push(`${did.name} ${b}`);
          if (did.over > 0 && did.over > (r.overflow || 0) && !seen.has("over")) { seen.add("over"); found.push(`${did.name}: overflow ${did.over}px`); }
          if (errors.length > before + seen.size) { found.push(`${did.name}: ${errors[errors.length - 1]}`); errors.length = before; }
          if (!page.url().startsWith(base + p)) { found.push(`${did.name}: navigated away`); break; }
        }
        errors.length = before; r.driven = [...new Set(found)].slice(0, 12); r.controls = n;
      }
    } catch (e) { errors.push("load: " + e.message.split("\n")[0].slice(0, 160)); }
    r.errors = [...new Set(errors)]; r.ms = Date.now() - start;
    results.push(r); await page.close();
  }
}
await Promise.all(Array.from({ length: Math.min(jobs, queue.length) }, worker));
await browser.close(); server.close();
results.sort((a, b) => a.page.localeCompare(b.page) || b.width - a.width);

const table = {}; let hard = 0;
for (const r of results) {
  const s = r.page.includes("/") ? r.page.split("/")[0] : "(home)";
  const o = (table[s] ??= { pages: 0, figures: 0, words: 0, hard: 0, tallDesktop: 0, tallPhone: 0, flat: 0, smallText: 0, unlabeled: 0 });
  const problems = [...r.errors, ...(r.katex || []).map((k) => "katex: " + k), ...(r.broken || []).map((l) => "broken link: " + l)];
  for (const d of r.driven || []) problems.push("driven: " + d);
  if (r.nan) problems.push(`NaN x${r.nan}`);
  if (r.overflow) problems.push(`overflow ${r.overflow}px`);
  o.hard += problems.length; hard += problems.length;
  const tall = (r.figures || []).filter((f) => f.height > r.height), flat = (r.figures || []).filter((f) => f.flat);
  if (r.width > 500) { o.pages++; o.figures += r.figures?.length || 0; o.words += r.words || 0; o.tallDesktop += tall.length; o.flat += flat.length; o.unlabeled += r.unlabeled?.length || 0; }
  else { o.tallPhone += tall.length; o.smallText += r.small ? 1 : 0; }
  for (const x of problems) console.log(`HARD  ${r.page} @${r.width}  ${x}`);
  if (quiet) continue;
  if (tall.length) console.log(`tall  ${r.page} @${r.width}  ${tall.map((f) => `${f.name} ${f.height}`).join(", ")}`);
  if (r.width > 500 && flat.length) console.log(`flat  ${r.page}  ${flat.map((f) => f.name).join(", ")}`);
  if (r.width < 500 && r.small) console.log(`small ${r.page}  ${r.small} SVG labels under 10.5px`);
  if (r.width > 500 && r.unlabeled?.length) console.log(`label ${r.page}  ${[...new Set(r.unlabeled)].slice(0, 8).join(" ")}`);
}
console.table(table);
console.log(`${results.length} page loads, ${hard} hard problems, ${((Date.now() - t0) / 1000).toFixed(0)}s`);
if (jsonOut) writeFileSync(jsonOut, JSON.stringify(results, null, 1));
process.exit(hard ? 1 : 0);
