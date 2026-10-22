// 11-jvalues.js: computations behind the new figures of Part 11.
// Attaches MF11 (and module.exports when present). Uses Mod from modular-math.js
// only for reduction to the fundamental domain.
//
//   MF11.coeffs(N)            exact j-coefficients as BigInt, index n + 1 holds c(n), n = -1..N,
//                             from E4^3 * prod (1 - q^m)^-24
//   MF11.val(x, p)            p-adic valuation of a nonzero BigInt
//   MF11.valuations(p, N)     [{n, a: v_p(n), v: v_p(c(n))}] for n = 1..N
//   MF11.lehner               Lehner's bounds as functions of a = v_p(n) >= 1, for p = 2, 3, 5, 7
//   MF11.jd(tau)              {j, dj} as complex doubles: j(tau) and dj/dtau from the q-series
//   MF11.invert(w)            the tau in F with j(tau) = w (Newton from a coarse table), or null
//   MF11.squash(z, s)         the compressed j-plane used by the figures: arg kept,
//                             modulus r -> asinh(r / s)
//   MF11.forms(D)             reduced primitive forms (a, b, c) of discriminant D < 0
//   MF11.classPoly(D)         prod (x - j(tau_f)) over those forms, in BigInt fixed point:
//                             {forms, h, bits, roots (doubles), coeffs (BigInt, leading first),
//                             err: max distance of a computed coefficient from its integer}
//   MF11.runChecks()          [{name, ok, detail}]
(function (global) {
  'use strict';

  // ── exact coefficients ──
  var cache = null;
  function coeffs(N) {
    if (cache && cache.length >= N + 2) return cache;
    var M = N + 2, n, i, k;
    var E4 = [1n];
    for (n = 1; n < M; n++) {
      var s = 0n;
      for (var d = 1; d <= n; d++) if (n % d === 0) s += BigInt(d) ** 3n;
      E4.push(240n * s);
    }
    function mul(a, b) {
      var r = new Array(M).fill(0n);
      for (var x = 0; x < M; x++) {
        if (a[x] === 0n) continue;
        for (var y = 0; x + y < M; y++) r[x + y] += a[x] * b[y];
      }
      return r;
    }
    var P = new Array(M).fill(0n); P[0] = 1n;
    for (n = 1; n < M; n++) for (k = 0; k < 24; k++) for (i = n; i < M; i++) P[i] += P[i - n];
    cache = mul(mul(mul(E4, E4), E4), P);
    return cache;
  }
  function c(n) { return coeffs(Math.max(n, 30))[n + 1]; }

  function val(x, p) {
    var P = BigInt(p), k = 0;
    if (x < 0n) x = -x;
    if (x === 0n) return Infinity;
    while (x % P === 0n) { x /= P; k++; }
    return k;
  }
  function valuations(p, N) {
    var C = coeffs(N), out = [];
    for (var n = 1; n <= N; n++) out.push({ n: n, a: val(BigInt(n), p), v: val(C[n + 1], p) });
    return out;
  }
  // Lehner (1949), as stated by Andersen and Jenkins (arXiv 1106.1188):
  // c(2^a 3^b 5^c 7^d n) = 0 mod 2^(3a+8) 3^(2b+3) 5^(c+1) 7^d, read one prime at a time, a >= 1.
  var lehner = {
    2: function (a) { return 3 * a + 8; },
    3: function (a) { return 2 * a + 3; },
    5: function (a) { return a + 1; },
    7: function (a) { return a; }
  };

  // ── doubles: j, j' and the inverse on F ──
  var TERMS = 40, CD = null;
  function cd() {
    if (!CD) CD = coeffs(TERMS).slice(0, TERMS + 2).map(Number);
    return CD;
  }
  function cmul(a, b) { return { re: a.re * b.re - a.im * b.im, im: a.re * b.im + a.im * b.re }; }
  function cdiv(a, b) {
    var d = b.re * b.re + b.im * b.im;
    return { re: (a.re * b.re + a.im * b.im) / d, im: (a.im * b.re - a.re * b.im) / d };
  }
  function jd(tau) {
    var C = cd(), r = Math.exp(-2 * Math.PI * tau.im), t = 2 * Math.PI * tau.re;
    var q = { re: r * Math.cos(t), im: r * Math.sin(t) };
    var qi = cdiv({ re: 1, im: 0 }, q);
    var j = { re: qi.re, im: qi.im }, s = { re: -qi.re, im: -qi.im };   // s = q dj/dq
    var qn = { re: 1, im: 0 };
    for (var n = 0; n <= TERMS; n++) {
      var cn = C[n + 1];
      j.re += cn * qn.re; j.im += cn * qn.im;
      s.re += n * cn * qn.re; s.im += n * cn * qn.im;
      qn = cmul(qn, q);
    }
    // dj/dtau = 2 pi i q dj/dq
    return { j: j, dj: { re: -2 * Math.PI * s.im, im: 2 * Math.PI * s.re } };
  }
  function reduce(tau) {
    var z = { re: tau.re, im: tau.im };
    for (var k = 0; k < 200; k++) {
      z.re -= Math.round(z.re);
      var m = z.re * z.re + z.im * z.im;
      if (m < 1 - 1e-12) { z = { re: -z.re / m, im: z.im / m }; } else break;
    }
    return z;
  }
  function squash(z, s) {
    var r = Math.hypot(z.re, z.im);
    if (r === 0) return { re: 0, im: 0 };
    var R = Math.asinh(r / s) / r;
    return { re: z.re * R, im: z.im * R };
  }
  var table = null;
  function buildTable() {
    table = [];
    for (var yi = 0; yi <= 60; yi++) {
      var y = Math.sqrt(3) / 2 + yi * 0.05;
      for (var xi = 0; xi <= 24; xi++) {
        var tau = { re: -0.5 + xi / 24, im: y };
        if (tau.re * tau.re + tau.im * tau.im < 1) continue;
        table.push({ tau: tau, w: squash(jd(tau).j, 200) });
      }
    }
  }
  function invert(w) {
    if (!table) buildTable();
    var ws = squash(w, 200), best = null, bd = Infinity;
    table.forEach(function (t) {
      var d = (t.w.re - ws.re) * (t.w.re - ws.re) + (t.w.im - ws.im) * (t.w.im - ws.im);
      if (d < bd) { bd = d; best = t.tau; }
    });
    var tau = { re: best.re, im: best.im }, scale = Math.max(1, Math.hypot(w.re, w.im));
    for (var it = 0; it < 100; it++) {
      var f = jd(tau), err = { re: f.j.re - w.re, im: f.j.im - w.im };
      if (Math.hypot(err.re, err.im) < 1e-10 * scale) break;
      var step = cdiv(err, f.dj);
      // damp the step so Newton cannot leave the upper half-plane
      var lim = 0.25 * tau.im, sz = Math.hypot(step.re, step.im);
      if (sz > lim) { step.re *= lim / sz; step.im *= lim / sz; }
      tau = { re: tau.re - step.re, im: tau.im - step.im };
      if (tau.im < 0.05) tau.im = 0.05;
      tau = reduce(tau);
    }
    var fin = jd(tau).j;
    if (Math.hypot(fin.re - w.re, fin.im - w.im) > 1e-6 * scale) return null;
    return tau;
  }

  // ── reduced forms and class polynomials ──
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a; }
  function forms(D) {
    var out = [], A = Math.floor(Math.sqrt(-D / 3));
    for (var a = 1; a <= A; a++) {
      for (var b = -a + 1; b <= a; b++) {
        if ((b * b - D) % (4 * a) !== 0) continue;
        var cc = (b * b - D) / (4 * a);
        if (cc < a) continue;
        if (b < 0 && a === cc) continue;
        if (gcd(gcd(a, b), cc) !== 1) continue;
        out.push({ a: a, b: b, c: cc });
      }
    }
    return out;
  }

  // Fixed point: a real number x is the BigInt round(x * 2^P).
  function isqrt(n) {
    if (n < 2n) return n;
    var x = 1n << BigInt(Math.ceil(n.toString(2).length / 2) + 1);   // above the root
    for (;;) {
      var y = (x + n / x) >> 1n;
      if (y >= x) return x;
      x = y;
    }
  }
  function atanInv(k, P) {           // atan(1/k) by its Taylor series
    var K = BigInt(k), K2 = K * K, term = (1n << P) / K, sum = term, n = 1n, sign = -1n;
    while (term !== 0n) {
      term /= K2;
      var t = term / (2n * n + 1n);
      sum += sign * t; sign = -sign; n++;
    }
    return sum;
  }
  function piFixed(P) { return 16n * atanInv(5, P) - 4n * atanInv(239, P); }
  function expFixed(x, P) {          // e^x for fixed-point x, any sign
    var one = 1n << P, k = 0n, y = x;
    var lim = one >> 2n;
    while ((y < 0n ? -y : y) > lim) { y >>= 1n; k++; }
    var sum = one, term = one, n = 1n;
    while (term !== 0n) { term = (term * y >> P) / n; sum += term; n++; }
    for (var i = 0n; i < k; i++) sum = sum * sum >> P;
    return sum;
  }
  function cosSinFixed(t, P) {       // cos t, sin t for |t| <= 4
    var one = 1n << P, cs = one, sn = 0n, term = one, n = 1n;
    for (;;) {
      term = (term * t >> P) / n;
      if (term === 0n) break;
      var m = n % 4n;
      if (m === 1n) sn += term; else if (m === 2n) cs -= term; else if (m === 3n) sn -= term; else cs += term;
      n++;
    }
    return { c: cs, s: sn };
  }
  function fmul(a, b, P) { return { re: (a.re * b.re - a.im * b.im) >> P, im: (a.re * b.im + a.im * b.re) >> P }; }

  function classPoly(D) {
    var F = forms(D), h = F.length;
    // working precision from a double estimate of the coefficient sizes
    var est = 0;
    F.forEach(function (f) { est += Math.log2(1 + Math.exp(Math.PI * Math.sqrt(-D) / f.a)); });
    var bits = Math.ceil(est) + h + 64;
    // terms needed: c(n)|q|^n below 2^-(bits+40) with |q| <= e^{-pi sqrt 3}
    var N = 10;
    while (4 * Math.PI * Math.sqrt(N) - N * Math.PI * Math.sqrt(3) > -(bits + 40) * Math.LN2) N += 5;
    var C = coeffs(N);
    // q^n is rounded at 2^-P and then multiplied by c(n), so carry log2 c(N) extra bits
    var P = BigInt(bits + 40 + C[N + 1].toString(2).length), one = 1n << P;
    var pi = piFixed(P), sq = isqrt(BigInt(-D) << (2n * P));
    var roots = [], fixed = [];
    F.forEach(function (f) {
      var x = pi * sq / one / BigInt(f.a);                 // pi sqrt|D| / a
      var th = -pi * BigInt(f.b) / BigInt(f.a);            // arg q = -pi b / a
      var cs = cosSinFixed(th, P), r = expFixed(-x, P), R = expFixed(x, P);
      var q = { re: r * cs.c >> P, im: r * cs.s >> P };
      var j = { re: R * cs.c >> P, im: -(R * cs.s >> P) };  // q^-1
      var qn = { re: one, im: 0n };
      for (var n = 0; n <= N; n++) {
        j.re += C[n + 1] * qn.re; j.im += C[n + 1] * qn.im;
        qn = fmul(qn, q, P);
      }
      fixed.push(j);
      roots.push({ re: Number(j.re >> (P - 52n)) / 2 ** 52, im: Number(j.im >> (P - 52n)) / 2 ** 52, form: f });
    });
    // prod (x - j_i), coefficients leading first
    var poly = [{ re: one, im: 0n }];
    fixed.forEach(function (j) {
      var next = poly.map(function (z) { return { re: z.re, im: z.im }; });
      next.push({ re: 0n, im: 0n });
      for (var i = 1; i < next.length; i++) {
        var t = fmul(poly[i - 1], j, P);
        next[i].re -= t.re; next[i].im -= t.im;
      }
      poly = next;
    });
    var err = 0, half = one >> 1n;
    var coeffsOut = poly.map(function (z) {
      var k = (z.re >= 0n ? z.re + half : z.re - half) / one;
      var dr = z.re - k * one, di = z.im;
      if (dr < 0n) dr = -dr;
      if (di < 0n) di = -di;
      var e = Number((dr > di ? dr : di) * 10n ** 60n / one) / 1e60;
      err = Math.max(err, e);
      return k;
    });
    return { D: D, forms: F, h: h, bits: bits, roots: roots, coeffs: coeffsOut, err: err };
  }

  function runChecks() {
    var out = [];
    function check(name, ok, detail) { out.push({ name: name, ok: !!ok, detail: detail || '' }); }
    var C = coeffs(500);
    check('c(1..4) = 196884, 21493760, 864299970, 20245856256',
      C[2] === 196884n && C[3] === 21493760n && C[4] === 864299970n && C[5] === 20245856256n);
    check('c(0) = 744', C[1] === 744n);
    // Lehner: minimum valuation over n <= 500 equals the bound for each a present
    [2, 3, 5, 7].forEach(function (p) {
      var rows = valuations(p, 500), byA = {};
      rows.forEach(function (r) { if (r.a > 0) byA[r.a] = Math.min(byA[r.a] === undefined ? Infinity : byA[r.a], r.v); });
      var bad = Object.keys(byA).filter(function (a) { return byA[a] !== lehner[p](+a); });
      check('p = ' + p + ': min v_p(c(n)) over n <= 500 with v_p(n) = a is exactly Lehner\'s bound', bad.length === 0,
        Object.keys(byA).map(function (a) { return a + ':' + byA[a]; }).join(' '));
    });
    var r11 = valuations(11, 500).filter(function (r) { return r.a > 0; });
    check('11 | c(n) for every n <= 500 divisible by 11 (45 values)', r11.length === 45 && r11.every(function (r) { return r.v >= r.a; }));
    var r13 = valuations(13, 500).filter(function (r) { return r.a > 0 && r.v === 0; });
    check('13 does not divide c(13): no congruence at 13', val(C[14], 13) === 0, r13.length + ' of 38 multiples of 13 have v = 0');
    var two = valuations(2, 500).filter(function (r) { return r.a === 1; });
    check('2^11 divides c(n) for all 125 n = 2 mod 4 up to 500', two.length === 125 && two.every(function (r) { return r.v >= 11; }));
    // doubles
    var ji = jd({ re: 0, im: 1 }).j, jr = jd({ re: -0.5, im: Math.sqrt(3) / 2 }).j;
    check('j(i) = 1728, j(rho) = 0 (doubles)', Math.abs(ji.re - 1728) < 1e-6 && Math.abs(jr.re) < 1e-6 && Math.abs(jr.im) < 1e-6);
    var bad = 0, worst = 0;
    [{ re: 0.31, im: 1.4 }, { re: -0.2, im: 1.05 }, { re: 0.45, im: 2.2 }, { re: -0.49, im: 0.9 }, { re: 0.05, im: 1.001 }].forEach(function (t) {
      var w = jd(t).j, back = invert(w);
      if (!back) { bad++; return; }
      worst = Math.max(worst, Math.hypot(back.re - t.re, back.im - t.im));
    });
    check('invert(j(tau)) returns tau for five points of F', bad === 0 && worst < 1e-7, 'worst ' + worst.toExponential(1));
    var neg = jd({ re: -0.5, im: 1.3 }).j, arc = jd({ re: -Math.sin(0.3), im: Math.cos(0.3) }).j, up = jd({ re: 0, im: 1.6 }).j;
    check('boundary: Re tau = -1/2 gives j < 0, arc gives 0 < j < 1728, imaginary axis above i gives j > 1728',
      Math.abs(neg.im) < 1e-6 && neg.re < 0 && Math.abs(arc.im) < 1e-6 && arc.re > 0 && arc.re < 1728 && Math.abs(up.im) < 1e-6 && up.re > 1728);
    check('left half of F maps to Im j > 0', jd({ re: -0.25, im: 1.2 }).j.im > 0 && jd({ re: 0.25, im: 1.2 }).j.im < 0);
    // class polynomials
    function polyStr(r) { return r.coeffs.map(String).join(','); }
    var p15 = classPoly(-15), p23 = classPoly(-23), p163 = classPoly(-163), p4 = classPoly(-4), p3 = classPoly(-3);
    check('H_-15 = x^2 + 191025 x - 121287375', polyStr(p15) === '1,191025,-121287375', polyStr(p15));
    check('H_-23 = x^3 + 3491750 x^2 - 5151296875 x + 12771880859375', polyStr(p23) === '1,3491750,-5151296875,12771880859375', polyStr(p23));
    check('H_-163 = x + 640320^3', polyStr(p163) === '1,' + (640320n ** 3n).toString());
    var p148 = classPoly(-148), p7 = classPoly(-7);
    check('H_-148 = x^2 - 39660183801072000 x - 7898242515936467904000000, H_-7 = x + 3375 (Sage docs)',
      polyStr(p148) === '1,-39660183801072000,-7898242515936467904000000' && polyStr(p7) === '1,3375', polyStr(p148));
    check('H_-4 = x - 1728, H_-3 = x', polyStr(p4) === '1,-1728' && polyStr(p3) === '1,0');
    var worstErr = 0;
    [-15, -20, -23, -39, -47, -71, -95, -119, -167, -191, -239, -251].forEach(function (D) { worstErr = Math.max(worstErr, classPoly(D).err); });
    check('class polynomial coefficients within 1e-20 of integers for twelve D down to -251', worstErr < 1e-20, worstErr.toExponential(1));
    var h = [-3, -4, -7, -8, -11, -15, -20, -23, -47, -71, -239].map(function (D) { return forms(D).length; }).join(',');
    check('class numbers h(D) = 1,1,1,1,1,2,2,3,5,7,15', h === '1,1,1,1,1,2,2,3,5,7,15', h);
    return out;
  }

  var api = {
    coeffs: coeffs, c: c, val: val, valuations: valuations, lehner: lehner,
    jd: jd, invert: invert, reduce: reduce, squash: squash,
    forms: forms, classPoly: classPoly, runChecks: runChecks
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  global.MF11 = api;
})(typeof window !== 'undefined' ? window : this);
