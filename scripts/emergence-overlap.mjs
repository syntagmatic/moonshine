// Histograms that Figure 7 of docs/emergence/05-spin-glass.html opens with.
// Runs the page's own overlapRun at the default settings (T = 0.5, seeds 1983 to
// 1986, 16,000 sweeps after 4,000 of burn-in) and prints the counts of
// q = (2m - 64) / 64 for m = 0..64, one row per panel.
//   node scripts/emergence-overlap.mjs           print the OPENING array
//   node scripts/emergence-overlap.mjs --check   compare it with the page's copy
import { readFileSync } from "node:fs";

const page = readFileSync(new URL("../docs/emergence/05-spin-glass.html", import.meta.url), "utf8");
const block = [...page.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
const prng = block.find((b) => b.includes("function mulberry32")).match(/function mulberry32[\s\S]*?\n}/)[0];
const model = block.find((b) => b.includes("function overlapRun"));
const { mulberry32, SG } = new Function(prng + "\n" + model + "\nreturn { mulberry32, SG };")();

const rows = [0, 1, 2, 3].map((p) => {
  const rand = mulberry32(1983 + p), J = SG.skCouplings(64, rand, p === 0);
  const run = SG.overlapRun(64, J, 0.5, 1.6, 12, 20000, 4000, rand);
  run.step(20000);
  return Array.from(run.hist);
});
if (process.argv.includes("--check")) {
  const shipped = JSON.parse(page.match(/var OPENING = (\[[\s\S]*?\]);/)[1]);
  const same = JSON.stringify(shipped) === JSON.stringify(rows);
  console.log(same ? "page copy matches" : "page copy differs");
  process.exit(same ? 0 : 1);
}
console.log("[\n    " + rows.map((r) => JSON.stringify(r)).join(",\n    ") + "\n  ]");
