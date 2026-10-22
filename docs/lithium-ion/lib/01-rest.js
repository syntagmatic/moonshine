// 01-rest.js — helpers for Part 1, The Voltage at Rest. Attaches `LI01`.
// Uses the shared `Li` (battery-math.js) for the graphite fit and constants.
//
// LI01.nmc811     Chen et al. (2020) fit to the measured LG M50 NMC811 OCP
// LI01.lfp        the series' hand-drawn LFP shape with its lithium-rich corner fixed
// LI01.rs         regular-solution (lattice-gas) intercalation model
// LI01.balance    full-cell window from two half-cells, an N/P ratio and lost lithium
// LI01.m50        LG M50 numbers derived from PyBaMM's Chen2020 parameter set

(function (global) {
  'use strict';
  var Li = global.Li;
  var RT_F = Li ? Li.const.RT_F : 8.31446 * 298.15 / 96485.33212;

  // ─────────────────────────────────────────── NMC811 ──
  // Chen et al., J. Electrochem. Soc. 167, 080534 (2020), positive electrode
  // OCP fit, as transcribed in PyBaMM's Chen2020 parameter set. sto is the
  // lithium fraction of the maximum concentration. The measured data run from
  // sto 0.26615 (4.294 V) to 0.90593 (3.567 V); outside that the fit is an
  // extrapolation, so the page only draws it inside.
  var NMC_LO = 0.26615, NMC_HI = 0.90593;
  function nmc811(sto) {
    return -0.8090 * sto + 4.4875
      - 0.0428 * Math.tanh(18.5138 * (sto - 0.5542))
      - 17.7326 * Math.tanh(15.7890 * (sto - 0.3117))
      + 17.5842 * Math.tanh(15.9308 * (sto - 0.3120));
  }
  // The same curve over the measured window, y = 0 (window's delithiated end)
  // to y = 1 (its lithiated end).
  function nmcWindow(y) { return nmc811(NMC_LO + y * (NMC_HI - NMC_LO)); }
  // How far past the window's delithiated end the balance may run: to sto
  // 0.2488, where PyBaMM pads the data with a 4.40 V point.
  var NMC_YMIN = (0.2488 - NMC_LO) / (NMC_HI - NMC_LO);

  // ─────────────────────────────────────────── LFP ──
  // Li.ocv.LFP is a hand-drawn shape. Its lithium-rich corner term has the
  // wrong sign, so near x = 1 the curve turns up (3.408 V at 0.95, 3.431 V at
  // 0.999) where a cathode filling with lithium must fall. This copy flips that
  // one sign and is otherwise identical: 3.42 V plateau, rising corner at x = 0.
  function lfp(x) {
    x = Math.max(0.001, Math.min(0.999, x));
    var v = 3.42 + 0.004 * Math.log((1 - x) / x)
      - 0.02 * (Math.tanh((x - 0.02) / 0.01) - 1)
      - 0.02 * (Math.tanh((x - 0.98) / 0.01) + 1);
    return Math.max(2.0, Math.min(3.7, v));
  }

  // ─────────────────────────────────────────── regular solution ──
  // Lattice gas of lithium on host sites with a nearest-neighbour interaction.
  // Per site, in units of RT, with w = Omega/RT:
  //   g(x) = x ln x + (1-x) ln(1-x) + w x(1-x)        (linear terms dropped)
  //   mu(x)/RT = ln(x/(1-x)) + w (1 - 2x)
  //   V(x) = V0 - (RT/F) [ ln(x/(1-x)) + w (1 - 2x) ]
  // dV/dx = (RT/F) [2w - 1/(x(1-x))], so the curve folds back (dV/dx > 0) once
  // w > 2. The curve is symmetric about x = 1/2, so the common tangent of g is
  // horizontal and the plateau sits at V0, between the binodal compositions
  // that solve ln(x/(1-x)) = w (2x - 1).
  function rsG(x, w) {
    if (x <= 0 || x >= 1) return 0;
    return x * Math.log(x) + (1 - x) * Math.log(1 - x) + w * x * (1 - x);
  }
  function rsMu(x, w) { return Math.log(x / (1 - x)) + w * (1 - 2 * x); }
  function rsV(x, w, V0) { return V0 - RT_F * rsMu(x, w); }
  function spinodal(w) {
    if (w <= 2) return null;
    var d = 0.5 * Math.sqrt(1 - 2 / w);
    return [0.5 - d, 0.5 + d];
  }
  function binodal(w) {
    if (w <= 2) return null;
    var hi = spinodal(w)[0], lo = 1e-15;
    var f = function (x) { return Math.log(x / (1 - x)) - w * (2 * x - 1); };
    for (var i = 0; i < 200; i++) {
      var mid = 0.5 * (lo + hi);
      if (f(mid) < 0) lo = mid; else hi = mid;
    }
    var a = 0.5 * (lo + hi);
    return [a, 1 - a];
  }
  // Equilibrium voltage: the model curve outside the binodal, V0 inside it.
  function rsVeq(x, w, V0) {
    var b = binodal(w);
    if (b && x > b[0] && x < b[1]) return V0;
    return rsV(x, w, V0);
  }
  // w that makes the plateau cover a given fraction of the composition range.
  function wForGap(frac) {
    var a = (1 - frac) / 2;
    return Math.log(a / (1 - a)) / (2 * a - 1);
  }

  // ─────────────────────────────────────────── electrode balance ──
  // Charge is counted in units of the cathode's capacity. q is the lithium
  // held by the graphite. A cathode that starts fully lithiated loses `loss`
  // of its lithium to the first charge's SEI, so the cyclable inventory is
  // 1 - loss, the cathode's lithium fraction is y = 1 - loss - q, and the
  // graphite's is z = q / np, where np is the anode-to-cathode capacity ratio.
  //   cath(y), anode(z): half-cell OCV vs Li/Li+, y and z in [0, 1]
  //   opts: { np, loss, vmin, vmax, yMin, n }; yMin < 0 lets the cathode run
  //   past the low end of its window (a fit's extrapolation), default 0
  // Returns the usable window [qLo, qHi], what ends each side, the curve,
  // the energy (the integral of V dq, in volts times cathode capacity) and
  // the electrodes' fill at each end.
  function balance(cath, anode, opts) {
    var np = opts.np, loss = opts.loss, n = opts.n || 600;
    var yMin = opts.yMin || 0;
    var qMin = 0, qMax = Math.min(1 - loss - yMin, np);
    function V(q) { return cath(1 - loss - q) - anode(q / np); }
    var lo = null, hi = null, pts = [];
    var dq = (qMax - qMin) / n;
    for (var i = 0; i <= n; i++) {
      var q = qMin + i * dq, v = V(q);
      if (lo === null && v >= opts.vmin) lo = q;
      if (lo !== null && hi === null && v >= opts.vmax) hi = q;
    }
    if (lo === null) return null;
    // Refine both ends by bisection on the cutoff crossings.
    function cross(a, b, target) {
      for (var k = 0; k < 50; k++) {
        var m = 0.5 * (a + b);
        if (V(m) < target) a = m; else b = m;
      }
      return 0.5 * (a + b);
    }
    var lowEnd = 'anode empty', highEnd;
    if (lo > qMin) { lo = cross(Math.max(qMin, lo - dq), lo, opts.vmin); lowEnd = 'cutoff'; }
    if (hi !== null) { hi = cross(Math.max(lo, hi - dq), hi, opts.vmax); highEnd = 'cutoff'; }
    else { hi = qMax; highEnd = np < 1 - loss - yMin ? 'anode full' : 'cathode empty'; }
    var E = 0, m = 400, h = (hi - lo) / m;
    for (var j = 0; j <= m; j++) {
      var qq = lo + j * h, vv = V(qq);
      pts.push({ q: qq, v: vv });
      if (j > 0) E += 0.5 * (vv + pts[j - 1].v) * h;
    }
    return {
      qLo: lo, qHi: hi, cap: hi - lo, energy: E, meanV: (hi - lo) > 0 ? E / (hi - lo) : NaN,
      lowEnd: lowEnd, highEnd: highEnd,
      zTop: hi / np, zBottom: lo / np, yTop: 1 - loss - hi, yBottom: 1 - loss - lo,
      vTop: V(hi), pts: pts
    };
  }

  // Slope of the cell's resting voltage against state of charge across the
  // balanced window, split into the two electrodes' parts. SOC s runs 0..1
  // over [qLo, qHi], q = qLo + s cap, so dV/ds = cap [ -cath'(y) - anode'(z)/np ].
  // Both parts are positive. Returned in mV per percent SOC.
  function slopeProfile(cath, anode, opts, n) {
    var b = balance(cath, anode, opts);
    n = n || 200;
    var h = 1e-4, out = [];
    for (var i = 0; i <= n; i++) {
      var s = 0.01 + 0.98 * i / n;                  // stay off the window's two ends
      var q = b.qLo + s * b.cap, y = 1 - opts.loss - q, z = q / opts.np;
      var dc = -(cath(y + h) - cath(y - h)) / (2 * h);
      var da = -(anode(z + h) - anode(z - h)) / (2 * h) / opts.np;
      var k = b.cap * 10;                           // V per unit q -> mV per %SOC
      out.push({ soc: s, cath: dc * k, anode: da * k, total: (dc + da) * k });
    }
    return out;
  }
  // Range of a field of a slope profile over an SOC interval.
  function slopeRange(prof, key, s0, s1) {
    var lo = Infinity, hi = -Infinity;
    prof.forEach(function (p) {
      if (p.soc < s0 || p.soc > s1) return;
      lo = Math.min(lo, p[key]); hi = Math.max(hi, p[key]);
    });
    return [lo, hi];
  }

  // ─────────────────────────────────────────── LG M50 numbers ──
  // From PyBaMM's Chen2020 parameter set (which cites Chen et al. 2020):
  // c_max 33133 and 63104 mol/m3, active fractions 0.75 and 0.665,
  // thicknesses 85.2 and 75.6 um, electrode area 0.065 m x 1.58 m, and the
  // 100% SOC state c_n = 29866, c_p = 17038 mol/m3.
  var M50 = (function () {
    var F = 96485.33212;
    var nSites = 33133 * 0.75 * 85.2e-6;            // mol/m2 of graphite sites
    var pSites = 63104 * 0.665 * 75.6e-6;           // mol/m2 of NMC sites
    var pWin = pSites * (NMC_HI - NMC_LO);          // the measured window
    var zFull = 29866 / 33133, stoFull = 17038 / 63104;
    var qFull = zFull * nSites / pWin;              // graphite lithium at 100% SOC
    var yFull = (stoFull - NMC_LO) / (NMC_HI - NMC_LO);
    var area = 0.065 * 1.58;
    return {
      np: nSites / pWin,
      loss: 1 - (qFull + yFull),
      ahPerUnit: pWin * F / 3600 * area,             // Ah per unit of q
      ratedAh: 5.0
    };
  })();

  function runChecks() {
    var out = [];
    function check(name, ok, detail) { out.push({ name: name, ok: !!ok, detail: detail || '' }); }
    function near(a, b, tol) { return Math.abs(a - b) <= tol; }
    // NMC811 fit: endpoints of the measured window
    check('NMC811 fit at sto 0.26615 is 4.29 V', near(nmc811(NMC_LO), 4.29, 0.02), nmc811(NMC_LO).toFixed(3));
    check('NMC811 fit at sto 0.90593 is 3.57 V', near(nmc811(NMC_HI), 3.567, 0.01), nmc811(NMC_HI).toFixed(3));
    var mono = true;
    for (var y = 0; y < 1; y += 0.01) if (nmcWindow(y + 0.01) > nmcWindow(y)) mono = false;
    check('NMC811 fit falls monotonically across its window', mono);
    // LFP corner fix
    var lmono = true;
    for (var x = 0.01; x < 0.99; x += 0.005) if (lfp(x + 0.005) > lfp(x) + 1e-12) lmono = false;
    check('fixed LFP falls monotonically from 0.01 to 0.995', lmono);
    check('fixed LFP plateau at 3.42 V', near(lfp(0.5), 3.42, 0.001), lfp(0.5).toFixed(4));
    if (Li) check('shared LFP turns up at the lithium-rich end (reported bug)', Li.ocv.LFP(0.999) > Li.ocv.LFP(0.95), Li.ocv.LFP(0.95).toFixed(3) + ' -> ' + Li.ocv.LFP(0.999).toFixed(3));
    // Regular solution
    check('no fold at w = 2 (critical point)', binodal(2) === null && spinodal(2) === null);
    var b3 = binodal(3);
    check('binodal at w = 3 is 0.0707 / 0.9293', near(b3[0], 0.0707, 0.0005), b3[0].toFixed(4));
    check('binodal solves equal chemical potential', near(rsMu(b3[0], 3), 0, 1e-9) && near(rsMu(b3[1], 3), 0, 1e-9));
    var s3 = spinodal(3);
    check('dV/dx = 0 at the spinodal for w = 3', near(2 * 3 - 1 / (s3[0] * (1 - s3[0])), 0, 1e-9), s3[0].toFixed(4));
    check('w for a 90% plateau is 3.27', near(wForGap(0.9), 3.27, 0.01), wForGap(0.9).toFixed(3));
    var b90 = binodal(wForGap(0.9));
    check('wForGap(0.9) gives a 0.05 / 0.95 binodal', near(b90[0], 0.05, 1e-6), b90[0].toFixed(5));
    var fold = rsV(0.6, 3, 3.42) - rsV(0.4, 3, 3.42);
    check('model curve at w = 3 rises between x = 0.4 and 0.6 (the fold)', fold > 0, (fold * 1000).toFixed(1) + ' mV');
    check('common tangent of g is horizontal at w = 3', near(rsG(b3[0], 3), rsG(b3[1], 3), 1e-12));
    // LG M50 balance
    check('M50 N/P from Chen2020 parameters is 1.04', near(M50.np, 1.043, 0.005), M50.np.toFixed(3));
    check('M50 lithium missing at 100% SOC is 5.4%', near(M50.loss, 0.054, 0.003), (M50.loss * 100).toFixed(2) + '%');
    if (Li) {
      var b = balance(nmcWindow, Li.ocv.graphite, { np: M50.np, loss: M50.loss, vmin: 2.5, vmax: 4.2, yMin: NMC_YMIN });
      check('M50 window: charge stops at the 4.2 V cutoff', b.highEnd === 'cutoff', b.highEnd);
      check('M50 window: discharge stops at the 2.5 V cutoff', b.lowEnd === 'cutoff', b.lowEnd);
      check('M50 usable share of cathode capacity is 0.92', near(b.cap, 0.922, 0.002), b.cap.toFixed(4));
      check('M50 usable capacity is 5.15 Ah (rated 5.0)', near(b.cap * M50.ahPerUnit, 5.15, 0.01), (b.cap * M50.ahPerUnit).toFixed(3) + ' Ah');
      check('M50 mean voltage is 3.72 V', near(b.meanV, 3.72, 0.005), b.meanV.toFixed(3));
      check('M50 graphite fill at 4.2 V is 0.91', near(b.zTop, 0.91, 0.005), b.zTop.toFixed(3));
      var b2 = balance(nmcWindow, Li.ocv.graphite, { np: M50.np, loss: M50.loss + 0.1, vmin: 2.5, vmax: 4.2, yMin: NMC_YMIN });
      check('10 more points of lost lithium cost 10 points of capacity', near(b.cap - b2.cap, 0.10, 0.01), (b.cap - b2.cap).toFixed(4));
      var b3c = balance(nmcWindow, Li.ocv.graphite, { np: 0.85, loss: M50.loss, vmin: 2.5, vmax: 4.2, yMin: NMC_YMIN });
      check('N/P 0.85 fills the graphite before 4.2 V', b3c.highEnd === 'anode full', b3c.highEnd);
      var bl = balance(lfp, Li.ocv.graphite, { np: M50.np, loss: M50.loss, vmin: 2.0, vmax: 3.6 });
      check('LFP window mean voltage is 3.23 V', near(bl.meanV, 3.23, 0.01), bl.meanV.toFixed(3));
      // Figure 3 starts from the rounded slider values 1.04 and 5.4%.
      var ui = { np: 1.04, loss: 0.054, vmin: 2.5, vmax: 4.2, yMin: NMC_YMIN };
      var bu = balance(nmcWindow, Li.ocv.graphite, ui);
      check('slider defaults: 92% usable, 5.15 Ah, mean 3.72 V, graphite 91% full, 8% of cathode unfilled',
        near(bu.cap, 0.922, 0.002) && near(bu.cap * M50.ahPerUnit, 5.15, 0.01) && near(bu.meanV, 3.72, 0.005) &&
        Math.round(bu.zTop * 100) === 91 && Math.round((1 - bu.yBottom) * 100) === 8,
        bu.cap.toFixed(4) + ', ' + (bu.cap * M50.ahPerUnit).toFixed(3) + ' Ah, ' + bu.meanV.toFixed(3) + ' V, ' + bu.zTop.toFixed(3) + ', ' + (1 - bu.yBottom).toFixed(3));
      var b41 = balance(nmcWindow, Li.ocv.graphite, Object.assign({}, ui, { vmax: 4.1 }));
      check('charging to 4.1 V shrinks the window from 92% to 84%', Math.round(bu.cap * 100) === 92 && Math.round(b41.cap * 100) === 84, b41.cap.toFixed(4));
      var thr = null;
      for (var npx = 0.90; npx <= 1.0; npx += 0.001) {
        if (balance(nmcWindow, Li.ocv.graphite, Object.assign({}, ui, { np: npx })).highEnd !== 'anode full') { thr = npx; break; }
      }
      check('graphite fills before 4.2 V below N/P = 0.95', thr !== null && near(thr, 0.95, 0.005), thr && thr.toFixed(3));
      // Figure 4 numbers
      var pn = slopeProfile(nmcWindow, Li.ocv.graphite, ui, 400);
      var pl = slopeProfile(lfp, Li.ocv.graphite, { np: 1.04, loss: 0.054, vmin: 2.0, vmax: 3.6 }, 400);
      var rn = slopeRange(pn, 'cath', 0.2, 0.8), rl = slopeRange(pl, 'cath', 0.1, 0.9), tl = slopeRange(pl, 'total', 0.1, 0.9);
      check('NMC cathode part 5 to 10 mV/% from 20% to 80%', rn[0] > 4.7 && rn[1] < 10, rn.map(function (v) { return v.toFixed(2); }).join('..'));
      check('LFP cathode part 0.15 to 0.45 mV/% from 10% to 90%', rl[0] >= 0.145 && rl[1] <= 0.45, rl.map(function (v) { return v.toFixed(3); }).join('..'));
      check('LFP flattest: 1 mV is nearly 5% SOC', near(1 / tl[0], 4.8, 0.2), (1 / tl[0]).toFixed(2) + '%');
      var ga = 0, gt = 0;
      pl.forEach(function (p) { if (p.soc >= 0.1 && p.soc <= 0.95) { ga += p.anode; gt += p.total; } });
      check('graphite gives 94% of the LFP cell voltage gained from 10% to 95%', near(ga / gt, 0.94, 0.005), (ga / gt).toFixed(3));
      var peaks = [];
      for (var i = 1; i < pl.length - 1; i++) {
        if (pl[i].soc > 0.15 && pl[i].anode > pl[i - 1].anode && pl[i].anode >= pl[i + 1].anode && pl[i].anode > 2) peaks.push(pl[i].soc);
      }
      var segs = [], inside = null;
      pl.forEach(function (p) {
        if (p.soc < 0.2) return;
        if (p.total >= 5) { if (!inside) inside = [p.soc, p.soc]; inside[1] = p.soc; }
        else if (inside) { segs.push(inside); inside = null; }
      });
      if (inside) segs.push(inside);
      check('LFP above 5 mV/% between 20% and 96% only at the two transitions',
        segs.length === 3 && segs[0][0] < 0.29 && segs[0][1] > 0.29 && segs[1][0] < 0.67 && segs[1][1] > 0.67 && segs[2][0] > 0.96,
        segs.map(function (g) { return g[0].toFixed(3) + '-' + g[1].toFixed(3); }).join(', '));
      check('LFP graphite transitions peak near 29% and 67%', peaks.length === 2 && near(peaks[0], 0.29, 0.01) && near(peaks[1], 0.67, 0.01), peaks.map(function (v) { return v.toFixed(3); }).join(', '));
    }
    check('w for a 90% plateau is about 8 kJ/mol at 25 C', near(wForGap(0.9) * 8.31446 * 298.15 / 1000, 8.1, 0.05), (wForGap(0.9) * 8.31446 * 298.15 / 1000).toFixed(2) + ' kJ/mol');
    check('plateau at w = 3 is 86% of the range', Math.round((b3[1] - b3[0]) * 100) === 86, ((b3[1] - b3[0]) * 100).toFixed(1));
    return out;
  }

  var api = {
    nmc811: nmc811, nmcWindow: nmcWindow, NMC_LO: NMC_LO, NMC_HI: NMC_HI, NMC_YMIN: NMC_YMIN,
    lfp: lfp,
    rs: { g: rsG, mu: rsMu, V: rsV, Veq: rsVeq, spinodal: spinodal, binodal: binodal, wForGap: wForGap },
    balance: balance,
    slopeProfile: slopeProfile, slopeRange: slopeRange,
    m50: M50,
    runChecks: runChecks
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else global.LI01 = api;
})(typeof window !== 'undefined' ? window : this);
