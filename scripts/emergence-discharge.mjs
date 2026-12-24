// Checks the point-to-plate discharge of Figure 4 in docs/emergence/08-laplacian-growth.html
// on the page's own code: flux off the cluster equals flux into the plate, the potential is
// close to converged, growth leaves the top edge, and the numbers the page states hold.
//   node scripts/emergence-discharge.mjs     (about 15 seconds; exit 1 if a check fails)
import { readFileSync } from "node:fs";

const page = readFileSync(new URL("../docs/emergence/08-laplacian-growth.html", import.meta.url), "utf8");
const cut = (a, b) => page.slice(page.indexOf(a), page.indexOf(b));
const { LG, strahlerCounts, fitRb } = new Function(cut("  var LG = (function() {", "  /* END LG */") +
  cut("  function strahlerCounts(", "  /* Trees exposed by") + "\nreturn { LG, strahlerCounts, fitRb };")();
const W = 144, H = 108, grow = (eta, seed) => new LG.DBMPlane(W, H, eta, LG.mulberry32(seed));
let bad = 0;
const check = (name, ok, value) => { if (!ok) bad++; console.log((ok ? "ok    " : "FAIL  ") + name + ": " + value); };
const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;

const f = grow(1, 1);
for (let i = 0; i < 600; i++) f.step();
f.relax(1, W + H, 6000);
let off = 0, into = 0;
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
  const k = f.at(x, y);
  if (f.grid[k]) continue;
  if (y === H - 1) into += f.phi[k];
  for (const q of [k + 1, k - 1, k + f.G, k - f.G]) if (f.grid[q]) off += 1 - f.phi[k];
}
check("flux off the cluster equals flux into the plate", Math.abs(off / into - 1) < 1e-6, off.toFixed(6) + " " + into.toFixed(6));

for (const [eta, limit] of [[1, 1.5], [4, 3]]) {
  const errs = [];
  for (const seed of [1, 2]) {
    const s = grow(eta, seed);
    while (!s.done) {
      for (let i = 0; i < (eta === 1 ? 300 : 50) && !s.done; i++) s.step();
      const p = s.probs(), keep = s.phi.slice();
      s.relax(1, W + H, 1200);
      const q = s.probs();
      s.phi.set(keep);
      errs.push(100 * p.reduce((e, v, i) => e + Math.abs(v - q[i]) / 2, 0));
    }
  }
  check(`growth probability misplaced at eta ${eta}`, Math.max(...errs) < limit, `mean ${mean(errs).toFixed(2)}%, largest ${Math.max(...errs).toFixed(2)}%`);
}

const rb = [], dim = [], top = [];
for (let seed = 1; seed <= 20; seed++) {
  const s = grow(1, seed);
  while (!s.done) s.step();
  rb.push(fitRb(strahlerCounts(s.par, s.n)));
  const count = new Array(37).fill(0); let row0 = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (s.grid[s.at(x, y)]) {
    const r = Math.ceil(Math.hypot(x - (W >> 1), y));
    if (r <= 36) count[r]++;
    if (y === 0) row0++;
  }
  top.push(row0 / W);
  let m = 0; const xs = [], ys = [];
  count.forEach((c, r) => { m += c; if (r >= 2) { xs.push(r); ys.push(m); } });
  dim.push(LG.logSlope(xs, ys));
}
check("bifurcation ratio, seeds 1 to 20, is 3.5 to 5.0", Math.min(...rb).toFixed(1) === "3.5" && Math.max(...rb).toFixed(1) === "5.0", `${Math.min(...rb).toFixed(2)} to ${Math.max(...rb).toFixed(2)}, mean ${mean(rb).toFixed(2)}`);
check("D from N(<r), r = 2 to 36, near Figure 5's 1.66 for eta 1", Math.abs(mean(dim) - 1.66) < 0.08, mean(dim).toFixed(2));
check("the discharge does not line the top edge", Math.max(...top) < 0.6, `largest share of the top row filled ${(100 * Math.max(...top)).toFixed(0)}%`);
process.exit(bad ? 1 : 0);
