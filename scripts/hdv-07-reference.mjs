// Numbers quoted in high-density-viz/07, computed with the page's own helper
// (docs/high-density-viz/lib/07-real.js) from the shipped CSVs.
// Usage: node scripts/hdv-07-reference.mjs
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import vm from "node:vm";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const sb = {}; sb.window = sb; vm.createContext(sb);
vm.runInContext(readFileSync(path.join(root, "docs/high-density-viz/lib/07-real.js"), "utf8"), sb);
const R = sb.Real8D;
const load = (f) => R.parseCSV(readFileSync(path.join(root, "docs/high-density-viz/data", f), "utf8")).rows;
const f2 = (x) => x.toFixed(2), pct = (x) => (100 * x).toFixed(1) + "%";

// ---- CMS
const cms = load("cms-dielectron.csv");
const CK = ["E1", "px1", "py1", "pz1", "E2", "px2", "py2", "pz2"];
const CX = R.matrix(cms, CK);
const cp = R.pca(CX);
console.log("CMS rows", cms.length, "labels", JSON.stringify(cms.reduce((o, r) => ((o[r.label] = (o[r.label] || 0) + 1), o), {})));
console.log("CMS raw PCA shares", cp.shares.map(pct).join(" "));
cp.eig.slice(0, 2).forEach((e, k) => console.log(`  PC${k + 1}`, CK.map((c, i) => c + " " + f2(e.vec[i])).join(", ")));
const proj = (x, u, mu) => x.reduce((s, v, i) => s + (v - mu[i]) * u[i], 0);
for (const lab of ["J/psi", "Upsilon", "Z", "continuum"]) {
  const rs = cms.filter((r) => r.label === lab);
  const xs = R.matrix(rs, CK);
  console.log(`  ${lab} n=${rs.length}  r(px1,px2)=${f2(R.corr(rs.map((r) => r.px1), rs.map((r) => r.px2)))}  r(py1,py2)=${f2(R.corr(rs.map((r) => r.py1), rs.map((r) => r.py2)))}  r in PCA plane=${f2(R.corr(xs.map((x) => proj(x, cp.eig[0].vec, cp.mean)), xs.map((x) => proj(x, cp.eig[1].vec, cp.mean))))}`);
}
const rms = (rs, k) => Math.sqrt(rs.reduce((s, r) => s + r[k] * r[k], 0) / rs.length);
console.log("  rms px1, pz1 over all:", f2(rms(cms, "px1")), f2(rms(cms, "pz1")), "GeV");
const ms = cms.map((r) => r.M).sort((a, b) => a - b);
console.log("  M range", f2(ms[0]), "to", f2(ms[ms.length - 1]));
for (const q of [-1, 1]) {
  const sub = cms.filter((r) => r.Q1Q2 === q), z = sub.filter((r) => r.label === "Z");
  console.log(`  Q1Q2=${q} n=${sub.length} Z=${z.length} r(px1,px2)=${f2(R.corr(z.map((r) => r.px1), z.map((r) => r.px2)))}`);
}

// ---- Covertype
const cov = load("covertype-terrain.csv");
const TK = ["Elevation", "Aspect", "Slope", "Horizontal_Distance_To_Hydrology", "Vertical_Distance_To_Hydrology", "Hillshade_9am", "Hillshade_Noon", "Hillshade_3pm"];
const H = R.matrix(cov, TK.slice(5));
const cf = R.compassFrame(H, cov.map((r) => r.Aspect), cov.map((r) => r.Slope), 10);
console.log("\nCovertype rows", cov.length, "hillshade PCA shares", cf.shares.map(pct).join(" "), "thin sd", f2(Math.sqrt(R.pca(H).eig[2].val)), "vs", f2(Math.sqrt(R.pca(H).eig[0].val)));
console.log("  compass mean |aspect error| on slopes > 10 deg:", f2(cf.err), "deg; sign", cf.sign, "offset", f2(cf.offset));
for (const lim of [5, 20]) {
  const xy = H.map((h) => { const c = h.map((v, j) => v - cf.mean[j]); return [R.dot(c, cf.ex), R.dot(c, cf.ey)]; });
  let e = 0, n = 0;
  cov.forEach((r, i) => { if (r.Slope > lim) { e += Math.abs(R.wrapDeg(Math.atan2(xy[i][0], xy[i][1]) * 180 / Math.PI - r.Aspect)); n++; } });
  console.log(`  slopes > ${lim}: ${f2(e / n)} deg over ${n} cells`);
}
const all8 = R.pca(R.standardize(R.matrix(cov, TK)).Z);
console.log("  standardized 8D PCA shares", all8.shares.map((s) => (100 * s).toFixed(2) + "%").join(" "));
console.log("  last PC loadings", TK.map((k, i) => k.replace(/_.*To_/, "").slice(0, 12) + " " + f2(all8.eig[7].vec[i])).join(", "));
const xyc = H.map((h) => { const c = h.map((v, j) => v - cf.mean[j]); return Math.hypot(R.dot(c, cf.ex), R.dot(c, cf.ey)); });
console.log("  r(compass radius, slope) =", f2(R.corr(xyc, cov.map((r) => r.Slope))));
const north = cov.filter((r) => r.Aspect >= 315 || r.Aspect <= 45).length;
console.log("  north-facing (315..45):", north);
{ const oct = new Array(8).fill(0); cov.forEach((r) => oct[Math.floor((r.Aspect % 360) / 45)]++); console.log("  aspect octants from N (0-45, 45-90, ...):", oct.join(" ")); }
for (const [nm, lo, hi] of [["N", 315, 45], ["E", 45, 135], ["S", 135, 225], ["W", 225, 315]]) {
  let e = 0, m = 0;
  cov.forEach((r, i) => {
    const a = r.Aspect, inside = lo < hi ? a >= lo && a < hi : a >= lo || a < hi;
    if (r.Slope <= 10 || !inside) return;
    const c = H[i].map((v, j) => v - cf.origin[j]);
    e += Math.abs(R.wrapDeg(Math.atan2(R.dot(c, cf.ex), R.dot(c, cf.ey)) * 180 / Math.PI - a)); m++;
  });
  console.log(`  facing ${nm} (slope > 10): mean |bearing - aspect| ${f2(e / m)} deg over ${m} cells`);
}
const hsMean = R.meanStd(H).mean;
console.log("  flat-ground origin", cf.origin.map(f2).join(", "), " overall mean", hsMean.map(f2).join(", "), " mean minus origin along thin dir", f2(R.dot(hsMean.map((v, j) => v - cf.origin[j]), cf.ez)));
{
  let s = 0, b = 0;
  H.forEach((h, i) => { const c = h.map((v, j) => v - cf.origin[j]); const br = Math.atan2(R.dot(c, cf.ex), R.dot(c, cf.ey)) * 180 / Math.PI;
    if (Math.abs(R.wrapDeg(br)) <= 45) { s++; if (cov[i].Aspect >= 315 || cov[i].Aspect <= 45) b++; } });
  console.log(`  compass wedge north +-45: ${s} cells, ${pct(b / north)} of north-facing, ${pct(b / s)} of them face north`);
}
{
  const octM = Array.from({ length: 8 }, () => [0, 0, 0, 0]);
  cov.forEach((r, i) => { const o = Math.floor((r.Aspect % 360) / 45); octM[o][0] += H[i][0]; octM[o][1] += H[i][1]; octM[o][2] += H[i][2]; octM[o][3]++; });
  const eqMu = [0, 1, 2].map((j) => octM.reduce((s, o) => s + o[j] / o[3], 0) / 8);
  const eqDiff = eqMu.map((v, j) => v - cf.origin[j]);
  const eqBear = (Math.atan2(R.dot(eqDiff, cf.ex), R.dot(eqDiff, cf.ey)) * 180 / Math.PI + 360) % 360;
  console.log(`  equal-octant-weighted mean minus flat origin: dist=${f2(Math.hypot(...eqDiff))}, bearing=${f2(eqBear)} deg`);
  const TYPES = ["Spruce/fir", "Lodgepole pine", "Ponderosa pine", "Cottonwood/willow", "Aspen", "Douglas-fir", "Krummholz"];
  for (const [label, fn] of [["Elev>=3300", (r) => r.Elevation >= 3300], ["Elev<=2400", (r) => r.Elevation <= 2400]]) {
    const sub = cov.filter(fn);
    const counts = TYPES.map((t, i) => `${t}:${sub.filter((r) => r.Cover_Type === i + 1).length}`).filter((s) => !s.endsWith(":0"));
    console.log(`  ${label} (n=${sub.length}): ${counts.join(", ")}`);
  }
}

// ---- Gas turbine
const gt = load("gas-turbine.csv");
const GK = ["AT", "AP", "AH", "AFDP", "GTEP", "TIT", "TAT", "CDP"];
const st = R.standardize(R.matrix(gt, GK));
const gp = R.pca(st.Z);
console.log("\nTurbine rows", gt.length, "standardized PCA shares", gp.shares.map(pct).join(" "));
gp.eig.slice(0, 2).forEach((e, k) => console.log(`  PC${k + 1}`, GK.map((c, i) => c + " " + f2(e.vec[i])).join(", ")));
const nox = gt.map((r) => r.NOX);
console.log("  r(NOx, AT) =", f2(R.corr(gt.map((r) => r.AT), nox)), " r(NOx, TEY) =", f2(R.corr(gt.map((r) => r.TEY), nox)));
for (const [label, keep] of [["all years", () => true], ["2014-15", (r) => r.year >= 2014]]) {
  const v = gt.filter(keep).sort((a, b) => a.TEY - b.TEY);
  const dec = Array.from({ length: 10 }, (_, k) => {
    const q = v.slice(Math.floor((k * v.length) / 10), Math.floor(((k + 1) * v.length) / 10));
    return f2(q.reduce((t, r) => t + r.NOX, 0) / q.length);
  });
  console.log(`  mean NOx by tenth of energy yield, ${label}:`, dec.join(" "));
}
const xy = st.Z.map((z) => [R.dot(z, gp.eig[0].vec), R.dot(z, gp.eig[1].vec)]);
console.log("  r(PC1, TEY) =", f2(R.corr(xy.map((p) => p[0]), gt.map((r) => r.TEY))), " r(PC2, AT) =", f2(R.corr(xy.map((p) => p[1]), gt.map((r) => r.AT))));
for (let y = 2011; y <= 2015; y++) {
  const ix = gt.map((r, i) => (r.year === y ? i : -1)).filter((i) => i >= 0);
  const m = (f) => ix.reduce((s, i) => s + f(i), 0) / ix.length;
  console.log(`  ${y} n=${ix.length} mean NOx ${f2(m((i) => nox[i]))}  PC1 ${f2(m((i) => xy[i][0]))}  PC2 ${f2(m((i) => xy[i][1]))}`);
}
const ext = (k) => { const v = xy.map((p) => p[k]).sort((a, b) => a - b); return [v[Math.floor(0.002 * v.length)], v[Math.floor(0.998 * v.length)]]; };
const ex = [...ext(0), ...ext(1)];
for (const [name, sel] of [["2014-15 vs 2011-13", (r) => r.year >= 2014], ["2014 vs rest", (r) => r.year === 2014]]) {
  const s = gt.map(sel);
  const md = R.matchedDiff(R.binField(xy, nox, s, ex, 36), 3);
  const raw = nox.filter((_, i) => s[i]), rest = nox.filter((_, i) => !s[i]);
  const mean = (a) => a.reduce((p, q) => p + q, 0) / a.length;
  console.log(`  ${name}: raw gap ${f2(mean(raw) - mean(rest))}, 2D-cell matched ${f2(md.diff)} over ${md.cells} cells (${pct(md.coverage)} of selected rows)`);
}
{
  const s = gt.map((r) => r.year >= 2014), f = R.binField(xy, nox, s, ex, 36);
  let neg = 0, tot = 0;
  for (let c = 0; c < f.nSel.length; c++) if (f.nSel[c] >= 3 && f.nRest[c] >= 3) { tot++; if (f.sSel[c] / f.nSel[c] < f.sRest[c] / f.nRest[c]) neg++; }
  console.log(`  2014-15 cells with less NOx than other hours: ${neg} of ${tot} (${pct(neg / tot)})`);
}
// 8D nearest-neighbour matching on a seeded sample of the selection.
const rnd = R.mulberry32(11);
const late = [], early = [];
gt.forEach((r, i) => (r.year >= 2014 ? late : early).push(i));
let dsum = 0; const NS = 500;
for (let t = 0; t < NS; t++) {
  const i = late[Math.floor(rnd() * late.length)], best = [];
  for (const j of early) {
    let d = 0; for (let k = 0; k < 8; k++) { const q = st.Z[i][k] - st.Z[j][k]; d += q * q; }
    if (best.length < 10 || d < best[9][0]) { best.push([d, j]); best.sort((a, b) => a[0] - b[0]); if (best.length > 10) best.pop(); }
  }
  dsum += nox[i] - best.reduce((s, b) => s + nox[b[1]], 0) / 10;
}
console.log(`  8D 10-NN matched (2014-15 rows vs their nearest 2011-13 rows, ${NS} sampled): ${f2(dsum / NS)}`);
