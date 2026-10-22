// 08-hecke.js: computations behind the three new figures of Part 8.
// Attaches MF08 (and module.exports when present). Uses MF07.tauTo from 07-tau.js for the
// L-function figure (load 07-tau.js first).
//
//   MF08.S24                     echelon basis g1 = q + 0q^2 + ..., g2 = q^2 + ... of S_24, from
//                                g2 = Delta^2 and g1 = Delta E4^3 - 696 Delta^2 (BigInt, to q^40)
//   MF08.heckeMatrix(p)          the 2 x 2 matrix of T_p on (g1, g2) as BigInt [[..],[..]]
//                                (column j holds the q^1 and q^2 coefficients of T_p g_j)
//   MF08.BETA2                   beta^2 = 144 * 144169, where beta = 12 sqrt(144169)
//   MF08.eigenAp(p)              {x, y}: the eigenform with a(2) = 540 - beta has a(p) = x - y beta,
//                                its conjugate x + y beta (LMFDB 1.24.a.a writes a(p) in beta)
//   MF08.eigenCoeff(n)           the same {x, y} for any n <= 40, from the basis
//   MF08.sublattices(p)          the p + 1 matrices {a, b, d}, ad = p, 0 <= b < d
//   MF08.formAt(name, tau)       Delta (product), E4, E6 (q-series) at tau = {re, im}
//   MF08.FORMS                   {delta, e4, e6}: weight and T_p eigenvalue lambda(p)
//   MF08.latticeTerms(name, p, tau)  terms p^(k-1) d^-k f((a tau + b)/d), their sum, lambda f(tau)
//   MF08.lSmooth(s, T)           L(Delta, s) for any real s from the rapidly converging integral
//                                Lambda(s) = int_1^inf Delta(it) (t^(s-1) + t^(11-s)) dt
//   MF08.lPartial(s, T, P)       partial Dirichlet sums at every N and partial Euler products at
//                                every prime <= the length of T
//   MF08.runChecks()             [{name, ok, detail}]
(function (global) {
  'use strict';

  // ── exact q-series to q^40 ──
  var NQ = 40;
  function sigmaBig(n, k) { var s = 0n, K = BigInt(k); for (var d = 1; d <= n; d++) if (n % d === 0) s += BigInt(d) ** K; return s; }
  function eisBig(c, k) { var a = [1n]; for (var n = 1; n <= NQ; n++) a.push(BigInt(c) * sigmaBig(n, k - 1)); return a; }
  function mulBig(a, b) {
    var r = new Array(NQ + 1).fill(0n);
    for (var i = 0; i <= NQ; i++) for (var j = 0; i + j <= NQ; j++) r[i + j] += a[i] * b[j];
    return r;
  }
  function deltaBig() {
    var a = new Array(NQ + 1).fill(0n); a[1] = 1n;
    for (var n = 1; n <= NQ; n++) for (var r = 0; r < 24; r++) for (var m = NQ; m >= n; m--) a[m] -= a[m - n];
    return a;
  }
  function heckeBig(p, a, k) {
    var P = BigInt(p), pk1 = P ** BigInt(k - 1), out = [];
    for (var m = 0; p * m < a.length; m++) out.push(a[p * m] + (m % p === 0 ? pk1 * a[m / p] : 0n));
    return out;
  }
  var E4 = eisBig(240, 4), D = deltaBig();
  var D2 = mulBig(D, D), DE = mulBig(D, mulBig(E4, mulBig(E4, E4)));
  var g2 = D2, g1 = DE.map(function (c, i) { return c - DE[2] * D2[i]; });
  var S24 = { g1: g1, g2: g2 };

  function heckeMatrix(p) {
    var t1 = heckeBig(p, g1, 24), t2 = heckeBig(p, g2, 24);
    return [[t1[1], t2[1]], [t1[2], t2[2]]];
  }
  var BETA2 = 144n * 144169n;
  // T_p = u I + w T_2 on S_24, so on the T_2-eigenvector (1, 540 - e beta) T_p acts by
  // u + w (540 - e beta) = (u + 540 w) - e w beta.
  function eigenAp(p) {
    var M = heckeMatrix(p), u = M[0][0], w = M[0][1];
    return { x: u + 540n * w, y: w };
  }
  function eigenCoeff(n) { return { x: g1[n] + 540n * g2[n], y: g2[n] }; }
  function qmul(A, B) { return { x: A.x * B.x + A.y * B.y * BETA2, y: A.x * B.y + A.y * B.x }; }
  function qnum(A, e) { return Number(A.x) - e * Number(A.y) * 12 * Math.sqrt(144169); }

  function sublattices(p) {
    var out = [];
    [[1, p], [p, 1]].forEach(function (ad) {
      for (var b = 0; b < ad[1]; b++) out.push({ a: ad[0], b: b, d: ad[1] });
    });
    return out;
  }

  // ── complex evaluation ──
  function cmul(a, b) { return { re: a.re * b.re - a.im * b.im, im: a.re * b.im + a.im * b.re }; }
  function qOf(t) { var r = Math.exp(-2 * Math.PI * t.im), th = 2 * Math.PI * t.re; return { re: r * Math.cos(th), im: r * Math.sin(th) }; }
  function deltaAt(t) {
    var q = qOf(t), P = { re: 1, im: 0 }, qn = { re: 1, im: 0 };
    for (var n = 1; n < 2000; n++) {
      qn = cmul(qn, q);
      if (Math.hypot(qn.re, qn.im) < 1e-18) break;
      var f = { re: 1 - qn.re, im: -qn.im }, f2 = cmul(f, f), f3 = cmul(f2, f), f6 = cmul(f3, f3), f12 = cmul(f6, f6);
      P = cmul(P, cmul(f12, f12));
    }
    return cmul(q, P);
  }
  function eisAt(c, k, t) {
    var q = qOf(t), s = { re: 1, im: 0 }, qn = { re: 1, im: 0 };
    for (var n = 1; n < 5000; n++) {
      qn = cmul(qn, q);
      var sg = 0; for (var d = 1; d <= n; d++) if (n % d === 0) sg += Math.pow(d, k - 1);
      var tr = c * sg * Math.hypot(qn.re, qn.im);
      s.re += c * sg * qn.re; s.im += c * sg * qn.im;
      if (Math.abs(tr) < 1e-17 * Math.max(1, Math.hypot(s.re, s.im))) break;
    }
    return s;
  }
  var FORMS = {
    delta: { name: 'Δ', k: 12, at: deltaAt, lambda: function (p) { return Number(heckeBig(p, D, 12)[1]); } },
    e4: { name: 'E₄', k: 4, at: function (t) { return eisAt(240, 4, t); }, lambda: function (p) { return 1 + p * p * p; } },
    e6: { name: 'E₆', k: 6, at: function (t) { return eisAt(-504, 6, t); }, lambda: function (p) { return 1 + Math.pow(p, 5); } }
  };
  function formAt(name, t) { return FORMS[name].at(t); }
  function latticeTerms(name, p, t) {
    var F = FORMS[name], k = F.k, sum = { re: 0, im: 0 };
    var terms = sublattices(p).map(function (m) {
      var z = { re: (m.a * t.re + m.b) / m.d, im: m.a * t.im / m.d };
      var v = F.at(z), sc = Math.pow(p, k - 1) * Math.pow(m.d, -k);
      var c = { re: v.re * sc, im: v.im * sc };
      sum.re += c.re; sum.im += c.im;
      return { a: m.a, b: m.b, d: m.d, z: z, v: c };
    });
    var f = F.at(t), lam = F.lambda(p);
    return { terms: terms, sum: sum, f: f, lambda: lam, target: { re: lam * f.re, im: lam * f.im } };
  }

  // ── L(Delta, s) ──
  function gammaLn(x) {
    var c = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059,
      12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
    x -= 1; var a = c[0], t = x + 7.5;
    for (var i = 1; i < 9; i++) a += c[i] / (x + i);
    return 0.5 * Math.log(2 * Math.PI) + (x + 0.5) * Math.log(t) - t + Math.log(a);
  }
  // int_1^inf e^{-a t} t^c dt by Simpson's rule on [1, 1 + 60/a], where the integrand has fallen by e^-60
  function tailInt(a, c) {
    var L = 60 / a, M = 6000, h = L / M, s = 0;
    for (var i = 0; i <= M; i++) {
      var t = 1 + i * h, w = (i === 0 || i === M) ? 1 : (i % 2 ? 4 : 2);
      s += w * Math.exp(-a * (t - 1)) * Math.pow(t, c);
    }
    return s * h / 3 * Math.exp(-a);
  }
  function lSmooth(s, T) {
    var lam = 0;
    for (var n = 1; n <= 20; n++) { var a = 2 * Math.PI * n; lam += Number(T[n]) * (tailInt(a, s - 1) + tailInt(a, 11 - s)); }
    return lam * Math.exp(s * Math.log(2 * Math.PI) - gammaLn(s));
  }
  var primeCache = {};
  function primesTo(N) {
    if (primeCache[N]) return primeCache[N];
    var sv = new Uint8Array(N + 1), out = [];
    for (var i = 2; i <= N; i++) { if (sv[i]) continue; out.push(i); for (var j = i * i; j <= N; j += i) sv[j] = 1; }
    return (primeCache[N] = out);
  }
  function lPartial(s, T) {
    var N = T.length - 1, sums = new Float64Array(N + 1), acc = 0;
    for (var n = 1; n <= N; n++) { acc += Number(T[n]) * Math.pow(n, -s); sums[n] = acc; }
    var ps = primesTo(N), prods = new Float64Array(ps.length), pr = 1;
    ps.forEach(function (p, i) { pr /= (1 - Number(T[p]) * Math.pow(p, -s) + Math.pow(p, 11 - 2 * s)); prods[i] = pr; });
    return { sums: sums, primes: ps, prods: prods };
  }

  function runChecks() {
    var R = [];
    function ck(name, ok, detail) { R.push({ name: name, ok: !!ok, detail: detail || '' }); }
    ck('g1 = q + 0q^2 + 195660q^3, g2 = q^2 - 48q^3 + 1080q^4', g1[1] === 1n && g1[2] === 0n && g1[3] === 195660n && g2[2] === 1n && g2[3] === -48n && g2[4] === 1080n);
    var allIn = true;
    [2, 3, 5, 7, 11, 13].forEach(function (p) {
      var M = heckeMatrix(p), t1 = heckeBig(p, g1, 24), t2 = heckeBig(p, g2, 24);
      for (var i = 0; i < t1.length; i++) {
        if (t1[i] !== M[0][0] * g1[i] + M[1][0] * g2[i]) allIn = false;
        if (t2[i] !== M[0][1] * g1[i] + M[1][1] * g2[i]) allIn = false;
      }
    });
    ck('T_p maps S_24 into itself on every computed coefficient, p <= 13', allIn);
    var M2 = heckeMatrix(2);
    ck('T_2 = [[0, 1], [20468736, 1080]]', M2[0][0] === 0n && M2[0][1] === 1n && M2[1][0] === 20468736n && M2[1][1] === 1080n);
    var disc = M2[1][1] * M2[1][1] + 4n * M2[1][0];
    ck('char poly of T_2 has discriminant 576 * 144169, so eigenvalues 540 +- 12 sqrt(144169)', disc === 576n * 144169n, String(disc));
    var prime = true; for (var dd = 2; dd * dd <= 144169; dd++) if (144169 % dd === 0) prime = false;
    ck('144169 is prime, so the eigenvalues are irrational', prime);
    var comm = true;
    [3, 5, 7, 11, 13].forEach(function (p) {
      var M = heckeMatrix(p), u = M[0][0], w = M[0][1];
      if (M[1][0] !== w * M2[1][0] || M[1][1] !== u + w * M2[1][1]) comm = false;
    });
    ck('T_p = u + w T_2 for p = 3..13 (so the T_p commute and share eigenvectors)', comm);
    // LMFDB 1.24.a.a: a(2) = 540 - beta, a(3) = 169740 + 48 beta, a(4) = 12663328 - 1080 beta, a(5) = 36534510 + 15040 beta
    var a2 = eigenAp(2), a3 = eigenAp(3), a5 = eigenAp(5), c4 = eigenCoeff(4);
    ck('a(2), a(3), a(4), a(5) match LMFDB 1.24.a.a',
      a2.x === 540n && a2.y === 1n && a3.x === 169740n && a3.y === -48n && c4.x === 12663328n && c4.y === 1080n && a5.x === 36534510n && a5.y === -15040n);
    var ok = true;
    [2, 3, 5, 7, 11, 13].forEach(function (p) { var A = eigenAp(p), C = eigenCoeff(p); if (A.x !== C.x || A.y !== C.y) ok = false; });
    ck('eigenvalue of T_p equals the eigenform coefficient a(p), p <= 13', ok);
    function prodNeg(A, B) { var r = qmul({ x: A.x, y: -A.y }, { x: B.x, y: -B.y }); return { x: r.x, y: -r.y }; }
    var m6 = prodNeg(eigenCoeff(2), eigenCoeff(3)), c6 = eigenCoeff(6);
    var m10 = prodNeg(eigenCoeff(2), eigenCoeff(5)), c10 = eigenCoeff(10);
    ck('a(6) = a(2) a(3) and a(10) = a(2) a(5) in Q(sqrt 144169)', m6.x === c6.x && m6.y === c6.y && m10.x === c10.x && m10.y === c10.y);
    var a4r = prodNeg(eigenCoeff(2), eigenCoeff(2)); a4r.x -= 2n ** 23n;
    ck('a(4) = a(2)^2 - 2^23', a4r.x === c4.x && a4r.y === c4.y);
    var dl = true;
    [2, 3, 5, 7, 11, 13].forEach(function (p) { [1, -1].forEach(function (e) { if (Math.abs(qnum(eigenAp(p), e)) > 2 * Math.pow(p, 11.5)) dl = false; }); });
    ck('both eigenforms obey |a(p)| <= 2 p^(23/2), p <= 13', dl);
    // T_p as a sum over the p + 1 sublattices of index p
    var worst = 0;
    [{ re: 0.15, im: 1.1 }, { re: -0.3, im: 0.85 }, { re: 0.45, im: 1.4 }].forEach(function (t) {
      ['delta', 'e4', 'e6'].forEach(function (f) {
        [2, 3, 5, 7].forEach(function (p) {
          var L = latticeTerms(f, p, t), e = Math.hypot(L.sum.re - L.target.re, L.sum.im - L.target.im) / Math.hypot(L.target.re, L.target.im);
          worst = Math.max(worst, e);
        });
      });
    });
    ck('sum over sublattices equals lambda_p f(tau) for Delta, E4, E6, p <= 7', worst < 1e-9, 'worst relative error ' + worst.toExponential(1));
    ck('p + 1 sublattices of index p', [2, 3, 5, 7].every(function (p) { return sublattices(p).length === p + 1; }));
    if (global.MF07) {
      var T = global.MF07.tauTo(10000);
      var l6 = lSmooth(6, T);
      ck('L(Delta, 6) = 0.7921228386 (LMFDB) from the integral', Math.abs(l6 - 0.7921228386) < 2e-10, l6.toFixed(10));
      var s7 = lPartial(7, T), l7 = lSmooth(7, T);
      ck('at s = 7 partial sum and product to 10^4 are within 1e-5 of the integral',
        Math.abs(s7.sums[10000] - l7) < 1e-5 && Math.abs(s7.prods[s7.prods.length - 1] - l7) < 1e-5,
        l7.toFixed(7) + ' ' + s7.sums[10000].toFixed(7) + ' ' + s7.prods[s7.prods.length - 1].toFixed(7));
      var s12 = lPartial(12, T), l12 = lSmooth(12, T);
      ck('at s = 12 all three agree to 1e-11', Math.abs(s12.sums[10000] - l12) < 1e-11 && Math.abs(s12.prods[s12.prods.length - 1] - l12) < 1e-11);
      var s6 = lPartial(6, T);
      ck('at s = 6 the Euler product to 10^4 is far off (0.56 against 0.79)', Math.abs(s6.prods[s6.prods.length - 1] - l6) > 0.1, s6.prods[s6.prods.length - 1].toFixed(3));
    }
    return R;
  }

  var api = {
    S24: S24, heckeMatrix: heckeMatrix, BETA2: BETA2, eigenAp: eigenAp, eigenCoeff: eigenCoeff, eigenValue: qnum,
    sublattices: sublattices, formAt: formAt, FORMS: FORMS, latticeTerms: latticeTerms,
    lSmooth: lSmooth, lPartial: lPartial, primesTo: primesTo, runChecks: runChecks
  };
  global.MF08 = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : this);
