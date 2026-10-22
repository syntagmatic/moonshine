// 04-cusps.js: computations behind the new figures of Part 4 (cusps and cusp forms).
//   MF04.fractions(Q)            reduced p/q in [0, 1] with q <= Q, in increasing order
//   MF04.fordCensus(Q)           Ford circles (centre p/q + i/(2q^2), radius 1/(2q^2)) tested
//                                pairwise: tangent and overlapping pairs found from distances,
//                                pairs with |ps - qr| = 1, and the count 1 + 2(#fractions - 2)
//   MF04.cuspMatrix(p, q)        [[p, r], [q, s]] in SL2(Z), so gamma(i infinity) = p/q and
//                                gamma carries the line Im tau = 1 to the Ford circle at p/q
//   MF04.neighbours(p, q, Q)     gamma(n) = (pn + r)/(qn + s) with denominator <= Q in [0, 1]
//   MF04.qTiles(yMin)            tiles gamma F up to T-translation (bottom row (c, d)) whose
//                                top is above yMin, each with a matrix [[a, b], [c, d]]
//   MF04.qOfF()                  largest |q| = e^(-2 pi Im tau) on F, from its boundary
//   MF04.coeffs(name, N)         q-coefficients a(0..N) of 'D' (Delta, exact BigInt product),
//                                'E4' or 'E12' (as floats for evaluation)
//   MF04.weighted(name, x, y)    y^(k/2) |f(x + iy)|, evaluated at the reduced point
//   MF04.weightedDirect(name, x, y, N)   the same from N + 1 terms at x + iy itself
//   MF04.maxOnF(name)            maximum of y^(k/2)|f| over F (grid, then refined)
//   MF04.coeffBound(M, k)        M (4 pi e / k)^(k/2): |a(n)| <= this times n^(k/2)
//   MF04.runChecks()             [{name, ok, detail}]
// Plain script: attaches the global MF04 and sets module.exports when present. No DOM use.
(function (global) {
  'use strict';

  var R3 = Math.sqrt(3), TAU = 2 * Math.PI;

  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = b; b = a % b; a = t; } return a; }
  // Extended Euclid with truncated division (JS % truncates), so a x + b y = g for any signs.
  function extGcd(a, b) {
    if (b === 0) return { g: a, x: 1, y: 0 };
    var r = extGcd(b, a % b);
    return { g: r.g, x: r.y, y: r.x - Math.trunc(a / b) * r.y };
  }
  function cuspMatrix(p, q) {
    if (q === 0) return [[1, 0], [0, 1]];
    var e = extGcd(p, q), sg = e.g < 0 ? -1 : 1; // p x + q y = 1
    return [[p, -sg * e.y], [q, sg * e.x]];
  }

  function fractions(Q) {
    var out = [];
    for (var q = 1; q <= Q; q++) for (var p = 0; p <= q; p++) if (gcd(p, q) === 1) out.push({ p: p, q: q, x: p / q });
    out.sort(function (a, b) { return a.x - b.x; });
    return out;
  }
  function fordCensus(Q) {
    var F = fractions(Q), tangent = 0, overlap = 0, unimod = 0, mismatch = 0, minGap = Infinity;
    for (var i = 0; i < F.length; i++) for (var j = i + 1; j < F.length; j++) {
      var A = F[i], B = F[j];
      var ra = 1 / (2 * A.q * A.q), rb = 1 / (2 * B.q * B.q);
      var d = Math.hypot(A.x - B.x, ra - rb), s = ra + rb, rel = (d - s) / s;
      var isT = Math.abs(rel) < 1e-9, isU = Math.abs(A.p * B.q - A.q * B.p) === 1;
      if (isT) tangent++;
      else if (rel < 0) overlap++;
      else minGap = Math.min(minGap, rel);
      if (isU) unimod++;
      if (isT !== isU) mismatch++;
    }
    return { n: F.length, tangent: tangent, overlap: overlap, unimodular: unimod, mismatch: mismatch,
      parents: 1 + 2 * (F.length - 2), minRelGap: minGap };
  }
  function neighbours(p, q, Q) {
    var m = cuspMatrix(p, q), out = [];
    // gamma(n) = (p n + r) / (q n + s); its denominator |q n + s| <= Q bounds n
    var lim = Math.ceil((Q + Math.abs(m[1][1])) / Math.max(1, q)) + 1;
    for (var n = -lim; n <= lim; n++) {
      var num = p * n + m[0][1], den = q * n + m[1][1];
      if (den < 0) { num = -num; den = -den; }
      if (den === 0 || den > Q) continue;
      var x = num / den;
      if (x < -1e-12 || x > 1 + 1e-12) continue;
      out.push({ n: n, p: num, q: den, x: x });
    }
    out.sort(function (a, b) { return a.x - b.x; });
    return { m: m, list: out };
  }

  // F's boundary, densely sampled: left edge from high up to rho, arc, right edge back up.
  function boundaryF(yTop, nEdge, nArc) {
    var pts = [], y0 = R3 / 2, k;
    for (k = 0; k <= nEdge; k++) pts.push({ re: -0.5, im: yTop * Math.pow(y0 / yTop, k / nEdge) });
    for (k = 1; k < nArc; k++) {
      var th = (2 * Math.PI / 3) * (1 - k / nArc) + (Math.PI / 3) * (k / nArc);
      pts.push({ re: Math.cos(th), im: Math.sin(th) });
    }
    for (k = 0; k <= nEdge; k++) pts.push({ re: 0.5, im: y0 * Math.pow(yTop / y0, k / nEdge) });
    return pts;
  }
  function mob(m, t) {
    var a = m[0][0], b = m[0][1], c = m[1][0], d = m[1][1];
    var nr = a * t.re + b, ni = a * t.im, dr = c * t.re + d, di = c * t.im, den = dr * dr + di * di;
    return { re: (nr * dr + ni * di) / den, im: (ni * dr - nr * di) / den };
  }
  function qOf(t) { var r = Math.exp(-TAU * t.im); return { re: r * Math.cos(TAU * t.re), im: r * Math.sin(TAU * t.re), abs: r }; }

  // Tiles up to T-translation: gamma F and T^n gamma F have the same image in the q-disc,
  // and the coset is fixed by the bottom row (c, d) up to sign. Walk across tile sides
  // (right multiplication by S, T, T^-1 acts on the bottom row) while the tile's top,
  // max over F of Im tau / |c tau + d|^2, stays above yMin.
  var TOP_SAMPLE = boundaryF(4, 30, 30);
  function tileTop(c, d) {
    if (c === 0) return Infinity;
    var m = 0;
    for (var i = 0; i < TOP_SAMPLE.length; i++) {
      var p = TOP_SAMPLE[i], re = c * p.re + d, im = c * p.im;
      m = Math.max(m, p.im / (re * re + im * im));
    }
    return m;
  }
  function qTiles(yMin) {
    var seen = { '0,1': true }, stack = [[0, 1]], out = [];
    while (stack.length) {
      var cd = stack.pop(), c = cd[0], d = cd[1], top = tileTop(c, d);
      if (top < yMin) continue;
      var e = extGcd(d, c), sg = e.g < 0 ? -1 : 1; // d x + c y = 1, so a = x, b = -y
      out.push({ m: c === 0 ? [[1, 0], [0, 1]] : [[sg * e.x, -sg * e.y], [c, d]], top: top });
      [[d, -c], [c, c + d], [c, d - c]].forEach(function (n) {
        var C = n[0], D = n[1];
        if (C < 0 || (C === 0 && D < 0)) { C = -C; D = -D; }
        var k = C + ',' + D;
        if (!seen[k]) { seen[k] = true; stack.push([C, D]); }
      });
    }
    return out;
  }
  function qOfF() {
    var B = boundaryF(1e3, 200, 400), best = 0, at = null;
    B.forEach(function (t) { var a = qOf(t).abs; if (a > best) { best = a; at = t; } });
    return { max: best, at: at, n: B.length, exact: Math.exp(-Math.PI * R3), horo: Math.exp(-TAU) };
  }

  // ── q-coefficients ──
  var cache = {};
  function sigmaBig(n, k) {
    var s = 0n, K = BigInt(k);
    for (var d = 1; d <= n; d++) if (n % d === 0) s += BigInt(d) ** K;
    return s;
  }
  function deltaBig(N) {
    var a = new Array(N + 1).fill(0n); a[1] = 1n;
    for (var n = 1; n <= N; n++) for (var r = 0; r < 24; r++)
      for (var m = N; m >= n; m--) a[m] -= a[m - n];
    return a;
  }
  var WEIGHT = { D: 12, E4: 4, E12: 12 };
  function coeffs(name, N) {
    var key = name + ':' + N;
    if (cache[key]) return cache[key];
    var a;
    if (name === 'D') a = deltaBig(N).map(Number);
    else if (name === 'E4') { a = [1]; for (var n = 1; n <= N; n++) a.push(240 * Number(sigmaBig(n, 3))); }
    else { a = [1]; for (var n2 = 1; n2 <= N; n2++) a.push(65520 / 691 * Number(sigmaBig(n2, 11))); }
    cache[key] = a;
    return a;
  }
  function absSeries(a, x, y) {
    var r = Math.exp(-TAU * y), t = TAU * x, re = 0, im = 0, rn = 1;
    for (var n = 0; n < a.length; n++) {
      if (a[n] !== 0) { re += a[n] * rn * Math.cos(n * t); im += a[n] * rn * Math.sin(n * t); }
      rn *= r;
    }
    return Math.hypot(re, im);
  }
  function reduce(x, y) {
    for (var i = 0; i < 200; i++) {
      x -= Math.round(x);
      var N = x * x + y * y;
      if (N >= 1 - 1e-12) break;
      x = -x / N; y = y / N;
    }
    return { re: x, im: y };
  }
  // y^(k/2)|f| is unchanged by SL2(Z): Im(g tau) = y / |c tau + d|^2 and
  // f(g tau) = (c tau + d)^k f(tau). So evaluate it at the reduced point, where
  // |q| <= e^(-pi sqrt 3) and 16 terms are far more than double precision needs.
  function weighted(name, x, y) {
    var t = reduce(x, y);
    return Math.pow(t.im, WEIGHT[name] / 2) * absSeries(coeffs(name, 16), t.re, t.im);
  }
  function weightedDirect(name, x, y, N) {
    return Math.pow(y, WEIGHT[name] / 2) * absSeries(coeffs(name, N || 300), x, y);
  }
  function maxOnF(name) {
    var a = coeffs(name, 16), k = WEIGHT[name], best = -1, bx = 0, by = 0, i, j;
    function f(x, y) { return Math.pow(y, k / 2) * absSeries(a, x, y); }
    for (i = 0; i <= 100; i++) for (j = 0; j <= 160; j++) {
      var x = -0.5 + i / 200, y = R3 / 2 + j * 0.01; // symmetric in x, so half of F suffices
      if (x * x + y * y < 1 - 1e-12) continue;
      var v = f(x, y);
      if (v > best) { best = v; bx = x; by = y; }
    }
    // refine on a shrinking grid around the best point, staying inside F
    var h = 0.005;
    for (var it = 0; it < 30; it++) {
      var improved = false;
      for (i = -2; i <= 2; i++) for (j = -2; j <= 2; j++) {
        var xx = bx + i * h, yy = by + j * h;
        if (Math.abs(xx) > 0.5 || xx * xx + yy * yy < 1 - 1e-12) continue;
        var vv = f(xx, yy);
        if (vv > best) { best = vv; bx = xx; by = yy; improved = true; }
      }
      if (!improved) h /= 2;
    }
    return { max: best, x: bx, y: by, grid: 'x step 0.005, y step 0.01 to height ' + (R3 / 2 + 1.6).toFixed(2) };
  }
  // a(n) = integral over x in [0, 1] of f(x + iy) e^(-2 pi i n (x + iy)) dx, so
  // |a(n)| <= e^(2 pi n y) M y^(-k/2) for every y. The best y is k / (4 pi n), giving
  // |a(n)| <= M (4 pi e / k)^(k/2) n^(k/2).
  function coeffBound(M, k) { return M * Math.pow(4 * Math.PI * Math.E / k, k / 2); }

  function runChecks() {
    var out = [];
    function check(name, ok, detail) { out.push({ name: name, ok: !!ok, detail: detail || '' }); }
    var c8 = fordCensus(8);
    check('04 Ford circles q <= 8: 23 circles, 43 tangent pairs = 43 with |ps - qr| = 1 = 1 + 2(23 - 2), none overlap',
      c8.n === 23 && c8.tangent === 43 && c8.unimodular === 43 && c8.parents === 43 && c8.overlap === 0 && c8.mismatch === 0,
      JSON.stringify(c8));
    var c24 = fordCensus(24);
    check('04 Ford circles q <= 24: tangency by distance matches |ps - qr| = 1 exactly, none overlap',
      c24.mismatch === 0 && c24.overlap === 0 && c24.tangent === c24.parents, c24.n + ' circles, ' + c24.tangent + ' tangent');
    var bad = 0;
    fractions(30).forEach(function (f) {
      var m = cuspMatrix(f.p, f.q), det = m[0][0] * m[1][1] - m[0][1] * m[1][0];
      // gamma(i) lies on the horocycle Im tau = 1's image: centre p/q + i/(2q^2), radius 1/(2q^2)
      var g = mob(m, { re: 0.3, im: 1 }), r = 1 / (2 * f.q * f.q);
      if (det !== 1 || Math.abs(Math.hypot(g.re - f.x, g.im - r) - r) > 1e-12) bad++;
    });
    check('04 cuspMatrix has det 1 and carries Im tau = 1 onto the Ford circle, all p/q with q <= 30', bad === 0, bad + ' failures');
    var nb = neighbours(1, 3, 10).list.map(function (f) { return f.p + '/' + f.q; }).join(' ');
    check('04 neighbours of 1/3 (q <= 10): 0/1 1/4 2/7 3/10 3/8 2/5 1/2', nb === '0/1 1/4 2/7 3/10 3/8 2/5 1/2', nb);
    var qf = qOfF();
    check('04 largest |q| on F is e^(-pi sqrt 3) = 0.004333, at a corner', Math.abs(qf.max - qf.exact) < 1e-12 &&
      Math.abs(Math.abs(qf.at.re) - 0.5) < 1e-12, qf.max.toFixed(6));
    check('04 Im tau = 1 maps to |q| = e^(-2 pi) = 0.001867', Math.abs(qf.horo - 0.0018674) < 1e-7, qf.horo.toFixed(7));
    var tl = qTiles(0.01);
    check('04 q-disc: 174 tiles up to translation reach above Im tau = 0.01', tl.length === 174, tl.length);
    var dets = tl.every(function (t) { var m = t.m; return m[0][0] * m[1][1] - m[0][1] * m[1][0] === 1; });
    check('04 q-disc tile matrices have det 1', dets);
    var D = deltaBig(30).map(String).slice(0, 8).join(',');
    check('04 Delta coefficients 0, 1, -24, 252, -1472, 4830, -6048, -16744', D === '0,1,-24,252,-1472,4830,-6048,-16744', D);
    var mD = maxOnF('D');
    var atRho = weighted('D', -0.5, R3 / 2);
    check('04 max of y^6|Delta| on F is 0.0020272, at rho', Math.abs(mD.max - 0.0020272) < 1e-7 &&
      Math.abs(mD.max - atRho) < 1e-9 && Math.abs(mD.x + 0.5) < 1e-3, mD.max.toPrecision(8) + ' at ' + mD.x.toFixed(4) + ' + ' + mD.y.toFixed(4) + 'i');
    var inv = [[0.31, 0.07], [-1.27, 0.4], [0.5, 0.25], [2.13, 0.9]].every(function (t) {
      return ['D', 'E4', 'E12'].every(function (nm) {
        var a = weighted(nm, t[0], t[1]), b = weightedDirect(nm, t[0], t[1], 400);
        return t[1] < 0.2 || Math.abs(a - b) <= 1e-8 * Math.max(1, Math.abs(a));
      });
    });
    check('04 y^(k/2)|f| at tau equals its value at the reduced point (Delta, E4, E12; Im tau >= 0.25)', inv);
    var B = coeffBound(mD.max, 12), tau = deltaBig(300), worst = 0, worstN = 0;
    for (var n = 1; n <= 300; n++) {
      var ratio = Number(tau[n] < 0n ? -tau[n] : tau[n]) / Math.pow(n, 6);
      if (ratio > worst) { worst = ratio; worstN = n; }
    }
    check('04 bound |tau(n)| <= 1.078 n^6 from the maximum; largest |tau(n)|/n^6 for n <= 300 is 1 at n = 1',
      Math.abs(B - 1.078) < 0.001 && worst === 1 && worstN === 1 && worst <= B, B.toFixed(4) + '; worst ' + worst + ' at ' + worstN);
    var e12 = weighted('E12', 0, 3), e4 = weighted('E4', 0, 3);
    check('04 y^6|E12| and y^2|E4| at 3i are about 3^6 and 3^2 (no decay)', Math.abs(e12 / 729 - 1) < 1e-3 && Math.abs(e4 / 9 - 1) < 1e-3,
      e12.toFixed(2) + ', ' + e4.toFixed(4));
    return out;
  }

  var api = {
    fractions: fractions, fordCensus: fordCensus, cuspMatrix: cuspMatrix, neighbours: neighbours,
    boundaryF: boundaryF, mobius: mob, qOf: qOf, qTiles: qTiles, qOfF: qOfF,
    coeffs: coeffs, weight: WEIGHT, weighted: weighted, weightedDirect: weightedDirect, reduce: reduce,
    maxOnF: maxOnF, coeffBound: coeffBound, deltaBig: deltaBig,
    runChecks: runChecks
  };
  global.MF04 = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
