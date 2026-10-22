// 05-valence.js: computations behind the two zero-counting figures of Part 5.
// Attaches MF05 (and module.exports when present). Uses Mod from modular-math.js.
//
//   MF05.bernoulli(k)           exact B_k as {n, d} BigInt fraction
//   MF05.eisConstExact(k)       c_k = -2k/B_k exactly; MF05.eisConst(k) as a double
//   MF05.ek(k, tau)             E_k(tau) from its q-series, summed until the next term is
//                               below double precision relative to the running sum
//   MF05.delta(tau)             Delta(tau) from the integer q-coefficients tau(n)
//   MF05.valenceForm(a, b, t0)  the weight 12 + 4a + 6b form E4^a E6^b (E4^3 D(t0) - E4(t0)^3 D),
//                               which has a zero at t0 besides those of E4^a E6^b; t0 = 'i'
//                               or 'rho' gives E6^2 or E4^3 there (orders 2 and 3)
//   MF05.contour(eps, H)        the boundary of F cut off at Im tau = H, with detours of
//                               radius eps round rho, i and rho + 1: eight pieces, each
//                               {key, label, at(t)} for t in [0, 1], counterclockwise
//   MF05.winding(f, piece)      change of arg f along the piece, in turns, by adaptive steps
//   MF05.arcValue(k, theta)     e^{ik theta/2} E_k(e^{i theta}), real on the unit circle
//   MF05.arcZeros(k)            angles (radians) of the zeros of E_k on the arc strictly
//                               between i and rho, by sign change and bisection
//   MF05.runChecks()            [{name, ok, detail}]
(function (global) {
  'use strict';
  var Mod = global.Mod;
  var C = Mod.complex;
  var RHO = { re: -0.5, im: Math.sqrt(3) / 2 };

  // ── exact Bernoulli numbers ──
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
  var BMAX = 120, B = [frac(1n)];
  (function () {
    function binom(n, k) { var r = 1n; for (var i = 0; i < k; i++) r = r * BigInt(n - i) / BigInt(i + 1); return r; }
    for (var m = 1; m <= BMAX; m++) {
      var s = frac(0n);
      for (var k = 0; k < m; k++) s = fAdd(s, fMul(frac(binom(m + 1, k)), B[k]));
      B[m] = fDiv(frac(-s.n, s.d), frac(BigInt(m + 1)));
    }
  })();
  function bernoulli(k) { return B[k]; }
  function eisConstExact(k) { return fDiv(frac(BigInt(-2 * k)), B[k]); }
  function toNumber(f) {
    // Both parts can pass 1e308 only far beyond k = 120; scale by digit count to be safe.
    var ns = (f.n < 0n ? -f.n : f.n).toString(), ds = f.d.toString();
    var shift = Math.max(0, Math.max(ns.length, ds.length) - 300);
    var p = 10n ** BigInt(shift);
    return Number(f.n / p) / Number(f.d / p);
  }
  var cCache = {};
  function eisConst(k) { if (!(k in cCache)) cCache[k] = toNumber(eisConstExact(k)); return cCache[k]; }

  // sigma_{k-1}(n) * c_k as doubles, cached per weight (sigma in BigInt, rounded once).
  var coefCache = {};
  function coef(k, n) {
    var a = coefCache[k] || (coefCache[k] = [1]);
    while (a.length <= n) {
      var m = a.length, s = 0n, K = BigInt(k - 1);
      for (var d = 1; d <= m; d++) if (m % d === 0) s += BigInt(d) ** K;
      a.push(eisConst(k) * Number(s));
    }
    return a[n];
  }

  function ek(k, tau) {
    var q = C.q(tau), aq = C.abs(q);
    var re = 1, im = 0, qr = 1, qi = 0, scale = 1;
    for (var n = 1; n <= 4000; n++) {
      var t = qr * q.re - qi * q.im; qi = qr * q.im + qi * q.re; qr = t;
      var c = coef(k, n);
      re += c * qr; im += c * qi;
      var size = Math.abs(c) * Math.pow(aq, n);
      scale += size;
      if (n > 5 && size < 1e-17 * Math.max(1, Math.hypot(re, im))) break;
    }
    return { re: re, im: im, scale: scale };
  }

  function delta(tau) {
    var q = C.q(tau), D = Mod.delta.coeffs;
    var re = 0, im = 0, qr = 1, qi = 0;
    for (var n = 1; n < D.length; n++) {
      var t = qr * q.re - qi * q.im; qi = qr * q.im + qi * q.re; qr = t;
      re += D[n] * qr; im += D[n] * qi;
    }
    return { re: re, im: im };
  }

  function cpow(z, n) { var r = { re: 1, im: 0 }; for (var i = 0; i < n; i++) r = C.mul(r, z); return r; }

  function valenceForm(a, b, t0) {
    var base;
    // At the elliptic points the form is E6^2 (double zero at i) or E4^3 (triple zero at
    // rho), written exactly rather than through E6(i) and E4(rho), which round to about 1e-16.
    if (t0 === 'i') base = function (tau) { return cpow(ek(6, tau), 2); };
    else if (t0 === 'rho') base = function (tau) { return cpow(ek(4, tau), 3); };
    else base = generic(t0);
    return function (tau) {
      var f = base(tau);
      if (a) f = C.mul(f, cpow(ek(4, tau), a));
      if (b) f = C.mul(f, cpow(ek(6, tau), b));
      return f;
    };
  }
  function generic(t0) {
    var d0 = delta(t0), e0 = cpow(ek(4, t0), 3);
    // Scale so the two terms are of comparable size near the top of F.
    var s = 1 / Math.max(C.abs(d0), C.abs(e0) * 1e-6, 1e-300);
    d0 = C.scale(d0, s); e0 = C.scale(e0, s);
    return function (tau) {
      var e4 = ek(4, tau);
      return C.sub(C.mul(cpow(e4, 3), d0), C.mul(e0, delta(tau)));
    };
  }

  function contour(eps, H) {
    // Corners and angles on the unit circle (radians from the positive real axis).
    var aRho = 2 * Math.PI / 3, aI = Math.PI / 2, aRho1 = Math.PI / 3;
    var dRho = 2 * Math.asin(eps / 2);   // arc angle cut off by a circle of radius eps at a point of the arc
    var R1 = { re: 0.5, im: Math.sqrt(3) / 2 };
    function onCircle(t) { return { re: Math.cos(t), im: Math.sin(t) }; }
    function around(c, r, t) { return { re: c.re + r * Math.cos(t), im: c.im + r * Math.sin(t) }; }
    function lerp(a, b, t) { return a + (b - a) * t; }
    // Each detour runs clockwise round its corner through the inside of F: at rho from
    // straight up (on the left side) down to the arc, at i over the top from left to right,
    // at rho + 1 from the arc up to the right side.
    var pA = onCircle(aRho - dRho);
    var angA = Math.atan2(pA.im - RHO.im, pA.re - RHO.re);
    var pB = onCircle(aRho1 + dRho);
    var angB = Math.atan2(pB.im - R1.im, pB.re - R1.re);
    var pI1 = onCircle(aI + 2 * Math.asin(eps / 2)), pI2 = onCircle(aI - 2 * Math.asin(eps / 2));
    var angI1 = Math.atan2(pI1.im - 1, pI1.re), angI2 = Math.atan2(pI2.im - 1, pI2.re);
    return [
      { key: 'rho', label: 'detour ρ', at: function (t) { return around(RHO, eps, lerp(Math.PI / 2, angA, t)); } },
      { key: 'arcL', label: 'arc ρ to i', at: function (t) { return onCircle(lerp(aRho - dRho, aI + 2 * Math.asin(eps / 2), t)); } },
      { key: 'i', label: 'detour i', at: function (t) { return around({ re: 0, im: 1 }, eps, lerp(angI1 < 0 ? angI1 + 2 * Math.PI : angI1, angI2, t)); } },
      { key: 'arcR', label: 'arc i to ρ+1', at: function (t) { return onCircle(lerp(aI - 2 * Math.asin(eps / 2), aRho1 + dRho, t)); } },
      { key: 'rho1', label: 'detour ρ+1', at: function (t) { return around(R1, eps, lerp(angB, Math.PI / 2, t)); } },
      { key: 'right', label: 'right side', at: function (t) { return { re: 0.5, im: lerp(R1.im + eps, H, t) }; } },
      { key: 'top', label: 'top', at: function (t) { return { re: lerp(0.5, -0.5, t), im: H }; } },
      { key: 'left', label: 'left side', at: function (t) { return { re: -0.5, im: lerp(H, RHO.im + eps, t) }; } }
    ];
  }

  // Change of arg f along piece.at(t), t from 0 to 1, in turns. Steps are halved until
  // each one turns arg f by less than 0.2 rad, so a zero close to the path is not skipped.
  function winding(f, piece, opts) {
    var n0 = (opts && opts.n) || 64, total = 0, path = opts && opts.path ? [] : null;
    var prevT = 0, prevV = f(piece.at(0));
    if (path) path.push({ t: 0, w: 0 });
    function arg(v) { return Math.atan2(v.im, v.re); }
    function step(t0, v0, t1, depth) {
      var v1 = f(piece.at(t1));
      var d = arg(v1) - arg(v0);
      d -= 2 * Math.PI * Math.round(d / (2 * Math.PI));
      if (Math.abs(d) > 0.2 && depth < 30) {
        var tm = (t0 + t1) / 2;
        var vm = step(t0, v0, tm, depth + 1);
        return step(tm, vm, t1, depth + 1);
      }
      total += d;
      if (path) path.push({ t: t1, w: total / (2 * Math.PI) });
      return v1;
    }
    for (var i = 1; i <= n0; i++) {
      var t = i / n0;
      prevV = step(prevT, prevV, t, 0);
      prevT = t;
    }
    var out = total / (2 * Math.PI);
    return path ? { turns: out, path: path } : out;
  }

  function arcValue(k, theta) {
    var v = ek(k, { re: Math.cos(theta), im: Math.sin(theta) });
    var c = Math.cos(k * theta / 2), s = Math.sin(k * theta / 2);
    return { re: v.re * c - v.im * s, im: v.re * s + v.im * c, scale: v.scale };
  }

  function arcZeros(k, samples) {
    samples = samples || Math.max(200, 8 * k);
    var a = Math.PI / 2, b = 2 * Math.PI / 3, zeros = [];
    var h = (b - a) / samples;
    // Stay 1e-6 rad inside the ends, so the forced zeros at i and rho (and rounding noise
    // around them, about 1e-15) are not counted; the free zeros are much further in.
    var x0 = a + 1e-6, f0 = arcValue(k, x0).re;
    for (var i = 1; i <= samples; i++) {
      var x1 = i === samples ? b - 1e-6 : a + i * h, f1 = arcValue(k, x1).re;
      if (f0 === 0 || f0 * f1 < 0) {
        var lo = x0, hi = x1, flo = f0;
        for (var it = 0; it < 60; it++) {
          var mid = (lo + hi) / 2, fm = arcValue(k, mid).re;
          if (flo * fm <= 0) hi = mid; else { lo = mid; flo = fm; }
        }
        zeros.push((lo + hi) / 2);
      }
      x0 = x1; f0 = f1;
    }
    return zeros;
  }

  function dimM(k) { if (k < 0 || k % 2) return 0; return k % 12 === 2 ? Math.floor(k / 12) : Math.floor(k / 12) + 1; }

  function runChecks() {
    var out = [];
    function check(name, ok, detail) { out.push({ name: name, ok: !!ok, detail: detail || '' }); }
    var c12 = eisConstExact(12);
    check('c_12 = 65520/691', c12.n === 65520n && c12.d === 691n, c12.n + '/' + c12.d);
    var c4 = eisConstExact(4), c6 = eisConstExact(6);
    check('c_4 = 240, c_6 = -504', c4.n === 240n && c4.d === 1n && c6.n === -504n && c6.d === 1n);
    // E4(rho) = 0, E6(i) = 0
    var z4 = C.abs(ek(4, RHO)), z6 = C.abs(ek(6, { re: 0, im: 1 }));
    check('E4(rho) and E6(i) vanish', z4 < 1e-13 && z6 < 1e-13, z4.toExponential(1) + ', ' + z6.toExponential(1));
    // Delta from tau(n) against (E4^3 - E6^2)/1728 at 0.1 + 1.1i
    var t = { re: 0.1, im: 1.1 };
    var dd = delta(t), alt = C.scale(C.sub(cpow(ek(4, t), 3), cpow(ek(6, t), 2)), 1 / 1728);
    check('Delta = (E4^3 - E6^2)/1728', C.abs(C.sub(dd, alt)) < 1e-12 * C.abs(dd), C.abs(C.sub(dd, alt)).toExponential(1));
    // Winding: interior zero counts 1; at i or rho the count drops to 0; weights 16, 18, 22.
    var cases = [
      { a: 0, b: 0, t0: { re: 0.2, im: 1.4 }, want: 1 },
      { a: 0, b: 0, t0: 'i', want: 0 },
      { a: 0, b: 0, t0: 'rho', want: 0 },
      { a: 1, b: 0, t0: 'rho', want: 0 },
      { a: 1, b: 1, t0: { re: -0.3, im: 1.1 }, want: 1 },
      { a: 0, b: 0, t0: { re: 0.1, im: 2.4 }, want: 0 }
    ];
    var pieces = contour(0.02, 2);
    cases.forEach(function (cs) {
      var f = valenceForm(cs.a, cs.b, cs.t0), sum = 0, by = {};
      pieces.forEach(function (p) { var w = winding(f, p); by[p.key] = w; sum += w; });
      check('winding = zeros inside, k = ' + (12 + 4 * cs.a + 6 * cs.b) + ', t0 = ' + (typeof cs.t0 === 'string' ? cs.t0 : cs.t0.re.toFixed(2) + '+' + cs.t0.im.toFixed(2) + 'i'),
        Math.abs(sum - cs.want) < 1e-9, 'total ' + sum.toFixed(12) + ', sides ' + (by.left + by.right).toExponential(1));
    });
    // Arc zeros: count equals dim S_k = dim M_k - 1 for every even k from 4 to 100;
    // e^{ik theta/2} E_k is real on the arc.
    var bad = [], maxIm = 0;
    for (var k = 4; k <= 100; k += 2) {
      var z = arcZeros(k);
      if (z.length !== dimM(k) - 1) bad.push(k + ':' + z.length);
      for (var j = 0; j <= 20; j++) {
        var v = arcValue(k, Math.PI / 2 + j * Math.PI / 120);
        maxIm = Math.max(maxIm, Math.abs(v.im) / v.scale);
      }
    }
    check('zeros of E_k on the open arc = dim S_k, k = 4..100', bad.length === 0, bad.join(' '));
    // The rest of the lattice moves e^{ik theta/2} E_k off 2cos(k theta/2) by less than 2.
    var gap = 0, gapK = 0;
    for (var k2 = 4; k2 <= 100; k2 += 2) for (var j2 = 0; j2 <= 300; j2++) {
      var th = Math.PI / 2 + j2 * (Math.PI / 6) / 300, g = Math.abs(arcValue(k2, th).re - 2 * Math.cos(k2 * th / 2));
      if (g > gap) { gap = g; gapK = k2; }
    }
    check('|e^{ik theta/2} E_k - 2cos(k theta/2)| < 2 on the arc, k = 4..100', gap < 2, 'max ' + gap.toFixed(4) + ' at k = ' + gapK);
    check('e^{ik theta/2} E_k real on the arc', maxIm < 1e-9, 'max |Im| / term size ' + maxIm.toExponential(1));
    var z12 = arcZeros(12);
    check('E_12 zero at 104.56 deg (= 75.44 deg in F)', z12.length === 1 && Math.abs(z12[0] * 180 / Math.PI - 104.56) < 0.01, z12.map(function (x) { return (x * 180 / Math.PI).toFixed(3); }).join());
    return out;
  }

  var api = {
    bernoulli: bernoulli, eisConstExact: eisConstExact, eisConst: eisConst,
    ek: ek, delta: delta, valenceForm: valenceForm, contour: contour, winding: winding,
    arcValue: arcValue, arcZeros: arcZeros, dimM: dimM, runChecks: runChecks
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else global.MF05 = api;
})(typeof window !== 'undefined' ? window : this);
