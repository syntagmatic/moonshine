// 02-load.js: the loss-stack model of Part 2 (Voltage Under Load), in one place.
// Attaches LI02 to window (and module.exports in node). Needs Li (battery-math.js).
// No DOM access at load time.
//
// Currents are per unit area of particle surface (A/m^2), resistances area-specific
// (ohm m^2). 1 C is 3 A/m^2. The constants are the page's stylised choices, kept as
// they were; what changed in the 2026-10 enrichment:
//  - SOC is the cell's SOC, mapped onto graphite x as in Parts 1 and 5 (Li.cell.xOfSoc:
//    the LG M50 balance for NMC, x = 0.026..0.911; 0.14..0.895 for LFP), not the full
//    graphite range. Functions without a chem argument use the NMC cell;
//  - discharge ends at a 2.5 V lower cutoff (the LG M50's, Chen et al. 2020) instead of
//    clamping eta_diff at -RT/F ln(0.001) = 177 mV once i passed i_lim;
//  - a time-domain version: double-layer charging and spherical solid diffusion whose
//    steady state is exactly the static eta_diff, so the pulse figure and the SOC sweep
//    are one model.
(function (global) {
  var Li = global.Li;
  var R_GAS = 8.31446, F = 96485.33212, T0 = 298.15;
  var P = {
    I_1C: 3,          // A/m^2 at 1 C
    ALPHA: 0.5,       // Butler-Volmer symmetry factor
    I0_REF: 0.6,      // A/m^2 exchange current at 25 C
    EA_CT: 40000,     // J/mol, Arrhenius activation of i0
    R_OHM: 0.018,     // ohm m^2
    I_LIM_REF: 15,    // A/m^2 diffusion-limited current at x = 1, 25 C (stylised)
    V_CUT: 2.5,       // V, lower cutoff (LG M50, Chen et al. 2020)
    C_DL: 0.2,        // F/m^2 double-layer capacity (PyBaMM's Chen2020 set; not in the paper)
    R_P: 5.86e-6,     // m, graphite particle radius (Chen et al. 2020, Table VII)
    C_MAX: 29583      // mol/m^3, graphite maximum concentration (Chen et al. 2020, Table VII)
  };

  function TK(T_C) { return 273.15 + T_C; }
  function xOfSoc(soc, chem) { return Li.cell.xOfSoc(soc, chem || 'NMC'); }
  function i0Of(T_K) { return P.I0_REF * Math.exp(-P.EA_CT / R_GAS * (1 / T_K - 1 / T0)); }
  function iLimOf(x, T_K) {
    var socFactor = Math.max(0.05, x * (1 - 0.35 * Math.exp(-4 * x)));
    return P.I_LIM_REF * socFactor * Math.exp(0.5 * (T_K - T0) / T0);
  }
  // Nernst form: c_surf / c_avg = 1 - r, eta = -RT/F ln(1 - r). Infinite once the
  // surface is empty (r >= 1).
  function etaOfRatio(r, T_K) {
    if (r <= 0) return 0;
    if (r >= 1) return Infinity;
    return -(R_GAS * T_K / F) * Math.log(1 - r);
  }
  function etaCt(i, T_K) {
    if (i <= 0) return 0;
    return Math.abs(Li.bv.invert(i, i0Of(T_K), P.ALPHA, T_K));
  }

  // Steady loss stack at C-rate C, cell SOC soc, temperature T_C (deg C).
  function losses(C, soc, T_C, chem) {
    var T_K = TK(T_C), x = xOfSoc(soc, chem), i = P.I_1C * C;
    var ocv = Li.cell.ocvSoc(soc, chem);
    var iLim = iLimOf(x, T_K);
    var IR = P.R_OHM * i, ct = etaCt(i, T_K), df = etaOfRatio(i / iLim, T_K);
    return { ocv: ocv, IR: IR, ct: ct, diff: df, vcell: ocv - IR - ct - df, i: i, iLim: iLim, x: x };
  }

  // SOC at which a constant-current discharge reaches the cutoff (0 if it never does,
  // 1 if it starts below it). V_cell rises with SOC, so bisection.
  function cutoffSoc(C, T_C, chem) {
    function f(s) { return losses(C, s, T_C, chem).vcell - P.V_CUT; }
    if (f(0) > 0) return 0;
    if (!(f(1) > 0)) return 1;
    var lo = 0, hi = 1;
    for (var k = 0; k < 50; k++) { var m = (lo + hi) / 2; if (f(m) > 0) hi = m; else lo = m; }
    return (lo + hi) / 2;
  }
  // Largest C-rate the cell can hold at this SOC before V_cell reaches the cutoff.
  function cLimit(soc, T_C, chem) {
    var cMax = iLimOf(xOfSoc(soc, chem), TK(T_C)) / P.I_1C;
    var lo = 0, hi = cMax;
    for (var k = 0; k < 60; k++) {
      var m = (lo + hi) / 2;
      if (losses(m, soc, T_C, chem).vcell > P.V_CUT) lo = m; else hi = m;
    }
    return lo;
  }

  // Small-current (linear) resistances, ohm m^2: what each loss looks like for a
  // current small enough that every law is a straight line.
  function linear(soc, T_C) {
    var T_K = TK(T_C), RT_F = R_GAS * T_K / F;
    var iLim = iLimOf(xOfSoc(soc), T_K);
    return { ohm: P.R_OHM, ct: RT_F / i0Of(T_K), diff: RT_F / iLim };
  }
  // Effective solid diffusivity implied by i_lim = 5 F D c_avg / R_p (steady spherical
  // depletion reaching zero at the surface), and the diffusion time R_p^2 / D.
  function diffusion(soc, T_C) {
    var x = xOfSoc(soc), iLim = iLimOf(x, TK(T_C));
    var D = iLim * P.R_P / (5 * F * x * P.C_MAX);
    return { D: D, TD: P.R_P * P.R_P / D, tau1: P.R_P * P.R_P / D / (ROOTS[0] * ROOTS[0]) };
  }

  // ── sphere kernel ──
  // Constant flux j out of a sphere from uniform c: c_avg - c_surf = (j R/D) [1/5 -
  // 2 sum exp(-l_n^2 tau)/l_n^2], tau = D t / R^2, tan l_n = l_n (Crank, eq. 6.62).
  // k(tau) is that bracket times 5, so k -> 1 at steady state. Short times use the
  // large-s expansion of the Laplace solution: k = 10 sqrt(tau/pi) - 10 tau + ...
  var ROOTS = (function () {
    var out = [];
    for (var n = 1; n <= 300; n++) {
      var lo = n * Math.PI + 1e-9, hi = n * Math.PI + Math.PI / 2 - 1e-9;
      for (var k = 0; k < 80; k++) {
        var m = (lo + hi) / 2;
        if (Math.tan(m) - m < 0) lo = m; else hi = m;
      }
      out.push((lo + hi) / 2);
    }
    return out;
  })();
  var TAU_SWITCH = 2e-3;
  function kSeries(tau) {
    var s = 0;
    for (var n = 0; n < ROOTS.length; n++) {
      var l2 = ROOTS[n] * ROOTS[n], e = Math.exp(-l2 * tau);
      if (e < 1e-16 && n > 5) break;
      s += e / l2;
    }
    return 1 - 10 * s;
  }
  function kShort(tau) {
    return 10 * Math.sqrt(tau / Math.PI) - 10 * tau + (20 / (3 * Math.sqrt(Math.PI))) * Math.pow(tau, 1.5);
  }
  // Tabulated on a log grid and interpolated in log-log, so the pulse loop is cheap.
  var KT = (function () {
    var lo = -14, hi = 2, n = 1601, lt = new Float64Array(n), lk = new Float64Array(n);
    for (var j = 0; j < n; j++) {
      var l = lo + (hi - lo) * j / (n - 1), tau = Math.pow(10, l);
      lt[j] = l;
      lk[j] = Math.log10(tau < TAU_SWITCH ? kShort(tau) : kSeries(tau));
    }
    return { lo: lo, hi: hi, n: n, lk: lk };
  })();
  function kernel(tau) {
    if (tau <= 0) return 0;
    var l = Math.log10(tau);
    if (l >= KT.hi) return 1;
    if (l <= KT.lo) return kShort(tau);
    var u = (l - KT.lo) / (KT.hi - KT.lo) * (KT.n - 1), j = Math.floor(u), f = u - j;
    return Math.pow(10, KT.lk[j] * (1 - f) + KT.lk[j + 1] * f);
  }

  function logGrid(a, b, perDecade) {
    var la = Math.log10(a), lb = Math.log10(b), n = Math.max(2, Math.ceil((lb - la) * perDecade));
    var out = [];
    for (var k = 0; k <= n; k++) out.push(Math.pow(10, la + (lb - la) * k / n));
    return out;
  }

  // Current step of C-rate C held for tOn seconds at fixed SOC, then zero current for
  // sOff seconds. Double layer: C_dl d(eta)/dt = i - i_F(eta), Butler-Volmer i_F,
  // backward Euler with Newton. Diffusion: Duhamel sum of kernel steps driven by the
  // faradaic current. SOC (c_avg) is held fixed: the figure shows overpotentials only.
  // Returns on: [{t, IR, ct, diff}], off: [{s, IR, ct, diff}], tEmpty (s or null).
  function pulse(opts) {
    var C = opts.C, soc = opts.soc, T_C = opts.T, tOn = opts.tOn, sOff = opts.sOff || 1e3;
    var per = opts.perDecade || 36;
    var T_K = TK(T_C), f = F / (R_GAS * T_K), a = P.ALPHA, i0 = i0Of(T_K);
    var iLim = iLimOf(xOfSoc(soc), T_K), TD = diffusion(soc, T_C).TD;
    var i = P.I_1C * C;
    var onT = logGrid(1e-6, tOn, per), offS = logGrid(1e-6, sOff, per);
    var times = [0], curr = [0];
    onT.forEach(function (t) { times.push(t); curr.push(i); });
    offS.forEach(function (s) { times.push(tOn + s); curr.push(0); });
    var n = times.length, eta = 0, iF = new Float64Array(n), ct = new Float64Array(n), r = new Float64Array(n);
    for (var k = 1; k < n; k++) {
      var dt = times[k] - times[k - 1], I = curr[k], prev = eta;
      for (var it = 0; it < 40; it++) {
        var ea = Math.exp(a * f * eta), eb = Math.exp(-(1 - a) * f * eta);
        var g = P.C_DL * (eta - prev) - dt * (I - i0 * (ea - eb));
        var dg = P.C_DL + dt * i0 * f * (a * ea + (1 - a) * eb);
        var step = g / dg;
        eta -= step;
        if (Math.abs(step) < 1e-12) break;
      }
      ct[k] = eta;
      iF[k] = i0 * (Math.exp(a * f * eta) - Math.exp(-(1 - a) * f * eta));
      var s = 0;
      for (var m = 1; m <= k; m++) {
        var dI = iF[m] - iF[m - 1];
        if (dI !== 0) s += dI * kernel((times[k] - times[m - 1]) / TD);
      }
      r[k] = s / iLim;
    }
    var on = [], off = [], tEmpty = null;
    for (var k = 1; k < n; k++) {
      var d = etaOfRatio(r[k], T_K);
      if (k <= onT.length) {
        if (!isFinite(d) && tEmpty === null) tEmpty = times[k];
        on.push({ t: times[k], IR: P.R_OHM * curr[k], ct: ct[k], diff: d });
      } else {
        off.push({ s: times[k] - tOn, IR: 0, ct: ct[k], diff: d });
      }
    }
    return { on: on, off: off, tEmpty: tEmpty, TD: TD, iLim: iLim, i: i,
             tauCt: P.C_DL * linear(soc, T_C).ct };
  }
  // Value of a pulse series at time t (log interpolation on the grid).
  function at(series, key, t) {
    var tk = series[0].t !== undefined ? 't' : 's';
    for (var j = 1; j < series.length; j++) {
      if (series[j][tk] >= t) {
        var a = series[j - 1], b = series[j];
        var u = (Math.log(t) - Math.log(a[tk])) / (Math.log(b[tk]) - Math.log(a[tk]));
        var va = key === 'total' ? a.IR + a.ct + a.diff : a[key];
        var vb = key === 'total' ? b.IR + b.ct + b.diff : b[key];
        return va + (vb - va) * u;
      }
    }
    var z = series[series.length - 1];
    return key === 'total' ? z.IR + z.ct + z.diff : z[key];
  }

  // SOC error of a voltage lookup at SOC 0.5 when the voltage reads dv below OCV.
  function socError(dv, chem) {
    return 0.5 - Li.cell.invertSoc(Li.cell.ocvSoc(0.5, chem) - dv, chem);
  }

  // Current at which two losses are equal (bisection on C between lo and hi).
  function crossover(soc, T_C, keyA, keyB, lo, hi) {
    function g(C) { var L = losses(C, soc, T_C, 'NMC'); return L[keyA] - L[keyB]; }
    var glo = g(lo), ghi = g(hi);
    if (!(glo * ghi < 0)) return null;
    for (var k = 0; k < 60; k++) {
      var m = Math.sqrt(lo * hi), gm = g(m);
      if (gm * glo > 0) { lo = m; glo = gm; } else hi = m;
    }
    return Math.sqrt(lo * hi);
  }

  function runChecks() {
    var out = [];
    function chk(name, ok, detail) { out.push({ name: 'LI02 ' + name, ok: !!ok, detail: detail }); }
    // kernel: short-time expansion and series agree where they meet, and k -> 1.
    var worst = 0;
    [5e-4, 1e-3, 2e-3, 4e-3].forEach(function (t) {
      worst = Math.max(worst, Math.abs(kShort(t) - kSeries(t)) / kSeries(t));
    });
    chk('sphere kernel: short-time form meets the series within 0.1%', worst < 1e-3, 'max rel diff ' + worst.toExponential(2));
    chk('sphere kernel: k(0.5) > 0.999, k(0) = 0', kernel(0.5) > 0.999 && kernel(0) === 0, 'k(0.5) = ' + kernel(0.5).toFixed(5));
    chk('first sphere root 4.4934', Math.abs(ROOTS[0] - 4.49341) < 1e-4, ROOTS[0].toFixed(5));
    // linear resistances quoted in the prose
    var lin = linear(0.5, 25);
    chk('R_ct = RT/(F i0) = 43 mOhm m^2 at 25 C', Math.abs(lin.ct * 1e3 - 42.8) < 0.1, (lin.ct * 1e3).toFixed(2));
    chk('R_diff = RT/(F i_lim) = 3.9 mOhm m^2 at SOC 0.5', Math.abs(lin.diff * 1e3 - 3.86) < 0.05, (lin.diff * 1e3).toFixed(2));
    var tau = P.C_DL * lin.ct;
    chk('R_ct C_dl = 8.6 ms', Math.abs(tau * 1e3 - 8.6) < 0.05, (tau * 1e3).toFixed(2) + ' ms');
    var dif = diffusion(0.5, 25);
    chk('implied D = 5.8e-15 m^2/s at SOC 0.5', Math.abs(dif.D / 5.83e-15 - 1) < 0.01, dif.D.toExponential(2));
    chk('slowest diffusion mode R^2/(4.49^2 D) about 5 min', dif.tau1 > 240 && dif.tau1 < 360, dif.tau1.toFixed(0) + ' s');
    // the pulse settles on the static stack
    var p = pulse({ C: 1, soc: 0.5, T: 25, tOn: 1e4, sOff: 1 });
    var L = losses(1, 0.5, 25, 'NMC');
    var last = p.on[p.on.length - 1];
    chk('pulse at 1e4 s equals the static loss stack (ct, diff within 0.2 mV)',
      Math.abs(last.ct - L.ct) < 2e-4 && Math.abs(last.diff - L.diff) < 2e-4,
      'ct ' + (last.ct * 1e3).toFixed(2) + '/' + (L.ct * 1e3).toFixed(2) + ' diff ' + (last.diff * 1e3).toFixed(2) + '/' + (L.diff * 1e3).toFixed(2) + ' mV');
    // default pulse figure numbers: 1 C for 100 s, SOC 0.5, 25 C
    var q = pulse({ C: 1, soc: 0.5, T: 25, tOn: 100, sOff: 1e3 });
    var r1ms = at(q.on, 'total', 1e-3) / q.i, r100 = at(q.on, 'total', 0.1) / q.i, r10 = at(q.on, 'total', 10) / q.i;
    chk('pulse resistance at 1 ms, 0.1 s, 10 s = 23, 46, 47 mOhm m^2',
      Math.round(r1ms * 1e3) === 23 && Math.round(r100 * 1e3) === 46 && Math.round(r10 * 1e3) === 47,
      [r1ms, r100, r10].map(function (v) { return (v * 1e3).toFixed(1); }).join(', '));
    var dA = at(q.on, 'diff', 0.1), dB = at(q.on, 'diff', 10), slope = Math.log10(dB / dA) / 2;
    chk('eta_diff grows as sqrt(t) between 0.1 and 10 s (log-log slope 0.50)', Math.abs(slope - 0.5) < 0.01, slope.toFixed(3));
    var rest60 = at(q.off, 'total', 60), lfp = socError(rest60, 'LFP') * 100;
    chk('60 s into rest after it, 2.5 mV remain, about 12% SOC on LFP at SOC 0.5',
      Math.abs(rest60 * 1e3 - 2.5) < 0.05 && Math.round(lfp) === 12, (rest60 * 1e3).toFixed(2) + ' mV, ' + lfp.toFixed(1) + '%');
    // a 4 C pulse at SOC 0.5 empties the surface after about a minute and a half
    var h = pulse({ C: 4, soc: 0.5, T: 25, tOn: 1000, sOff: 1 });
    chk('4 C at SOC 0.5: surface empties after about a minute and a half', h.tEmpty > 85 && h.tEmpty < 100, String(h.tEmpty && h.tEmpty.toFixed(1)));
    // cutoff and rate limits
    var s1n = cutoffSoc(1, 25, 'NMC'), s1l = cutoffSoc(1, 25, 'LFP');
    chk('1 C discharge reaches 2.5 V at SOC 0.23 (NMC), 0.12 (LFP)', Math.abs(s1n - 0.233) < 0.003 && Math.abs(s1l - 0.122) < 0.003, s1n.toFixed(3) + ', ' + s1l.toFixed(3));
    chk('both stop at the same graphite fill, where i = i_lim', Math.abs(xOfSoc(s1n, 'NMC') - xOfSoc(s1l, 'LFP')) < 1e-3,
      xOfSoc(s1n, 'NMC').toFixed(4) + ' / ' + xOfSoc(s1l, 'LFP').toFixed(4));
    var cl = cLimit(0.5, 25, 'NMC');
    chk('C-rate limit at SOC 0.5 is 2.22 C', Math.abs(cl - 2.217) < 0.005, cl.toFixed(3));
    var xo = crossover(0.5, 25, 'IR', 'ct', 0.05, 10);
    chk('IR would overtake eta_ct at 2.35 C (SOC 0.5, 25 C), past the wall', xo && Math.abs(xo - 2.35) < 0.005 && xo > cl, xo && xo.toFixed(3));
    return out;
  }

  var api = {
    P: P, xOfSoc: xOfSoc, i0Of: i0Of, iLimOf: iLimOf, losses: losses, cutoffSoc: cutoffSoc,
    cLimit: cLimit, linear: linear, diffusion: diffusion, kernel: kernel, pulse: pulse, at: at,
    crossover: crossover, socError: socError, runChecks: runChecks
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else global.LI02 = api;
})(typeof window !== 'undefined' ? window : this);
