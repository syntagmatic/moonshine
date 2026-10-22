// 12-monster.js: computations behind the new figures of Part 12.
// Attaches MF12 (and module.exports when present). Self-contained.
//
//   MF12.CLASSES                 ['1A', '2A', '2B', '3A', '3B', '3C']
//   MF12.thompson(N)             {1A: [...], 2A: [...], ...}: coefficient of q^n at index n + 1,
//                                n = -1..N, as BigInt, from eta quotients:
//                                1A  J = E4^3/Delta - 744
//                                2B  t2 + 24,  2A  t2 + 24 + 4096/t2,  t2 = (eta(tau)/eta(2tau))^24
//                                3B  t3 + 12,  3A  t3 + 12 + 729/t3,   t3 = (eta(tau)/eta(3tau))^12
//                                3C  j(3tau)^(1/3)
//   MF12.decompositions(n, heads, T, cls)
//                                non-negative integer multiplicities m_k with
//                                sum m_k chi_k(g) = T_g(n) for 1A and every class index in cls;
//                                heads[k][c] = chi_{k+1} on class c. Returns {count (BigInt),
//                                sols (first 20), irreps}. n = 1..5.
//   MF12.supersingular(p)        supersingular j-invariants in characteristic p:
//                                {inFp: [j], outside: [[x, y]] meaning x + y sqrt(nu), nu}
//   MF12.massCount(p)            floor(p/12) + 0, 1, 1, 2 for p = 1, 5, 7, 11 mod 12 (1 for p = 2, 3)
//   MF12.runChecks()             [{name, ok, detail}]
(function (global) {
  'use strict';

  var CLASSES = ['1A', '2A', '2B', '3A', '3B', '3C'];

  // ── power series over Z, index k = coefficient of q^k ──
  function mul(a, b, L) {
    var r = new Array(L).fill(0n);
    for (var i = 0; i < L; i++) {
      if (a[i] === 0n) continue;
      for (var j = 0; i + j < L; j++) r[i + j] += a[i] * b[j];
    }
    return r;
  }
  function inv(a, L) {                 // a[0] = 1
    var r = new Array(L).fill(0n); r[0] = 1n;
    for (var i = 1; i < L; i++) {
      var s = 0n;
      for (var k = 1; k <= i; k++) s += a[k] * r[i - k];
      r[i] = -s;
    }
    return r;
  }
  // prod (1 - q^n)^e / (1 - q^{pn})^e, the eta quotient without its q power
  function etaPart(p, e, L) {
    var P = new Array(L).fill(0n); P[0] = 1n;
    var n, k, i;
    for (n = 1; n < L; n++) for (k = 0; k < e; k++) for (i = L - 1; i >= n; i--) P[i] -= P[i - n];
    for (n = 1; p * n < L; n++) for (k = 0; k < e; k++) for (i = p * n; i < L; i++) P[i] += P[i - p * n];
    return P;
  }
  function jSeries(L) {                // j = q^-1 * S, S[k] = c(k - 1)
    var E4 = [1n];
    for (var n = 1; n < L; n++) {
      var s = 0n;
      for (var d = 1; d <= n; d++) if (n % d === 0) s += BigInt(d) ** 3n;
      E4.push(240n * s);
    }
    var P = new Array(L).fill(0n); P[0] = 1n;
    for (n = 1; n < L; n++) for (var k = 0; k < 24; k++) for (var i = n; i < L; i++) P[i] += P[i - n];
    return mul(mul(mul(E4, E4, L), E4, L), P, L);
  }
  function cubeRoot(S, L) {            // R^3 = S, S[0] = 1, integer coefficients
    var R = new Array(L).fill(0n); R[0] = 1n;
    for (var n = 1; n < L; n++) {
      var c = 0n;
      for (var a = 0; a <= n; a++) for (var b = 0; a + b <= n; b++) {
        var d = n - a - b;
        if (a === n || b === n || d === n) continue;
        c += R[a] * R[b] * R[d];
      }
      R[n] = (S[n] - c) / 3n;
    }
    return R;
  }
  var tCache = {};
  function thompson(N) {
    if (tCache[N]) return tCache[N];
    var L = N + 3, out = {};
    // shift: index n + 1 holds the coefficient of q^n
    var S = jSeries(L);
    out['1A'] = S.slice(0, N + 2); out['1A'][1] = 0n;
    function haupt(p, e, C) {
      var P = etaPart(p, e, L), R = inv(P, L), T = new Array(N + 2).fill(0n);
      for (var k = 0; k <= N + 1; k++) T[k] += P[k];             // t = q^-1 P
      for (k = 0; k + 2 <= N + 1; k++) T[k + 2] += C * R[k];      // C/t = C q / P
      T[1] = 0n;                                                  // constant term 0
      return T;
    }
    out['2B'] = haupt(2, 24, 0n); out['2A'] = haupt(2, 24, 4096n);
    out['3B'] = haupt(3, 12, 0n); out['3A'] = haupt(3, 12, 729n);
    // j(3 tau)^(1/3) = q^-1 (S(q^3))^(1/3)
    var R3 = cubeRoot(S, Math.floor(N / 3) + 2), T3 = new Array(N + 2).fill(0n);
    for (var m = 0; 3 * m <= N + 1; m++) T3[3 * m] = R3[m];
    out['3C'] = T3;
    tCache[N] = out;
    return out;
  }

  // ── decompositions ──
  // sum_{i=0}^{n-1} floor((a i + b) / m) for BigInt a, b >= 0, m > 0
  function floorSum(n, m, a, b) {
    var ans = 0n;
    for (;;) {
      if (a >= m) { ans += (n - 1n) * n / 2n * (a / m); a %= m; }
      if (b >= m) { ans += n * (b / m); b %= m; }
      var y = a * n + b;
      if (y < m) return ans;
      n = y / m; b = y % m;
      var t = m; m = a; a = t;
    }
  }
  function egcd(a, b) {
    if (b === 0n) return [a, 1n, 0n];
    var r = egcd(b, a % b);
    return [r[0], r[2], r[1] - (a / b) * r[2]];
  }
  function ceilDiv(a, b) { var q = a / b; return (a % b !== 0n && ((a > 0n) === (b > 0n))) ? q + 1n : q; }
  function floorDiv(a, b) { var q = a / b; return (a % b !== 0n && ((a < 0n) !== (b < 0n))) ? q - 1n : q; }

  // heads: rows chi_1.., columns CLASSES order, BigInt. T: thompson(N). cls: class indices >= 1.
  function decompositions(n, heads, T, cls) {
    var N = T['1A'][n + 1], k = 0;
    while (k < heads.length && heads[k][0] <= N) k++;
    var d = heads.map(function (r) { return r[0]; });
    var m = new Array(k).fill(0n), count = 0n, sols = [];
    var g0 = cls.length ? cls[0] : -1, rest = cls.slice(1);
    function target(c) { return T[CLASSES[c]][n + 1]; }
    function base(rem) {
      // m_4.. fixed in m; solve for m_1, m_2, m_3 (m_3 absent when k < 3)
      if (g0 < 0) {
        if (k < 3) { count += rem / d[1] + 1n; return; }
        var top = rem / d[2];
        count += floorSum(top + 1n, d[1], d[2], rem - top * d[2]) + top + 1n;
        return;
      }
      var R2 = target(g0);
      for (var j = 3; j < k; j++) R2 -= m[j] * heads[j][g0];
      var D = rem - R2, A = d[1] - heads[1][g0], B = k > 2 ? d[2] - heads[2][g0] : 0n;
      // m2 A + m3 B = D;  m1 = rem - m2 d2 - m3 d3 >= 0
      var lo, hi, m30, step;
      if (k < 3) {
        if (D < 0n || D % A !== 0n) return;
        m30 = 0n; step = 1n; lo = 0n; hi = 0n;
        var mm2 = D / A; if (rem - mm2 * d[1] < 0n) return;
      } else {
        var e = egcd(A, B), g = e[0];
        if (D % g !== 0n) return;
        step = A / g;
        m30 = ((D / g) * e[2]) % step; if (m30 < 0n) m30 += step;
        lo = 0n; hi = floorDiv(D, B);                     // m2 >= 0
        // m1 >= 0:  A rem - d2 D + m3 (d2 B - d3 A) >= 0
        var al = d[1] * B - d[2] * A, be = A * rem - d[1] * D;
        if (al > 0n) lo = lo > ceilDiv(-be, al) ? lo : ceilDiv(-be, al);
        else if (al < 0n) { var h2 = floorDiv(be, -al); hi = hi < h2 ? hi : h2; }
        else if (be < 0n) return;
      }
      if (hi < lo) return;
      var t0 = ceilDiv(lo - m30, step), t1 = floorDiv(hi - m30, step);
      if (t1 < t0) return;
      if (!rest.length && sols.length >= 20) { count += t1 - t0 + 1n; return; }
      for (var t = t0; t <= t1; t++) {
        var m3 = m30 + t * step;
        var m2 = k < 3 ? D / A : (D - m3 * B) / A;
        m[0] = rem - m2 * d[1] - (k > 2 ? m3 * d[2] : 0n); m[1] = m2; if (k > 2) m[2] = m3;
        var ok = true;
        for (var r = 0; r < rest.length && ok; r++) {
          var s = 0n;
          for (var jj = 0; jj < k; jj++) s += m[jj] * heads[jj][rest[r]];
          ok = s === target(rest[r]);
        }
        if (ok) { count++; if (sols.length < 20) sols.push(m.slice(0, k)); }
      }
    }
    function outer(i, rem) {
      if (i <= 2) { base(rem); return; }
      for (var t = 0n; t * d[i] <= rem; t++) { m[i] = t; outer(i - 1, rem - t * d[i]); }
      m[i] = 0n;
    }
    outer(k - 1, N);
    return { count: count, sols: sols, irreps: k };
  }

  // ── supersingular j-invariants (Legendre form, odd p) ──
  function pw(b, e, m) { var r = 1; b %= m; while (e > 0) { if (e & 1) r = r * b % m; b = b * b % m; e >>= 1; } return r; }
  function supersingular(p) {
    if (p === 2) return { inFp: [0], outside: [], nu: null };   // char 2: only j = 0 (see ledger)
    var nu = 2;
    while (pw(nu, (p - 1) / 2, p) !== p - 1) nu++;
    var m = (p - 1) / 2, C = [1], i;
    for (i = 1; i <= m; i++) C.push(C[i - 1] * ((m - i + 1) % p) % p * pw(i, p - 2, p) % p);
    var coef = C.map(function (c) { return c * c % p; });   // H_p(l) = sum C(m,i)^2 l^i
    function fm(a, b) { return [(a[0] * b[0] + a[1] * b[1] % p * nu) % p, (a[0] * b[1] + a[1] * b[0]) % p]; }
    function fa(a, b) { return [(a[0] + b[0]) % p, (a[1] + b[1]) % p]; }
    function fi(a) {
      var n = ((a[0] * a[0] - nu * a[1] % p * a[1]) % p + p) % p, ni = pw(n, p - 2, p);
      return [a[0] * ni % p, (p - a[1]) % p * ni % p];
    }
    var seen = {}, inFp = [], outside = [];
    for (var x = 0; x < p; x++) for (var y = 0; y < p; y++) {
      var l = [x, y], h = [0, 0];
      for (i = m; i >= 0; i--) h = fa(fm(h, l), [coef[i], 0]);
      if (h[0] !== 0 || h[1] !== 0) continue;
      // j = 256 (l^2 - l + 1)^3 / (l^2 (l - 1)^2)
      var l2 = fm(l, l), a = fa(fa(l2, [(p - x) % p, (p - y) % p]), [1, 0]);
      var lm1 = fa(l, [p - 1, 0]);
      var j = fm(fm([256 % p, 0], fm(fm(a, a), a)), fi(fm(fm(l2, lm1), lm1)));
      var key = j[0] + ',' + j[1];
      if (seen[key]) continue;
      seen[key] = true;
      if (j[1] === 0) inFp.push(j[0]); else outside.push(j);
    }
    inFp.sort(function (u, v) { return u - v; });
    outside.sort(function (u, v) { return u[0] - v[0] || u[1] - v[1]; });
    return { inFp: inFp, outside: outside, nu: nu };
  }
  function massCount(p) {
    if (p === 2 || p === 3) return 1;
    return Math.floor(p / 12) + { 1: 0, 5: 1, 7: 1, 11: 2 }[p % 12];
  }

  function runChecks() {
    var out = [];
    function check(name, ok, detail) { out.push({ name: name, ok: !!ok, detail: detail || '' }); }
    // copy of the heads in data/12-monster-characters.json (ATLAS via GAP ctbllib)
    var HEADS = [
      [1, 1, 1, 1, 1, 1],
      [196883, 4371, 275, 782, 53, -1],
      [21296876, 91884, -2324, 7889, -130, 248],
      [842609326, 1139374, 12974, 55912, -221, -248],
      [18538750076, 8507516, 123004, 249458, 1598, 248],
      [19360062527, 9362495, -58305, 297482, 1508, -247],
      [293553734298, 53981850, 98970, 1055310, -3927, 3876],
      [3879214937598, 337044990, -690690, 4751823, -4173, -3876]
    ].map(function (r) { return r.map(BigInt); });
    var T = thompson(12);
    function head(c, from, to) { return T[c].slice(from + 1, to + 2).join(','); }
    check('T_1A = J: 196884, 21493760, 864299970, 20245856256, 333202640600', head('1A', 1, 5) === '196884,21493760,864299970,20245856256,333202640600');
    check('T_2A matches OEIS A101558 (4372, 96256, 1240002, 10698752)', head('2A', -1, 4) === '1,0,4372,96256,1240002,10698752');
    check('T_2B matches OEIS A007246 (276, -2048, 11202, -49152, 184024)', head('2B', -1, 5) === '1,0,276,-2048,11202,-49152,184024');
    check('T_3A matches OEIS A007243 (783 ... 7161696)', head('3A', -1, 6) === '1,0,783,8672,65367,371520,1741655,7161696');
    check('T_3B matches OEIS A007244 (54, -76, -243, 1188, -1384)', head('3B', -1, 5) === '1,0,54,-76,-243,1188,-1384');
    check('T_3C matches OEIS A007245 (248 at q^2, 4124 at q^5, 34752 at q^8, 213126 at q^11)',
      T['3C'][3] === 248n && T['3C'][6] === 4124n && T['3C'][9] === 34752n && T['3C'][12] === 213126n && T['3C'][2] === 0n);
    var want = ['1,1', '1,1,1', '2,2,1,1', '2,3,2,1,0,1', '4,5,3,2,1,1,1'];
    var dims = ['2', '112', '91422', '417444627', '35640643587749'];
    var with2A = ['1', '1', '1', '1', '2'];
    for (var n = 1; n <= 5; n++) {
      var all = decompositions(n, HEADS, T, [1, 2, 3, 4, 5]);
      check('V_' + n + ': exactly one decomposition fits all six classes, ' + want[n - 1],
        all.count === 1n && all.sols[0].join(',') === want[n - 1], all.count + ' ' + (all.sols[0] || []).join(','));
      var d0 = decompositions(n, HEADS, T, []), d2 = decompositions(n, HEADS, T, [1]);
      check('V_' + n + ': ' + dims[n - 1] + ' decompositions by dimension alone, ' + with2A[n - 1] + ' with the 2A trace',
        d0.count.toString() === dims[n - 1] && d2.count.toString() === with2A[n - 1], d0.count + ' / ' + d2.count);
    }
    var c4 = decompositions(4, HEADS, T, [1]).sols[0].join(',');
    check('c(4): 2A rejects 3,3,1,2,1,0 and keeps 2,3,2,1,0,1', c4 === '2,3,2,1,0,1');
    // supersingular primes
    var primes = [];
    for (var q = 2; q <= 200; q++) { var pr = true; for (var dd = 2; dd * dd <= q; dd++) if (q % dd === 0) pr = false; if (pr) primes.push(q); }
    var good = [], mism = [];
    primes.forEach(function (p) {
      var s = supersingular(p);
      if (s.inFp.length + s.outside.length !== massCount(p)) mism.push(p);
      if (!s.outside.length) good.push(p);
    });
    check('count of supersingular j equals the mass formula for every p <= 200', mism.length === 0, mism.join(' '));
    check('primes <= 200 with every supersingular j in F_p: exactly the 15 primes dividing |M|',
      good.join(',') === '2,3,5,7,11,13,17,19,23,29,31,41,47,59,71', good.join(','));
    var s37 = supersingular(37);
    check('p = 37: j = 8 in F_37 and a conjugate pair 3 +- 10 sqrt 2 (= 3 +- sqrt 15)',
      s37.inFp.join(',') === '8' && s37.outside.length === 2 && s37.outside[0][0] === 3 && s37.nu === 2);
    return out;
  }

  var api = {
    CLASSES: CLASSES, thompson: thompson, decompositions: decompositions,
    supersingular: supersingular, massCount: massCount, runChecks: runChecks
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  global.MF12 = api;
})(typeof window !== 'undefined' ? window : this);
