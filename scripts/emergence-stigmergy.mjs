// Finished runs that docs/emergence/10-stigmergy.html opens with, computed with the
// page's own model code and seeds. Writes docs/emergence/data/10-opening.js.
//   node scripts/emergence-stigmergy.mjs            write the file (about a minute)
//   node scripts/emergence-stigmergy.mjs --check    recompute and compare with it
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const root = new URL("../docs/emergence/", import.meta.url);
const out = new URL("data/10-opening.js", root);
const page = readFileSync(new URL("10-stigmergy.html", root), "utf8");
const model = page.slice(page.indexOf("function mulberry32("), page.indexOf("/* Saved finished states"));
const { mulberry32, Bridge, Termites, Lawn } = new Function(model + "\nreturn { mulberry32, Bridge, Termites, Lawn };")();

const r = (v, d) => +v.toFixed(d);
const bytes = (a, max) => Buffer.from(Uint8Array.from(a, (v) => Math.round((255 * v) / max))).toString("base64");

// Figure 4: colonies 1 to 20 at the default settings.
const batch = [];
for (let seed = 1; seed <= 20; seed++) {
  const b = Bridge(2, 0, false, mulberry32(seed));
  while (b.t < 8000) b.step();
  batch.push(b.share());
}

// Figure 5: 30 colonies at each of 21 evaporation rates, short branch open or late.
const NL = 21, late = { shares: [[], []], fields: [] };
for (let i = 0; i < NL; i++) {
  late.fields.push([]);
  for (const m of [0, 1]) {
    late.shares[m].push([]);
    for (let k = 0; k < 30; k++) {
      const b = Bridge(2, +(i * 0.004).toFixed(3), m === 1, mulberry32(1 + k * 1000 + i * 10 + m));
      for (let s = 1; s <= 8000; s++) { b.step(); if (m === 1 && s === 1500) late.fields[i].push(r(b.longEnds(), 2)); }
      late.shares[m][i].push(b.share());
    }
  }
}

// Figure 6: the default lawn after 30,000 steps.
const lw = Lawn(17970, 100, mulberry32(1));
while (lw.t < 30000) lw.step();
const lawn = {
  t: lw.t, G: bytes(lw.G, 1), log: lw.log.map((v) => r(v, 4)),
  walkers: lw.walkers.map((w) => [r(w.x, 2), r(w.y, 2), w.d[0], w.d[1], w.len, r(w.direct, 3)]),
};

// Figure 7: the default termites after 12,000 steps.
const tm = Termites(20, true, mulberry32(1));
while (tm.t < 12000) tm.step();
const Pmax = Math.max(...tm.P);
const termites = {
  t: tm.t, Pmax: r(Pmax, 4), P: bytes(tm.P, Pmax),
  pel: Array.from(tm.pel, (n, i) => [i, n]).filter((c) => c[1] > 0),
  ts: tm.ts.map((a) => [r(a.x, 2), r(a.y, 2), a.c ? 1 : 0]),
};

// Figure 8: two seeds at each of twelve lifetimes.
const life = {};
for (const sd of [1, 2]) [2, 4, 8, 15, 25, 40, 60, 75, 100, 150, 250, 500].forEach((L, li) => {
  const sim = Termites(L, true, mulberry32(1000 * sd + li));
  life[`${sd}:${li}`] = [1000, 4000, 12000].map((n) => { while (sim.t < n) sim.step(); return r(sim.piles(10).share, 4); });
});

const text = "// Written by scripts/emergence-stigmergy.mjs: finished runs for Figures 4 to 8 of\n" +
  "// 10-stigmergy.html. Fields G and P are bytes (0 to 255 of 1 and of Pmax), base64.\n" +
  "window.EM10_OPENING = " + JSON.stringify({ batch, late, lawn, termites, life }) + ";\n";

const wins = (a) => a.filter((v) => v > 0.5).length;
const p = tm.piles(10);
console.log("batch: short branch wins", wins(batch), "of 20, colony 1 at", batch[0]);
console.log("late colonies on the short branch, by rate:", late.shares[1].map(wins).join(" "));
console.log("lawn: detour", r(lw.log.reduce((a, b) => a + b, 0) / lw.log.length, 3), "worn", r(lw.G.filter((v) => v > 0.3).length / lw.G.length, 3));
console.log("termites:", p.n, "piles holding", r(p.share, 3));
console.log("lifetime 75:", life["1:7"], life["2:7"], "lifetime 15:", life["1:3"], life["2:3"]);

if (process.argv.includes("--check")) {
  const same = readFileSync(out, "utf8") === text;
  console.log(same ? "data file matches" : "data file differs");
  process.exit(same ? 0 : 1);
}
mkdirSync(new URL("data/", root), { recursive: true });
writeFileSync(out, text);
console.log("wrote", Math.round(text.length / 1024), "KB");
