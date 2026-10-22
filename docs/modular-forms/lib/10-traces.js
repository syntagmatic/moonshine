// 10-traces.js: the statistics of Frobenius traces behind the figures of Part 10.
// Attaches MF10 (and module.exports when present). Needs MF09 (lib/09-modular-curves.js),
// which supplies the point counts and the curve list.
//
//   MF10.short(A, B)            a-invariants [0, 0, 0, A, B] of y^2 = x^3 + Ax + B
//   MF10.hasse(A, B, X)         for each prime p <= X: a_p, whether p divides 16(4A^3 + 27B^2),
//                               |a_p| / 2 sqrt p; with the largest ratio and the count of a_p = 0
//   MF10.countRange(ai, P, i0, i1, out)  a_p for P[i0..i1) into out (for chunked work)
//   MF10.satoTate(ap, P, N, X, bins)  normalised traces x_p = a_p / 2 sqrt p for good p <= X:
//                               histogram on [-1, 1], second and fourth moments, share of zeros
//   MF10.semicircle(x), MF10.cmDensity(x)   the two limiting densities on (-1, 1)
//   MF10.bsd(ap, P, N)          log of prod_{p <= x, p good} #E(F_p)/p after each prime
//   MF10.fitSlope(P, logP, xmin, xmax)  least-squares slope of log P(x) against log log x
//   MF10.minimality()           2-adic and 3-adic valuations of the discriminant over the
//                               builder's range |A|, |B| <= 5
//   MF10.runChecks()            [{name, ok, detail}]
(function (global) {
  'use strict';
  var M9 = global.MF09 || (typeof require === 'function' ? require('./09-modular-curves.js') : null);

  function short(A, B) { return [0, 0, 0, A, B]; }

  function countRange(ai, P, i0, i1, out) {
    for (var i = i0; i < i1 && i < P.length; i++) out[i] = P[i] + 1 - M9.countPoints(ai, P[i]);
    return out;
  }

  function hasse(A, B, X) {
    var P = M9.primesTo(X), ap = countRange(short(A, B), P, 0, P.length, []);
    var D = 16 * (4 * A * A * A + 27 * B * B), rows = [], best = null, zeros = 0, good = 0;
    for (var i = 0; i < P.length; i++) {
      var p = P[i], bad = D === 0 || D % p === 0, r = Math.abs(ap[i]) / (2 * Math.sqrt(p));
      rows.push({ p: p, ap: ap[i], bad: bad, ratio: r });
      if (bad) continue;
      good++;
      if (ap[i] === 0) zeros++;
      if (!best || r > best.ratio) best = rows[rows.length - 1];
    }
    return { rows: rows, best: best, zeros: zeros, good: good };
  }

  function satoTate(ap, P, N, X, bins) {
    var h = new Array(bins).fill(0), n = 0, z = 0, m2 = 0, m4 = 0;
    for (var i = 0; i < P.length && P[i] <= X; i++) {
      if (ap[i] === undefined || N % P[i] === 0) continue;
      var x = ap[i] / (2 * Math.sqrt(P[i]));
      n++; m2 += x * x; m4 += x * x * x * x;
      if (ap[i] === 0) z++;
      var b = Math.min(bins - 1, Math.floor((x + 1) / 2 * bins));
      h[b]++;
    }
    return { hist: h, n: n, zeros: z, m2: n ? m2 / n : 0, m4: n ? m4 / n : 0 };
  }

  function semicircle(x) { return Math.abs(x) >= 1 ? 0 : 2 / Math.PI * Math.sqrt(1 - x * x); }
  // CM: half the primes give x = 0; the other half have x = cos(theta), theta uniform on [0, pi].
  function cmDensity(x) { return Math.abs(x) >= 1 ? 0 : 0.5 / (Math.PI * Math.sqrt(1 - x * x)); }

  function bsd(ap, P, N) {
    var out = new Array(ap.length), s = 0;
    for (var i = 0; i < ap.length; i++) {
      if (N % P[i] !== 0) s += Math.log((P[i] + 1 - ap[i]) / P[i]);
      out[i] = s;
    }
    return out;
  }

  function fitSlope(P, logP, xmin, xmax) {
    var xs = [], ys = [];
    for (var i = 0; i < logP.length; i++) {
      if (P[i] < xmin || P[i] > xmax || logP[i] === undefined) continue;
      xs.push(Math.log(Math.log(P[i]))); ys.push(logP[i]);
    }
    var n = xs.length, mx = 0, my = 0, sxy = 0, sxx = 0;
    for (i = 0; i < n; i++) { mx += xs[i]; my += ys[i]; }
    mx /= n; my /= n;
    for (i = 0; i < n; i++) { sxy += (xs[i] - mx) * (ys[i] - my); sxx += (xs[i] - mx) * (xs[i] - mx); }
    return { slope: sxy / sxx, intercept: my - mx * sxy / sxx, n: n };
  }

  function val(n, p) { n = Math.abs(n); var k = 0; while (n && n % p === 0) { n /= p; k++; } return k; }
  function minimality() {
    var out = [];
    for (var A = -5; A <= 5; A++) for (var B = -5; B <= 5; B++) {
      var D = -16 * (4 * A * A * A + 27 * B * B);
      if (D === 0) continue;
      out.push({ A: A, B: B, v2: val(D, 2), v3: val(D, 3) });
    }
    return out;
  }

  function runChecks() {
    var out = [];
    function check(name, ok, detail) { out.push({ name: name, ok: !!ok, detail: detail || '' }); }
    // Hasse over the whole builder range, p <= 3000
    var worst = 0, where = '';
    for (var A = -5; A <= 5; A++) for (var B = -5; B <= 5; B++) {
      if (4 * A * A * A + 27 * B * B === 0) continue;
      var H = hasse(A, B, 3000);
      if (H.best && H.best.ratio > worst) { worst = H.best.ratio; where = A + ',' + B + '@' + H.best.p; }
    }
    check('Hasse |a_p| < 2 sqrt p for all 118 nonsingular (A, B) in [-5, 5]^2 and good p <= 3000', worst < 1, 'max ' + worst.toFixed(4) + ' at ' + where);
    // y^2 = x^3 - x: a_p = 0 exactly when p = 3 mod 4 (good p <= 5000)
    var Hx = hasse(-1, 0, 5000), badCM = Hx.rows.filter(function (r) { return !r.bad && ((r.ap === 0) !== (r.p % 4 === 3)); });
    check('y^2 = x^3 - x: a_p = 0 exactly at the primes p = 3 mod 4 (p <= 5000)', badCM.length === 0, Hx.zeros + ' zeros of ' + Hx.good);
    var Hy = hasse(0, 1, 5000), badCM3 = Hy.rows.filter(function (r) { return !r.bad && ((r.ap === 0) !== (r.p % 3 === 2)); });
    check('y^2 = x^3 + 1: a_p = 0 exactly at the primes p = 2 mod 3 (p <= 5000)', badCM3.length === 0);
    check('y^2 = x^3 - x, p <= 5000: 669 primes, 668 good, 339 zeros', Hx.rows.length === 669 && Hx.good === 668 && Hx.zeros === 339,
      Hx.rows.length + ' ' + Hx.good + ' ' + Hx.zeros);
    // minimality in the builder range
    var mins = minimality(), hi2 = mins.filter(function (r) { return r.v2 >= 12; }).map(function (r) { return r.A + ',' + r.B; });
    var max3 = Math.max.apply(null, mins.map(function (r) { return r.v3; }));
    check('builder range: v2(Delta) < 12 except (A, B) = (-4, 0), (4, 0); v3(Delta) < 12', hi2.join(' ') === '-4,0 4,0' && max3 < 12, 'v2 >= 12 at ' + hi2.join(' ') + '; max v3 ' + max3);
    // bad primes: the count with the singular point gives 0 or +-1
    var badVals = {};
    mins.forEach(function (r) {
      var D = 16 * (4 * r.A * r.A * r.A + 27 * r.B * r.B);
      M9.primesTo(47).forEach(function (p) { if (D % p === 0) { var a = p + 1 - M9.countPoints(short(r.A, r.B), p); badVals[a] = (badVals[a] || 0) + 1; } });
    });
    check('builder range, bad p <= 47: count with singular point gives a_p in {-1, 0, 1}', Object.keys(badVals).every(function (k) { return Math.abs(+k) <= 1; }), JSON.stringify(badVals));
    check('count at p = 2 is 3 for every short Weierstrass curve (a_2 = 0)', mins.every(function (r) { return M9.countPoints(short(r.A, r.B), 2) === 3; }));
    // y^2 = x^3 - x and y^2 = x^3 + 4x against LMFDB 32.a3 and 32.a4 coefficients
    var c32 = M9.anList([0, 0, 0, -1, 0], 32, 17).slice(1).join();
    check('y^2 = x^3 - x a_n = LMFDB 32.a3 to n = 17', c32 === '1,0,0,0,-2,0,0,0,-3,0,0,0,6,0,0,0,2');
    // Sato-Tate and BSD numbers quoted on the page, primes <= 20000
    var P = M9.primesTo(20000), C = M9.CURVES, ap = {};
    ['11a1', '32a2', '37a1', '389a1', '5077a1'].forEach(function (k) { ap[k] = countRange(C[k].ai, P, 0, P.length, []); });
    var s11 = satoTate(ap['11a1'], P, 11, 20000, 20), s32 = satoTate(ap['32a2'], P, 32, 20000, 20);
    check('11a1, good p <= 20000: m2 = ' + s11.m2.toFixed(3) + ', m4 = ' + s11.m4.toFixed(3) + ' (semicircle 1/4, 1/8)',
      Math.abs(s11.m2 - 0.25) < 0.01 && Math.abs(s11.m4 - 0.125) < 0.01 && s11.n === 2261);
    check('32a2, good p <= 20000: ' + s32.zeros + ' of ' + s32.n + ' zero, m4 = ' + s32.m4.toFixed(3) + ' (CM law 3/16)',
      s32.zeros === 1136 && s32.n === 2261 && Math.abs(s32.m4 - 0.1875) < 0.01);
    // density integrals
    var I1 = 0, I2 = 0, I4c = 0, I4s = 0, K = 200000;
    for (var j = 0; j < K; j++) {
      var th = (j + 0.5) / K * Math.PI, x = Math.cos(th);
      I1 += 2 / Math.PI * Math.sin(th) * Math.sin(th) * Math.PI / K; // semicircle in theta
      I4s += 2 / Math.PI * Math.sin(th) * Math.sin(th) * Math.pow(x, 4) * Math.PI / K;
      I4c += 0.5 * Math.pow(x, 4) / K;
      I2 += 0.5 * x * x / K;
    }
    check('fourth moments: semicircle 1/8, CM 3/16; CM second moment 1/4', Math.abs(I1 - 1) < 1e-6 && Math.abs(I4s - 0.125) < 1e-6 && Math.abs(I4c - 0.1875) < 1e-6 && Math.abs(I2 - 0.25) < 1e-6);
    var slopes = ['11a1', '37a1', '389a1', '5077a1'].map(function (k) { return fitSlope(P, bsd(ap[k], P, C[k].N), 100, 20000).slope; });
    check('BSD product slopes, 100 <= p <= 20000: ' + slopes.map(function (s) { return s.toFixed(2); }).join(', '),
      slopes.map(function (s) { return s.toFixed(2); }).join() === '0.01,1.05,2.09,3.44');
    // the fit cut-off slider: X = 500 * 40^(v/100), v = 0..100
    var order = true, r3lo = Infinity, r3hi = -Infinity, sers = ['11a1', '37a1', '389a1', '5077a1'].map(function (k) { return bsd(ap[k], P, C[k].N); });
    for (var v = 0; v <= 100; v++) {
      var X = Math.round(500 * Math.pow(40, v / 100)), s = sers.map(function (lp) { return fitSlope(P, lp, 100, X).slope; });
      if (!(s[0] < s[1] && s[1] < s[2] && s[2] < s[3])) order = false;
      r3lo = Math.min(r3lo, s[3]); r3hi = Math.max(r3hi, s[3]);
    }
    check('fit slopes in rank order at all 101 cut-offs; rank-3 slope from ' + r3lo.toFixed(1) + ' to ' + r3hi.toFixed(1),
      order && r3lo.toFixed(1) === '2.9' && r3hi.toFixed(1) === '5.0');
    // Euler factor at s = 1 for a good prime is p / #E(F_p)
    var p = 101, a = ap['37a1'][P.indexOf(101)];
    check('Euler factor at s = 1: 1/(1 - a_p/p + 1/p) = p/#E(F_p) (37a1, p = 101)', Math.abs(1 / (1 - a / p + 1 / p) - p / (p + 1 - a)) < 1e-12);
    return out;
  }

  var api = {
    short: short, hasse: hasse, countRange: countRange, satoTate: satoTate, semicircle: semicircle,
    cmDensity: cmDensity, bsd: bsd, fitSlope: fitSlope, minimality: minimality, runChecks: runChecks
  };
  global.MF10 = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : this);
