// 07-branching.js: the three-valued function w(z) with w^3 - 3w = z, for the two
// figures of essay 7 that need more than one branch point.
//
// w^3 - 3w = z has a double root where 3w^2 - 3 = 0: at z = -2 (w = 1, 1, -2) and at
// z = 2 (w = -1, -1, 2). Over every other point there are three germs. A germ is
// fixed by its value w0 at its centre c: writing u = w - w0 and s = z - c,
//
//   s = p1 u + p2 u^2 + u^3,   p1 = 3(w0^2 - 1),  p2 = 3 w0,
//
// and reverting this series order by order gives u = sum b_k s^k. Continuation is
// the method of germs.js: sum the old series at the next centre for the new value,
// then revert again. A germ's radius of convergence is the distance to the nearest
// branch point at which its own sheet is one of the two that meet; `trueRadius`
// finds that by following the root along straight segments with Newton's method,
// independently of the series, and `fitRadius` measures it from the coefficients.
//
// Complex numbers are [re, im] pairs.
//
// API (window.SH07, or module.exports in node):
//   SH07.N                        48 coefficients per germ
//   SH07.BRANCH                   [[-2, 0], [2, 0]]
//   SH07.roots(z)                 the three w with w^3 - 3w = z (Newton-polished)
//   SH07.germ(c, w0)              { c, a } the germ at c with value w0
//   SH07.evaluate(g, z)           the series summed at z
//   SH07.trueRadius(c, w0)        { R, at } distance to the nearest branch point that
//                                 is singular for this germ, and its index in BRANCH
//   SH07.fitRadius(g, k0)         least squares log|a_k| = A - k log R + gamma log k
//                                 over k = k0..N-1 (default 16); { R, gamma, A }
//   SH07.loopPath(letter, n)      centres round one loop based at 0, n steps:
//                                 'a' round -2 counterclockwise, 'b' round +2,
//                                 'A', 'B' their inverses
//   SH07.base()                   the three values over 0, [sqrt 3, 0, -sqrt 3]
//   SH07.continueWord(word, n)    continue the three germs over 0 along the word's
//                                 loops (read left to right); { centres, strands,
//                                 perm, winding } with strands[j][i] the value of germ
//                                 j at centre i, perm[j] the index of the germ over 0
//                                 that germ j returns as, and winding the winding
//                                 numbers of the path round -2 and +2
//   SH07.runChecks()              [{ name, ok, detail }]
(function (global) {
  'use strict';

  var N = 48, TAU = 2 * Math.PI, BRANCH = [[-2, 0], [2, 0]];

  function add(a, b) { return [a[0] + b[0], a[1] + b[1]]; }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1]]; }
  function mul(a, b) { return [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]]; }
  function scale(a, s) { return [a[0] * s, a[1] * s]; }
  function div(a, b) { var d = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; }
  function abs(a) { return Math.hypot(a[0], a[1]); }
  function polar(r, t) { return [r * Math.cos(t), r * Math.sin(t)]; }

  function f(w, z) { return sub(sub(mul(mul(w, w), w), scale(w, 3)), z); }
  function df(w) { return scale(sub(mul(w, w), [1, 0]), 3); }
  function newton(w, z, iters) {
    for (var i = 0; i < (iters || 30); i++) {
      var d = df(w);
      if (abs(d) < 1e-300) break;
      var dw = div(f(w, z), d);
      w = sub(w, dw);
      if (abs(dw) < 1e-16 * (1 + abs(w))) break;
    }
    return w;
  }

  // Durand-Kerner for the monic cubic, then Newton.
  function roots(z) {
    var r = [[0.4, 0.9], mul([0.4, 0.9], [0.4, 0.9]), mul(mul([0.4, 0.9], [0.4, 0.9]), [0.4, 0.9])];
    r = r.map(function (v) { return scale(v, 2); });
    for (var it = 0; it < 200; it++) {
      var moved = 0;
      for (var i = 0; i < 3; i++) {
        var den = [1, 0];
        for (var j = 0; j < 3; j++) if (j !== i) den = mul(den, sub(r[i], r[j]));
        var d = div(f(r[i], z), den);
        r[i] = sub(r[i], d);
        moved = Math.max(moved, abs(d));
      }
      if (moved < 1e-15) break;
    }
    return r.map(function (v) { return newton(v, z, 4); });
  }

  // Reversion of s = p1 u + p2 u^2 + u^3: at order k the only unknown is p1 b_k.
  function germ(c, w0) {
    var p1 = scale(sub(mul(w0, w0), [1, 0]), 3), p2 = scale(w0, 3);
    var b = [[0, 0]], u2 = [[0, 0], [0, 0]], u3 = [[0, 0], [0, 0], [0, 0]], k, i;
    for (k = 1; k < N; k++) {
      var s2 = [0, 0], s3 = [0, 0];
      for (i = 1; i < k; i++) s2 = add(s2, mul(b[i], b[k - i]));
      u2[k] = s2;
      for (i = 1; i < k - 1; i++) s3 = add(s3, mul(b[i], u2[k - i]));
      u3[k] = s3;
      var rhs = sub(k === 1 ? [1, 0] : [0, 0], add(mul(p2, s2), s3));
      b[k] = div(rhs, p1);
    }
    b[0] = w0;
    return { c: c, a: b };
  }

  function evaluate(g, z) {
    var h = sub(z, g.c), s = [0, 0], p = [1, 0];
    for (var n = 0; n < g.a.length; n++) { s = add(s, mul(g.a[n], p)); p = mul(p, h); }
    return s;
  }

  // Follow the root w0 from c straight towards p with small Newton steps, stopping
  // short of p; the germ is singular at p when it arrives at the double root there.
  function arrives(c, w0, p) {
    // Steps shrink quadratically towards p, where the two merging roots close up
    // like the square root of the distance; the last stop is 1/n^2 of the way short.
    var w = w0, n = 400, wd = [-p[0] / 2, 0];
    for (var i = 1; i < n; i++) w = newton(w, add(c, scale(sub(p, c), 1 - Math.pow(1 - i / n, 2))), 12);
    return abs(sub(w, wd)) < 0.1;
  }
  function trueRadius(c, w0) {
    var best = { R: Infinity, at: -1 };
    BRANCH.forEach(function (p, i) {
      var d = abs(sub(p, c));
      if (d < best.R && arrives(c, w0, p)) best = { R: d, at: i };
    });
    return best;
  }

  // Ordinary least squares on (1, -k, log k) against log|a_k|.
  function fitRadius(g, k0) {
    k0 = k0 || 16;
    var X = [], y = [], k;
    for (k = k0; k < g.a.length; k++) {
      var m = abs(g.a[k]);
      if (m > 0) { X.push([1, -k, Math.log(k)]); y.push(Math.log(m)); }
    }
    var A = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], r = [0, 0, 0], i, j;
    X.forEach(function (x, n) { for (i = 0; i < 3; i++) { r[i] += x[i] * y[n]; for (j = 0; j < 3; j++) A[i][j] += x[i] * x[j]; } });
    for (i = 0; i < 3; i++) {
      for (j = i + 1; j < 3; j++) {
        var q = A[j][i] / A[i][i];
        for (k = i; k < 3; k++) A[j][k] -= q * A[i][k];
        r[j] -= q * r[i];
      }
    }
    var s = [0, 0, 0];
    for (i = 2; i >= 0; i--) {
      var v = r[i];
      for (j = i + 1; j < 3; j++) v -= A[i][j] * s[j];
      s[i] = v / A[i][i];
    }
    return { R: Math.exp(s[1]), gamma: s[2], A: s[0] };
  }

  function loopPath(letter, n) {
    var out = [], i;
    for (i = 1; i <= n; i++) {
      var t = TAU * i / n;
      if (letter === 'a' || letter === 'A') out.push(add([-2, 0], polar(2, letter === 'a' ? t : -t)));
      else out.push(add([2, 0], polar(2, Math.PI + (letter === 'b' ? t : -t))));
    }
    return out;
  }

  function base() { return [[Math.sqrt(3), 0], [0, 0], [-Math.sqrt(3), 0]]; }

  function continueWord(word, n) {
    n = n || 96;
    var centres = [[0, 0]], letters = String(word || '').split('');
    letters.forEach(function (l) { centres = centres.concat(loopPath(l, n)); });
    var start = base(), strands = start.map(function (w0) {
      var g = germ([0, 0], w0), vals = [w0];
      for (var i = 1; i < centres.length; i++) { g = germ(centres[i], evaluate(g, centres[i])); vals.push(g.a[0]); }
      return vals;
    });
    var perm = strands.map(function (s) {
      var end = s[s.length - 1], best = 0;
      start.forEach(function (w, j) { if (abs(sub(w, end)) < abs(sub(start[best], end))) best = j; });
      return best;
    });
    var winding = BRANCH.map(function (p) {
      var tot = 0;
      for (var i = 1; i < centres.length; i++) {
        var a = sub(centres[i - 1], p), b = sub(centres[i], p);
        tot += Math.atan2(a[0] * b[1] - a[1] * b[0], a[0] * b[0] + a[1] * b[1]);
      }
      return Math.round(tot / TAU) + 0;
    });
    return { centres: centres, strands: strands, perm: perm, winding: winding };
  }

  // perm of the word uv is perm(v) after perm(u).
  function compose(p, q) { return p.map(function (j) { return q[j]; }); }
  function permGroup(gens) {
    var seen = {}, queue = [[0, 1, 2]];
    seen['0,1,2'] = true;
    while (queue.length) {
      var p = queue.shift();
      gens.forEach(function (g) { var q = compose(p, g), k = q.join(); if (!seen[k]) { seen[k] = true; queue.push(q); } });
    }
    return Object.keys(seen).length;
  }

  function runChecks() {
    var out = [];
    function check(name, ok, detail) { out.push({ name: name, ok: !!ok, detail: detail || '' }); }
    var seed = 7;
    function rand() { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; }

    var worst = 0;
    for (var i = 0; i < 20; i++) {
      var z = [6 * rand() - 3, 4 * rand() - 2];
      roots(z).forEach(function (w) { worst = Math.max(worst, abs(f(w, z))); });
    }
    check('roots of w^3 - 3w = z', worst < 1e-12, 'largest residual ' + worst.toExponential(1) + ' over 20 points');

    // Reverted coefficients against the Cauchy integral round a circle of radius
    // rho, with w on the circle found by Newton from the germ's value (no series).
    var c = [-1, 0.5], M = 256, errC = 0;
    roots(c).forEach(function (w0) {
      var g = germ(c, w0), rho = 0.5 * trueRadius(c, w0).R, w = w0, vals = [], j, k;
      // walk out to the circle along the real direction, then round it
      for (j = 1; j <= 40; j++) w = newton(w, add(c, [rho * j / 40, 0]), 20);
      for (j = 0; j < M; j++) { w = newton(w, add(c, polar(rho, TAU * j / M)), 20); vals.push(w); }
      for (k = 1; k < 12; k++) {
        var s = [0, 0];
        for (j = 0; j < M; j++) s = add(s, mul(vals[j], polar(1, -TAU * j * k / M)));
        var ck = scale(s, 1 / M);
        errC = Math.max(errC, abs(sub(scale(g.a[k], Math.pow(rho, k)), ck)));
      }
    });
    check('reverted series matches the Cauchy integral of the Newton-tracked root', errC < 1e-10,
      'c = -1 + 0.5i, all three germs, a_1..a_11 scaled by rho^k, largest difference ' + errC.toExponential(1));

    var dflt = roots(c).map(function (w0) {
      var t = trueRadius(c, w0), fit = fitRadius(germ(c, w0), 12);
      return { w: w0, R: t.R, at: t.at, fit: fit.R, gamma: fit.gamma };
    });
    check('default point -1 + 0.5i: two germs reach -2 (radius 1.118), one reaches +2 (3.041)',
      dflt.filter(function (d) { return d.at === 0 && Math.abs(d.R - Math.hypot(1, 0.5)) < 1e-12; }).length === 2 &&
      dflt.filter(function (d) { return d.at === 1 && Math.abs(d.R - Math.hypot(3, 0.5)) < 1e-12; }).length === 1,
      dflt.map(function (d) { return d.R.toFixed(3) + ' at ' + (d.at ? '+2' : '-2'); }).join(', '));
    check('default point: radius from coefficients within 0.1%, exponent within 0.1 of -3/2',
      dflt.every(function (d) { return Math.abs(d.fit / d.R - 1) < 1e-3 && Math.abs(d.gamma + 1.5) < 0.1; }),
      dflt.map(function (d) { return d.fit.toFixed(4) + ' (gamma ' + d.gamma.toFixed(2) + ')'; }).join(', '));

    var w1 = 0, n1 = 0, wAll = 0;
    for (var x = -3.5; x <= 3.5001; x += 0.25) for (var y = -2.5; y <= 2.5001; y += 0.25) {
      var cc = [x, y], d0 = abs(sub(cc, BRANCH[0])), d1 = abs(sub(cc, BRANCH[1]));
      if (Math.min(d0, d1) < 0.15) continue;
      roots(cc).forEach(function (w0) {
        var e = Math.abs(fitRadius(germ(cc, w0), 12).R / trueRadius(cc, w0).R - 1);
        wAll = Math.max(wAll, e);
        if (Math.max(d0, d1) > 1.1 * Math.min(d0, d1)) { w1 = Math.max(w1, e); n1++; }
      });
    }
    check('fit within 1% wherever one branch point is 10% nearer than the other; within 10% anywhere',
      w1 < 0.01 && wAll < 0.1, n1 + ' germs on a 0.25 grid, worst ' + (100 * w1).toFixed(2) + '%; all germs worst ' + (100 * wAll).toFixed(1) + '%');

    var P = {};
    ['a', 'b', 'A', 'B', 'ab', 'ba', 'abAB', 'aa', 'ababab'].forEach(function (wd) { P[wd] = continueWord(wd, 96); });
    var same = function (p, q) { return p.join() === q.join(); };
    check('round -2 swaps the germs sqrt 3 and 0; round +2 swaps 0 and -sqrt 3',
      same(P.a.perm, [1, 0, 2]) && same(P.b.perm, [0, 2, 1]) && same(P.A.perm, [1, 0, 2]) && same(P.B.perm, [0, 2, 1]),
      'a ' + P.a.perm + ', b ' + P.b.perm);
    check('ab and ba are the two different 3-cycles; (ab)^3 and aa return every germ',
      same(P.ab.perm, [2, 0, 1]) && same(P.ba.perm, [1, 2, 0]) && same(P.ababab.perm, [0, 1, 2]) && same(P.aa.perm, [0, 1, 2]),
      'ab ' + P.ab.perm + ', ba ' + P.ba.perm);
    check('the commutator a b a^-1 b^-1 winds 0 times round each branch point and still permutes the germs',
      P.abAB.winding[0] === 0 && P.abAB.winding[1] === 0 && same(P.abAB.perm, [1, 2, 0]),
      'winding ' + P.abAB.winding + ', perm ' + P.abAB.perm);
    var okc = true, res = 0;
    for (i = 0; i < 20; i++) {
      var word = '', p = [0, 1, 2];
      for (var l = 0; l < 6; l++) { var ch = 'abAB'[Math.floor(4 * rand())]; word += ch; p = compose(p, P[ch].perm); }
      var r = continueWord(word, 64);
      if (!same(r.perm, p)) okc = false;
      r.strands.forEach(function (s) { s.forEach(function (w, j) { res = Math.max(res, abs(f(w, r.centres[j]))); }); });
    }
    check('continuing along a word gives the product of its letters\' permutations; every value is a root',
      okc && res < 1e-10, '20 random words of 6 letters, 64 steps per loop, largest residual ' + res.toExponential(1));
    check('the loops round -2 and +2 generate all 6 permutations of the three germs', permGroup([P.a.perm, P.b.perm]) === 6, '');
    return out;
  }

  var api = { N: N, BRANCH: BRANCH, roots: roots, germ: germ, evaluate: evaluate, trueRadius: trueRadius,
    fitRadius: fitRadius, loopPath: loopPath, base: base, continueWord: continueWord, runChecks: runChecks,
    abs: abs, sub: sub, add: add, mul: mul, polar: polar };
  global.SH07 = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : this);
