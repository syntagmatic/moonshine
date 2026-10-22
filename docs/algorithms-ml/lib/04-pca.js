// Helper for 04-pca.html: a symmetric eigensolver and the spiked-covariance experiments
// behind Figures 5 and 6 (when is a sample principal component real?).
// Attaches the global ML04 (and module.exports in node). Touches no DOM at load time.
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
  function gaussian(rng) {
    let u;
    do { u = rng(); } while (u === 0);
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rng());
  }

  // Symmetric eigendecomposition: Householder reduction to tridiagonal form, then the
  // implicit QL method (tred2 and tql2, as in EISPACK and JAMA). Returns eigenvalues in
  // decreasing order and, when wantVectors, the matching unit eigenvectors.
  function symEig(A, wantVectors) {
    const n = A.length;
    const V = A.map(r => Float64Array.from(r));
    const d = new Float64Array(n), e = new Float64Array(n);
    for (let j = 0; j < n; j++) d[j] = V[n - 1][j];
    for (let i = n - 1; i > 0; i--) {
      let scale = 0, h = 0;
      for (let k = 0; k < i; k++) scale += Math.abs(d[k]);
      if (scale === 0) {
        e[i] = d[i - 1];
        for (let j = 0; j < i; j++) { d[j] = V[i - 1][j]; V[i][j] = 0; V[j][i] = 0; }
      } else {
        for (let k = 0; k < i; k++) { d[k] /= scale; h += d[k] * d[k]; }
        let f = d[i - 1], g = Math.sqrt(h);
        if (f > 0) g = -g;
        e[i] = scale * g; h -= f * g; d[i - 1] = f - g;
        for (let j = 0; j < i; j++) e[j] = 0;
        for (let j = 0; j < i; j++) {
          f = d[j]; V[j][i] = f; g = e[j] + V[j][j] * f;
          for (let k = j + 1; k <= i - 1; k++) { g += V[k][j] * d[k]; e[k] += V[k][j] * f; }
          e[j] = g;
        }
        f = 0;
        for (let j = 0; j < i; j++) { e[j] /= h; f += e[j] * d[j]; }
        const hh = f / (h + h);
        for (let j = 0; j < i; j++) e[j] -= hh * d[j];
        for (let j = 0; j < i; j++) {
          f = d[j]; g = e[j];
          for (let k = j; k <= i - 1; k++) V[k][j] -= (f * e[k] + g * d[k]);
          d[j] = V[i - 1][j]; V[i][j] = 0;
        }
      }
      d[i] = h;
    }
    if (wantVectors) {
      for (let i = 0; i < n - 1; i++) {
        V[n - 1][i] = V[i][i]; V[i][i] = 1;
        const h = d[i + 1];
        if (h !== 0) {
          for (let k = 0; k <= i; k++) d[k] = V[k][i + 1] / h;
          for (let j = 0; j <= i; j++) {
            let g = 0;
            for (let k = 0; k <= i; k++) g += V[k][i + 1] * V[k][j];
            for (let k = 0; k <= i; k++) V[k][j] -= g * d[k];
          }
        }
        for (let k = 0; k <= i; k++) V[k][i + 1] = 0;
      }
      for (let j = 0; j < n; j++) { d[j] = V[n - 1][j]; V[n - 1][j] = 0; }
      V[n - 1][n - 1] = 1;
    } else {
      for (let j = 0; j < n; j++) d[j] = V[j][j];
    }
    e[0] = 0;
    // tql2
    for (let i = 1; i < n; i++) e[i - 1] = e[i];
    e[n - 1] = 0;
    let f = 0, tst1 = 0;
    const eps = Math.pow(2, -52);
    for (let l = 0; l < n; l++) {
      tst1 = Math.max(tst1, Math.abs(d[l]) + Math.abs(e[l]));
      let m = l;
      while (m < n) { if (Math.abs(e[m]) <= eps * tst1) break; m++; }
      if (m > l) {
        do {
          let g = d[l];
          let p = (d[l + 1] - g) / (2 * e[l]);
          let r = Math.hypot(p, 1);
          if (p < 0) r = -r;
          d[l] = e[l] / (p + r); d[l + 1] = e[l] * (p + r);
          const dl1 = d[l + 1];
          let h = g - d[l];
          for (let i = l + 2; i < n; i++) d[i] -= h;
          f += h;
          p = d[m];
          let c = 1, c2 = c, c3 = c, s = 0, s2 = 0;
          const el1 = e[l + 1];
          for (let i = m - 1; i >= l; i--) {
            c3 = c2; c2 = c; s2 = s;
            g = c * e[i]; h = c * p; r = Math.hypot(p, e[i]);
            e[i + 1] = s * r; s = e[i] / r; c = p / r;
            p = c * d[i] - s * g;
            d[i + 1] = h + s * (c * g + s * d[i]);
            if (wantVectors) for (let k = 0; k < n; k++) {
              h = V[k][i + 1];
              V[k][i + 1] = s * V[k][i] + c * h;
              V[k][i] = c * V[k][i] - s * h;
            }
          }
          p = -s * s2 * c3 * el1 * e[l] / dl1;
          e[l] = s * p; d[l] = c * p;
        } while (Math.abs(e[l]) > eps * tst1);
      }
      d[l] += f; e[l] = 0;
    }
    const idx = Array.from({ length: n }, (_, i) => i).sort((a, b) => d[b] - d[a]);
    return {
      values: idx.map(i => d[i]),
      vectors: wantVectors ? idx.map(i => V.map(row => row[i])) : null,
    };
  }

  // A random unit vector in R^p.
  function randomUnit(p, rng) {
    const u = Array.from({ length: p }, () => gaussian(rng));
    const s = Math.sqrt(u.reduce((a, x) => a + x * x, 0));
    return u.map(x => x / s);
  }

  // n samples x = z + sqrt(theta) g u in R^p, with z ~ N(0, I) and g ~ N(0, 1): every
  // direction has variance 1 except u, which has 1 + theta. Returns the sample covariance
  // (centered, divided by n, as in the other figures).
  function spikedCovariance(p, n, theta, u, rng) {
    const S = Array.from({ length: p }, () => new Float64Array(p));
    const mu = new Float64Array(p), st = Math.sqrt(theta);
    const X = new Array(n);
    for (let i = 0; i < n; i++) {
      const g = gaussian(rng), x = new Float64Array(p);
      for (let j = 0; j < p; j++) { x[j] = gaussian(rng) + st * g * u[j]; mu[j] += x[j] / n; }
      X[i] = x;
    }
    for (let i = 0; i < n; i++) {
      const x = X[i];
      for (let j = 0; j < p; j++) x[j] -= mu[j];
      for (let a = 0; a < p; a++) {
        const xa = x[a] / n, row = S[a];
        for (let b = a; b < p; b++) row[b] += xa * x[b];
      }
    }
    for (let a = 0; a < p; a++) for (let b = 0; b < a; b++) S[a][b] = S[b][a];
    return S;
  }

  // Marchenko-Pastur law for unit-variance noise with gamma = p / n < 1: the eigenvalues of
  // the sample covariance spread over [(1 - sqrt g)^2, (1 + sqrt g)^2] with density
  // sqrt((b - x)(x - a)) / (2 pi g x) (Benaych-Georges and Nadakuditi 2011, section 3.2).
  function mpEdges(g) { return [(1 - Math.sqrt(g)) ** 2, (1 + Math.sqrt(g)) ** 2]; }
  function mpDensity(x, g) {
    const [a, b] = mpEdges(g);
    return x <= a || x >= b ? 0 : Math.sqrt((b - x) * (x - a)) / (2 * Math.PI * g * x);
  }

  // Large-sample limits for one spike of size theta (population eigenvalue l = 1 + theta),
  // Paul (2007), Theorems 1, 2 and 4, for gamma = p / n in (0, 1): above the threshold
  // theta > sqrt(gamma) the top sample eigenvalue tends to (1 + theta)(1 + gamma / theta) and
  // the squared cosine between PC1 and the true direction to
  // (1 - gamma / theta^2) / (1 + gamma / theta); at or below it, the eigenvalue sticks to the
  // noise edge (1 + sqrt gamma)^2 and the cosine tends to 0.
  function spikeLimits(theta, g) {
    if (theta > Math.sqrt(g)) {
      const cos2 = (1 - g / (theta * theta)) / (1 + g / theta);
      return { above: true, top: (1 + theta) * (1 + g / theta), cos2, angle: Math.acos(Math.sqrt(cos2)) * 180 / Math.PI };
    }
    return { above: false, top: (1 + Math.sqrt(g)) ** 2, cos2: 0, angle: 90 };
  }

  // Gamma(shape a >= 1, scale 1) by Marsaglia and Tsang (2000); chi-square(k) = 2 Gamma(k / 2).
  function gammaSample(a, rng) {
    const d = a - 1 / 3, c = 1 / Math.sqrt(9 * d);
    for (;;) {
      let x, v;
      do { x = gaussian(rng); v = 1 + c * x; } while (v <= 0);
      v = v * v * v;
      const u = rng();
      if (u < 1 - 0.0331 * x * x * x * x) return d * v;
      if (Math.log(u) < 0.5 * x * x + d * (1 - v + Math.log(v))) return d * v;
    }
  }

  // The same sample covariance drawn directly from its distribution, in O(p^3) whatever n is.
  // With u taken as the first axis (PCA does not care which direction the spike points), the
  // centered scatter matrix of n points is Wishart with n - 1 degrees of freedom and
  // covariance D^2, D = diag(sqrt(1 + theta), 1, ..., 1). Bartlett's decomposition writes a
  // Wishart(m, I) matrix as L L^T, L lower triangular with L_ii = sqrt(chi-square(m - i)) and
  // standard normal entries below the diagonal. Needs n - 1 >= p.
  function spikedCovarianceFast(p, n, theta, rng) {
    const m = n - 1, L = Array.from({ length: p }, () => new Float64Array(p));
    for (let i = 0; i < p; i++) {
      L[i][i] = Math.sqrt(2 * gammaSample((m - i) / 2, rng));
      for (let j = 0; j < i; j++) L[i][j] = gaussian(rng);
    }
    const D = Array.from({ length: p }, (_, i) => (i === 0 ? Math.sqrt(1 + theta) : 1));
    const S = Array.from({ length: p }, () => new Float64Array(p));
    for (let i = 0; i < p; i++) for (let j = 0; j <= i; j++) {
      let acc = 0; const Li = L[i], Lj = L[j];
      for (let k = 0; k <= j; k++) acc += Li[k] * Lj[k];
      S[i][j] = S[j][i] = acc * D[i] * D[j] / n;
    }
    return S;
  }

  // One spiked sample: its eigenvalues, and the angle (degrees, 0 to 90) between PC1 and the
  // true direction, which is the first axis.
  function spikedRun(p, n, theta, seed, wantAngle) {
    const rng = mulberry32(seed);
    const eig = symEig(spikedCovarianceFast(p, n, theta, rng), !!wantAngle);
    const angle = wantAngle ? Math.acos(Math.min(1, Math.abs(eig.vectors[0][0]))) * 180 / Math.PI : null;
    return { values: eig.values, angle };
  }

  // Sample sizes for Figure 6: p = 100 dimensions, n from 141 to 6400 in half-octave steps.
  const ANGLE_P = 100;
  const ANGLE_NS = Array.from({ length: 12 }, (_, k) => Math.round(100 * Math.pow(2, (k + 1) / 2)));
  const ANGLE_SEEDS = 5;
  function angleSeed(theta, n, s) { return 1000003 * s + 7919 * n + Math.round(theta * 1000); }

  function jacobiValues(M) {
    const n = M.length, A = M.map(r => Array.from(r));
    for (let sweep = 0; sweep < 100; sweep++) {
      let off = 0;
      for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) off += A[p][q] * A[p][q];
      if (off < 1e-26) break;
      for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) {
        if (Math.abs(A[p][q]) < 1e-300) continue;
        const th = (A[q][q] - A[p][p]) / (2 * A[p][q]);
        const t = Math.sign(th || 1) / (Math.abs(th) + Math.sqrt(th * th + 1));
        const c = 1 / Math.sqrt(t * t + 1), s = t * c;
        for (let k = 0; k < n; k++) { const a = A[k][p], b = A[k][q]; A[k][p] = c * a - s * b; A[k][q] = s * a + c * b; }
        for (let k = 0; k < n; k++) { const a = A[p][k], b = A[q][k]; A[p][k] = c * a - s * b; A[q][k] = s * a + c * b; }
      }
    }
    return A.map((r, i) => r[i]).sort((a, b) => b - a);
  }

  function runChecks() {
    const out = [];
    const ok = (name, cond, detail) => out.push({ name, ok: !!cond, detail });

    // The eigensolver against Jacobi, and A v = lambda v.
    const rng = mulberry32(3), n = 30;
    const B = Array.from({ length: n }, () => Array.from({ length: n }, () => gaussian(rng)));
    const A = B.map((r, i) => r.map((_, j) => (B[i][j] + B[j][i]) / 2));
    const eg = symEig(A, true), jv = jacobiValues(A);
    const valErr = Math.max(...eg.values.map((v, i) => Math.abs(v - jv[i])));
    let res = 0, orth = 0;
    eg.vectors.forEach((v, k) => {
      for (let i = 0; i < n; i++) res = Math.max(res, Math.abs(A[i].reduce((a, x, j) => a + x * v[j], 0) - eg.values[k] * v[i]));
      eg.vectors.forEach((w, l) => { orth = Math.max(orth, Math.abs(v.reduce((a, x, j) => a + x * w[j], 0) - (k === l ? 1 : 0))); });
    });
    ok('symEig matches Jacobi eigenvalues (30 x 30)', valErr < 1e-10, `max difference ${valErr.toExponential(1)}`);
    ok('symEig vectors: |Av - lv| and orthonormality under 1e-10', res < 1e-10 && orth < 1e-10, `${res.toExponential(1)}, ${orth.toExponential(1)}`);
    const ev = symEig(A, false).values;
    ok('values-only path agrees', Math.max(...ev.map((v, i) => Math.abs(v - eg.values[i]))) < 1e-10);

    // Marchenko-Pastur density integrates to 1 (gamma = 0.5), by the midpoint rule.
    const [a, b] = mpEdges(0.5);
    let integ = 0; const steps = 200000, hx = (b - a) / steps;
    for (let i = 0; i < steps; i++) integ += mpDensity(a + (i + 0.5) * hx, 0.5) * hx;
    ok('MP density integrates to 1 at gamma = 0.5', Math.abs(integ - 1) < 1e-4, integ.toFixed(5));
    ok('MP edges at gamma = 0.5 are 0.086 and 2.914', Math.abs(a - 0.0858) < 1e-3 && Math.abs(b - 2.9142) < 1e-3, `${a.toFixed(4)}, ${b.toFixed(4)}`);

    // The spike limits are continuous at the threshold.
    const g = 0.25, lim = spikeLimits(0.5 + 1e-9, g);
    ok('at theta = sqrt(gamma) the limits meet the noise edge and zero overlap',
      Math.abs(lim.top - 2.25) < 1e-6 && lim.cos2 < 1e-6, `${lim.top.toFixed(6)}, ${lim.cos2.toExponential(1)}`);

    // The Bartlett shortcut against sampling n points directly (300 seeds each, p = 30,
    // n = 60, theta = 1): mean top eigenvalue and mean PC1 angle agree. (4000 seeds each, in
    // a scratch run: top 2.962 vs 2.959, angle 54.7 vs 55.1, both within 1.5 standard errors.)
    const cmp = (fast) => {
      let top = 0, ang = 0;
      for (let s = 0; s < 300; s++) {
        const r = mulberry32(500 + s);
        let S, u;
        if (fast) { S = spikedCovarianceFast(30, 60, 1, r); u = null; }
        else { u = randomUnit(30, r); S = spikedCovariance(30, 60, 1, u, r); }
        const e = symEig(S, true), v = e.vectors[0];
        const c = Math.abs(u ? v.reduce((a2, x, j) => a2 + x * u[j], 0) : v[0]);
        top += e.values[0] / 300; ang += Math.acos(Math.min(1, c)) * 180 / Math.PI / 300;
      }
      return [top, ang];
    };
    const [tf, af] = cmp(true), [td, ad] = cmp(false);
    ok('Bartlett sampling matches direct sampling (mean top eigenvalue within 0.05, angle within 3 degrees)',
      Math.abs(tf - td) < 0.05 && Math.abs(af - ad) < 3, `top ${tf.toFixed(3)} vs ${td.toFixed(3)}, angle ${af.toFixed(1)} vs ${ad.toFixed(1)}`);

    // Figure 5 defaults: p = 200, n = 400, theta = 1.5, seed 1.
    const f5 = spikedRun(200, 400, 1.5, 1, false), L5 = spikeLimits(1.5, 0.5);
    ok('Fig 5 default: top eigenvalue near the predicted 3.33 (within 0.25)', Math.abs(f5.values[0] - L5.top) < 0.25, `${f5.values[0].toFixed(2)} vs ${L5.top.toFixed(2)}`);
    ok('Fig 5 default: second eigenvalue inside the noise edge 2.91 (within 0.1)', f5.values[1] < 2.914 + 0.1, f5.values[1].toFixed(2));
    const f0 = spikedRun(200, 400, 0, 1, false);
    ok('pure noise: eigenvalues spread from under 0.15 to over 2.6 though every variance is 1',
      f0.values[199] < 0.15 && f0.values[0] > 2.6, `${f0.values[199].toFixed(3)} to ${f0.values[0].toFixed(2)}`);

    // Figure 6 at its default theta = 0.5 (threshold n = p / theta^2 = 400).
    const mean = (th, nn) => { let s = 0; for (let k = 0; k < ANGLE_SEEDS; k++) s += spikedRun(ANGLE_P, nn, th, angleSeed(th, nn, k), true).angle; return s / ANGLE_SEEDS; };
    const below = mean(0.5, 141), above = mean(0.5, 3200), th3200 = spikeLimits(0.5, 100 / 3200).angle;
    ok('Fig 6: at n = 141 (below threshold) PC1 is more than 75 degrees from the truth', below > 75, below.toFixed(1));
    ok('Fig 6: at n = 3200 the mean angle is within 5 degrees of the limit', Math.abs(above - th3200) < 5, `${above.toFixed(1)} vs ${th3200.toFixed(1)}`);
    return out;
  }

  const ML04 = { mulberry32, gaussian, gammaSample, symEig, randomUnit, spikedCovariance, spikedCovarianceFast, mpEdges, mpDensity, spikeLimits, spikedRun,
    ANGLE_P, ANGLE_NS, ANGLE_SEEDS, angleSeed, runChecks };
  root.ML04 = ML04;
  if (typeof module !== 'undefined' && module.exports) module.exports = ML04;
})(typeof window !== 'undefined' ? window : globalThis);
