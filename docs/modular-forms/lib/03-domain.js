// 03-domain.js: computations behind the new figures of Part 3 (the fundamental domain).
//   MF03.distToF(w)            exact hyperbolic distance from a point w of H to F
//   MF03.tileCensus(rMax, t0)  every tile gamma F meeting the disc D(i, rMax), found by a
//                              breadth-first walk over the tiles; per tile the distance from i
//                              to the tile and from i to the marked point gamma t0
//   MF03.countUpTo(sorted, r)  how many entries of a sorted distance list are <= r
//   MF03.areaQuadrature(n)     hyperbolic area of F by Simpson's rule on its one-variable form
//   MF03.cornerAngle()         the interior angle of F at rho, from tangent vectors
//   MF03.reduceRecord(x, y)    the reduction algorithm, recording each T-shift and S-inversion
//   MF03.nicf(x, k)            nearest-integer continued fraction digits of a float x
//   MF03.nicfRat(p, q, k)      the same for p/q, in exact integer arithmetic
//   MF03.sample(seed, n, d)    seeded points: Re uniform in [-1/2, 1/2), Im log-uniform in [10^-d, 1]
//   MF03.runChecks()           [{name, ok, detail}]
// Plain script: attaches the global MF03 and sets module.exports when present. No DOM use.
(function (global) {
  'use strict';

  var R3 = Math.sqrt(3);
  var RHO = { re: -0.5, im: R3 / 2 }, RHO2 = { re: 0.5, im: R3 / 2 };

  function hd(a, b) {
    var dx = a.re - b.re, dy = a.im - b.im;
    return Math.acosh(1 + (dx * dx + dy * dy) / (2 * a.im * b.im));
  }
  // m = [a, b, c, d]
  function mob(m, t) {
    var nr = m[0] * t.re + m[1], ni = m[0] * t.im, dr = m[2] * t.re + m[3], di = m[2] * t.im;
    var den = dr * dr + di * di;
    return { re: (nr * dr + ni * di) / den, im: (ni * dr - nr * di) / den };
  }
  function inv(m) { return [m[3], -m[1], -m[2], m[0]]; }
  function mul(A, B) {
    return [A[0] * B[0] + A[1] * B[2], A[0] * B[1] + A[1] * B[3],
            A[2] * B[0] + A[3] * B[2], A[2] * B[1] + A[3] * B[3]];
  }
  // gamma and -gamma act the same way, so tiles are keyed by the matrix up to sign.
  function key(m) {
    var s = (m[2] < 0 || (m[2] === 0 && m[3] < 0)) ? -1 : 1;
    return (s * m[0]) + ',' + (s * m[1]) + ',' + (s * m[2]) + ',' + (s * m[3]);
  }

  // Distance to the vertical edge Re = a, Im >= sqrt3/2: the perpendicular from w meets the
  // line Re = a at height |w - a|; below the edge's end the nearest point is the corner.
  function distRay(w, a) {
    var foot = Math.hypot(w.re - a, w.im);
    if (foot >= R3 / 2) return Math.asinh(Math.abs(w.re - a) / w.im);
    return hd(w, { re: a, im: R3 / 2 });
  }
  // Distance to the arc |tau| = 1 between rho and -rho-bar. The isometry (tau - 1)/(tau + 1)
  // sends the unit circle to the imaginary axis and the arc to heights 1/sqrt3 .. sqrt3.
  function distArc(w) {
    var u = mob([1, -1, 1, 1], w), foot = Math.hypot(u.re, u.im);
    if (foot >= 1 / R3 && foot <= R3) return Math.asinh(Math.abs(u.re) / u.im);
    return Math.min(hd(w, RHO), hd(w, RHO2));
  }
  function inF(w) { return Math.abs(w.re) <= 0.5 && w.re * w.re + w.im * w.im >= 1; }
  // F is convex, so outside it the distance is the least distance to its three sides.
  function distToF(w) {
    if (inF(w)) return 0;
    return Math.min(distRay(w, -0.5), distRay(w, 0.5), distArc(w));
  }

  // Tiles gamma F meeting D(i, rMax). Neighbours of gamma F across its three sides are
  // gamma T F, gamma T^-1 F and gamma S F. gamma F meets the disc exactly when F meets
  // gamma^-1 D(i, r) = D(gamma^-1 i, r). The set of tiles meeting a disc is connected.
  var GENS = [[1, 1, 0, 1], [1, -1, 0, 1], [0, -1, 1, 0]];
  function tileCensus(rMax, t0) {
    t0 = t0 || { re: 0, im: 2 };
    var I = { re: 0, im: 1 };
    var seen = {}; seen[key([1, 0, 0, 1])] = true;
    var stack = [[1, 0, 0, 1]], tiles = [];
    while (stack.length) {
      var g = stack.pop();
      var dTile = distToF(mob(inv(g), I));
      if (dTile > rMax) continue;
      tiles.push({ m: g, dTile: dTile, dPt: hd(mob(g, t0), I) });
      for (var s = 0; s < 3; s++) {
        var h = mul(g, GENS[s]), k = key(h);
        if (!seen[k]) { seen[k] = true; stack.push(h); }
      }
    }
    var dT = new Float64Array(tiles.length), dP = new Float64Array(tiles.length);
    tiles.forEach(function (t, i) { dT[i] = t.dTile; dP[i] = t.dPt; });
    dT.sort(); dP.sort();
    return { tiles: tiles, tileDist: dT, pointDist: dP, t0: t0 };
  }
  function countUpTo(sorted, r) {
    var lo = 0, hi = sorted.length;
    while (lo < hi) { var mid = (lo + hi) >> 1; if (sorted[mid] <= r) lo = mid + 1; else hi = mid; }
    return lo;
  }
  // Area of the hyperbolic disc of radius r, divided by the area pi/3 of F.
  function areaRatio(r) { return 2 * Math.PI * (Math.cosh(r) - 1) / (Math.PI / 3); }

  // Area(F) = integral over |x| <= 1/2 of the integral from sqrt(1 - x^2) to infinity of dy/y^2,
  // which is the integral of dx / sqrt(1 - x^2). Simpson's rule with n (even) intervals.
  function areaQuadrature(n) {
    n = n || 200;
    var h = 1 / n, s = 0;
    for (var i = 0; i <= n; i++) {
      var x = -0.5 + i * h, f = 1 / Math.sqrt(1 - x * x);
      s += (i === 0 || i === n) ? f : (i % 2 ? 4 * f : 2 * f);
    }
    return s * h / 3;
  }
  // Interior angle at rho between the edge Re = -1/2 (heading up) and the arc (heading
  // toward i). The model is conformal, so the Euclidean angle is the hyperbolic one.
  function cornerAngle() {
    var th = 2 * Math.PI / 3;
    var up = [0, 1], along = [Math.sin(th), -Math.cos(th)];
    return Math.acos(up[0] * along[0] + up[1] * along[1]);
  }

  // Reduction as in the article: shift Re into [-1/2, 1/2] by the nearest integer n
  // (recorded, 0 included), then invert with S while |tau| < 1.
  function reduceRecord(x, y, maxSteps) {
    var shifts = [], s = 0, limit = maxSteps || 200;
    for (var i = 0; i < limit; i++) {
      var n = Math.round(x);
      x -= n; shifts.push(n);
      var N = x * x + y * y;
      if (N >= 1 - 1e-12) break;
      x = -x / N; y = y / N; s++;
    }
    return { s: s, shifts: shifts, re: x, im: y };
  }
  // Nearest-integer continued fraction with the same sign convention: x0 = x - round(x),
  // then x_{k+1} = -1/x_k, digit round(x_{k+1}).
  function nicf(x, k) {
    var a = [], n = Math.round(x);
    a.push(n); x -= n;
    for (var i = 0; i < k && x !== 0; i++) { x = -1 / x; n = Math.round(x); a.push(n); x -= n; }
    return a;
  }
  function roundDiv(p, q) { // nearest integer to p/q for q > 0, halves rounded up like Math.round
    return Math.floor((2 * p + q) / (2 * q));
  }
  function nicfRat(p, q, k) {
    var a = [], n = roundDiv(p, q);
    a.push(n); p -= n * q;
    for (var i = 0; i < k && p !== 0; i++) {
      // -1/(p/q) = -q/p; keep the denominator positive
      var np = -q, nq = p;
      if (nq < 0) { np = -np; nq = -nq; }
      p = np; q = nq;
      n = roundDiv(p, q); a.push(n); p -= n * q;
    }
    return a;
  }
  function agreeing(a, b) { var m = 0; while (m < a.length && m < b.length && a[m] === b[m]) m++; return m; }

  function mulberry(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function sample(seed, n, decades) {
    var R = mulberry(seed), pts = [];
    for (var i = 0; i < n; i++) {
      var x = R() - 0.5, e = R() * decades, y = Math.pow(10, -e);
      var r = reduceRecord(x, y);
      var cf = nicf(x, r.shifts.length + 1);
      pts.push({ x: x, y: y, e: e, s: r.s, shifts: r.shifts, cf: cf, agree: agreeing(r.shifts, cf),
        red: { re: r.re, im: r.im }, jitter: R() - 0.5 });
    }
    return pts;
  }
  // Least-squares slope of the S-count against log10(1/Im tau).
  function slope(pts) {
    var n = pts.length, sx = 0, sy = 0, sxx = 0, sxy = 0;
    pts.forEach(function (p) { sx += p.e; sy += p.s; sxx += p.e * p.e; sxy += p.e * p.s; });
    var b = (n * sxy - sx * sy) / (n * sxx - sx * sx);
    return { slope: b, intercept: (sy - b * sx) / n };
  }

  function runChecks() {
    var out = [];
    function check(name, ok, detail) { out.push({ name: name, ok: !!ok, detail: detail || '' }); }
    var A = areaQuadrature(200);
    check('03 area of F by Simpson quadrature is pi/3', Math.abs(A - Math.PI / 3) < 1e-9, A.toFixed(10));
    var ang = cornerAngle();
    check('03 interior angle of F at rho is pi/3', Math.abs(ang - Math.PI / 3) < 1e-12, (ang * 180 / Math.PI).toFixed(6) + ' deg');
    check('03 Gauss-Bonnet pi - (pi/3 + pi/3 + 0) equals the quadrature', Math.abs(Math.PI - 2 * ang - A) < 1e-9);
    check('03 distToF: 0 inside, asinh(1/2) from 1+i to the right edge', distToF({ re: 0, im: 2 }) === 0 &&
      Math.abs(distToF({ re: 1, im: 1 }) - Math.asinh(0.5)) < 1e-12);
    // brute-force distance check against dense boundary sampling
    var worst = 0, R = mulberry(7);
    for (var t = 0; t < 300; t++) {
      var w = { re: (R() - 0.5) * 6, im: Math.exp((R() - 0.7) * 5) };
      var exact = distToF(w), brute = Infinity;
      if (exact === 0) continue;
      for (var k = 0; k <= 4000; k++) {
        var th = Math.PI / 3 + (Math.PI / 3) * k / 4000;
        brute = Math.min(brute, hd(w, { re: Math.cos(th), im: Math.sin(th) }));
        var yy = (R3 / 2) * Math.pow(1e4, k / 4000);
        brute = Math.min(brute, hd(w, { re: -0.5, im: yy }), hd(w, { re: 0.5, im: yy }));
      }
      worst = Math.max(worst, brute - exact);
      if (brute < exact - 1e-9) { worst = Infinity; break; }
    }
    check('03 distToF agrees with dense boundary sampling (never larger, within 1e-3)', worst < 1e-3, 'max gap ' + worst.toExponential(2));
    var C = tileCensus(8);
    var want = { 1: 10, 2: 34, 4: 362, 6: 3498, 8: 31494 }, got = [];
    Object.keys(want).forEach(function (r) { got.push(r + ':' + countUpTo(C.tileDist, +r)); });
    check('03 tiles meeting D(i, r) for r = 1, 2, 4, 6, 8: 10, 34, 362, 3498, 31494',
      Object.keys(want).every(function (r) { return countUpTo(C.tileDist, +r) === want[r]; }), got.join(' '));
    var m4 = countUpTo(C.pointDist, 4), m8 = countUpTo(C.pointDist, 8);
    check('03 orbit points of 2i within r = 4 and 8: 158 and 8970', m4 === 158 && m8 === 8970, m4 + ', ' + m8);
    check('03 area ratio at r = 4 is 157.8, at r = 8 is 8936.9',
      Math.abs(areaRatio(4) - 157.85) < 0.1 && Math.abs(areaRatio(8) - 8936.9) < 0.1,
      areaRatio(4).toFixed(2) + ', ' + areaRatio(8).toFixed(2));
    check('03 tiles meeting the disc over area ratio rises: 2.29 at r = 4, 3.52 at r = 8',
      Math.abs(362 / areaRatio(4) - 2.29) < 0.01 && Math.abs(31494 / areaRatio(8) - 3.52) < 0.01);
    // Caption of Figure 2: for r from 4 to 8 (slider steps of 0.1) the copies of 2i stay within
    // 5% of area / (pi/3) and the tiles meeting the disc run 2.3 to 3.5 times it.
    var pLo = 9, pHi = 0, tLo = 9, tHi = 0;
    for (var rr = 4; rr <= 8 + 1e-9; rr += 0.1) {
      var Ar = areaRatio(rr), pr = countUpTo(C.pointDist, rr) / Ar, trr = countUpTo(C.tileDist, rr) / Ar;
      pLo = Math.min(pLo, pr); pHi = Math.max(pHi, pr); tLo = Math.min(tLo, trr); tHi = Math.max(tHi, trr);
    }
    check('03 caption: r in [4, 8], copies of 2i within 5% of the area ratio, tiles 2.3 to 3.5 times it',
      pLo > 0.95 && pHi < 1.05 && Math.abs(tLo - 2.3) < 0.05 && Math.abs(tHi - 3.5) < 0.05,
      'points ' + pLo.toFixed(3) + '..' + pHi.toFixed(3) + ', tiles ' + tLo.toFixed(3) + '..' + tHi.toFixed(3));
    // The growing excess comes from the spikes: cut every tile off at height 3/2 (inside F's
    // coordinates) and the tiles meeting the disc level off near 1.5 times area / (pi/3).
    var Bd = [], Y = 1.5, kk;
    for (kk = 0; kk <= 150; kk++) { var a2 = Math.PI / 3 + (Math.PI / 3) * kk / 150; Bd.push({ re: Math.cos(a2), im: Math.sin(a2) }); }
    for (kk = 0; kk <= 100; kk++) {
      var yk = R3 / 2 + (Y - R3 / 2) * kk / 100;
      Bd.push({ re: -0.5, im: yk }, { re: 0.5, im: yk }, { re: -0.5 + kk / 100, im: Y });
    }
    function distTrunc(w) {
      if (inF(w) && w.im <= Y) return 0;
      var m = Infinity;
      for (var b = 0; b < Bd.length; b++) m = Math.min(m, hd(w, Bd[b]));
      return m;
    }
    var C6 = tileCensus(6), I0 = { re: 0, im: 1 };
    var dTr = C6.tiles.map(function (t) { return distTrunc(mob(inv(t.m), I0)); }).sort(function (a, b) { return a - b; });
    var tr4 = countUpTo(dTr, 4) / areaRatio(4), tr6 = countUpTo(dTr, 6) / areaRatio(6);
    var fu4 = countUpTo(C6.tileDist, 4) / areaRatio(4), fu6 = countUpTo(C6.tileDist, 6) / areaRatio(6);
    check('03 with spikes cut at height 3/2 the excess stays flat (r = 4 vs 6) while the full count grows',
      Math.abs(tr6 - tr4) < 0.06 && fu6 - fu4 > 0.5,
      'cut ' + tr4.toFixed(3) + ' -> ' + tr6.toFixed(3) + ', full ' + fu4.toFixed(3) + ' -> ' + fu6.toFixed(3));
    var r37 = reduceRecord(3 / 7, 1e-6);
    check('03 Re tau = 3/7, Im 1e-6: 3 S-inversions, reduced Im = 1/(49 y)', r37.s === 3 && Math.abs(r37.im * 49e-6 - 1) < 1e-6,
      'Im ' + r37.im.toFixed(1));
    check('03 NICF of 3/7 is 0; -2, 3 (exact)', nicfRat(3, 7, 9).join(',') === '0,-2,3', nicfRat(3, 7, 9).join(','));
    check('03 NICF of pi starts 3; -7, 16, 294', nicf(Math.PI, 3).join(',') === '3,-7,16,294', nicf(Math.PI, 3).join(','));
    var P = sample(20261021, 600, 10), allButLast = 0, maxS = 0;
    P.forEach(function (p) { if (p.agree >= p.shifts.length - 1) allButLast++; maxS = Math.max(maxS, p.s); });
    var sl = slope(P);
    // Prose: the rounds run until the convergent denominators reach about 1/sqrt(Im tau).
    // With digits a0; a1, a2, ... the denominators obey q_k = a_k q_{k-1} - q_{k-2}.
    var lastLo = Infinity, lastHi = 0, nextLo = Infinity;
    P.forEach(function (p) {
      if (p.s < 1) return;
      var q = [1], qm2 = 0, qm1 = 1;
      for (var k = 1; k < p.cf.length; k++) { var qk = p.cf[k] * qm1 - qm2; q.push(Math.abs(qk)); qm2 = qm1; qm1 = qk; }
      var rt = Math.sqrt(p.y);
      lastHi = Math.max(lastHi, q[p.s - 1] * rt); lastLo = Math.min(lastLo, q[p.s - 1] * rt);
      if (q.length > p.s) nextLo = Math.min(nextLo, q[p.s] * rt);
    });
    check('03 sample: last convergent denominator used is at most 1.3/sqrt(Im tau), the next at least 0.9/sqrt(Im tau)',
      lastHi <= 1.3 && nextLo >= 0.9, 'q_(s-1) sqrt y <= ' + lastHi.toFixed(3) + ', q_s sqrt y >= ' + nextLo.toFixed(3));
    check('03 sample of 600: T-shifts match the NICF of Re tau in all but at most the last digit for >= 95%',
      allButLast / P.length >= 0.95, (100 * allButLast / P.length).toFixed(1) + '%');
    check('03 sample of 600: S-count slope per decade of 1/Im tau between 0.6 and 0.7',
      sl.slope > 0.6 && sl.slope < 0.7, sl.slope.toFixed(3) + ', max S ' + maxS);
    return out;
  }

  var api = {
    distToF: distToF, tileCensus: tileCensus, countUpTo: countUpTo, areaRatio: areaRatio,
    areaQuadrature: areaQuadrature, cornerAngle: cornerAngle,
    reduceRecord: reduceRecord, nicf: nicf, nicfRat: nicfRat, agreeing: agreeing,
    sample: sample, slope: slope, mobius: mob, hypDist: hd,
    runChecks: runChecks
  };
  global.MF03 = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
