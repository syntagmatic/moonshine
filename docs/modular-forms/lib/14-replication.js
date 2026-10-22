// 14-replication.js: the Monster Lie algebra's roots and the twisted replication cascade
// of Part 14. Exact BigInt q-series throughout. Attaches MF14 (and module.exports).
//
//   MF14.c(n)               coefficient of q^n in J = j - 744 (c(-1) = 1, c(0) = 0), n <= 80
//   MF14.root(m, n)         the lattice point (m, n) of II_{1,1}: {norm: -2mn, mult: c(mn)
//                           (2 at the origin, the Cartan), positive, simple, real}
//   MF14.classes            {id: {hauptmodul, rep2, rep3, rep4}}: for 1A, 2A, 2B, 3A, 3B the
//                           Hauptmodul as a q-series formula and the classes of g^2, g^3, g^4
//   MF14.hauptmodul(id, N)  {1: a(1), ..., N: a(N)} from its eta-quotient formula
//   MF14.cascade(id, seeds, N)  run the replication formulas of orders 2 and 4 from
//                           seeds {1, 2, 3, 5}: {a, stop} where stop is the first index whose
//                           value would not be an integer (a is cut there), else null
//   MF14.order3(id, a, K)   first k <= K at which the order-3 replication identity fails
//                           for the series a, or null if it holds at q^1..q^K
//   MF14.runChecks()        [{name, ok, detail}]
(function (global) {
  'use strict';

  var NMAX = 80, L = NMAX + 3;

  // ── J = E4^3 / Delta - 744 ──
  var JQ = (function () {
    function sig3(n) { var s = 0n; for (var d = 1; d <= n; d++) if (n % d === 0) s += BigInt(d) ** 3n; return s; }
    function mul(a, b) { var r = new Array(L).fill(0n); for (var i = 0; i < L; i++) for (var j = 0; i + j < L; j++) r[i + j] += a[i] * b[j]; return r; }
    var e4 = [1n], n; for (n = 1; n < L; n++) e4.push(240n * sig3(n));
    var inv = new Array(L).fill(0n); inv[0] = 1n;   // prod (1 - q^n)^-24
    for (n = 1; n < L; n++) for (var t = 0; t < 24; t++) for (var m = n; m < L; m++) inv[m] += inv[m - n];
    return mul(mul(mul(e4, e4), e4), inv);           // index i holds the q^(i-1) coefficient of j
  })();
  function c(n) { if (n < -1 || n === 0 || n > NMAX) return 0n; return JQ[n + 1]; }

  function root(m, n) {
    var mn = m * n, mult = (m === 0 && n === 0) ? 2n : c(mn);
    var positive = m > 0 || (m === 0 && n > 0);
    return {
      m: m, n: n, norm: -2 * mn, mult: mult, isRoot: !(m === 0 && n === 0) && mult !== 0n,
      positive: positive, real: mn === -1, simple: m === 1 && (n === -1 || n >= 1)
    };
  }

  // ── Hauptmoduln from eta quotients ──
  // t_N = q^-1 prod (1 - q^n)^e / (1 - q^{Nn})^e = (eta(tau)/eta(N tau))^e
  function etaQuotient(N, e) {
    var s = new Array(L).fill(0n); s[0] = 1n;                // s[i] is the q^(i-1) coefficient
    for (var n = 1; n < L; n++) for (var t = 0; t < e; t++) {
      for (var m = L - 1; m >= n; m--) s[m] -= s[m - n];
      if (N * n < L) for (m = N * n; m < L; m++) s[m] += s[m - N * n];
    }
    return s;
  }
  function reciprocal(s) {                                    // 1/s = q * sum r[i] q^i
    var r = new Array(L).fill(0n); r[0] = 1n;
    for (var i = 1; i < L; i++) { var acc = 0n; for (var j = 1; j <= i; j++) acc += s[j] * r[i - j]; r[i] = -acc; }
    return r;
  }
  var CLASSES = {
    '1A': { label: 'J = j − 744', rep2: '1A', rep3: '1A', rep4: '1A' },
    '2A': { label: 't + 24 + 2¹²/t, t = (η(τ)/η(2τ))²⁴', N: 2, e: 24, K: 4096n, rep2: '1A', rep3: '2A', rep4: '1A' },
    '2B': { label: '(η(τ)/η(2τ))²⁴ + 24', N: 2, e: 24, K: 0n, rep2: '1A', rep3: '2B', rep4: '1A' },
    '3A': { label: 't + 12 + 3⁶/t, t = (η(τ)/η(3τ))¹²', N: 3, e: 12, K: 729n, rep2: '3A', rep3: '1A', rep4: '3A' },
    '3B': { label: '(η(τ)/η(3τ))¹² + 12', N: 3, e: 12, K: 0n, rep2: '3B', rep3: '1A', rep4: '3B' }
  };
  var hcache = {};
  function hauptmodul(id, N) {
    if (!hcache[id]) {
      var C = CLASSES[id], a = {}, n;
      if (id === '1A') for (n = 1; n <= NMAX; n++) a[n] = c(n);
      else {
        var t = etaQuotient(C.N, C.e), r = C.K ? reciprocal(t) : null;
        for (n = 1; n <= NMAX; n++) a[n] = t[n + 1] + (r ? C.K * r[n - 1] : 0n);
      }
      hcache[id] = a;
    }
    if (!N) return hcache[id];
    N = Math.min(N, NMAX);
    var out = {}; for (var k = 1; k <= N; k++) out[k] = hcache[id][k];
    return out;
  }

  // Coefficient of q^k in the Faber polynomial P_d(f), the polynomial in f that is q^-d + O(q).
  function faber(a, d, k) {
    var off = d, sz = off + k + d, i, j;
    var f = new Array(sz).fill(0n); f[off - 1] = 1n;
    for (i = 1; i + off < sz; i++) { if (a[i] === undefined) return null; f[i + off] = a[i]; }
    function mul(x, y) {
      var r = new Array(sz).fill(0n);
      for (i = 0; i < sz; i++) if (x[i]) for (j = 0; j < sz; j++) { var e = i + j - off; if (e >= 0 && e < sz) r[e] += x[i] * y[j]; }
      return r;
    }
    var pw = [null, f]; for (var p = 2; p <= d; p++) pw.push(mul(pw[p - 1], f));
    var P = pw[d].slice();
    for (var e = -(d - 1); e <= 0; e++) {
      var cf = P[e + off]; if (!cf) continue;
      if (e === 0) { P[off] -= cf; continue; }
      for (i = 0; i < sz; i++) P[i] -= cf * pw[-e][i];
    }
    return P[k + off];
  }

  // Replication of orders 2 and 4 (Norton; Borcherds 1992 sec. 9), with f^(a) = T_{g^a}:
  //   P2(f) = 2 sum a(2n) q^n + T_{g^2}(2 tau)
  //   P4(f) = 4 sum a(4n) q^n + 2 sum a_{g^2}(2n) q^{2n} + T_{g^4}(4 tau)
  // The q^n coefficient of the first gives a(2n) for n >= 2; the q^k coefficient of the second,
  // with the first at n = 2k, gives a(2k + 1) for k >= 3.
  function cascade(id, seeds, N) {
    var C = CLASSES[id], a = { 1: seeds[1], 2: seeds[2], 3: seeds[3], 5: seeds[5] };
    function rep(cls, n) { return cls === id ? a[n] : hauptmodul(cls)[n]; }
    for (var M = 4; M <= N; M++) {
      if (M === 5) continue;
      var s = 0n, i, x;
      if (M % 2 === 0) {
        var n = M / 2;
        for (i = 1; i < n; i++) s += a[i] * a[n - i];
        x = s - (n % 2 === 0 ? rep(C.rep2, n / 2) : 0n);
        if (x % 2n !== 0n) return { a: a, stop: M };
        a[M] = a[n + 1] + x / 2n;
      } else {
        var k = (M - 1) / 2;
        var r = faber(a, 4, k) - (k % 2 === 0 ? 2n * rep(C.rep2, k) : 0n) - (k % 4 === 0 ? rep(C.rep4, k / 4) : 0n);
        if (r % 4n !== 0n) return { a: a, stop: M };
        for (i = 1; i < 2 * k; i++) s += a[i] * a[2 * k - i];
        x = s - rep(C.rep2, k);
        if (x % 2n !== 0n) return { a: a, stop: M };
        a[M] = r / 4n - x / 2n;
      }
    }
    return { a: a, stop: null };
  }

  //   P3(f) = 3 sum a(3n) q^n + T_{g^3}(3 tau)
  function order3(id, a, K) {
    var C = CLASSES[id];
    for (var k = 1; k <= K; k++) {
      var lhs = faber(a, 3, k);
      if (lhs === null || a[3 * k] === undefined) return null;
      var rhs = 3n * a[3 * k] + (k % 3 === 0 ? (C.rep3 === id ? a[k / 3] : hauptmodul(C.rep3)[k / 3]) : 0n);
      if (lhs !== rhs) return k;
    }
    return null;
  }

  function runChecks() {
    var out = [];
    function check(name, ok, detail) { out.push({ name: name, ok: !!ok, detail: detail || '' }); }
    var A521 = [196884n, 21493760n, 864299970n, 20245856256n, 333202640600n];
    check('c(1..5) from E4^3/Delta match OEIS A000521', A521.every(function (v, i) { return c(i + 1) === v; }));
    // OEIS A007241 (2A), A007246 (2B), A007243 (3A), A007244 (3B), from q^1 on
    var OEIS = {
      '2A': '4372,96256,1240002,10698752,74428120,431529984,2206741887,10117578752,42616961892,166564106240,611800208702,2125795885056,7040425608760,22327393665024,68134255043715,200740384538624',
      '2B': '276,-2048,11202,-49152,184024,-614400,1881471,-5373952,14478180,-37122048,91231550,-216072192,495248952,-1102430208,2390434947,-5061476352,10487167336,-21301241856,42481784514,-83300614144',
      '3A': '783,8672,65367,371520,1741655,7161696,26567946,90521472,288078201,864924480,2469235686,6748494912,17746495281,45086909440,111066966315,266057139456,621284327856,1417338712800,3164665156308',
      '3B': '54,-76,-243,1188,-1384,-2916,11934,-11580,-21870,79704,-71022,-123444,421308,-352544,-581013,1885572,-1510236,-2388204,7469928,-5777672,-8852004,26869968,-20218587,-30177684,89408826'
    };
    Object.keys(OEIS).forEach(function (id) {
      var want = OEIS[id].split(',').map(BigInt), h = hauptmodul(id, want.length);
      check(id + ' Hauptmodul expansion matches OEIS (' + want.length + ' terms)',
        want.every(function (v, i) { return h[i + 1] === v; }));
    });
    var N = 40;
    Object.keys(CLASSES).forEach(function (id) {
      var h = hauptmodul(id, N), run = cascade(id, h, N), bad = [];
      for (var n = 1; n <= N; n++) if (run.a[n] !== h[n]) bad.push(n);
      check(id + ': cascade from a(1), a(2), a(3), a(5) reproduces the Hauptmodul to a(40)',
        run.stop === null && !bad.length, bad.slice(0, 4).join(','));
      check(id + ': order-3 identity holds at q^1..q^12', order3(id, h, 12) === null);
    });
    var seeds2B = hauptmodul('2B', 5);
    var odd = cascade('2B', { 1: seeds2B[1] + 1n, 2: seeds2B[2], 3: seeds2B[3], 5: seeds2B[5] }, 24);
    check('2B with a(1) + 1: a(4) would be a half-integer', odd.stop === 4);
    var two = cascade('2B', { 1: seeds2B[1] + 2n, 2: seeds2B[2], 3: seeds2B[3], 5: seeds2B[5] }, 24);
    check('2B with a(1) + 2: cascade runs, order-3 identity fails first at q^3',
      two.stop === null && order3('2B', two.a, 7) === 3);
    var j1 = hauptmodul('1A', 5);
    var j5 = cascade('1A', { 1: j1[1], 2: j1[2], 3: j1[3], 5: j1[5] + 1n }, 24);
    check('1A with a(5) + 1: order-3 identity fails first at q^3', order3('1A', j5.a, 7) === 3);
    var stopped = 0, atQ3 = 0, tried = 0;
    Object.keys(CLASSES).forEach(function (id) {
      var h = hauptmodul(id, 24);
      [1, 2, 3, 5].forEach(function (sd) {
        for (var dd = -3; dd <= 3; dd++) {
          if (!dd) continue;
          var seeds = { 1: h[1], 2: h[2], 3: h[3], 5: h[5] }; seeds[sd] += BigInt(dd); tried++;
          var run = cascade(id, seeds, 24);
          if (run.stop !== null) { if (id[0] === '2' && dd % 2) stopped++; }
          else if (order3(id, run.a, 7) === 3) atQ3++;
        }
      });
    });
    check('120 one-seed changes by 1 to 3: 88 break the order-3 identity at q^3, 32 (odd changes for 2A, 2B) hit a half-integer',
      tried === 120 && atQ3 === 88 && stopped === 32, atQ3 + ' + ' + stopped + ' of ' + tried);
    check('a_g(1) = 196884, 4372, 276, 783, 54 for 1A, 2A, 2B, 3A, 3B',
      ['1A', '2A', '2B', '3A', '3B'].map(function (id) { return hauptmodul(id, 1)[1]; }).join(',') === '196884,4372,276,783,54');
    var r = root(1, -1), s = root(2, 3);
    check('root (1,-1): norm 2, mult 1, real and simple; (2,3): norm -12, mult c(6), not simple',
      r.norm === 2 && r.mult === 1n && r.real && r.simple && s.norm === -12 && s.mult === c(6) && !s.simple && !s.real);
    check('c(36) has 32 digits', String(c(36)).length === 32, String(c(36)).slice(0, 4) + '... (' + String(c(36)).length + ' digits)');
    // Sum side of the denominator identity: e^rho times the simple-root terms, then the Weyl
    // reflection (m, n) -> (n, m) with sign -1, gives p^-1 - sum c(n) q^n - q^-1 + sum c(n) p^n.
    var sumOk = true;
    for (var n2 = 1; n2 <= 10; n2++) if (root(1, n2).mult !== c(n2) || root(n2, 1).mult !== c(n2)) sumOk = false;
    check('simple roots (1, n) and their mirror images (n, 1) carry c(n)', sumOk);
    return out;
  }

  var api = { c: c, root: root, classes: CLASSES, hauptmodul: hauptmodul, cascade: cascade, order3: order3, faber: faber, runChecks: runChecks };
  global.MF14 = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : this);
