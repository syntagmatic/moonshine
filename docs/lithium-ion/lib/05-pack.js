// 05-pack.js — models for Part 5 (From Cell to Pack) of the lithium-ion series.
// Attaches a single `LI05` object to window (module.exports in plain node).
// Uses `Li` from battery-math.js, which must load first. No DOM access at load.
//
// LI05.parallel     cells in one parallel group sharing a constant-current
//                   discharge, then a rest; ohmic cell model OCV(SOC) - I R
// LI05.arrange      Monte Carlo of one set of cells wired groups-first
//                   (n groups of m in series) or strings-first (m strings of
//                   n in parallel)
// LI05.thermalCount the runaway count of Li.thermal for a 1 x W stack, with
//                   an early stop so a one-hour horizon stays cheap
// LI05.runChecks    [{name, ok, detail}] for scripts/series-test.mjs

(function (global) {
  'use strict';

  function L() { return global.Li; }

  // ─────────────────────────────────────────── parallel group ──
  // Cells i = 0..m-1 with capacity Q_i (Ah) and resistance R_i (ohm) are tied
  // to one terminal voltage V. Each carries I_i = (OCV(SOC_i) - V) / R_i and
  // the currents sum to the load I, so
  //   V = (sum OCV_i / R_i - I) / sum 1 / R_i.
  // The load is cRate times the group's total capacity, constant, until V
  // falls to the cutoff OCV(0) - I R_par: the terminal voltage at which a
  // matched group would be exactly empty (R_par = 1 / sum 1/R_i). Then the
  // load stops and the cells rest, still tied together, for `rest` seconds.
  // A cell can end slightly below SOC 0; its OCV there is the model's own
  // electrode curves continued below the cell window (clamped at -0.12).
  function parallel(opts) {
    var Li = L(), chem = opts.chem || 'NMC';
    var cells = opts.cells.map(function (c) { return { Q: c.Q, R: c.R, soc: c.soc0 == null ? 1 : c.soc0 }; });
    var m = cells.length, Qt = 0, G = 0;
    cells.forEach(function (c) { Qt += c.Q; G += 1 / c.R; });
    var Iload = opts.cRate * Qt, dt = opts.dt || 2, every = opts.every || 10;
    var vCut = Li.cell.ocvSoc(0, chem) - Iload / G;
    var rest = opts.rest == null ? 1800 : opts.rest;
    var t = 0, tCut = null, out = [], I = new Array(m), ocv = new Array(m);
    for (var k = 0; k < 400000; k++) {
      var load = tCut === null ? Iload : 0, sv = 0;
      for (var i = 0; i < m; i++) {
        ocv[i] = Li.cell.ocvSoc(Math.max(-0.12, Math.min(1, cells[i].soc)), chem);
        sv += ocv[i] / cells[i].R;
      }
      var V = (sv - load) / G;
      if (tCut === null && V <= vCut) { tCut = t; continue; }
      for (var j = 0; j < m; j++) I[j] = (ocv[j] - V) / cells[j].R;
      if (Math.round(t / dt) % Math.round(every / dt) === 0) {
        out.push({ t: t, V: V, load: load, I: I.slice(), soc: cells.map(function (c) { return c.soc; }) });
      }
      if (tCut !== null && t - tCut >= rest) break;
      for (var q = 0; q < m; q++) cells[q].soc -= I[q] * dt / (3600 * cells[q].Q);
      t += dt;
    }
    var dis = out.filter(function (p) { return p.load > 0; });
    var after = out.filter(function (p) { return p.load === 0; });
    var gap = 0;
    dis.forEach(function (p) {
      var g = Math.max.apply(null, p.soc) - Math.min.apply(null, p.soc);
      if (g > gap) gap = g;
    });
    var end = out[out.length - 1];
    return {
      pts: out, tCut: tCut, Iload: Iload, vCut: vCut, Qt: Qt,
      delivered: Iload * tCut / 3600,               // Ah
      shareStart: dis.length ? dis[0].I.map(function (x) { return x / Iload; }) : [],
      shareEnd: dis.length ? dis[dis.length - 1].I.map(function (x) { return x / Iload; }) : [],
      peak: cells.map(function (c, i) { return d3max(dis, function (p) { return p.I[i]; }); }),
      gap: gap,
      socCut: dis.length ? dis[dis.length - 1].soc : [],
      circ: after.length ? after[0].I : [],
      socEnd: end.soc
    };
  }
  function d3max(arr, f) {
    var m = -Infinity;
    arr.forEach(function (d) { var v = f(d); if (v > m) m = v; });
    return m;
  }

  // ─────────────────────────────────────────── arrangement ──
  // One pack of n x m cells, capacities 1 + sQ z (z standard normal), all
  // top-balanced (every cell full). The same draw is wired two ways:
  //   groups first (nSmP): row j is a parallel group; a group acts as one cell
  //     of capacity sum(row), and the series string of groups stops when its
  //     smallest group is empty. Usable = min_j mean(row j).
  //   strings first (mPnS): column s is a series string of n cells; each
  //     string is switched out when its own smallest cell is empty, the best
  //     case for this order. Usable = mean_s min(column s).
  // Both are returned as fractions of the pack's average cell.
  function arrange(n, m, sQ, trials, seed) {
    var Li = L(), gf = [], sf = [];
    for (var k = 0; k < trials; k++) {
      var r = Li.rand.rng((seed || 1) + 7919 * k), q = new Float64Array(n * m), tot = 0;
      for (var i = 0; i < n * m; i++) { q[i] = 1 + sQ * Li.rand.normal(r); tot += q[i]; }
      var mean = tot / (n * m), gMin = Infinity, sSum = 0;
      for (var j = 0; j < n; j++) {
        var s = 0;
        for (var c = 0; c < m; c++) s += q[j * m + c];
        if (s / m < gMin) gMin = s / m;
      }
      for (var c2 = 0; c2 < m; c2++) {
        var mn = Infinity;
        for (var j2 = 0; j2 < n; j2++) if (q[j2 * m + c2] < mn) mn = q[j2 * m + c2];
        sSum += mn;
      }
      gf.push(gMin / mean);
      sf.push(sSum / m / mean);
    }
    return { groups: gf, strings: sf };
  }
  // Expected minimum of n standard normal draws, by integrating
  // n z phi(z) (1 - Phi(z))^(n-1) on a fine grid.
  function expectedMin(n) {
    var acc = 0, dz = 0.001;
    for (var z = -8; z <= 8; z += dz) {
      var phi = Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI);
      acc += z * n * phi * Math.pow(1 - normCdf(z), n - 1) * dz;
    }
    return acc;
  }
  function normCdf(z) {
    // Abramowitz and Stegun 7.1.26 on erf, error below 1.5e-7
    var x = Math.abs(z) / Math.SQRT2, t = 1 / (1 + 0.3275911 * x);
    var y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
    return z >= 0 ? 0.5 * (1 + y) : 0.5 * (1 - y);
  }

  // ─────────────────────────────────────────── thermal count ──
  // The same lumped network and time step as Li.thermal (1 x W row, cell 0
  // forced), returning only how many cells run away (c < 0.5) and when the
  // last one did. It stops early once every cell has reacted, or once the
  // trigger cell has reacted and every cell is below 100 C: at 100 C a full
  // cell self-heats at about 0.015 W while even the weakest cooling on the map
  // (h = 0.02 W/K) removes 1.5 W, so nothing can run away after that.
  var EA_R = 18200, K0 = 7.8e14;
  function thermalCount(opts) {
    var W = opts.W || 12, Cth = opts.Cth || 45, G = opts.G, h = opts.h, E = opts.E;
    var Tc = 25, tEnd = opts.tEnd || 900, dt = 0.25;
    var T = new Float64Array(W).fill(Tc), c = new Float64Array(W).fill(1);
    var tRun = new Float64Array(W).fill(-1), dT = new Float64Array(W);
    T[0] = 200;
    var count = 0, last = 0, stopped = false;
    for (var s = 0; s * dt <= tEnd; s++) {
      var t = s * dt;
      for (var i = 0; i < W; i++) {
        var q = -h * (T[i] - Tc);
        if (i > 0) q += G * (T[i - 1] - T[i]);
        if (i < W - 1) q += G * (T[i + 1] - T[i]);
        var k = K0 * Math.exp(-EA_R / (T[i] + 273.15));
        if (i === 0 && k < 0.5) k = 0.5;
        var dc = c[i] * (1 - Math.exp(-k * dt));
        c[i] -= dc;
        dT[i] = (q * dt + E * dc) / Cth;
      }
      var hot = false;
      for (var j = 0; j < W; j++) {
        T[j] += dT[j];
        if (T[j] >= 100) hot = true;
        if (tRun[j] < 0 && c[j] < 0.5) { tRun[j] = t; count++; last = t; }
      }
      if (count === W || (tRun[0] >= 0 && !hot)) { stopped = true; break; }
    }
    return { count: count, last: last, settled: stopped };
  }

  // ─────────────────────────────────────────── checks ──
  function runChecks() {
    var Li = L(), out = [];
    function ok(name, cond, detail) { out.push({ name: name, ok: !!cond, detail: detail || '' }); }
    function near(a, b, tol) { return Math.abs(a - b) <= tol; }
    function pct(x) { return (x * 100).toFixed(1); }

    // parallel group: current always sums to the load, matched cells split evenly
    var pm = parallel({ cells: [{ Q: 5, R: 0.02 }, { Q: 5, R: 0.02 }], chem: 'NMC', cRate: 1 });
    ok('matched pair splits evenly and runs the full hour', near(pm.shareStart[0], 0.5, 1e-9) && near(pm.tCut / 60, 60, 0.5),
      'share ' + pm.shareStart[0].toFixed(3) + ', ' + (pm.tCut / 60).toFixed(1) + ' min');
    var sumErr = 0;
    pm.pts.forEach(function (p) { sumErr = Math.max(sumErr, Math.abs(p.I[0] + p.I[1] - p.load)); });
    var pn = parallel({ cells: [{ Q: 5, R: 0.02 }, { Q: 5, R: 0.04 }], chem: 'NMC', cRate: 1 });
    pn.pts.forEach(function (p) { sumErr = Math.max(sumErr, Math.abs(p.I[0] + p.I[1] - p.load)); });
    ok('cell currents sum to the load', sumErr < 1e-9, 'max error ' + sumErr.toExponential(1) + ' A');
    // default of the figure: NMC, cell B at twice the resistance
    ok('NMC, R_B = 2 R_A: B starts with a third of the current', near(pn.shareStart[1], 1 / 3, 1e-9), pct(pn.shareStart[1]) + '%');
    ok('NMC, R_B = 2 R_A: B ends the discharge with 58%', near(pn.shareEnd[1], 0.58, 0.01), pct(pn.shareEnd[1]) + '%');
    ok('NMC, R_B = 2 R_A: SOC gap peaks near 11 points', near(pn.gap, 0.114, 0.005), pct(pn.gap) + ' pts');
    ok('NMC, R_B = 2 R_A: group delivers nearly all its charge', pn.delivered / pn.Qt > 0.995, pct(pn.delivered / pn.Qt) + '%');
    ok('NMC, R_B = 2 R_A: B pushes about 2 A into A when the load stops', near(pn.circ[1], 2.0, 0.1), pn.circ[1].toFixed(2) + ' A');
    ok('NMC, R_B = 2 R_A: cells level within 0.1 pt after 30 min rest', Math.abs(pn.socEnd[0] - pn.socEnd[1]) < 0.001,
      pct(pn.socEnd[0]) + ' / ' + pct(pn.socEnd[1]));
    var pl = parallel({ cells: [{ Q: 5, R: 0.02 }, { Q: 5, R: 0.04 }], chem: 'LFP', cRate: 1 });
    ok('LFP, R_B = 2 R_A: SOC gap peaks near 36 points', near(pl.gap, 0.361, 0.01), pct(pl.gap) + ' pts');
    ok('LFP, R_B = 2 R_A: B still holds about 31% at the cutoff', near(pl.socCut[1], 0.31, 0.01), pct(pl.socCut[1]) + '%');
    ok('LFP, R_B = 2 R_A: group delivers about 87%', near(pl.delivered / pl.Qt, 0.865, 0.01), pct(pl.delivered / pl.Qt) + '%');
    ok('LFP, R_B = 2 R_A: still 7 or more points apart after 30 min rest', pl.socEnd[1] - pl.socEnd[0] > 0.07,
      pct(pl.socEnd[0]) + ' / ' + pct(pl.socEnd[1]));
    var pq = parallel({ cells: [{ Q: 5, R: 0.02 }, { Q: 4, R: 0.02 }], chem: 'NMC', cRate: 1 });
    ok('NMC, smaller cell B (80%) carries less than half', near(pq.shareStart[1], 0.5, 1e-9) && Math.min.apply(null, pq.pts.filter(function (p) { return p.load > 0; }).map(function (p) { return p.I[1] / p.load; })) < 0.45,
      'starts at 50%, falls below 45%');

    // CCCV on the NMC cell (Figure 1): from empty to C/20 at 4.2 V
    var Li = L();
    function cv(c, R) { return Li.charge.cccv({ Q: 5, R: R, cRate: c, soc0: 0, vMax: 4.2 }); }
    var c1 = cv(1, 0.03), c3 = cv(3, 0.03), c2s = cv(2, 0.06), c3s = cv(3, 0.06);
    function mins(t) { return (t / 60).toFixed(1); }
    ok('NMC cell reads 2.5 V empty, 4.2 V full', near(Li.cell.ocvSoc(0, 'NMC'), 2.5, 1e-6) && near(Li.cell.ocvSoc(1, 'NMC'), 4.2, 1e-6),
      Li.cell.ocvSoc(0, 'NMC').toFixed(3) + ' / ' + Li.cell.ocvSoc(1, 'NMC').toFixed(3) + ' V');
    ok('30 mOhm: CV from 81% SOC at 1C, 50% at 3C', near(c1.sw.soc, 0.81, 0.005) && near(c3.sw.soc, 0.50, 0.005),
      c1.sw.soc.toFixed(3) + ', ' + c3.sw.soc.toFixed(3));
    ok('30 mOhm: total 73 min at 1C, 45 at 3C; CV tail 25 and 35', near(c1.tEnd / 60, 73.0, 0.5) && near(c3.tEnd / 60, 44.7, 0.5) &&
      near((c1.tEnd - c1.sw.t) / 60, 24.5, 0.5) && near((c3.tEnd - c3.sw.t) / 60, 34.7, 0.5),
      mins(c1.tEnd) + ', ' + mins(c3.tEnd) + '; ' + mins(c1.tEnd - c1.sw.t) + ', ' + mins(c3.tEnd - c3.sw.t));
    var c07 = cv(0.7, 0.03);
    ok('30 mOhm at 0.7C: CV from 89%, 95 min in all', near(c07.sw.soc, 0.892, 0.003) && near(c07.tEnd / 60, 94.8, 0.5),
      c07.sw.soc.toFixed(3) + ', ' + mins(c07.tEnd) + ' min');
    ok('C/20 at 4.2 V ends within 1% of full', Math.abs(c1.socEnd - 1) < 0.01, c1.socEnd.toFixed(3));
    ok('60 mOhm: 3C reaches CV after 2 min at 10%, 76 min against 78 at 2C', near(c3s.sw.t / 60, 2, 0.2) && near(c3s.sw.soc, 0.10, 0.01) &&
      near(c3s.tEnd / 60, 76.4, 0.5) && near(c2s.tEnd / 60, 78.4, 0.5),
      mins(c3s.sw.t) + ' min, ' + c3s.sw.soc.toFixed(3) + '; ' + mins(c3s.tEnd) + ' / ' + mins(c2s.tEnd));

    // EKF on NMC (Figure 5 default: +1% bias, guess 15 points low, seed 3)
    var ek = Li.bms.estimate({ chem: 'NMC', biasC: 0.01, initErr: -0.15, seed: 3, soc0: 0.95 });
    function lastAbove(th) { var t = 0; ek.forEach(function (p) { if (Math.abs(p.ekf - p.soc) >= th) t = p.t; }); return t; }
    var miss = ek.filter(function (p) { return p.t > 300; });
    var missFrac = miss.filter(function (p) { return Math.abs(p.ekf - p.soc) > 2 * p.sd; }).length / miss.length;
    ok('EKF on NMC: first update brings a 15-point error to about 6', near(ek[0].ekf - ek[0].soc, -0.063, 0.005), pct(ek[0].ekf - ek[0].soc) + ' pts');
    ok('EKF on NMC: within a point after about 11 min, half a point from the 14th', near(lastAbove(0.01) / 60, 11.2, 0.5) && lastAbove(0.005) < 14 * 60,
      (lastAbove(0.01) / 60).toFixed(1) + ', ' + (lastAbove(0.005) / 60).toFixed(1) + ' min');
    ok('EKF on NMC: band misses the truth about three quarters of the time after 5 min', near(missFrac, 0.75, 0.02), pct(missFrac) + '%');

    function missed(o) {
      var e = Li.bms.estimate(Object.assign({ chem: 'NMC', seed: 3, soc0: 0.95 }, o)).filter(function (p) { return p.t > 300; });
      return e.filter(function (p) { return Math.abs(p.ekf - p.soc) > 2 * p.sd; }).length / e.length;
    }
    var mGuess = missed({ biasC: 0, initErr: -0.15 }), mBias = missed({ biasC: 0.01, initErr: 0 }), mNone = missed({ biasC: 0, initErr: 0 });
    ok('EKF on NMC: band misses a third with no bias, never with a right guess as well', near(mGuess, 0.34, 0.02) && mNone === 0 && mBias > 0.3,
      'wrong guess only ' + pct(mGuess) + '%, bias only ' + pct(mBias) + '%, neither ' + pct(mNone) + '%');

    // arrangement: m = 1 makes both orders the same string
    var a1 = arrange(96, 1, 0.02, 50, 11), same = true;
    a1.groups.forEach(function (g, i) { if (Math.abs(g - a1.strings[i]) > 1e-12) same = false; });
    ok('one cell per group: both orders identical', same);
    var mean = function (a) { return a.reduce(function (s, x) { return s + x; }, 0) / a.length; };
    var a4 = arrange(96, 4, 0.02, 300, 7);
    var eMin = expectedMin(96);
    ok('expected minimum of 96 normals is about -2.5', near(eMin, -2.50, 0.02), eMin.toFixed(3));
    ok('expected minimum of 4 and 12 normals', near(expectedMin(4), -1.029, 0.003) && near(expectedMin(12), -1.629, 0.003),
      expectedMin(4).toFixed(3) + ', ' + expectedMin(12).toFixed(3));
    ok('96S4P at 2% spread: groups first near 1 - 2.5 sigma / 2', near(mean(a4.groups), 1 + eMin * 0.02 / 2, 0.003), pct(mean(a4.groups)) + '%');
    ok('4P96S at 2% spread: strings first near 1 - 2.5 sigma', near(mean(a4.strings), 1 + eMin * 0.02, 0.003), pct(mean(a4.strings)) + '%');
    var a46 = arrange(96, 46, 0.02, 100, 7);
    ok('96S46P at 2% spread: groups first loses under 1%', 1 - mean(a46.groups) < 0.01, pct(1 - mean(a46.groups)) + '% lost');

    // thermalCount agrees with Li.thermal over 900 s on a strip of the map
    var agree = true, n = 0;
    [0.5, 3.5, 6.5, 9.5, 12.5].forEach(function (fi) {
      [0.5, 4.5, 8.5, 13.5].forEach(function (fj) {
        [1, 0.5].forEach(function (soc) {
          var g = 0.1 * Math.pow(50, fi / 14), hh = 0.02 * Math.pow(150, fj / 14);
          var a = Li.thermal.run({ W: 12, H: 1, G: g, h: hh, E: 30000 * soc, trigger: 0, tEnd: 900, every: 1e9 });
          var b = thermalCount({ W: 12, G: g, h: hh, E: 30000 * soc, tEnd: 900 });
          n++;
          if (a.count !== b.count || Math.abs(a.last - b.last) > 1e-9) agree = false;
        });
      });
    });
    ok('thermalCount matches Li.thermal at 900 s', agree, n + ' settings');
    var d = thermalCount({ W: 12, G: 0.1 * Math.pow(50, 0.52), h: 0.02 * Math.pow(150, 0.4), E: 30000, tEnd: 900 });
    ok('default stack: all 12 run away, last near 199 s', d.count === 12 && near(d.last, 198.5, 1), d.count + ', ' + d.last + ' s');
    var slow = thermalCount({ W: 12, G: 0.1 * Math.pow(50, 1.5 / 14), h: 0.02 * Math.pow(150, 4.5 / 14), E: 30000, tEnd: 3600 });
    ok('a slow front at low G finishes inside the hour', slow.count === 12 && slow.last > 900, slow.count + ', ' + slow.last.toFixed(0) + ' s');
    var self100 = 30000 * K0 * Math.exp(-EA_R / 373.15) / 45 * 60;
    ok('self-heating at 100 C is about 0.02 K/min', near(self100, 0.02, 0.002), self100.toFixed(4) + ' K/min');
    return out;
  }

  var api = { parallel: parallel, arrange: arrange, expectedMin: expectedMin, thermalCount: thermalCount, runChecks: runChecks };
  global.LI05 = api;
  // In a browser (or series-test's window sandbox) the global is enough; plain node gets exports.
  if (typeof module !== 'undefined' && module.exports && typeof window === 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : this);
