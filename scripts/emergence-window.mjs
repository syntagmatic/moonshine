// The 31 S1-S2 runs that Figure 7 of docs/emergence/13-excitable-media.html opens
// with, computed with the page's own engine and sweep. Writes
// docs/emergence/data/13-window.js: outcome, spiral tips, extra excited cells and
// a 125 x 125 snapshot (indexed PNG) for each S2 delay.
//   node scripts/emergence-window.mjs            write the file (under a minute)
//   node scripts/emergence-window.mjs --check    recompute and compare with it
import { deflateSync, crc32 } from "node:zlib";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const root = new URL("../docs/emergence/", import.meta.url);
const out = new URL("data/13-window.js", root);
const page = readFileSync(new URL("13-excitable-media.html", root), "utf8");
const cut = (from, to) => { const i = page.indexOf(from), j = page.indexOf(to, i); if (i < 0 || j < 0) throw new Error("not found: " + from); return page.slice(i, j + to.length); };

const delays = []; for (let d = 300; d <= 1200; d += 30) delays.push(d);
const src = cut("function fhnRestingState", "\n}\n") + cut("var ExcitableEngine = (function() {", "\n})();\n") +
  cut("function cardiacRGB", "\n}\n") + cut("  function world() {\n    var w = ExcitableEngine.create(G);", "    return w;\n  }\n") +
  cut("  function s2(w)", "\n") + "\n" + cut("  function excited(w)", "\n") + "\n" + cut("  function snap(w) {", "\n  }\n") +
  cut("  function* sweep() {", "\n  }\n");
class ImageData { constructor(w, h) { this.width = w; this.height = h; this.data = new Uint8ClampedArray(4 * w * h); } }
const { sweep, runs } = new Function("ImageData", "delays",
  "var G = 250, params = { a: 0.5, eps: 0.015 }, runs = [], progEl = {};\n" + src + "\nreturn { sweep, runs };")(ImageData, delays);
for (const _ of sweep());

function chunk(type, data) {
  const b = Buffer.alloc(12 + data.length);
  b.writeUInt32BE(data.length, 0); b.write(type, 4, "latin1"); data.copy(b, 8);
  b.writeUInt32BE(crc32(b.subarray(4, 8 + data.length)), 8 + data.length);
  return b;
}
function png({ width, height, data }) {
  const pal = new Map(), rows = Buffer.alloc((width + 1) * height);
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    const o = 4 * (y * width + x), key = (data[o] << 16) | (data[o + 1] << 8) | data[o + 2];
    if (!pal.has(key)) pal.set(key, pal.size);
    rows[y * (width + 1) + 1 + x] = pal.get(key);
  }
  if (pal.size > 256) throw new Error("too many colours");
  const head = Buffer.alloc(13); head.writeUInt32BE(width, 0); head.writeUInt32BE(height, 4); head[8] = 8; head[9] = 3;
  const plte = Buffer.from([...pal.keys()].flatMap((k) => [k >> 16, (k >> 8) & 255, k & 255]));
  return Buffer.concat([Buffer.from("89504e470d0a1a0a", "hex"), chunk("IHDR", head), chunk("PLTE", plte),
    chunk("IDAT", deflateSync(rows, { level: 9 })), chunk("IEND", Buffer.alloc(0))]).toString("base64");
}

const rows = runs.map((r) => ({ d: r.d, kind: r.kind, tips: r.tips, extra: r.extra, png: png(r.img) }));
for (const k of ["blocked", "reentry", "wave"]) console.log(k + ":", rows.filter((r) => r.kind === k).map((r) => r.d).join(" "));
const text = "// Written by scripts/emergence-window.mjs: the runs behind Figure 7 of\n// 13-excitable-media.html at a = 0.5, epsilon = 0.015; png is the sheet 500 steps after S2.\n" +
  "window.EM13_WINDOW = " + JSON.stringify(rows) + ";\n";
if (process.argv.includes("--check")) {
  // Compare the runs, not the PNG bytes, which depend on the zlib version.
  const w = {}; new Function("window", readFileSync(out, "utf8"))(w);
  const strip = (a) => JSON.stringify(a.map(({ png, ...r }) => r));
  const same = strip(w.EM13_WINDOW) === strip(rows);
  console.log(same ? "data file matches" : "data file differs");
  process.exit(same ? 0 : 1);
}
mkdirSync(new URL("data/", root), { recursive: true });
writeFileSync(out, text);
console.log("wrote", Math.round(text.length / 1024), "KB");
