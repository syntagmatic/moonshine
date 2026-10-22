// 07-tau.js: exact tau(n) and the computations behind the two tau figures of Part 7.
// Attaches MF07 (and module.exports when present). Needs no other library.
//
//   MF07.tauTo(N)               [0n, tau(1), ..., tau(N)] as BigInt, from
//                               Delta = q (prod (1 - q^n)^3)^8, where Jacobi's identity
//                               prod (1 - q^n)^3 = sum (-1)^k (2k+1) q^{k(k+1)/2} makes each of
//                               the eight products sparse (about sqrt(2N) terms)
//   MF07.primesTo(N)            primes up to N
//   MF07.deligne(T, alpha)      for each prime p <= N: x = tau(p) / (2 p^alpha); with the largest
//                               |x| and the smallest |x| and where they occur
//   MF07.survey(l, T, N)        among the l * l rules tau(n) = n^a sigma_b(n) (mod l), a, b in
//                               0..l-1, the one that holds longest: first n <= N where it fails
//                               (N + 1 if none), and every (a, b) that does as well
//   MF07.STRONG                 the prime-power congruences of the literature, as tests
//   MF07.checkStrong(c, T, N)   {count, bad, first}: n <= N meeting c's condition, and failures
//   MF07.check23(T, N)          tau(n) = 0 mod 23 whenever n is a non-residue mod 23
//   MF07.runChecks()            [{name, ok, detail}]
(function (global) {
  'use strict';

  function tauTo(N) {
    var M = N, sp = [];
    for (var k = 0; k * (k + 1) / 2 < M; k++) sp.push([k * (k + 1) / 2, BigInt((k % 2 ? -1 : 1) * (2 * k + 1))]);
    var a = new Array(M).fill(0n); a[0] = 1n;
    for (var r = 0; r < 8; r++) {
      var b = new Array(M).fill(0n);
      for (var i = 0; i < M; i++) {
        var ai = a[i]; if (ai === 0n) continue;
        for (var j = 0; j < sp.length; j++) { var e = sp[j][0]; if (i + e >= M) break; b[i + e] += ai * sp[j][1]; }
      }
      a = b;
    }
    // coefficient of q^(n-1) in prod^24 is tau(n)
    return [0n].concat(a);
  }

  function primesTo(N) {
    var s = new Uint8Array(N + 1), out = [];
    for (var i = 2; i <= N; i++) { if (s[i]) continue; out.push(i); for (var j = i * i; j <= N; j += i) s[j] = 1; }
    return out;
  }

  function deligne(T, alpha) {
    var N = T.length - 1, pts = [], mx = { x: 0 }, mn = { x: Infinity }, out = 0;
    primesTo(N).forEach(function (p) {
      var x = Number(T[p]) / (2 * Math.pow(p, alpha));
      var d = { p: p, x: x };
      pts.push(d);
      if (Math.abs(x) > Math.abs(mx.x)) mx = d;
      if (Math.abs(x) < Math.abs(mn.x)) mn = d;
      if (Math.abs(x) > 1) out++;
    });
    return { pts: pts, max: mx, min: mn, outside: out };
  }

  // divisors of every n <= N, built once per N
  var divCache = {};
  function divisors(N) {
    if (divCache[N]) return divCache[N];
    var D = []; for (var n = 0; n <= N; n++) D.push([]);
    for (var d = 1; d <= N; d++) for (var m = d; m <= N; m += d) D[m].push(d);
    return (divCache[N] = D);
  }

  function survey(l, T, N) {
    var L = BigInt(l), D = divisors(N), tr = new Int32Array(N + 1);
    for (var n = 1; n <= N; n++) tr[n] = Number(((T[n] % L) + L) % L);
    // PT[e][r] = r^e mod l (with 0^0 = 1), so n^a mod l = PT[a][n mod l]
    var PT = [], row = new Int32Array(l).fill(1);
    for (var e = 0; e < l; e++) {
      if (e > 0) { var nr = new Int32Array(l); for (var r = 0; r < l; r++) nr[r] = (row[r] * r) % l; row = nr; }
      PT.push(row);
    }
    var best = 0, pairs = [];
    for (var b = 0; b < l; b++) {
      var dp = PT[b], sig = new Int32Array(N + 1).fill(-1);
      for (var a = 0; a < l; a++) {
        var ap = PT[a], m = 1;
        for (; m <= N; m++) {
          if (sig[m] < 0) { var s = 0, dv = D[m]; for (var i = 0; i < dv.length; i++) s += dp[dv[i] % l]; sig[m] = s % l; }
          if (tr[m] !== (ap[m % l] * sig[m]) % l) break;
        }
        if (m > best) { best = m; pairs = [[a, b]]; } else if (m === best) pairs.push([a, b]);
      }
    }
    return { l: l, fails: best, pairs: pairs, N: N };
  }

  // ── prime-power congruences (exact forms as listed in the ledger, checked here) ──
  function md(x, m) { x %= m; return x < 0n ? x + m : x; }
  function pw(b, e, m) { b = md(b, m); var r = 1n; while (e > 0n) { if (e & 1n) r = r * b % m; b = b * b % m; e >>= 1n; } return r; }
  function inv(a, m) {
    var o = md(a, m), r = m, s = 1n, t = 0n;
    while (r) { var q = o / r, x = o - q * r; o = r; r = x; x = s - q * t; s = t; t = x; }
    return o === 1n ? md(s, m) : null;
  }
  function sigMod(n, k, m) { var s = 0n, K = BigInt(k); for (var d = 1; d <= n; d++) if (n % d === 0) s += pw(BigInt(d), K, m); return s % m; }
  var STRONG = [
    { l: 2, mod: 2n ** 11n, tex: '2¹¹', cond: function (n) { return n % 8 === 1; }, when: 'n ≡ 1 mod 8', rule: 'σ₁₁(n)', rhs: function (n, m) { return sigMod(n, 11, m); } },
    { l: 2, mod: 2n ** 13n, tex: '2¹³', cond: function (n) { return n % 8 === 3; }, when: 'n ≡ 3 mod 8', rule: '1217 σ₁₁(n)', rhs: function (n, m) { return 1217n * sigMod(n, 11, m); } },
    { l: 2, mod: 2n ** 12n, tex: '2¹²', cond: function (n) { return n % 8 === 5; }, when: 'n ≡ 5 mod 8', rule: '1537 σ₁₁(n)', rhs: function (n, m) { return 1537n * sigMod(n, 11, m); } },
    { l: 2, mod: 2n ** 14n, tex: '2¹⁴', cond: function (n) { return n % 8 === 7; }, when: 'n ≡ 7 mod 8', rule: '705 σ₁₁(n)', rhs: function (n, m) { return 705n * sigMod(n, 11, m); } },
    { l: 3, mod: 3n ** 6n, tex: '3⁶', cond: function (n) { return n % 3 === 1; }, when: 'n ≡ 1 mod 3', rule: 'n⁻⁶¹⁰ σ₁₂₃₁(n)', rhs: function (n, m) { return inv(pw(BigInt(n), 610n, m), m) * sigMod(n, 1231, m); } },
    { l: 3, mod: 3n ** 7n, tex: '3⁷', cond: function (n) { return n % 3 === 2; }, when: 'n ≡ 2 mod 3', rule: 'n⁻⁶¹⁰ σ₁₂₃₁(n)', rhs: function (n, m) { return inv(pw(BigInt(n), 610n, m), m) * sigMod(n, 1231, m); } },
    { l: 5, mod: 5n ** 3n, tex: '5³', cond: function (n) { return n % 5 !== 0; }, when: '5 ∤ n', rule: 'n⁻³⁰ σ₇₁(n)', rhs: function (n, m) { return inv(pw(BigInt(n), 30n, m), m) * sigMod(n, 71, m); } },
    { l: 7, mod: 7n ** 2n, tex: '7²', cond: function (n) { return [3, 5, 6].indexOf(n % 7) >= 0; }, when: 'n ≡ 3, 5, 6 mod 7', rule: 'n σ₉(n)', rhs: function (n, m) { return BigInt(n) * sigMod(n, 9, m); } }
  ];
  function checkStrong(c, T, N) {
    var count = 0, bad = 0, first = null;
    for (var n = 1; n <= N; n++) {
      if (!c.cond(n)) continue;
      count++;
      if (md(T[n], c.mod) !== md(c.rhs(n, c.mod), c.mod)) { bad++; if (first === null) first = n; }
    }
    return { count: count, bad: bad, first: first };
  }
  function legendre(a, p) { var r = pw(BigInt(a), BigInt((p - 1) / 2), BigInt(p)); return r === 0n ? 0 : (r === 1n ? 1 : -1); }
  function check23(T, N) {
    var count = 0, bad = 0;
    for (var n = 1; n <= N; n++) if (legendre(n, 23) === -1) { count++; if (md(T[n], 23n) !== 0n) bad++; }
    return { count: count, bad: bad };
  }

  function runChecks() {
    var R = [];
    function ck(name, ok, detail) { R.push({ name: name, ok: !!ok, detail: detail || '' }); }
    var T = tauTo(10000);
    // OEIS A000594, first twelve terms, and Ramanujan's tau(30)
    var head = [1, -24, 252, -1472, 4830, -6048, -16744, 84480, -113643, -115920, 534612, -370944];
    ck('tau(1..12) match OEIS A000594', head.every(function (v, i) { return T[i + 1] === BigInt(v); }));
    ck('tau(30) = -29211840', T[30] === -29211840n, String(T[30]));
    // against the plain product q prod (1 - q^n)^24 to n = 300
    var NP = 300, P = [1n]; for (var i = 1; i < NP; i++) P.push(0n);
    for (var m = 1; m < NP; m++) for (var r = 0; r < 24; r++) for (var n = NP - 1; n >= m; n--) P[n] -= P[n - m];
    var same = true; for (n = 1; n <= NP; n++) if (P[n - 1] !== T[n]) same = false;
    ck('Jacobi route equals the direct product to n = 300', same);
    var mult = true; [[2, 3], [4, 25], [7, 11], [16, 625], [99, 100]].forEach(function (q) { if (T[q[0] * q[1]] !== T[q[0]] * T[q[1]]) mult = false; });
    ck('multiplicative on sample coprime pairs to 9900', mult);
    var dl = deligne(T, 5.5);
    ck('1229 primes below 10000', dl.pts.length === 1229, String(dl.pts.length));
    ck('Deligne: all |tau(p)|/(2p^5.5) <= 1 for p < 10000', dl.outside === 0);
    ck('largest |x| is 0.980 at p = 7589', dl.max.p === 7589 && Math.abs(Math.abs(dl.max.x) - 0.9803) < 5e-4, dl.max.p + ' ' + dl.max.x.toFixed(4));
    ck('smallest |x| is 3.2e-4 at p = 7993', dl.min.p === 7993 && Math.abs(Math.abs(dl.min.x) - 3.2e-4) < 1e-5, dl.min.p + ' ' + dl.min.x.toExponential(2));
    var d50 = deligne(T, 5.0), d60 = deligne(T, 6.0);
    ck('alpha = 5 leaves points outside [-1, 1]; alpha = 6 squeezes them below 0.2',
      d50.outside > 0 && Math.abs(d60.max.x) < 0.2, d50.outside + ' outside; max at 6: ' + Math.abs(d60.max.x).toFixed(3));
    var odd = true;
    for (n = 1; n <= 10000; n++) { var s = Math.round(Math.sqrt(n)), oddSq = s * s === n && n % 2 === 1; if ((T[n] % 2n !== 0n) !== oddSq) odd = false; }
    ck('tau(n) is odd exactly when n is an odd square, n <= 10000', odd);
    var NS = 2000, exc = [2, 3, 5, 7, 691], other = [11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61];
    var excOk = exc.every(function (l) { return survey(l, T, NS).fails === NS + 1; });
    ck('a divisor-sum rule holds to n = 2000 mod 2, 3, 5, 7, 691', excOk);
    var worst = 0; other.forEach(function (l) { worst = Math.max(worst, survey(l, T, NS).fails); });
    ck('for 11 <= l <= 61 every rule fails by n = 4', worst <= 4, 'latest failure n = ' + worst);
    var s691 = survey(691, T, NS);
    ck('mod 691 the only rule is sigma_11', s691.pairs.length === 1 && s691.pairs[0][0] === 0 && s691.pairs[0][1] === 11);
    var s7 = survey(7, T, NS);
    ck('mod 7 the rule n sigma_3(n) holds', s7.pairs.some(function (q) { return q[0] === 1 && q[1] === 3; }));
    STRONG.forEach(function (c) {
      var r = checkStrong(c, T, NS);
      ck('tau(n) = ' + c.rule + ' mod ' + c.tex + ' for ' + c.when + ', n <= 2000', r.bad === 0 && r.count > 0, r.count + ' checked');
    });
    var r23 = check23(T, NS);
    ck('tau(n) = 0 mod 23 at the 957 non-residues n <= 2000', r23.bad === 0 && r23.count === 957, r23.count + ' checked');
    return R;
  }

  var api = {
    tauTo: tauTo, primesTo: primesTo, deligne: deligne, survey: survey,
    STRONG: STRONG, checkStrong: checkStrong, check23: check23, legendre: legendre, runChecks: runChecks
  };
  global.MF07 = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : this);
