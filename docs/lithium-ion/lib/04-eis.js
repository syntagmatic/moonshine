// 04-eis.js: impedance helpers for Part 4 (Impedance Spectroscopy).
// Attaches LI04 to window (module.exports in node). Needs Li (battery-math.js).
// No DOM access at load time.
//
//  - complex arithmetic and circuit impedances: the page's Randles circuit, a two-arc
//    cell (an SEI arc in series with Randles), and Part 2's loss model as a small-signal
//    impedance (double layer, Butler-Volmer slope, spherical diffusion);
//  - seeded synthetic spectra with relative Gaussian noise;
//  - a Levenberg-Marquardt complex nonlinear least-squares fit (modulus weighting);
//  - the linear Kramers-Kronig test of Schoenleber et al. (2014): a Voigt series with
//    fixed, log-spaced time constants fitted by linear least squares.
(function (global) {
  var Li = global.Li;
  var R_GAS = 8.31446, F = 96485.33212;

  // ── complex numbers as [re, im] ──
  function add(a, b) { return [a[0] + b[0], a[1] + b[1]]; }
  function mul(a, b) { return [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]]; }
  function inv(a) { var m = a[0] * a[0] + a[1] * a[1]; return [a[0] / m, -a[1] / m]; }
  function div(a, b) { return mul(a, inv(b)); }
  function csqrt(a) {
    var r = Math.hypot(a[0], a[1]), re = Math.sqrt((r + a[0]) / 2), im = Math.sqrt(Math.max(0, (r - a[0]) / 2));
    return [re, a[1] < 0 ? -im : im];
  }
  function ccoth(a) {
    // coth(x + iy) = (sinh 2x - i sin 2y) / (cosh 2x - cos 2y); large x -> 1
    var x = a[0], y = a[1];
    if (x > 20) return [1, 0];
    var d = Math.cosh(2 * x) - Math.cos(2 * y);
    return [Math.sinh(2 * x) / d, -Math.sin(2 * y) / d];
  }
  // (j w)^phi
  function jwPow(w, phi) { var m = Math.pow(w, phi); return [m * Math.cos(phi * Math.PI / 2), m * Math.sin(phi * Math.PI / 2)]; }

  // ── circuits (Z as [re, im], im < 0 capacitive) ──
  function randles(w, p) {
    var z = Li.eis.randles(w, p.Rs, p.Rct, p.Cdl, p.sigmaW, p.phi == null ? 1 : p.phi);
    return [z.re, z.im];
  }
  // R || CPE(Q, phi)
  function rq(w, R, Q, phi) { return inv(add([1 / R, 0], mul([Q, 0], jwPow(w, phi)))); }
  // Two-arc cell: Rs + (Rsei || Csei) + [ (Rct + W) || Cdl ], ideal capacitors.
  function twoArc(w, p) {
    var zf = [p.Rct + p.sigmaW / Math.sqrt(w), -p.sigmaW / Math.sqrt(w)];
    var zr = inv(add(inv(zf), [0, w * p.Cdl]));
    return add(add([p.Rs, 0], rq(w, p.Rsei, p.Csei, 1)), zr);
  }
  // One-arc fit model: Rs + [ (Rct + W) || CPE(Q, phi) ] (the page's Randles).
  function oneArc(w, q) { return randles(w, { Rs: q[0], Rct: q[1], Cdl: q[2], sigmaW: q[3], phi: q[4] }); }

  // Part 2's loss model linearised: per unit particle area, R_ohm + [ (R_ct + Z_d) || C_dl ],
  // Z_d the Nernst-form spherical diffusion impedance whose step response is the kernel
  // of lib/02-load.js: Z_d = (RT/(F^2 c_avg)) (R_p/D) [1/(sqrt(s) coth sqrt(s) - 1) - 3/s],
  // s = j w R_p^2 / D. Divided by an electrode area (m^2) to give ohms.
  function part2Z(w, area, soc, T_C) {
    var L2 = global.LI02, lin = L2.linear(soc, T_C), dif = L2.diffusion(soc, T_C), P = L2.P;
    var T_K = 273.15 + T_C, cAvg = L2.xOfSoc(soc) * P.C_MAX;
    var s = [0, w * dif.TD], rs = csqrt(s);
    var g = add(inv(add(mul(rs, ccoth(rs)), [-1, 0])), mul([-3, 0], inv(s)));
    var zd = mul([R_GAS * T_K / (F * F * cAvg) * P.R_P / dif.D, 0], g);
    var zf = add([lin.ct, 0], zd);
    var z = add([lin.ohm, 0], inv(add(inv(zf), [0, w * P.C_DL])));
    return [z[0] / area, z[1] / area];
  }

  function freqs(fMin, fMax, perDecade) {
    var out = [], n = Math.round(Math.log10(fMax / fMin) * perDecade);
    for (var k = 0; k <= n; k++) out.push(fMin * Math.pow(10, k * Math.log10(fMax / fMin) / n));
    return out;
  }

  // Synthetic measurement: Z at each f (Hz), plus relative Gaussian noise of sd `noise`
  // times |Z| on each part, from a seeded generator.
  function measure(fs, zfun, noise, seed) {
    var r = Li.rand.rng(seed);
    return fs.map(function (f) {
      var z = zfun(2 * Math.PI * f, f), m = Math.hypot(z[0], z[1]);
      return { f: f, re: z[0] + noise * m * Li.rand.normal(r), im: z[1] + noise * m * Li.rand.normal(r) };
    });
  }

  // ── Levenberg-Marquardt on log-parameters ──
  // model(w, q) -> [re, im]; data [{f, re, im}]; q0 positive start; fixed: indices held.
  // Residuals are relative to |Z_data| (modulus weighting). Returns {q, chi2, resid}.
  function fitLM(model, data, q0, opts) {
    opts = opts || {};
    var bounds = opts.bounds || {};
    var n = q0.length, lq = q0.map(Math.log), lambda = 1e-2;
    function qOf(l) { return l.map(function (v, i) { var e = Math.exp(v); var b = bounds[i]; return b ? Math.min(b[1], Math.max(b[0], e)) : e; }); }
    function res(l) {
      var q = qOf(l), out = [];
      data.forEach(function (d) {
        var z = model(2 * Math.PI * d.f, q), m = Math.hypot(d.re, d.im);
        out.push((z[0] - d.re) / m, (z[1] - d.im) / m);
      });
      return out;
    }
    function ss(r) { var s = 0; for (var i = 0; i < r.length; i++) s += r[i] * r[i]; return s; }
    var r = res(lq), cost = ss(r);
    for (var it = 0; it < (opts.iters || 200); it++) {
      var J = [];
      for (var j = 0; j < n; j++) {
        var lp = lq.slice(); lp[j] += 1e-6;
        var rp = res(lp);
        J.push(rp.map(function (v, k) { return (v - r[k]) / 1e-6; }));
      }
      var A = [], g = [];
      for (var a = 0; a < n; a++) {
        A.push([]); var gs = 0;
        for (var b = 0; b < n; b++) { var s = 0; for (var k = 0; k < r.length; k++) s += J[a][k] * J[b][k]; A[a].push(s); }
        for (var k2 = 0; k2 < r.length; k2++) gs += J[a][k2] * r[k2];
        g.push(-gs);
      }
      var improved = false;
      for (var tries = 0; tries < 12; tries++) {
        var M = A.map(function (row, i) { return row.map(function (v, k) { return v + (i === k ? lambda * (A[i][i] + 1e-12) : 0); }); });
        var dq = solve(M, g.slice());
        if (!dq) { lambda *= 10; continue; }
        var ln = lq.map(function (v, i) { return v + dq[i]; });
        var rn = res(ln), cn = ss(rn);
        if (cn < cost) { lq = ln; r = rn; var rel = (cost - cn) / cost; cost = cn; lambda = Math.max(1e-9, lambda / 5); improved = true; if (rel < 1e-10) it = 1e9; break; }
        lambda *= 8;
      }
      if (!improved) break;
    }
    return { q: qOf(lq), chi2: cost, resid: r };
  }
  // Gaussian elimination with partial pivoting; returns null if singular.
  function solve(A, b) {
    var n = b.length;
    for (var c = 0; c < n; c++) {
      var p = c;
      for (var i = c + 1; i < n; i++) if (Math.abs(A[i][c]) > Math.abs(A[p][c])) p = i;
      if (Math.abs(A[p][c]) < 1e-300) return null;
      var t = A[c]; A[c] = A[p]; A[p] = t; var tb = b[c]; b[c] = b[p]; b[p] = tb;
      for (var i2 = c + 1; i2 < n; i2++) {
        var f = A[i2][c] / A[c][c];
        for (var k = c; k < n; k++) A[i2][k] -= f * A[c][k];
        b[i2] -= f * b[c];
      }
    }
    var x = new Array(n);
    for (var r = n - 1; r >= 0; r--) {
      var s = b[r];
      for (var k2 = r + 1; k2 < n; k2++) s -= A[r][k2] * x[k2];
      x[r] = s / A[r][r];
    }
    return x;
  }

  // ── linear Kramers-Kronig test ──
  // Z = R0 + sum_k R_k / (1 + j w tau_k) + 1/(j w C0), tau_k log-spaced from 1/w_max to
  // 1/w_min, M elements. All terms are causal and linear, so the fit can only follow the
  // part of the data that obeys Kramers-Kronig; what is left over is the inconsistency.
  // Linear least squares on real and imaginary parts together, weighted by 1/|Z|.
  // mode 'complex' fits real and imaginary parts together. mode 'imag' fits the
  // imaginary part alone, then predicts the real part from it (only the offset R0 is
  // taken from the real data): the real part computed from the imaginary part.
  function linKK(data, M, mode, extend) {
    mode = mode || 'complex';
    var wMin = 2 * Math.PI * data[0].f, wMax = 2 * Math.PI * data[data.length - 1].f;
    if (wMin > wMax) { var t = wMin; wMin = wMax; wMax = t; }
    if (extend) { wMin /= extend; wMax *= extend; }
    var taus = [];
    for (var k = 0; k < M; k++) taus.push(Math.pow(10, Math.log10(1 / wMax) + k * Math.log10(wMax / wMin) / (M - 1)));
    // Unknowns: R0, R_1..R_M, 1/C0.
    var nP = M + 2, rows = [], rhs = [];
    data.forEach(function (d) {
      var w = 2 * Math.PI * d.f, m = Math.hypot(d.re, d.im);
      var re = [1 / m], im = [0];
      taus.forEach(function (tau) { var den = 1 + w * w * tau * tau; re.push(1 / den / m); im.push(-w * tau / den / m); });
      re.push(0); im.push(-1 / w / m);
      if (mode === 'complex') { rows.push(re); rhs.push(d.re / m); }
      rows.push(im); rhs.push(d.im / m);
    });
    var cols = [];
    for (var c = 0; c < nP; c++) if (mode === 'complex' || c > 0) cols.push(c);
    var x = lstsq(rows, rhs, cols, nP);
    if (mode !== 'complex') {
      // R0 from the real part, everything else held.
      var num = 0, den = 0;
      data.forEach(function (d) {
        var w = 2 * Math.PI * d.f, m = Math.hypot(d.re, d.im), re = 0;
        taus.forEach(function (tau, k) { re += x[k + 1] / (1 + w * w * tau * tau); });
        num += (d.re - re) / (m * m); den += 1 / (m * m);
      });
      x[0] = num / den;
    }
    var fit = data.map(function (d) {
      var w = 2 * Math.PI * d.f, re = x[0], im = -x[nP - 1] / w;
      taus.forEach(function (tau, k) { var den = 1 + w * w * tau * tau; re += x[k + 1] / den; im += -x[k + 1] * w * tau / den; });
      var m = Math.hypot(d.re, d.im);
      return { f: d.f, re: re, im: im, dRe: (d.re - re) / m, dIm: (d.im - im) / m };
    });
    return { coef: x, taus: taus, fit: fit };
  }
  // Least squares over the listed columns (others zero), normal equations with column
  // scaling and a tiny ridge.
  function lstsq(rows, rhs, cols, nP) {
    var n = cols.length, A = [], b = [];
    for (var i = 0; i < n; i++) {
      A.push([]); var s = 0, ci = cols[i];
      for (var j = 0; j < n; j++) { var t2 = 0, cj = cols[j]; for (var r = 0; r < rows.length; r++) t2 += rows[r][ci] * rows[r][cj]; A[i].push(t2); }
      for (var r2 = 0; r2 < rows.length; r2++) s += rows[r2][ci] * rhs[r2];
      b.push(s);
    }
    var sc = A.map(function (row, i) { return Math.sqrt(Math.abs(A[i][i])) || 1; });
    var As = A.map(function (row, i) { return row.map(function (v, j) { return v / (sc[i] * sc[j]) + (i === j ? 1e-12 : 0); }); });
    var xs = solve(As, b.map(function (v, i) { return v / sc[i]; }));
    var x = new Array(nP).fill(0);
    cols.forEach(function (c, i) { x[c] = xs[i] / sc[i]; });
    return x;
  }

  // The two fits of Figure 5. data: a measured spectrum. Returns the one-arc
  // (Randles with a CPE) and two-arc fits, each with chi^2 per degree of freedom in
  // units of the noise variance, and the two-arc fit from the best of several starts.
  function twoArcModel(w, q) { return twoArc(w, { Rs: q[0], Rsei: q[1], Csei: q[2], Rct: q[3], Cdl: q[4], sigmaW: q[5] }); }
  function fitBoth(data, noise) {
    var n = data.length * 2;
    var hf = data.reduce(function (a, d) { return d.f > a.f ? d : a; });
    var Rs0 = hf.re, arc0 = 0.15, sig0 = 0.08;
    var one = fitLM(oneArc, data, [Rs0, arc0, 0.05, sig0, 0.9], { bounds: { 4: [0.3, 1] } });
    one.chi = one.chi2 / (n - 5) / (noise * noise);
    var best = null;
    [0.2, 0.5].forEach(function (split) {
      [1e-4, 3e-4, 1e-3, 3e-3].forEach(function (tauSei) {
        var Rsei = arc0 * split, Rct = arc0 * (1 - split);
        var f = fitLM(twoArcModel, data, [Rs0, Rsei, tauSei / Rsei, Rct, 0.05, sig0]);
        if (!best || f.chi2 < best.chi2) best = f;
      });
    });
    best.chi = best.chi2 / (n - 6) / (noise * noise);
    // Order the two arcs so q[1] is the faster one (the SEI arc by convention).
    var q = best.q;
    if (q[1] * q[2] > q[3] * q[4]) best.q = [q[0], q[3], q[4], q[1], q[2], q[5]];
    return { one: one, two: best };
  }

  // Measurement clock of a sweep from high to low frequency: each point takes
  // max(minDwell, cycles / f) seconds. Returns the time at the middle of each point.
  function sweepTimes(fs, cycles, minDwell) {
    var order = fs.map(function (f, i) { return i; }).sort(function (a, b) { return fs[b] - fs[a]; });
    var t = 0, out = new Array(fs.length);
    order.forEach(function (i) { var d = Math.max(minDwell, cycles / fs[i]); out[i] = t + d / 2; t += d; });
    return { mid: out, total: t };
  }

  // ── the page's synthetic experiments ──
  var NOISE = 0.002;                         // relative noise per part, 0.2% of |Z|
  var DATA_F = freqs(0.01, 1e6, 8);          // 10 mHz to 1 MHz, 8 points per decade
  var TRUE2 = { Rs: 0.02, Rsei: 0.03, Rct: 0.12, Cdl: 0.05, sigmaW: 0.08 };
  // Two-arc cell whose SEI arc is K times faster than the charge-transfer arc.
  function twoArcData(K) {
    var p = Object.assign({}, TRUE2);
    p.Csei = p.Rct * p.Cdl / K / p.Rsei;
    return { p: p, data: measure(DATA_F, function (w) { return twoArc(w, p); }, NOISE, 7) };
  }
  // The page's circuit measured while the cell cools by dT kelvin over a sweep from
  // 1 MHz down to 10 mHz (3 cycles or 1 s per point). R_s, R_ct and sigma_W follow one
  // Arrhenius factor with Part 2's 40 kJ/mol.
  var SWEEP = sweepTimes(DATA_F, 3, 1);
  function driftData(p, dT, Ea) {
    Ea = Ea || 40000;
    var T0 = 298.15;
    var idx = {};
    DATA_F.forEach(function (f, i) { idx[f] = i; });
    var data = measure(DATA_F, function (w, f) {
      var T = T0 - dT * SWEEP.mid[idx[f]] / SWEEP.total;
      var k = Math.exp(Ea / R_GAS * (1 / T - 1 / T0));
      return randles(w, { Rs: p.Rs * k, Rct: p.Rct * k, Cdl: p.Cdl, sigmaW: p.sigmaW * k, phi: p.phi });
    }, NOISE, 11);
    return data;
  }
  var KK_M = 40;           // Voigt elements, 5 per decade

  // Local maximum of -Z'' in the arc (between 1 Hz and 100 kHz), and the phase minimum.
  function arcApex(p) {
    var best = null, prev = null;
    for (var l = 0; l <= 5; l += 0.001) {
      var w = 2 * Math.PI * Math.pow(10, l), z = randles(w, p), v = -z[1];
      if (prev && prev.v > v && (!prev.pp || prev.v > prev.pp) && (!best || prev.v > best.v)) best = prev;
      prev = { f: w / (2 * Math.PI), v: v, re: z[0], pp: prev ? prev.v : null };
    }
    return best;
  }
  function phaseMin(zfun) {
    var best = { f: 0, deg: 0 };
    for (var l = -2; l <= 6; l += 0.002) {
      var f = Math.pow(10, l), z = zfun(2 * Math.PI * f), deg = Math.atan2(z[1], z[0]) * 180 / Math.PI;
      if (deg < best.deg) best = { f: f, deg: deg };
    }
    return best;
  }

  function runChecks() {
    var out = [];
    function chk(name, ok, detail) { out.push({ name: 'LI04 ' + name, ok: !!ok, detail: detail }); }
    var def = { Rs: 0.02, Rct: 0.15, Cdl: 0.05, sigmaW: 0.08, phi: 0.92 };
    // complex helpers against the library's Randles
    var zr = randles(100, { Rs: 0.02, Rct: 0.15, Cdl: 0.05, sigmaW: 0, phi: 1 });
    var zh = add([0.02, 0], inv([1 / 0.15, 100 * 0.05]));
    chk('complex RC matches Li.eis.randles', Math.abs(zr[0] - zh[0]) < 1e-12 && Math.abs(zr[1] - zh[1]) < 1e-12, zr.map(function (v) { return v.toFixed(6); }).join(', '));
    // Part 2's cell as an impedance
    if (global.LI02) {
      var lin = global.LI02.linear(0.5, 25), A = 0.9;
      var dc = part2Z(2 * Math.PI * 1e-7, A, 0.5, 25), hi = part2Z(2 * Math.PI * 1e6, A, 0.5, 25);
      chk('Part 2 cell: DC limit is (R_ohm + R_ct + R_diff)/A = 71.4 mOhm', Math.abs(dc[0] - (lin.ohm + lin.ct + lin.diff) / A) < 1e-5, (dc[0] * 1e3).toFixed(3));
      chk('Part 2 cell: 1 MHz limit is R_ohm/A = 20.0 mOhm', Math.abs(hi[0] - lin.ohm / A) < 1e-5, (hi[0] * 1e3).toFixed(3));
      var z10m = part2Z(2 * Math.PI * 0.01, A, 0.5, 25);
      chk("Part 2 cell: -Z'' at 10 mHz under 1 mOhm", -z10m[1] < 1e-3, (-z10m[1] * 1e3).toFixed(2) + ' mOhm');
      var pm2 = phaseMin(function (w) { return part2Z(w, A, 0.5, 25); });
      chk('Part 2 cell: phase minimum -32.9 deg at 34 Hz', pm2.f > 33 && pm2.f < 35.5 && Math.abs(pm2.deg + 32.9) < 0.1, pm2.f.toFixed(1) + ' Hz, ' + pm2.deg.toFixed(1) + ' deg');
    }
    // default circuit: arc apex and phase minimum
    var ap = arcApex(def);
    chk('default arc apex at 28.6 Hz, not 1/(2 pi Rct Cdl) = 21.2 Hz', Math.abs(ap.f - 28.6) < 0.2, ap.f.toFixed(2) + ' Hz');
    var pm = phaseMin(function (w) { return randles(w, def); });
    chk('default phase minimum -47.0 deg at about 100 Hz', Math.abs(pm.deg + 47.0) < 0.1 && pm.f > 95 && pm.f < 106, pm.f.toFixed(1) + ' Hz, ' + pm.deg.toFixed(2));
    var tail = randles(2 * Math.PI * 0.01, def);
    chk("default -Z'' at 10 mHz is 0.32 ohm", Math.abs(-tail[1] - 0.32) < 0.005, (-tail[1]).toFixed(3));
    // Lin-KK passes clean data
    var clean = DATA_F.map(function (f) { var z = randles(2 * Math.PI * f, def); return { f: f, re: z[0], im: z[1] }; });
    var kk0 = linKK(clean, KK_M);
    var m0 = 0; kk0.fit.forEach(function (q) { m0 = Math.max(m0, Math.abs(q.dRe), Math.abs(q.dIm)); });
    chk('Lin-KK residual on noise-free Randles under 0.2% (method bias)', m0 < 2e-3, (m0 * 100).toFixed(3) + '%');
    // drift experiment, default 1.5 K over the sweep
    chk('sweep 1 MHz to 10 mHz takes about 21 minutes', Math.abs(SWEEP.total / 60 - 20.7) < 0.2, (SWEEP.total / 60).toFixed(1) + ' min');
    function kkStats(dT) {
      var kk = linKK(driftData(def, dT), KK_M), n = 0, mx = 0, fx = 0;
      kk.fit.forEach(function (q) {
        [q.dRe, q.dIm].forEach(function (v) { if (Math.abs(v) > 3 * NOISE) n++; if (Math.abs(v) > mx) { mx = Math.abs(v); fx = q.f; } });
      });
      return { n: n, max: mx, f: fx };
    }
    var k0 = kkStats(0), k05 = kkStats(0.5), k15 = kkStats(1.5);
    chk('no drift: no Lin-KK residual beyond 3 sd', k0.n === 0, 'max ' + (k0.max * 100).toFixed(2) + '%');
    chk('0.5 K cooling: no Lin-KK residual beyond 3 sd', k05.n === 0, 'max ' + (k05.max * 100).toFixed(2) + '%');
    chk('1.5 K cooling: 9 residuals beyond 3 sd, largest 1.05% below 0.1 Hz', k15.n === 9 && Math.abs(k15.max * 100 - 1.05) < 0.03 && k15.f < 0.1,
      k15.n + ' points, max ' + (k15.max * 100).toFixed(2) + '% at ' + k15.f.toPrecision(2) + ' Hz');
    // two-arc data at K = 1.25: both circuits fit within noise
    var d = twoArcData(1.25), fb = fitBoth(d.data, NOISE);
    chk('K 1.25: one-arc chi2/nu 1.15, R_ct 0.150 (true 0.120 + 0.030 SEI)', Math.abs(fb.one.chi - 1.15) < 0.02 && Math.abs(fb.one.q[1] - 0.150) < 0.0005,
      fb.one.chi.toFixed(3) + ', ' + fb.one.q[1].toFixed(4));
    chk('K 1.25: two-arc chi2/nu 1.08 splits 0.057 + 0.094', Math.abs(fb.two.chi - 1.08) < 0.02 && Math.abs(fb.two.q[1] - 0.057) < 0.001 && Math.abs(fb.two.q[3] - 0.094) < 0.001,
      fb.two.chi.toFixed(3) + ', ' + fb.two.q[1].toFixed(4) + ' + ' + fb.two.q[3].toFixed(4));
    var d3 = twoArcData(3), fb3 = fitBoth(d3.data, NOISE);
    chk('K 3: one-arc chi2/nu above 10, two-arc recovers 0.030 + 0.120', fb3.one.chi > 10 && Math.abs(fb3.two.q[1] - 0.030) < 0.001 && Math.abs(fb3.two.q[3] - 0.120) < 0.001,
      fb3.one.chi.toFixed(1) + '; ' + fb3.two.q[1].toFixed(4) + ' + ' + fb3.two.q[3].toFixed(4));
    return out;
  }


  var api = {
    add: add, mul: mul, inv: inv, div: div, csqrt: csqrt, ccoth: ccoth,
    randles: randles, twoArc: twoArc, oneArc: oneArc, part2Z: part2Z, freqs: freqs, measure: measure,
    fitLM: fitLM, fitBoth: fitBoth, twoArcModel: twoArcModel, linKK: linKK, sweepTimes: sweepTimes,
    NOISE: NOISE, DATA_F: DATA_F, TRUE2: TRUE2, SWEEP: SWEEP, KK_M: KK_M, twoArcData: twoArcData, driftData: driftData,
    arcApex: arcApex, phaseMin: phaseMin, runChecks: runChecks
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else global.LI04 = api;
})(typeof window !== 'undefined' ? window : this);
