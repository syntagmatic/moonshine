// Helper for 01-gradient-descent.html: the arithmetic behind Figures 3, 5 and 7.
// Attaches the global ML01 (and module.exports in node). Touches no DOM at load time.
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
  function gaussian(rand) {
    let u = 0;
    while (!u) u = rand();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rand());
  }

  // Eigenvalues of a symmetric matrix (array of rows) by cyclic Jacobi rotations, ascending.
  function symEigenvalues(M) {
    const n = M.length, A = M.map(r => Float64Array.from(r));
    for (let sweep = 0; sweep < 100; sweep++) {
      let off = 0;
      for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) off += A[p][q] * A[p][q];
      if (off < 1e-30) break;
      for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) {
        if (Math.abs(A[p][q]) < 1e-300) continue;
        const th = (A[q][q] - A[p][p]) / (2 * A[p][q]);
        const t = Math.sign(th || 1) / (Math.abs(th) + Math.sqrt(th * th + 1));
        const c = 1 / Math.sqrt(t * t + 1), s = t * c;
        for (let k = 0; k < n; k++) {
          const akp = A[k][p], akq = A[k][q];
          A[k][p] = c * akp - s * akq; A[k][q] = s * akp + c * akq;
        }
        for (let k = 0; k < n; k++) {
          const apk = A[p][k], aqk = A[q][k];
          A[p][k] = c * apk - s * aqk; A[q][k] = s * apk + c * aqk;
        }
      }
    }
    return Array.from({ length: n }, (_, i) => A[i][i]).sort((a, b) => a - b);
  }

  // Solve S x = b for symmetric positive definite S (Cholesky).
  function cholSolve(S, b) {
    const n = S.length, Lm = S.map(() => new Float64Array(n));
    for (let i = 0; i < n; i++) for (let j = 0; j <= i; j++) {
      let s = S[i][j];
      for (let k = 0; k < j; k++) s -= Lm[i][k] * Lm[j][k];
      Lm[i][j] = i === j ? Math.sqrt(s) : s / Lm[j][j];
    }
    const y = new Float64Array(n), x = new Float64Array(n);
    for (let i = 0; i < n; i++) { let s = b[i]; for (let k = 0; k < i; k++) s -= Lm[i][k] * y[k]; y[i] = s / Lm[i][i]; }
    for (let i = n - 1; i >= 0; i--) { let s = y[i]; for (let k = i + 1; k < n; k++) s -= Lm[k][i] * x[k]; x[i] = s / Lm[i][i]; }
    return x;
  }

  // ---------- Figure 3: a least-squares loss with d parameters ----------
  // Synthetic data: n rows of d features, each standard normal plus a common offset `shift`,
  // and y = X w + noise. Loss L(theta) = (1/n) |X theta - y|^2, Hessian H = (2/n) X^T X,
  // gradient H theta - g. The same seed gives the same draws at every shift.
  function lsqProblem(d, seed, shift = 0, n = 100) {
    const rand = mulberry32(seed * 7919 + d);
    const X = Array.from({ length: n }, () => Array.from({ length: d }, () => gaussian(rand) + shift));
    const w = Array.from({ length: d }, () => gaussian(rand));
    const y = X.map(row => row.reduce((s, v, j) => s + v * w[j], 0) + 0.5 * gaussian(rand));
    const H = Array.from({ length: d }, () => new Float64Array(d));
    const g = new Float64Array(d);
    for (let r = 0; r < n; r++) for (let i = 0; i < d; i++) {
      g[i] += 2 * X[r][i] * y[r] / n;
      for (let j = 0; j < d; j++) H[i][j] += 2 * X[r][i] * X[r][j] / n;
    }
    const opt = cholSolve(H, g);
    const eig = symEigenvalues(H);
    const diag = Array.from({ length: d }, (_, i) => H[i][i]);
    return { d, n, H, g, opt, eig, lMax: eig[d - 1], lMin: eig[0], diag };
  }
  // Loss above the minimum: (1/2) (theta - opt)^T H (theta - opt).
  function lsqGap(P, th) {
    let s = 0;
    for (let i = 0; i < P.d; i++) {
      let hi = 0;
      for (let j = 0; j < P.d; j++) hi += P.H[i][j] * (th[j] - P.opt[j]);
      s += (th[i] - P.opt[i]) * hi;
    }
    return 0.5 * s;
  }
  // Plain gradient descent from theta = 0; returns the loss gap after every step.
  function lsqRun(P, eta, steps) {
    const d = P.d, th = new Float64Array(d), gr = new Float64Array(d), gaps = [lsqGap(P, th)];
    for (let t = 0; t < steps; t++) {
      for (let i = 0; i < d; i++) {
        let s = -P.g[i];
        for (let j = 0; j < d; j++) s += P.H[i][j] * th[j];
        gr[i] = s;
      }
      for (let i = 0; i < d; i++) th[i] -= eta * gr[i];
      const gp = lsqGap(P, th);
      gaps.push(gp);
      if (!isFinite(gp) || gp > 1e200) break;
    }
    return gaps;
  }
  // Is the loss still rising at the end of a long run? Below 2 / lMax every eigen-direction
  // shrinks, so the gap falls at every step; above it the steepest direction eventually wins.
  function grows(P, eta, steps = 1500) {
    const g = lsqRun(P, eta, steps);
    const n = g.length;
    // Below the edge the gap can sink to rounding level, where it jitters; ignore that floor.
    return n < steps + 1 || (g[n - 1] > g[n - 2] && g[n - 1] > 1e-12 * g[0]);
  }
  // Measured edge: bisect for the smallest rate whose loss keeps growing, using only GD runs.
  function measuredEdge(P, lo, hi, iters = 24, steps = 1500) {
    if (grows(P, lo, steps) || !grows(P, hi, steps)) return NaN;
    for (let k = 0; k < iters; k++) {
      const mid = 0.5 * (lo + hi);
      if (grows(P, mid, steps)) hi = mid; else lo = mid;
    }
    return 0.5 * (lo + hi);
  }

  function logSpaced(a, b, n) {
    return Array.from({ length: n }, (_, i) => a * Math.pow(b / a, i / (n - 1)));
  }

  // ---------- Figure 5: iterations against condition number ----------
  // Quadratic with curvatures L = 1 and mu = 1 / kappa, started at (1, 1).
  // Gradient descent at eta = 2 / (L + mu); heavy-ball momentum at Polyak's tuning
  // eta = 4 / (sqrt L + sqrt mu)^2, beta = ((sqrt kappa - 1) / (sqrt kappa + 1))^2.
  function rateGD(kappa) { return (kappa - 1) / (kappa + 1); }
  function rateHB(kappa) { const s = Math.sqrt(kappa); return (s - 1) / (s + 1); }
  function itersModel(rate, tol) { return rate <= 0 ? 1 : Math.log(tol) / Math.log(rate); }
  function traceCond(kappa, method, steps) {
    const mu = 1 / kappa, lam = [1, mu];
    let eta, beta;
    if (method === 'gd') { eta = 2 / (1 + mu); beta = 0; }
    else { eta = 4 / Math.pow(1 + Math.sqrt(mu), 2); beta = Math.pow(rateHB(kappa), 2); }
    let x = [1, 1], v = [0, 0];
    const d0 = Math.SQRT2, dist = [1];
    for (let t = 0; t < steps; t++) {
      for (let i = 0; i < 2; i++) { v[i] = beta * v[i] + lam[i] * x[i]; x[i] -= eta * v[i]; }
      dist.push(Math.hypot(x[0], x[1]) / d0);
    }
    return dist;
  }
  // First step after which the distance stays below tol (relative to the start).
  function itersToTol(kappa, method, tol = 1e-6) {
    const cap = Math.ceil(3 * itersModel(method === 'gd' ? rateGD(kappa) : rateHB(kappa), tol)) + 50;
    const dist = traceCond(kappa, method, cap);
    let last = -1;
    for (let t = 0; t < dist.length; t++) if (dist[t] > tol) last = t;
    return last + 1;
  }

  // ---------- Figure 7: how far mini-batch SGD wanders from the minimum ----------
  // The 64 simulated points of Figure 6: the first 128 draws of mulberry32(42),
  // y = 0.7 x + 1.2 + uniform noise of width 3, x uniform in [-2, 2].
  function regressionData() {
    const rand = mulberry32(42), data = [];
    for (let i = 0; i < 64; i++) {
      const x = rand() * 4 - 2;
      data.push({ x, y: 0.7 * x + 1.2 + (rand() - 0.5) * 3 });
    }
    return data;
  }
  function lineFit(data) {
    const n = data.length;
    const mx = data.reduce((s, p) => s + p.x, 0) / n, my = data.reduce((s, p) => s + p.y, 0) / n;
    let sxy = 0, sxx = 0;
    for (const p of data) { sxy += (p.x - mx) * (p.y - my); sxx += (p.x - mx) * (p.x - mx); }
    const w = sxy / sxx;
    return { w, b: my - w * mx };
  }
  // Simulated SGD on the line fit, started at the least-squares minimum: the root-mean-square
  // distance from it over steps burn+1 .. burn+keep of `runs` seeded runs. Batches are drawn
  // without replacement, as in Figure 6.
  function sgdWander(data, B, lr, seed, runs = 40, burn = 150, keep = 150) {
    const N = data.length, opt = lineFit(data), rand = mulberry32(seed);
    const idx = Array.from({ length: N }, (_, i) => i);
    let sum = 0, count = 0;
    for (let r = 0; r < runs; r++) {
      let w = opt.w, b = opt.b;
      for (let t = 0; t < burn + keep; t++) {
        for (let i = 0; i < B; i++) {            // partial Fisher-Yates: first B are the batch
          const j = i + Math.floor(rand() * (N - i));
          const tmp = idx[i]; idx[i] = idx[j]; idx[j] = tmp;
        }
        let gw = 0, gb = 0;
        for (let i = 0; i < B; i++) {
          const p = data[idx[i]], e = p.y - (w * p.x + b);
          gw += -2 * p.x * e; gb += -2 * e;
        }
        w -= lr * gw / B; b -= lr * gb / B;
        if (t >= burn) { sum += (w - opt.w) ** 2 + (b - opt.b) ** 2; count++; }
      }
    }
    return Math.sqrt(sum / count);
  }
  // Exact stationary second moment M of the SGD error e = theta - opt. Per point i the gradient
  // at theta is a_i e + r_i with a_i = 2 u u^T, u = (x, 1), and r_i the point's gradient at the
  // minimum (the r_i sum to zero). A batch mean of B points drawn without replacement has
  // covariance f S with f = (N - B) / (B (N - 1)), so at stationarity
  //   M = (I - lr H) M (I - lr H) + lr^2 f [ mean_i (a_i - H) M (a_i - H) + mean_i r_i r_i^T ].
  // M is symmetric 2x2, so this is a 3x3 linear system. Returns sqrt(trace M), the RMS distance.
  // withReplacement: batches of B independent draws instead, f = 1 / B.
  function wanderModel(data, B, lr, withReplacement = false) {
    const N = data.length, opt = lineFit(data), f = withReplacement ? 1 / B : (N - B) / (B * (N - 1));
    if (f === 0) return 0;
    const as = [], rs = [];
    const H = [[0, 0], [0, 0]];
    for (const p of data) {
      const u = [p.x, 1], a = [[2 * u[0] * u[0], 2 * u[0]], [2 * u[0], 2]];
      const e = p.y - (opt.w * p.x + opt.b);
      as.push(a); rs.push([-2 * p.x * e, -2 * e]);
      for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) H[i][j] += a[i][j] / N;
    }
    const mul = (X, Y) => [[X[0][0] * Y[0][0] + X[0][1] * Y[1][0], X[0][0] * Y[0][1] + X[0][1] * Y[1][1]],
      [X[1][0] * Y[0][0] + X[1][1] * Y[1][0], X[1][0] * Y[0][1] + X[1][1] * Y[1][1]]];
    const G = [[1 - lr * H[0][0], -lr * H[0][1]], [-lr * H[1][0], 1 - lr * H[1][1]]];
    // The linear map M -> rhs(M), applied to the basis E11, E12 + E21, E22.
    const T = M => {
      const out = mul(mul(G, M), G);
      for (const a of as) {
        const D = [[a[0][0] - H[0][0], a[0][1] - H[0][1]], [a[1][0] - H[1][0], a[1][1] - H[1][1]]];
        const DMD = mul(mul(D, M), D);
        for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) out[i][j] += lr * lr * f * DMD[i][j] / N;
      }
      return [out[0][0], out[0][1], out[1][1]];
    };
    const basis = [[[1, 0], [0, 0]], [[0, 1], [1, 0]], [[0, 0], [0, 1]]];
    const cols = basis.map(T);
    // (I - T) m = c, with m = (M11, M12, M22).
    const A = [0, 1, 2].map(i => [0, 1, 2].map(j => (i === j ? 1 : 0) - cols[j][i]));
    const c = [0, 0, 0];
    for (const r of rs) { c[0] += lr * lr * f * r[0] * r[0] / N; c[1] += lr * lr * f * r[0] * r[1] / N; c[2] += lr * lr * f * r[1] * r[1] / N; }
    const det3 = m => m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
    const D0 = det3(A), m = [0, 1, 2].map(k => det3(A.map((row, i) => row.map((v, j) => (j === k ? c[i] : v)))) / D0);
    // M - T(M) = c is positive definite, so a stationary M exists only if the solution is
    // positive definite; otherwise the second moment grows without bound.
    if (!(m[0] > 0 && m[2] > 0 && m[0] * m[2] > m[1] * m[1])) return Infinity;
    return Math.sqrt(m[0] + m[2]);
  }

  // Largest rate at which batch-size-B SGD still has a bounded wander (bisection on the model).
  function wanderEdge(data, B, hi = 1) {
    let lo = 0;
    for (let k = 0; k < 40; k++) { const mid = 0.5 * (lo + hi); if (isFinite(wanderModel(data, B, mid))) lo = mid; else hi = mid; }
    return lo;
  }

  function runChecks() {
    const out = [];
    const add = (name, ok, detail) => out.push({ name, ok: !!ok, detail });

    // Jacobi against a known spectrum.
    const ev = symEigenvalues([[2, 1, 0], [1, 2, 1], [0, 1, 2]]);
    const want = [2 - Math.SQRT2, 2, 2 + Math.SQRT2];
    add('Jacobi eigenvalues of the 3x3 tridiagonal (2,1)', ev.every((v, i) => Math.abs(v - want[i]) < 1e-12), ev.map(v => v.toFixed(6)).join(', '));

    // Figure 3 default: d = 10, seed 1. The measured edge matches 2 / lMax.
    const P = lsqProblem(10, 1);
    const edge = 2 / P.lMax;
    const meas = measuredEdge(P, 0.5 * edge, 1.5 * edge);
    add('Fig 3: GD loss grows from exactly 2 / lMax (d = 10)', Math.abs(meas / edge - 1) < 2e-3, `measured ${meas.toFixed(5)}, 2/lMax ${edge.toFixed(5)}`);
    add('Fig 3: just below 2 / lMax the loss falls at every step', (() => { const g = lsqRun(P, 0.999 * edge, 400); return g.every((v, i) => i === 0 || v <= g[i - 1]); })(), '400 steps at 0.999 x 2/lMax');
    // Figure 3 default: d = 20, offset 1, seed 1; and the same draws centred.
    const P1 = lsqProblem(20, 1, 1), P0 = lsqProblem(20, 1, 0);
    const e1 = 2 / P1.lMax, e0 = 2 / P0.lMax, s1 = 2 / Math.max(...P1.diag), s2 = 2 / Math.min(...P1.diag);
    add('Fig 3 default (d 20, offset 1): edge 0.046, one parameter alone 0.42 to 0.59, centred 0.48',
      e1.toFixed(3) === '0.046' && s1.toFixed(2) === '0.42' && s2.toFixed(2) === '0.59' && e0.toFixed(2) === '0.48',
      `2/lMax ${e1.toFixed(4)}, single ${s1.toFixed(3)} to ${s2.toFixed(3)}, centred ${e0.toFixed(4)}`);
    const m1 = measuredEdge(P1, 1e-3, 2, 26, 1000);
    add('Fig 3 default: bisection over [0.001, 2] finds the edge at 2 / lMax', Math.abs(m1 / e1 - 1) < 1e-3, `${m1.toFixed(5)} vs ${e1.toFixed(5)}`);
    let tenfold = 0;
    for (let s = 1; s <= 20; s++) { const r = (2 / lsqProblem(20, s, 0).lMax) / (2 / lsqProblem(20, s, 1).lMax); if (r > 7 && r < 14) tenfold++; }
    add('Fig 3: centring raises the edge about tenfold (7x to 14x) at d = 20, 20 seeds', tenfold === 20, `${tenfold} of 20`);
    // Across seeds and sizes the edge always matches, and it falls as d grows.
    let worst = 0, falls = 0, seeds = 20;
    for (let s = 1; s <= seeds; s++) {
      const a = lsqProblem(2, s), b = lsqProblem(40, s);
      if (2 / b.lMax < 2 / a.lMax) falls++;
      for (const Q of [a, b]) {
        const e = 2 / Q.lMax, m = measuredEdge(Q, 0.5 * e, 1.5 * e, 20, 800);
        worst = Math.max(worst, Math.abs(m / e - 1));
      }
    }
    add('Fig 3: measured edge within 0.3% of 2 / lMax, d = 2 and 40, 20 seeds', worst < 3e-3, `worst ${(worst * 100).toFixed(3)}%`);
    add('Fig 3: the safe rate at d = 40 is below d = 2 for every seed', falls === seeds, `${falls} of ${seeds}`);

    // Figure 5: rates and iteration counts.
    add('Fig 5: GD contracts by exactly (k-1)/(k+1) per step at k = 120', (() => {
      const t = traceCond(120, 'gd', 50); return Math.abs(t[50] / t[49] - rateGD(120)) < 1e-12; })(), `rate ${rateGD(120).toFixed(5)}`);
    const gd120 = itersToTol(120, 'gd'), hb120 = itersToTol(120, 'hb');
    add('Fig 5: k = 120 needs 829 GD steps and 103 momentum steps to reach 1e-6', gd120 === 829 && hb120 === 103, `GD ${gd120} (model ${itersModel(rateGD(120), 1e-6).toFixed(1)}), momentum ${hb120} (model ${itersModel(rateHB(120), 1e-6).toFixed(1)})`);
    const r = [10, 100, 1000, 10000].map(k => [itersToTol(k, 'gd'), itersToTol(k, 'hb')]);
    add('Fig 5: tenfold kappa costs GD about 10x and momentum about 3.2x', (() => {
      const g = r[3][0] / r[2][0], h = r[3][1] / r[2][1]; return Math.abs(g - 10) < 0.2 && h > 2.8 && h < 3.6; })(), r.map(p => p.join('/')).join(', '));
    // Figure 2's curve, L(u) = u^2/4 + sqrt(1 + u^2)/2: curvature 1 at the bottom, 1/2 far out.
    // Above rate 2 the bottom is unstable; below 4 the far swing contracts, to a 2-cycle of
    // half-width near lr / (4 - lr); at 4 and above it grows.
    const g2 = u => 0.5 * u + 0.5 * u / Math.sqrt(1 + u * u);
    const swing = lr => { let u = 2.7; for (let t = 0; t < 20000; t++) u -= lr * g2(u); return Math.abs(u); };
    const s39 = swing(3.9), s40 = swing(4), s199 = swing(1.99), s201 = swing(2.01);
    add('Fig 2: bounded bounce from rate 2 to 4, settles below 2, grows at 4',
      s199 < 1e-6 && s201 > 0.1 && Math.abs(s39 - 3.9 / 0.1) < 1 && s40 > 1e4, `swing at 1.99 ${s199.toExponential(1)}, 2.01 ${s201.toFixed(3)}, 3.9 ${s39.toFixed(2)}, 4.0 ${s40.toFixed(0)}`);

    // Figure 7: model against simulation, and the zero at B = N.
    const D = regressionData(), fit = lineFit(D);
    add('Fig 7: least-squares fit to the 64 points is w 0.609, b 1.191', fit.w.toFixed(3) === '0.609' && fit.b.toFixed(3) === '1.191', `${fit.w.toFixed(4)}, ${fit.b.toFixed(4)}`);
    let worstW = 0;
    for (const B of [1, 4, 16, 48]) for (const lr of [0.02, 0.1, 0.2]) {
      const md = wanderModel(D, B, lr);
      for (let s = 1; s <= 20; s++) worstW = Math.max(worstW, Math.abs(sgdWander(D, B, lr, s, 20, 150, 150) / md - 1));
    }
    add('Fig 7: simulated wander within 10% of the exact model, 20 seeds x 12 settings', worstW < 0.1, `worst ${(worstW * 100).toFixed(1)}%`);
    add('Fig 7: batch 64 does not wander; with replacement it would', wanderModel(D, 64, 0.1) === 0 && sgdWander(D, 64, 0.1, 1) < 1e-12 && wanderModel(D, 64, 0.1, true) > 0.04,
      `with replacement ${wanderModel(D, 64, 0.1, true).toFixed(3)}`);
    const w1 = wanderModel(D, 1, 0.1), w4 = wanderModel(D, 4, 0.1);
    add('Fig 7 default (rate 0.1): batch 1 wanders 0.445, batch 4 0.200', w1.toFixed(3) === '0.445' && w4.toFixed(3) === '0.200', `${w1.toFixed(4)}, ${w4.toFixed(4)}`);
    const eB1 = wanderEdge(D, 1), H = [[0, 0], [0, 0]];
    for (const p of D) { H[0][0] += 2 * p.x * p.x / 64; H[0][1] += 2 * p.x / 64; H[1][1] += 2 / 64; }
    const lMaxLine = symEigenvalues([[H[0][0], H[0][1]], [H[0][1], H[1][1]]])[1];
    add('Fig 7: batch 1 has a steady state only below rate 0.33; full batch converges up to 2/lMax = 0.745',
      eB1.toFixed(2) === '0.33' && (2 / lMaxLine).toFixed(3) === '0.745', `${eB1.toFixed(4)}, ${(2 / lMaxLine).toFixed(4)}`);
    return out;
  }

  const ML01 = { mulberry32, gaussian, symEigenvalues, cholSolve, lsqProblem, lsqGap, lsqRun, grows, measuredEdge,
    logSpaced, rateGD, rateHB, itersModel, traceCond, itersToTol, regressionData, lineFit, sgdWander, wanderModel, wanderEdge, runChecks };
  root.ML01 = ML01;
  if (typeof module !== 'undefined' && module.exports) module.exports = ML01;
})(typeof window !== 'undefined' ? window : globalThis);
