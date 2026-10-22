// Helper for 05-bayes-theorem.html: beta and binomial arithmetic behind Figures 4 and 6.
// Attaches the global ML05 (and module.exports in node). Touches no DOM at load time.
(function (root) {
  'use strict';

  function mulberry32(seed) {
    return function () {
      seed |= 0; seed = seed + 0x6D2B79F5 | 0;
      let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  // Log-gamma (Lanczos, g = 7).
  function lgamma(x) {
    const c = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313,
      -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
    if (x < 0.5) return Math.log(Math.PI / Math.abs(Math.sin(Math.PI * x))) - lgamma(1 - x);
    x -= 1;
    let s = c[0];
    const t = x + 7.5;
    for (let i = 1; i < 9; i++) s += c[i] / (x + i);
    return 0.5 * Math.log(2 * Math.PI) + (x + 0.5) * Math.log(t) - t + Math.log(s);
  }
  function lbeta(a, b) { return lgamma(a) + lgamma(b) - lgamma(a + b); }

  // Regularized incomplete beta by continued fraction (Numerical Recipes, betacf).
  function betacf(x, a, b) {
    const TINY = 1e-300;
    let c = 1, d = 1 - (a + b) * x / (a + 1);
    if (Math.abs(d) < TINY) d = TINY;
    d = 1 / d;
    let h = d;
    for (let m = 1; m <= 10000; m++) {
      const m2 = 2 * m;
      let aa = m * (b - m) * x / ((a + m2 - 1) * (a + m2));
      d = 1 + aa * d; if (Math.abs(d) < TINY) d = TINY;
      c = 1 + aa / c; if (Math.abs(c) < TINY) c = TINY;
      d = 1 / d; h *= d * c;
      aa = -(a + m) * (a + b + m) * x / ((a + m2) * (a + m2 + 1));
      d = 1 + aa * d; if (Math.abs(d) < TINY) d = TINY;
      c = 1 + aa / c; if (Math.abs(c) < TINY) c = TINY;
      d = 1 / d;
      const del = d * c;
      h *= del;
      if (Math.abs(del - 1) < 1e-14) break;
    }
    return h;
  }
  function betaCDF(x, a, b) {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    const lf = a * Math.log(x) + b * Math.log(1 - x) - lbeta(a, b);
    if (x < (a + 1) / (a + b + 2)) return Math.exp(lf) * betacf(x, a, b) / a;
    return 1 - Math.exp(lf) * betacf(1 - x, b, a) / b;
  }
  function betaQuantile(p, a, b) {
    let lo = 0, hi = 1;
    for (let i = 0; i < 60; i++) {
      const mid = (lo + hi) / 2;
      if (betaCDF(mid, a, b) < p) lo = mid; else hi = mid;
    }
    return (lo + hi) / 2;
  }
  function betaSD(a, b) { return Math.sqrt(a * b / ((a + b) * (a + b) * (a + b + 1))); }

  // Wilson score interval for k successes in n trials (z = 1.96).
  function wilson(k, n, z = 1.96) {
    const p = k / n, z2 = z * z;
    const denom = 1 + z2 / n;
    const center = (p + z2 / (2 * n)) / denom;
    const half = (z / denom) * Math.sqrt(p * (1 - p) / n + z2 / (4 * n * n));
    return [Math.max(0, center - half), Math.min(1, center + half)];
  }
  // Equal-tailed 95% credible interval after k heads in n flips from a Beta(a0, b0) prior.
  function credible(k, n, a0, b0) {
    const a = a0 + k, b = b0 + n - k;
    return [betaQuantile(0.025, a, b), betaQuantile(0.975, a, b)];
  }

  // The interval methods Figure 6 compares. The priors are those of Figure 3.
  const METHODS = [
    { id: 'wilson', name: 'Wilson confidence', interval: (k, n) => wilson(k, n) },
    { id: 'uniform', name: 'Credible, uniform prior', interval: (k, n) => credible(k, n, 1, 1), a0: 1, b0: 1 },
    { id: 'skeptical', name: 'Credible, skeptical prior', interval: (k, n) => credible(k, n, 20, 20), a0: 20, b0: 20 },
  ];

  // All n + 1 intervals of a method at sample size n (they depend only on k).
  function intervalTable(method, n) {
    const out = [];
    for (let k = 0; k <= n; k++) out.push(method.interval(k, n));
    return out;
  }
  function logBinom(n, k) { return lgamma(n + 1) - lgamma(k + 1) - lgamma(n - k + 1); }
  // Exact coverage: P(interval contains p) summed over the binomial distribution of k.
  function coverage(table, n, p) {
    let s = 0;
    const lp = Math.log(p), lq = Math.log(1 - p);
    for (let k = 0; k <= n; k++) {
      const [lo, hi] = table[k];
      if (p >= lo && p <= hi) s += Math.exp(logBinom(n, k) + k * lp + (n - k) * lq);
    }
    return s;
  }
  // Coverage averaged over true biases drawn from a Beta(a, b) prior (midpoint rule on 2000 cells).
  function averagedCoverage(table, n, a, b) {
    const M = 2000, lb = lbeta(a, b);
    let s = 0, w = 0;
    for (let i = 0; i < M; i++) {
      const p = (i + 0.5) / M;
      const dens = Math.exp((a - 1) * Math.log(p) + (b - 1) * Math.log(1 - p) - lb);
      s += dens * coverage(table, n, p); w += dens;
    }
    return s / w;
  }
  // Simulated repeats: seeded experiments of n flips at bias p, each with its intervals.
  function repeats(seed, n, p, count) {
    const rng = mulberry32(seed), out = [];
    for (let i = 0; i < count; i++) {
      let k = 0;
      for (let j = 0; j < n; j++) if (rng() < p) k++;
      out.push(k);
    }
    return out;
  }

  // Figure 4: the three priors of Figure 3 fed one seeded flip sequence.
  const PRIORS = [[1, 1], [20, 20], [14, 6]];
  // Returns, for n = 1..N, the spread (max minus min) of the three posterior means
  // and the uniform-prior posterior sd.
  function spreadRun(seed, p, N) {
    const rng = mulberry32(seed);
    const spread = new Float64Array(N + 1), sd = new Float64Array(N + 1);
    let h = 0;
    for (let n = 0; n <= N; n++) {
      if (n > 0 && rng() < p) h++;
      let lo = Infinity, hi = -Infinity;
      for (const [a0, b0] of PRIORS) {
        const m = (a0 + h) / (a0 + b0 + n);
        if (m < lo) lo = m;
        if (m > hi) hi = m;
      }
      spread[n] = hi - lo;
      sd[n] = betaSD(1 + h, 1 + n - h);
    }
    return { spread, sd };
  }
  // First n from which the series stays below the threshold through N (null if never).
  function staysBelow(arr, thr) {
    let first = null;
    for (let n = arr.length - 1; n >= 0; n--) {
      if (typeof thr === 'number' ? arr[n] < thr : arr[n] < thr[n]) first = n; else break;
    }
    return first;
  }
  function median(xs) {
    const s = Array.from(xs).sort((a, b) => a - b), m = s.length >> 1;
    return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
  }
  function quantile(xs, q) {
    const s = Array.from(xs).sort((a, b) => a - b);
    const i = (s.length - 1) * q, lo = Math.floor(i), hi = Math.ceil(i);
    return s[lo] + (s[hi] - s[lo]) * (i - lo);
  }
  // Summary over seeds 1..S: per-n median and 10/90% quantiles of spread and sd,
  // and per-seed crossings (spread below sd for good; spread below tol for good).
  // Rows are computed only at the sample sizes in ns (default: every n).
  function logSpaced(N, count) {
    const out = new Set();
    for (let i = 0; i < count; i++) out.add(Math.round(Math.exp(Math.log(N) * i / (count - 1))));
    return [...out];
  }
  function spreadSummary(p, N, S, tol, ns) {
    const runs = [];
    for (let s = 1; s <= S; s++) runs.push(spreadRun(s, p, N));
    const rows = [];
    for (const n of ns || Array.from({ length: N }, (_, i) => i + 1)) {
      const sp = runs.map(r => r.spread[n]), sd = runs.map(r => r.sd[n]);
      rows.push({ n, spMed: median(sp), spLo: quantile(sp, 0.1), spHi: quantile(sp, 0.9),
        sdMed: median(sd), sdLo: quantile(sd, 0.1), sdHi: quantile(sd, 0.9) });
    }
    const crossSd = runs.map(r => staysBelow(r.spread, r.sd));
    const crossTol = runs.map(r => staysBelow(r.spread, tol));
    return { rows, crossSd, crossTol };
  }

  function runChecks() {
    const out = [];
    const ok = (name, cond, detail) => out.push({ name, ok: !!cond, detail });
    const near = (a, b, t) => Math.abs(a - b) <= t;

    // Coverage claims quoted in the prose and the Figure 6 caption.
    const W10 = intervalTable(METHODS[0], 10), W50 = intervalTable(METHODS[0], 50);
    const c10 = coverage(W10, 10, 0.6), c50 = coverage(W50, 50, 0.6);
    ok('Wilson coverage at p = 0.6: 98% at n = 10, 94% at n = 50',
      Math.round(c10 * 100) === 98 && Math.round(c50 * 100) === 94, `${c10.toFixed(4)}, ${c50.toFixed(4)}`);
    const n0 = 20;
    const tabs = METHODS.map(m => intervalTable(m, n0));
    const sk85 = coverage(tabs[2], n0, 0.85), sk60 = coverage(tabs[2], n0, 0.6);
    ok('n = 20: no skeptical credible interval reaches 0.85 (coverage exactly 0)', sk85 === 0 && tabs[2][20][1] < 0.85, `upper end at 20 heads ${tabs[2][20][1].toFixed(4)}`);
    ok('n = 20: skeptical credible interval covers 0.6 at least 94% of the time', sk60 >= 0.94, sk60.toFixed(4));
    let skLo = null, skHi = null;
    for (let i = 1; i < 1000; i++) if (coverage(tabs[2], n0, i / 1000) >= 0.9) { if (skLo === null) skLo = i / 1000; skHi = i / 1000; }
    ok('n = 20: skeptical coverage is at least 90% only for biases between 0.37 and 0.63', skLo >= 0.37 && skLo <= 0.38 && skHi >= 0.62 && skHi <= 0.63, `${skLo} to ${skHi}`);
    const avgSk = averagedCoverage(tabs[2], n0, 20, 20);
    const avgUn = averagedCoverage(tabs[1], n0, 1, 1);
    ok('credible intervals average 95% coverage over biases drawn from their own prior',
      near(avgSk, 0.95, 0.002) && near(avgUn, 0.95, 0.002), `skeptical ${avgSk.toFixed(4)}, uniform ${avgUn.toFixed(4)}`);
    // Wilson's minimum over p in [0.05, 0.95] at n = 20.
    let wMin = 1, wMax = 0, dMax = 0;
    for (let i = 50; i <= 950; i++) {
      const c = coverage(tabs[0], n0, i / 1000); wMin = Math.min(wMin, c); wMax = Math.max(wMax, c);
      if (i >= 100 && i <= 900) dMax = Math.max(dMax, Math.abs(c - coverage(tabs[1], n0, i / 1000)));
    }
    ok('n = 20: Wilson coverage rounds to between 92% and 98% for p in [0.05, 0.95] (grid step 0.001)',
      Math.round(wMin * 100) === 92 && Math.round(wMax * 100) === 98, `${wMin.toFixed(4)} to ${wMax.toFixed(4)}`);
    ok('n = 20: uniform-prior coverage within 5 points of Wilson for p in [0.1, 0.9]', dMax < 0.05, dMax.toFixed(4));
    const ladder = repeats(7, 20, 0.85, 30);
    const hits = t => ladder.filter(k => 0.85 >= t[k][0] && 0.85 <= t[k][1]).length;
    ok('default ladder (seed 7, 30 experiments, n = 20, bias 0.85): Wilson 30 of 30, skeptical 0 of 30',
      hits(tabs[0]) === 30 && hits(tabs[2]) === 0, `${hits(tabs[0])}, ${hits(tabs[2])}`);
    // Simulated repeats agree with exact coverage.
    const ks = repeats(5, 20, 0.6, 4000);
    const simSk = ks.filter(k => { const [lo, hi] = tabs[2][k]; return 0.6 >= lo && 0.6 <= hi; }).length / ks.length;
    ok('4000 seeded repeats match exact skeptical coverage at p = 0.6 within 0.01', near(simSk, sk60, 0.01), `${simSk.toFixed(4)} vs ${sk60.toFixed(4)}`);

    // Figure 4: spread falls like 1/n, sd like 1/sqrt(n), at the default bias 0.6.
    const S = spreadSummary(0.6, 5000, 20, 0.01, [500, 5000]);
    const r = n => S.rows.find(x => x.n === n);
    const slope = (key, a, b) => Math.log(r(b)[key] / r(a)[key]) / Math.log(b / a);
    const sSp = slope('spMed', 500, 5000), sSd = slope('sdMed', 500, 5000);
    ok('median spread of the three means falls with slope near -1 (n 500 to 5000)', near(sSp, -1, 0.1), sSp.toFixed(3));
    ok('median posterior sd falls with slope near -1/2 (n 500 to 5000)', near(sSd, -0.5, 0.03), sSd.toFixed(3));
    const mSd = median(S.crossSd), mTol = median(S.crossTol);
    ok('median n where the spread stays below the sd is about 100 (90 to 110)', mSd >= 90 && mSd <= 110, String(mSd));
    ok('median n where the spread stays below 0.01 is about 580 (550 to 600)', mTol >= 550 && mTol <= 600, String(mTol));
    const S9 = spreadSummary(0.9, 5000, 20, 0.01, [1]);
    ok('at bias 0.9 both median crossings exceed 1000 flips', median(S9.crossSd) > 1000 && median(S9.crossTol) > 1000,
      `${median(S9.crossSd)}, ${median(S9.crossTol)}`);
    ok('every seed crosses both thresholds by n = 5000', S.crossSd.every(x => x !== null) && S.crossTol.every(x => x !== null), '');
    // Prose numbers elsewhere in the article, recomputed here.
    const ppv = (prev, sens, spec) => prev * sens / (prev * sens + (1 - prev) * (1 - spec));
    ok('base-rate posteriors: 16.1% at 1% prevalence, 67.9% at 10% (95/95 test)',
      (ppv(0.01, 0.95, 0.95) * 100).toFixed(1) === '16.1' && (ppv(0.10, 0.95, 0.95) * 100).toFixed(1) === '67.9',
      `${(ppv(0.01, 0.95, 0.95) * 100).toFixed(2)}, ${(ppv(0.10, 0.95, 0.95) * 100).toFixed(2)}`);
    const m73 = betaCDF(0.65, 70, 47) - betaCDF(0.55, 70, 47);
    ok('69 heads in 115 flips, uniform prior: P(0.55 < bias < 0.65) rounds to 73%', Math.round(m73 * 100) === 73, m73.toFixed(4));
    return out;
  }

  const ML05 = { mulberry32, lgamma, betaCDF, betaQuantile, betaSD, wilson, credible, METHODS, PRIORS,
    intervalTable, coverage, averagedCoverage, repeats, spreadRun, spreadSummary, logSpaced, staysBelow, median, quantile, runChecks };
  root.ML05 = ML05;
  if (typeof module !== 'undefined' && module.exports) module.exports = ML05;
})(typeof window !== 'undefined' ? window : globalThis);
