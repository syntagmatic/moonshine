// 06-eisenstein.js: computations behind the new figures of Part 6.
// Attaches MF06 (module.exports in node). Uses Mod from modular-math.js.
//
//   MF06.bernoulli(k), MF06.eisConstExact(k)  exact B_k and c_k = -2k/B_k ({n, d} BigInt)
//   MF06.e2(tau)                 E_2(tau) = 1 - 24 sum sigma_1(n) q^n
//   MF06.shapeRadius(shape, th)  boundary radius of a summation shape in direction th; a
//                                shape is {aspect, angle} for a rectangle of area 4 rotated by
//                                angle, or {disc: true}
//   MF06.weight2Sums(tau, shape, Rmax, steps)
//                                partial sums of (m tau + n)^-2 over the lattice points inside
//                                R * shape, for R on a geometric grid up to Rmax
//   MF06.weight2Limit(tau, shape) G_2(tau) - pi/y + (1/y) * integral of e^{-2i th} ln r(th)
//   MF06.sigmaRatio(k, N)        sigma_{k-1}(n) / n^{k-1} for n = 1..N (doubles)
//   MF06.zeta(s)                 zeta(s) for real s > 1
//   MF06.rowDirect(k, tau, m, N) sum over |n| <= N of (m tau + n)^-k for one lattice row
//   MF06.rowLipschitz(k, tau, m) the same row from Lipschitz: (-2 pi i)^k/(k-1)! sum d^{k-1} q^{md}
//   MF06.runChecks()
(function (global) {
  'use strict';
  var Mod = global.Mod;
  var C = Mod.complex;

  // ── exact Bernoulli numbers (same recursion as Part 5) ──
  function bgcd(a, b) { if (a < 0n) a = -a; if (b < 0n) b = -b; while (b) { var t = a % b; a = b; b = t; } return a; }
  function frac(n, d) {
    if (d === undefined) d = 1n;
    if (d < 0n) { n = -n; d = -d; }
    var g = bgcd(n, d); if (g === 0n) g = 1n;
    return { n: n / g, d: d / g };
  }
  function fAdd(a, b) { return frac(a.n * b.d + b.n * a.d, a.d * b.d); }
  function fMul(a, b) { return frac(a.n * b.n, a.d * b.d); }
  function fDiv(a, b) { return frac(a.n * b.d, a.d * b.n); }
  var B = [frac(1n)];
  (function () {
    function binom(n, k) { var r = 1n; for (var i = 0; i < k; i++) r = r * BigInt(n - i) / BigInt(i + 1); return r; }
    for (var m = 1; m <= 40; m++) {
      var s = frac(0n);
      for (var k = 0; k < m; k++) s = fAdd(s, fMul(frac(binom(m + 1, k)), B[k]));
      B[m] = fDiv(frac(-s.n, s.d), frac(BigInt(m + 1)));
    }
  })();
  function bernoulli(k) { return B[k]; }
  function eisConstExact(k) { return fDiv(frac(BigInt(-2 * k)), B[k]); }

  function sigma(n, k) { var s = 0; for (var d = 1; d <= n; d++) if (n % d === 0) s += Math.pow(d, k); return s; }

  function e2(tau) {
    var q = C.q(tau), re = 1, im = 0, qr = 1, qi = 0, aq = C.abs(q);
    for (var n = 1; n < 2000; n++) {
      var t = qr * q.re - qi * q.im; qi = qr * q.im + qi * q.re; qr = t;
      var c = -24 * sigma(n, 1);
      re += c * qr; im += c * qi;
      if (n > 5 && Math.abs(c) * Math.pow(aq, n) < 1e-17) break;
    }
    return { re: re, im: im };
  }

  // A rectangle of half-sides sqrt(aspect) by 1/sqrt(aspect), turned by angle, or the unit disc.
  function shapeRadius(shape, th) {
    if (shape.disc) return 1;
    var a = Math.sqrt(shape.aspect), b = 1 / a, t = th - (shape.angle || 0);
    var c = Math.abs(Math.cos(t)), s = Math.abs(Math.sin(t));
    return Math.min(c > 1e-15 ? a / c : Infinity, s > 1e-15 ? b / s : Infinity);
  }
  // The smallest R with w inside R * shape.
  function gauge(shape, w) {
    if (shape.disc) return Math.hypot(w.re, w.im);
    var a = Math.sqrt(shape.aspect), b = 1 / a, ang = shape.angle || 0;
    var c = Math.cos(ang), s = Math.sin(ang);
    var u = w.re * c + w.im * s, v = -w.re * s + w.im * c;
    return Math.max(Math.abs(u) / a, Math.abs(v) / b);
  }

  // Partial sums of w^-2 over lattice points w = m tau + n (not 0) with gauge(w) <= R.
  function weight2Sums(tau, shape, Rmax, steps) {
    steps = steps || 60;
    var y = tau.im, pts = [];
    // Every point of Rmax * shape has |w| <= Rmax * max radius; enumerate that disc.
    var rho = Rmax * (shape.disc ? 1 : Math.max(Math.sqrt(shape.aspect), 1 / Math.sqrt(shape.aspect)));
    var M = Math.ceil(rho / y);
    for (var m = -M; m <= M; m++) {
      var x0 = m * tau.re, yy = m * y;
      if (Math.abs(yy) > rho) continue;
      var half = Math.sqrt(rho * rho - yy * yy);
      for (var n = Math.ceil(-half - x0); n <= Math.floor(half - x0); n++) {
        if (m === 0 && n === 0) continue;
        var w = { re: x0 + n, im: yy };
        var g = gauge(shape, w);
        if (g <= Rmax) {
          var r2 = w.re * w.re + w.im * w.im;
          // w^-2 = conj(w)^2 / |w|^4
          pts.push({ g: g, re: (w.re * w.re - w.im * w.im) / (r2 * r2), im: -2 * w.re * w.im / (r2 * r2) });
        }
      }
    }
    pts.sort(function (p, q) { return p.g - q.g; });
    var out = [], j = 0, sr = 0, si = 0, R0 = 2;
    for (var i = 0; i <= steps; i++) {
      var R = R0 * Math.pow(Rmax / R0, i / steps);
      while (j < pts.length && pts[j].g <= R) { sr += pts[j].re; si += pts[j].im; j++; }
      out.push({ R: R, re: sr, im: si, count: j });
    }
    return out;
  }

  function weight2Limit(tau, shape) {
    var y = tau.im, N = 20000, re = 0, im = 0;
    // Midpoint rule; ln r has only corner kinks, so the error is far below what the page shows.
    for (var i = 0; i < N; i++) {
      var th = (i + 0.5) * 2 * Math.PI / N, l = Math.log(shapeRadius(shape, th));
      re += Math.cos(2 * th) * l; im -= Math.sin(2 * th) * l;
    }
    re *= 2 * Math.PI / N; im *= 2 * Math.PI / N;
    var g2 = C.scale(e2(tau), Math.PI * Math.PI / 3);
    return { re: g2.re - Math.PI / y + re / y, im: g2.im + im / y, g2: g2 };
  }

  function sigmaRatio(k, N) {
    var out = new Float64Array(N + 1);
    // Sieve: add (d / n)^{k-1} = 1 / (n/d)^{k-1} over divisors.
    for (var d = 1; d <= N; d++) {
      var w = Math.pow(d, -(k - 1));
      for (var n = d; n <= N; n += d) out[n] += w;
    }
    return out;
  }

  function zeta(s) {
    // Euler-Maclaurin with 50 terms and a three-term tail correction.
    var N = 50, sum = 0;
    for (var n = 1; n < N; n++) sum += Math.pow(n, -s);
    sum += Math.pow(N, 1 - s) / (s - 1) + 0.5 * Math.pow(N, -s) + s / 12 * Math.pow(N, -s - 1) -
      s * (s + 1) * (s + 2) / 720 * Math.pow(N, -s - 3);
    return sum;
  }

  function cpowInt(z, k) { var r = { re: 1, im: 0 }; for (var i = 0; i < k; i++) r = C.mul(r, z); return r; }

  function rowDirect(k, tau, m, N) {
    var re = 0, im = 0;
    // Add from the outside in, so the small terms are not lost against the large ones.
    for (var n = N; n >= 0; n--) {
      for (var sgn = (n === 0 ? 1 : -1); sgn <= 1; sgn += 2) {
        var w = { re: m * tau.re + sgn * n, im: m * tau.im };
        var p = cpowInt(w, k), r2 = p.re * p.re + p.im * p.im;
        re += p.re / r2; im -= p.im / r2;
      }
    }
    return { re: re, im: im };
  }
  function rowLipschitz(k, tau, m) {
    // (-2 pi i)^k / (k-1)!, k even: (2 pi)^k (-1)^{k/2} / (k-1)!
    var fact = 1; for (var i = 2; i < k; i++) fact *= i;
    var pref = Math.pow(2 * Math.PI, k) * ((k / 2) % 2 ? -1 : 1) / fact;
    var qm = C.q({ re: m * tau.re, im: m * tau.im });
    var re = 0, im = 0, qr = 1, qi = 0, aq = C.abs(qm);
    for (var d = 1; d < 5000; d++) {
      var t = qr * qm.re - qi * qm.im; qi = qr * qm.im + qi * qm.re; qr = t;
      var c = Math.pow(d, k - 1);
      re += c * qr; im += c * qi;
      if (d > 5 && c * Math.pow(aq, d) < 1e-18 * Math.max(1e-300, Math.hypot(re, im))) break;
    }
    return { re: pref * re, im: pref * im };
  }

  function runChecks() {
    var out = [];
    function check(name, ok, detail) { out.push({ name: name, ok: !!ok, detail: detail || '' }); }
    var ck = { 2: [-24n, 1n], 4: [240n, 1n], 6: [-504n, 1n], 8: [480n, 1n], 10: [-264n, 1n], 12: [65520n, 691n], 14: [-24n, 1n], 16: [16320n, 3617n] };
    var okc = Object.keys(ck).every(function (k) { var c = eisConstExact(+k); return c.n === ck[k][0] && c.d === ck[k][1]; });
    check('c_k = -2k/B_k for k = 2..16', okc);
    var i = { re: 0, im: 1 };
    var e2i = e2(i);
    check('E2(i) = 3/pi', Math.abs(e2i.re - 3 / Math.PI) < 1e-13 && Math.abs(e2i.im) < 1e-13, e2i.re.toFixed(15));
    // E2(-1/tau) - tau^2 E2(tau) = 6 tau / (pi i)
    var t = { re: 0.3, im: 1.2 }, st = Mod.sl2z.mobius(Mod.sl2z.S, t);
    var lhs = C.sub(e2(st), C.mul(C.mul(t, t), e2(t)));
    var rhs = C.scale(C.div(t, { re: 0, im: 1 }), 6 / Math.PI);
    check('E2(-1/tau) - tau^2 E2(tau) = 6 tau/(pi i)', C.abs(C.sub(lhs, rhs)) < 1e-12, C.abs(C.sub(lhs, rhs)).toExponential(1));
    // Shape limits at tau = i: wide -> pi, disc and square -> 0, tall -> -pi.
    var Lw = weight2Limit(i, { aspect: 1e6, angle: 0 }), Ld = weight2Limit(i, { disc: true });
    var Ls = weight2Limit(i, { aspect: 1, angle: 0 }), Lt = weight2Limit(i, { aspect: 1e-6, angle: 0 });
    check('weight-2 limits at tau = i: wide pi, disc 0, square 0, tall -pi',
      Math.abs(Lw.re - Math.PI) < 1e-3 && Math.abs(Ld.re) < 1e-12 && Math.abs(Ls.re) < 1e-9 && Math.abs(Lt.re + Math.PI) < 1e-3,
      [Lw.re, Ld.re, Ls.re, Lt.re].map(function (x) { return x.toFixed(5); }).join(', '));
    // Partial sums reach the predicted limit (error falls like 1/R).
    [{ disc: true }, { aspect: 4, angle: 0 }, { aspect: 3, angle: 0.6 }].forEach(function (sh) {
      var tt = { re: 0.2, im: 1.1 };
      var s = weight2Sums(tt, sh, 160, 10), L = weight2Limit(tt, sh), last = s[s.length - 1];
      var err = Math.hypot(last.re - L.re, last.im - L.im);
      check('partial sum at R = 160 near the predicted limit, ' + JSON.stringify(sh), err < 0.03, 'error ' + err.toExponential(2));
    });
    // Rotating the wide rectangle by arg tau and scaling by tau^2 gives E2(-1/tau) (times pi^2/3).
    var tt2 = { re: 0.3, im: 1.2 }, Lr = weight2Limit(tt2, { aspect: 1e8, angle: Math.atan2(tt2.im, tt2.re) });
    var g2s = C.scale(e2(Mod.sl2z.mobius(Mod.sl2z.S, tt2)), Math.PI * Math.PI / 3);
    var viaRot = C.mul(C.mul(tt2, tt2), Lr);
    check('G2(-1/tau) = tau^2 * (limit over the wide rectangle turned by arg tau)', C.abs(C.sub(viaRot, g2s)) < 2e-3, C.abs(C.sub(viaRot, g2s)).toExponential(1));
    // sigma ratios lie in [1, zeta(k-1)) for k >= 4; sigma_1(n)/n is unbounded (n! gives H_m).
    var okr = true;
    [4, 6, 8, 12].forEach(function (k) {
      var r = sigmaRatio(k, 5000), z = zeta(k - 1);
      for (var n = 1; n <= 5000; n++) if (r[n] < 1 - 1e-12 || r[n] >= z) okr = false;
    });
    check('1 <= sigma_{k-1}(n)/n^{k-1} < zeta(k-1), n <= 5000', okr);
    check('zeta(3) = 1.2020569', Math.abs(zeta(3) - 1.2020569031595942) < 1e-12, zeta(3).toFixed(13));
    // Lipschitz row check
    var worst = 0;
    [4, 6, 10].forEach(function (k) {
      for (var m = 1; m <= 3; m++) {
        var a = rowDirect(k, { re: 0.15, im: 0.9 }, m, 20000), b2 = rowLipschitz(k, { re: 0.15, im: 0.9 }, m);
        worst = Math.max(worst, C.abs(C.sub(a, b2)) / Math.max(C.abs(b2), 1e-300));
      }
    });
    check('row sums match Lipschitz q-series', worst < 1e-6, 'worst relative ' + worst.toExponential(1));
    // 691 divides sigma_11(n) first at n = 1381, and for 284 of the n up to 200 000 (about 1 in 700).
    var N = 200000, spf = new Int32Array(N + 1);
    for (var a = 2; a <= N; a++) if (!spf[a]) for (var b = a; b <= N; b += a) if (!spf[b]) spf[b] = a;
    function pmod(x, e) { var r = 1, bb = x % 691; while (e) { if (e & 1) r = r * bb % 691; bb = bb * bb % 691; e >>= 1; } return r; }
    var cnt = 0, first = 0;
    for (var n = 2; n <= N; n++) {
      var mm = n, sg = 1;
      while (mm > 1) {
        var pr = spf[mm], e = 0;
        while (mm % pr === 0) { mm /= pr; e++; }
        var t = 0; for (var j = 0; j <= e; j++) t += pmod(pr, 11 * j);
        sg = sg * (t % 691) % 691;
      }
      if (sg === 0) { cnt++; if (!first) first = n; }
    }
    check('691 | sigma_11(n): first n = 1381, 284 cases up to 200 000', first === 1381 && cnt === 284, 'first ' + first + ', count ' + cnt + ' (1 in ' + Math.round(N / cnt) + ')');
    return out;
  }

  var api = {
    bernoulli: bernoulli, eisConstExact: eisConstExact, e2: e2, shapeRadius: shapeRadius,
    weight2Sums: weight2Sums, weight2Limit: weight2Limit, sigmaRatio: sigmaRatio, zeta: zeta,
    rowDirect: rowDirect, rowLipschitz: rowLipschitz, runChecks: runChecks
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else global.MF06 = api;
})(typeof window !== 'undefined' ? window : this);
