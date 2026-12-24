// Check behind Astronomy article 3's paragraph on measured masses: how well do the
// MIST tracks give the mass of a star that has been weighed in a binary?
// Usage: node scripts/astronomy/check-binary-masses.mjs [table.tsv]
// Table: Torres, Andersen & Gimenez 2010 (A&A Rev. 18, 67), VizieR J/other/A+ARV/18.67,
// 190 stars in 95 detached binaries with masses and radii known to 3% or better.
import { readFileSync } from "node:fs";

const URLS = ["vizier.cds.unistra.fr", "vizier.cfa.harvard.edu"].map((h) => `https://${h}/viz-bin/asu-tsv?-source=J/other/A%2BARV/18.67&-out.all&-out.max=500`);
let text = process.argv[2] ? readFileSync(process.argv[2], "utf8") : "";
for (const u of URLS) if (!text) { const t = await (await fetch(u)).text(); if (t.includes("e_logL")) text = t; }
const lines = text.split("\n"), h = lines.findIndex((l) => l.startsWith("recno\tSeq\tName\tPer\t"));
if (h < 0) throw new Error("no star table in the VizieR answer");
const cols = lines[h].split("\t"), stars = [];
for (let i = h + 3; lines[i] && !lines[i].startsWith("#"); i++) {
  const c = lines[i].split("\t"), o = Object.fromEntries(cols.map((k, j) => [k, c[j].trim()]));
  stars.push({ name: `${o.Name} ${o.Comp}`, M: +o.Mass, logT: Math.log10(+o.Teff), logL: +o.logL });
}

const rows = readFileSync(new URL("../../docs/astronomy/shared/data/mist-tracks.csv", import.meta.url), "utf8").trim().split("\n").map((l) => l.split(","));
const tracks = rows.slice(1).map((c) => Object.fromEntries(rows[0].map((k, i) => [k, +c[i]]))).filter((d) => d.eep >= 202 && d.eep <= 454);
const masses = [...new Set(tracks.map((d) => d.mass))].sort((a, b) => a - b);
const byMass = new Map(masses.map((m) => [m, new Map(tracks.filter((d) => d.mass === m).map((d) => [d.eep, d]))]));

// The same function as trackMass in article 4.
function trackMass(logT, logL) {
  let best = { d: Infinity };
  for (let j = 1; j < masses.length; j++) for (const [eep, b] of byMass.get(masses[j])) {
    const a = byMass.get(masses[j - 1]).get(eep); if (!a) continue;
    for (let f = 0; f <= 1.0001; f += 0.01) {
      const t = a.logt + f * (b.logt - a.logt), l = a.logl + f * (b.logl - a.logl);
      const d = ((t - logT) / 0.005) ** 2 + ((l - logL) / 0.02) ** 2;
      if (d < best.d) best = { d, m: masses[j - 1] + f * (masses[j] - masses[j - 1]) };
    }
  }
  return best.m;
}

const use = stars.filter((s) => s.M >= 1 && s.M <= 10);
const x = use.map((s) => Math.log10(s.M)), y = use.map((s) => s.logL), mean = (a) => a.reduce((p, q) => p + q, 0) / a.length;
const mx = mean(x), my = mean(y), slope = mean(x.map((v, i) => (v - mx) * (y[i] - my))) / mean(x.map((v) => (v - mx) ** 2));
const err = use.map((s) => Math.abs(trackMass(s.logT, s.logL) / s.M - 1)).sort((a, b) => a - b);
const within = (e) => err.filter((v) => v < e).length / err.length;
console.log(`${stars.length} stars, ${use.length} from 1 to 10 Msun`);
console.log(`log L against log M: slope ${slope.toFixed(2)}`);
console.log(`track mass against orbital mass: median |difference| ${(100 * (err[err.length / 2 - 1] + err[err.length / 2]) / 2).toFixed(1)}%, within 5% ${(100 * within(0.05)).toFixed(0)}%, within 10% ${(100 * within(0.1)).toFixed(0)}%`);
const a = stars.find((s) => s.name.startsWith("alpha Cen A"));
console.log(`${a.name}: ${a.M} from the orbit, ${trackMass(a.logT, a.logL).toFixed(2)} from the tracks`);
