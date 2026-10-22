// 09-modular-curves.js: the computations behind the figures of Part 9, and the point counts
// that Part 10 reuses. Attaches MF09 (and module.exports when present). Needs no other library.
//
//   MF09.cosets(N)              the right cosets of Gamma0(N) in SL2(Z), as points (c : d) of
//                               P^1(Z/N); each has a canonical key and a representative matrix
//   MF09.structure(N)           index, cusp classes (orbits of T, with widths), nu2 (cosets fixed
//                               by S), nu3 (fixed by ST) and the genus terms 1 + mu/12 - nu2/4
//                               - nu3/3 - c/2, all from the coset action alone
//   MF09.domain(N)              mu tiles gamma F, one per coset, grown outward from F by taking
//                               the largest neighbouring tile with a new coset each time; each
//                               tile carries its matrix, its cusp a/c and its cusp class
//   MF09.etaProduct11(M)        exact q-expansion of eta(tau)^2 eta(11 tau)^2 up to q^M
//   MF09.countPoints(ai, p)     #E(F_p) for y^2 + a1 xy + a3 y = x^3 + a2 x^2 + a4 x + a6,
//                               counting the point at infinity and any singular point
//   MF09.apList(ai, P)          a_p = p + 1 - #E(F_p) for each p in P
//   MF09.anList(ai, N, M)       a_1..a_M of L(E, s) from the a_p, with bad primes p | N
//   MF09.criticalLine(an, N, eps, ts)  Z(t) = +-|L(1 + it)| with the sign of Lambda(1 + it)
//                               (divided by i when eps = -1), from the Mellin integral
//   MF09.zeros(ts, Z)           sign changes of Z, refined by linear interpolation
//   MF09.runChecks()            [{name, ok, detail}]
(function (global) {
  'use strict';

  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a; }
  function mod(a, n) { return ((a % n) + n) % n; }

  function primesTo(n) {
    var s = new Uint8Array(n + 1), out = [];
    for (var i = 2; i <= n; i++) {
      if (s[i]) continue;
      out.push(i);
      for (var j = i * i; j <= n; j += i) s[j] = 1;
    }
    return out;
  }

  // ─────────────────────────────────────────── cosets of Gamma0(N) ──
  // Gamma0(N) g = Gamma0(N) g' exactly when the bottom rows (c, d) and (c', d') agree in
  // P^1(Z/N), that is up to a unit of Z/N. The key is the smallest (u c mod N, u d mod N).

  function units(N) { var u = []; for (var k = 1; k <= N; k++) if (gcd(k, N) === 1) u.push(k % N); return u; }

  function keyer(N) {
    var U = units(N);
    return function (c, d) {
      c = mod(c, N); d = mod(d, N);
      var best = Infinity;
      for (var i = 0; i < U.length; i++) {
        var k = mod(U[i] * c, N) * N + mod(U[i] * d, N);
        if (k < best) best = k;
      }
      return best;
    };
  }

  // A matrix in SL2(Z) with bottom row congruent to (c, d) mod N.
  function lift(c, d, N) {
    for (var t = 0; t < 200; t++) {
      var cc = c, dd = d + t * N;
      if (cc === 0 && dd === 0) continue;
      if (gcd(cc, dd) !== 1) continue;
      // a dd - b cc = 1
      var e = egcd(dd, -cc);
      return [[e[1], e[2]], [cc, dd]];
    }
    return null;
  }
  function egcd(a, b) {
    // returns [g, x, y] with a x - b y ... standard: a x + b y = g, made to g = 1
    var r0 = a, r1 = b, s0 = 1, s1 = 0, t0 = 0, t1 = 1;
    while (r1 !== 0) {
      var q = Math.floor(r0 / r1);
      var r2 = r0 - q * r1; r0 = r1; r1 = r2;
      var s2 = s0 - q * s1; s0 = s1; s1 = s2;
      var t2 = t0 - q * t1; t0 = t1; t1 = t2;
    }
    if (r0 < 0) { r0 = -r0; s0 = -s0; t0 = -t0; }
    // a s0 + b t0 = 1 with a = dd, b = -cc: dd s0 - cc t0 = 1, so the top row is (s0, t0)
    return [r0, s0, t0];
  }

  function cosets(N) {
    var key = keyer(N), seen = {}, list = [];
    for (var c = 0; c < N || (N === 1 && c === 0); c++) {
      for (var d = 0; d < N || (N === 1 && d === 0); d++) {
        if (N > 1 && gcd(gcd(c, d), N) !== 1) continue;
        var k = key(c, d);
        if (seen[k] !== undefined) continue;
        seen[k] = list.length;
        list.push({ c: c, d: d, key: k, mat: lift(c, d, N) });
        if (N === 1) break;
      }
      if (N === 1) break;
    }
    return { list: list, index: seen, key: key };
  }

  // Right action of a 2x2 matrix on a bottom row.
  function act(row, m) { return [row[0] * m[0][0] + row[1] * m[1][0], row[0] * m[0][1] + row[1] * m[1][1]]; }
  var T = [[1, 1], [0, 1]], S = [[0, -1], [1, 0]], ST = [[0, -1], [1, 1]];

  function structure(N) {
    var C = cosets(N), L = C.list, mu = L.length;
    var cls = new Array(mu).fill(-1), classes = [];
    for (var i = 0; i < mu; i++) {
      if (cls[i] >= 0) continue;
      var id = classes.length, members = [], row = [L[i].c, L[i].d], j = i;
      while (cls[j] < 0) {
        cls[j] = id; members.push(j);
        row = act(row, T);
        j = C.index[C.key(row[0], row[1])];
      }
      classes.push({ id: id, width: members.length, members: members });
    }
    var nu2 = 0, nu3 = 0, fix2 = [], fix3 = [];
    for (i = 0; i < mu; i++) {
      var r = [L[i].c, L[i].d];
      var s = act(r, S), st = act(r, ST);
      if (C.key(s[0], s[1]) === L[i].key) { nu2++; fix2.push(i); }
      if (C.key(st[0], st[1]) === L[i].key) { nu3++; fix3.push(i); }
    }
    var c = classes.length;
    var terms = { one: 1, mu: mu / 12, nu2: -nu2 / 4, nu3: -nu3 / 3, cusps: -c / 2 };
    var g = 1 + mu / 12 - nu2 / 4 - nu3 / 3 - c / 2;
    return {
      N: N, mu: mu, cusps: c, nu2: nu2, nu3: nu3, genus: Math.round(g), genusExact: g,
      widths: classes.map(function (k) { return k.width; }), cosetClass: cls,
      fix2: fix2, fix3: fix3, terms: terms, cosets: C
    };
  }

  // ─────────────────────────────────────────── a fundamental domain ──

  function mmul(a, b) {
    return [[a[0][0] * b[0][0] + a[0][1] * b[1][0], a[0][0] * b[0][1] + a[0][1] * b[1][1]],
            [a[1][0] * b[0][0] + a[1][1] * b[1][0], a[1][0] * b[0][1] + a[1][1] * b[1][1]]];
  }
  // gamma applied to x + iy
  function apply(m, x, y) {
    var a = m[0][0], b = m[0][1], c = m[1][0], d = m[1][1];
    var nr = a * x + b, ni = a * y, dr = c * x + d, di = c * y, den = dr * dr + di * di;
    return [(nr * dr + ni * di) / den, (ni * dr - nr * di) / den];
  }
  var R3 = Math.sqrt(3) / 2;

  function tileInfo(m, N, st, key) {
    var a = m[0][0], c = m[1][0];
    var v1 = apply(m, -0.5, R3), v2 = apply(m, 0.5, R3), mid = apply(m, 0, 1), cen = apply(m, 0, 1.6);
    var k = key(m[1][0], m[1][1]), ci = st.cosets.index[k];
    var cusp = c === 0 ? null : [a / gcd(a, c) * (c < 0 ? -1 : 1), Math.abs(c) / gcd(a, c)];
    return {
      mat: m, key: k, coset: ci, cls: st.cosetClass[ci],
      v1: v1, v2: v2, i: mid, center: cen, cusp: cusp, // cusp = [num, den] or null for infinity
      elliptic2: st.fix2.indexOf(ci) >= 0, elliptic3: st.fix3.indexOf(ci) >= 0
    };
  }

  function domain(N) {
    var st = structure(N), key = st.cosets.key;
    var taken = {}, tiles = [], frontier = [];
    function push(m) { frontier.push({ m: m, h: apply(m, 0, 1.6)[1], x: apply(m, 0, 1.6)[0] }); }
    var I = [[1, 0], [0, 1]], Ti = [[1, -1], [0, 1]];
    push(I);
    var strip = 0.5 + 1e-9, guard = 0;
    while (tiles.length < st.mu && guard++ < 20000) {
      var best = -1;
      for (var i = 0; i < frontier.length; i++) {
        var f = frontier[i];
        if (Math.abs(f.x) > strip) continue;
        if (taken[key(f.m[1][0], f.m[1][1])]) continue;
        if (best < 0 || f.h > frontier[best].h) best = i;
      }
      if (best < 0) { strip += 0.5; continue; }
      var pick = frontier.splice(best, 1)[0];
      taken[key(pick.m[1][0], pick.m[1][1])] = true;
      tiles.push(tileInfo(pick.m, N, st, key));
      push(mmul(pick.m, S)); push(mmul(pick.m, T)); push(mmul(pick.m, Ti));
    }
    return { structure: st, tiles: tiles };
  }

  // ─────────────────────────────────────────── level 11 ──

  function etaProduct11(M) {
    // q * prod (1 - q^n)^2 (1 - q^{11n})^2, coefficients of q^1..q^M (index 0 unused)
    var a = new Array(M).fill(0); a[0] = 1; // series in q, offset by the leading q
    function times(step) {
      for (var n = step; n < M; n += step) {
        for (var r = 0; r < 2; r++) for (var i = M - 1; i >= n; i--) a[i] -= a[i - n];
      }
    }
    times(1); times(11);
    var out = [0];
    for (var n = 1; n <= M; n++) out.push(a[n - 1]);
    return out;
  }

  // ─────────────────────────────────────────── point counts ──

  var sqBuf = null;
  function countPoints(ai, p) {
    var a1 = ai[0], a2 = ai[1], a3 = ai[2], a4 = ai[3], a6 = ai[4], x, y, c;
    if (p === 2) {
      c = 1;
      for (x = 0; x < 2; x++) for (y = 0; y < 2; y++) {
        if (mod(y * y + a1 * x * y + a3 * y - (x * x * x + a2 * x * x + a4 * x + a6), 2) === 0) c++;
      }
      return c;
    }
    // Odd p: (2y + a1 x + a3)^2 = 4x^3 + b2 x^2 + 2 b4 x + b6, a bijection on F_p^2.
    if (!sqBuf || sqBuf.length < p) sqBuf = new Int8Array(Math.max(p, 1024) * 2);
    var sq = sqBuf;
    sq.fill(-1, 0, p); sq[0] = 0;
    var s = 0;
    for (y = 1; 2 * y <= p; y++) { s += 2 * y - 1; s %= p; sq[s] = 1; }
    var b2 = a1 * a1 + 4 * a2, b4 = a1 * a3 + 2 * a4, b6 = a3 * a3 + 4 * a6;
    function f(t) { return mod(mod(mod(4 * t + b2, p) * t + 2 * b4, p) * t + b6, p); }
    var f0 = f(0), d1 = mod(f(1) - f(0), p), d2 = mod(f(2) - 2 * f(1) + f(0), p), d3 = 24 % p;
    c = 1;
    for (x = 0; x < p; x++) {
      c += 1 + sq[f0];
      f0 += d1; if (f0 >= p) f0 -= p;
      d1 += d2; if (d1 >= p) d1 -= p;
      d2 += d3; if (d2 >= p) d2 -= p;
    }
    return c;
  }
  function apList(ai, P) { return P.map(function (p) { return p + 1 - countPoints(ai, p); }); }

  function anList(ai, N, M) {
    var P = primesTo(M), ap = {}, an = new Array(M + 1).fill(0);
    P.forEach(function (p) { ap[p] = p + 1 - countPoints(ai, p); });
    an[1] = 1;
    for (var n = 2; n <= M; n++) {
      var m = n, p = 0;
      for (var i = 0; i < P.length; i++) if (m % P[i] === 0) { p = P[i]; break; }
      var k = 1; while (m % p === 0) { m /= p; k *= p; }
      var apk;
      if (N % p === 0) apk = Math.pow(ap[p], Math.round(Math.log(k) / Math.log(p)));
      else {
        var prev = 1, cur = ap[p];
        for (var q = p; q < k; q *= p) { var nx = ap[p] * cur - p * prev; prev = cur; cur = nx; }
        apk = cur;
      }
      an[n] = apk * an[m];
    }
    return an;
  }

  // ─────────────────────────────────────────── L on the critical line ──
  // Lambda(s) = (sqrt N / 2 pi)^s Gamma(s) L(s) = int_1^inf g(u) (u^{s-1} + eps u^{1-s}) du,
  // g(u) = sum a_n exp(-2 pi n u / sqrt N). At s = 1 + it, with u = e^v, this is
  // 2 int_0^V g(e^v) e^v cos(t v) dv (eps = +1) or 2i int ... sin(t v) dv (eps = -1).
  var GL = (function () { // 16-point Gauss-Legendre nodes and weights on [-1, 1]
    var n = 16, x = [], w = [];
    for (var i = 1; i <= n; i++) {
      var z = Math.cos(Math.PI * (i - 0.25) / (n + 0.5)), pp;
      for (var it = 0; it < 100; it++) {
        var p1 = 1, p2 = 0;
        for (var j = 1; j <= n; j++) { var p3 = p2; p2 = p1; p1 = ((2 * j - 1) * z * p2 - (j - 1) * p3) / j; }
        pp = n * (z * p1 - p2) / (z * z - 1);
        var dz = p1 / pp; z -= dz;
        if (Math.abs(dz) < 1e-16) break;
      }
      x.push(z); w.push(2 / ((1 - z * z) * pp * pp));
    }
    return { x: x, w: w };
  })();

  function criticalLine(an, N, eps, ts) {
    var rN = Math.sqrt(N), k = 2 * Math.PI / rN;
    var V = Math.log(45 / k), panels = Math.ceil(V / 0.05), h = V / panels;
    var vs = [], ws = [], gs = [];
    for (var pI = 0; pI < panels; pI++) {
      for (var j = 0; j < GL.x.length; j++) {
        var v = (pI + 0.5) * h + 0.5 * h * GL.x[j], u = Math.exp(v), g = 0;
        for (var n = 1; n < an.length; n++) {
          var e = k * n * u; if (e > 50) break;
          if (an[n]) g += an[n] * Math.exp(-e);
        }
        vs.push(v); ws.push(0.5 * h * GL.w[j]); gs.push(g * u);
      }
    }
    return ts.map(function (t) {
      var acc = 0;
      for (var i = 0; i < vs.length; i++) acc += ws[i] * gs[i] * (eps > 0 ? Math.cos(t * vs[i]) : Math.sin(t * vs[i]));
      var lam = 2 * acc;
      var absGamma = t === 0 ? 1 : Math.sqrt(Math.PI * t / Math.sinh(Math.PI * t));
      return lam * k / absGamma; // |(sqrt N/2pi)^{1+it}| = 1/k
    });
  }

  function zeros(ts, Z) {
    var out = [];
    for (var i = 1; i < ts.length; i++) {
      if (Z[i - 1] === 0 && i > 1) continue;
      if ((Z[i - 1] < 0) !== (Z[i] < 0) && ts[i - 1] > 0) {
        out.push(ts[i - 1] + (ts[i] - ts[i - 1]) * Z[i - 1] / (Z[i - 1] - Z[i]));
      }
    }
    return out;
  }

  // Refine one zero by bisection on a fresh evaluation.
  function refineZero(an, N, eps, lo, hi) {
    var flo = criticalLine(an, N, eps, [lo])[0];
    for (var it = 0; it < 40; it++) {
      var mid = 0.5 * (lo + hi), fm = criticalLine(an, N, eps, [mid])[0];
      if ((fm < 0) === (flo < 0)) { lo = mid; flo = fm; } else hi = mid;
    }
    return 0.5 * (lo + hi);
  }

  // ─────────────────────────────────────────── curves used on the pages ──
  // a-invariants from LMFDB; ranks and conductors cited in the ledger.
  var CURVES = {
    '11a1': { ai: [0, -1, 1, -10, -20], N: 11, eps: 1, rank: 0, eq: 'y² + y = x³ − x² − 10x − 20' },
    '11a2': { ai: [0, -1, 1, -7820, -263580], N: 11, eps: 1, rank: 0, eq: 'y\u00b2 + y = x\u00b3 \u2212 x\u00b2 \u2212 7820x \u2212 263580' },
    '11a3': { ai: [0, -1, 1, 0, 0], N: 11, eps: 1, rank: 0, eq: 'y\u00b2 + y = x\u00b3 \u2212 x\u00b2' },
    '37a1': { ai: [0, 0, 1, -1, 0], N: 37, eps: -1, rank: 1, eq: 'y² + y = x³ − x' },
    '37b1': { ai: [0, 1, 1, -23, -50], N: 37, eps: 1, rank: 0, eq: 'y² + y = x³ + x² − 23x − 50' },
    '389a1': { ai: [0, 1, 1, -2, 0], N: 389, eps: 1, rank: 2, eq: 'y² + y = x³ + x² − 2x' },
    '5077a1': { ai: [0, 0, 1, -7, 6], N: 5077, eps: -1, rank: 3, eq: 'y² + y = x³ − 7x + 6' },
    '32a2': { ai: [0, 0, 0, -1, 0], N: 32, eps: 1, rank: 0, eq: 'y² = x³ − x' }
  };
  // First zeros on the critical line (imaginary parts), as printed by LMFDB.
  var LMFDB_ZEROS = {
    '11a1': [6.36261389, 8.60353962, 10.03550910, 11.45125861, 13.56863906],
    '37a1': [5.00317001, 6.87039122, 8.01433081, 9.93309835, 10.77513816, 11.75732472, 12.95838641],
    '37b1': [3.50910294, 5.44973416, 7.59911177, 9.03234585, 9.81996682, 11.79612240, 13.04504337, 14.26876171, 14.80595468]
  };
  var LMFDB_L1 = { '11a1': 0.2538418608, '37b1': 0.7256810619 };

  function brute(ai, p) {
    var c = 1;
    for (var x = 0; x < p; x++) for (var y = 0; y < p; y++) {
      if (mod(y * y + ai[0] * x * y + ai[2] * y - (x * x * x + ai[1] * x * x + ai[3] * x + ai[4]), p) === 0) c++;
    }
    return c;
  }

  function runChecks() {
    var out = [];
    function check(name, ok, detail) { out.push({ name: name, ok: !!ok, detail: detail || '' }); }
    // Coset counts against the closed formulas (index, cusps, nu2, nu3, genus) for N <= 100.
    var bad = [];
    for (var N = 1; N <= 100; N++) {
      var st = structure(N), idx = N, n = N, cus = 0, v2 = 0, v3 = 0;
      for (var p = 2; p <= n; p++) if (n % p === 0) { idx *= (1 + 1 / p); while (n % p === 0) n /= p; }
      for (var d = 1; d <= N; d++) if (N % d === 0) { var g = gcd(d, N / d), ph = 0; for (var k = 1; k <= g; k++) if (gcd(k, g) === 1) ph++; cus += ph; }
      for (var x = 0; x < N; x++) { if ((x * x + 1) % N === 0) v2++; if ((x * x + x + 1) % N === 0) v3++; }
      if (N === 1) { v2 = 1; v3 = 1; }
      if (st.mu !== Math.round(idx) || st.cusps !== cus || st.nu2 !== v2 || st.nu3 !== v3 ||
          Math.abs(st.genusExact - st.genus) > 1e-9) bad.push(N);
      var sumW = st.widths.reduce(function (s, w) { return s + w; }, 0);
      if (sumW !== st.mu) bad.push('w' + N);
    }
    check('coset action gives index, cusps, nu2, nu3 and an integral genus, N = 1..100', bad.length === 0, bad.join(','));
    // OEIS A001617 (genus of X0(N)), N = 1..50.
    var A001617 = [0,0,0,0,0,0,0,0,0,0,1,0,0,1,1,0,1,0,1,1,1,2,2,1,0,2,1,2,2,3,2,1,3,3,3,1,2,4,3,3,3,5,3,4,3,5,4,3,1,2];
    var gs = []; for (N = 1; N <= 50; N++) gs.push(structure(N).genus);
    check('genus N = 1..50 matches OEIS A001617', gs.join() === A001617.join());
    // first levels of genus 1, 2, 3
    var first = {}; gs.forEach(function (g, i) { if (first[g] === undefined) first[g] = i + 1; });
    check('first genus 1, 2, 3 at N = 11, 22, 30', first[1] === 11 && first[2] === 22 && first[3] === 30, JSON.stringify(first));
    // domain: one tile per coset, every tile in the strip, a cusp count per class
    var dbad = [];
    for (N = 1; N <= 40; N++) {
      var D = domain(N), keys = {};
      D.tiles.forEach(function (t) { keys[t.key] = 1; });
      if (D.tiles.length !== D.structure.mu || Object.keys(keys).length !== D.structure.mu) dbad.push(N);
      var e2 = D.tiles.filter(function (t) { return t.elliptic2; }).length, e3 = D.tiles.filter(function (t) { return t.elliptic3; }).length;
      if (e2 !== D.structure.nu2 || e3 !== D.structure.nu3) dbad.push('e' + N);
      if (D.tiles.some(function (t) { return Math.abs(t.center[0]) > 0.5 + 1e-9; })) dbad.push('s' + N);
    }
    check('domain: mu distinct cosets, nu2 and nu3 marks, inside |Re| <= 1/2, N = 1..40', dbad.length === 0, dbad.join(','));
    var s11 = structure(11), s30 = structure(30);
    check('Gamma0(11): index 12, 2 cusps of widths 1 and 11, nu2 = nu3 = 0',
      s11.mu === 12 && s11.cusps === 2 && s11.widths.slice().sort(function (a, b) { return a - b; }).join() === '1,11' && s11.nu2 === 0 && s11.nu3 === 0);
    check('Gamma0(30): index 72, 8 cusps, genus 3', s30.mu === 72 && s30.cusps === 8 && s30.genus === 3);
    // eta product against LMFDB 11.2.a.a and against point counts on 11a1
    var e = etaProduct11(200);
    var lm = [1, -2, -1, 2, 1, 2, -2, 0, -2, -2, 1, -2, 4, 4, -1, -4, -2, 4];
    check('eta(t)^2 eta(11t)^2 = q - 2q^2 - q^3 + ... (LMFDB 11.2.a.a to q^18)', e.slice(1, 19).join() === lm.join());
    var P = primesTo(200), mism = [];
    P.forEach(function (p) { if (p !== 11 && e[p] !== p + 1 - countPoints(CURVES['11a1'].ai, p)) mism.push(p); });
    check('a(p) of the eta product = p + 1 - #E(F_p) on 11a1 for p <= 200, p != 11', mism.length === 0, mism.join(','));
    ['11a2', '11a3'].forEach(function (k) {
      var mis = P.filter(function (p) { return e[p] !== p + 1 - countPoints(CURVES[k].ai, p); });
      check('isogenous ' + k + ' has the same a(p) as the eta product for every p <= 200', mis.length === 0, mis.join(','));
    });
    var miss37 = P.filter(function (p) { return e[p] !== p + 1 - countPoints(CURVES['37a1'].ai, p); });
    check('37a1 disagrees with the eta product at 43 of the 46 primes <= 200 (agrees at 2, 19, 167)',
      miss37.length === 43, miss37.length + ' disagree');
    check('a(11) = 1 from the eta product and from the count on 11a1', e[11] === 1 && 12 - countPoints(CURVES['11a1'].ai, 11) === 1);
    var an11 = anList(CURVES['11a1'].ai, 11, 200), mm = [];
    for (var i = 1; i <= 200; i++) if (an11[i] !== e[i]) mm.push(i);
    check('a_n from point counts (multiplicative) = eta product, n <= 200', mm.length === 0, mm.slice(0, 5).join(','));
    // fast count against brute force
    var cb = [];
    Object.keys(CURVES).forEach(function (k) {
      [2, 3, 5, 7, 11, 13, 37, 41, 97].forEach(function (p) { if (countPoints(CURVES[k].ai, p) !== brute(CURVES[k].ai, p)) cb.push(k + '@' + p); });
    });
    check('fast point count = brute force for six curves, nine primes', cb.length === 0, cb.join(','));
    // q-expansions from LMFDB pages
    function head(k, M) { return anList(CURVES[k].ai, CURVES[k].N, M).slice(1); }
    check('37a1 a_n = LMFDB 37.a1 q-expansion to n = 18', head('37a1', 18).join() === '1,-2,-3,2,-2,6,-1,0,6,4,-5,-6,-2,2,6,-4,0,-12');
    check('37b1 a_n = LMFDB 37.2.a.b to n = 19', head('37b1', 19).join() === '1,0,1,-2,0,0,-1,0,-2,0,3,-2,-4,0,0,4,6,0,2');
    check('389a1 a_n = LMFDB 389.a1 to n = 19', head('389a1', 19).join() === '1,-2,-2,2,-3,4,-5,0,1,6,-4,-4,-3,10,6,-4,-6,-2,5');
    check('5077a1 a_n = LMFDB 5077.a1 to n = 19', head('5077a1', 19).join() === '1,-2,-3,2,-4,6,-4,0,6,8,-6,-6,-4,8,12,-4,-4,-12,-7');
    check('32a2 (y^2 = x^3 - x) a_n = LMFDB 32.a3 to n = 17', head('32a2', 17).join() === '1,0,0,0,-2,0,0,0,-3,0,0,0,6,0,0,0,2');
    // L-functions: L(1), the forced zero, and the first zeros against LMFDB
    ['11a1', '37b1'].forEach(function (k) {
      var C = CURVES[k], an = anList(C.ai, C.N, 400), L1 = criticalLine(an, C.N, C.eps, [0])[0];
      check(k + ': L(1) = ' + L1.toFixed(10) + ' against LMFDB ' + LMFDB_L1[k], Math.abs(L1 - LMFDB_L1[k]) < 1e-9);
    });
    var C37 = CURVES['37a1'], an37 = anList(C37.ai, 37, 400);
    check('37a1: Z(0) = 0 (eps = -1)', Math.abs(criticalLine(an37, 37, -1, [0])[0]) < 1e-15);
    ['11a1', '37a1', '37b1'].forEach(function (k) {
      var C = CURVES[k], an = anList(C.ai, C.N, 400), ts = [];
      for (var t = 0; t <= 15; t += 0.02) ts.push(t);
      var z = zeros(ts, criticalLine(an, C.N, C.eps, ts)), ref = LMFDB_ZEROS[k];
      var err = 0;
      ref.forEach(function (r, j) { err = Math.max(err, Math.abs((z[j] || 0) - r)); });
      check(k + ': first ' + ref.length + ' zeros within 0.01 of LMFDB (max err ' + err.toExponential(1) + ')', err < 0.01 && z.length >= ref.length);
      var r1 = refineZero(an, C.N, C.eps, ref[0] - 0.05, ref[0] + 0.05);
      check(k + ': first zero refined to ' + r1.toFixed(6) + ' against LMFDB ' + ref[0], Math.abs(r1 - ref[0]) < 1e-6);
    });
    return out;
  }

  var api = {
    gcd: gcd, primesTo: primesTo, cosets: cosets, structure: structure, domain: domain, apply: apply,
    etaProduct11: etaProduct11, countPoints: countPoints, apList: apList, anList: anList,
    criticalLine: criticalLine, zeros: zeros, refineZero: refineZero,
    CURVES: CURVES, LMFDB_ZEROS: LMFDB_ZEROS, LMFDB_L1: LMFDB_L1, runChecks: runChecks
  };
  global.MF09 = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : this);
