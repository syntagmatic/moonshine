// 03-aging.js — models for Part 3 (Aging and Failure) of the lithium-ion series.
// Attaches a single `LI03` object to window (and module.exports when present).
// Uses `Li` from battery-math.js, which must load first. No DOM access at load.
//
// LI03.align       full-cell window from two half-cell curves after loss of
//                  lithium inventory (LLI) and of active material (LAM) on
//                  either electrode
// LI03.fade        grouping and threshold crossings for the Sandia cycling
//                  data in data/03-sandia-fade.js (window.LI_SANDIA)
// LI03.dla         diffusion-limited aggregation onto a flat anode, with a
//                  sticking probability and a downward field bias
// LI03.runChecks   [{name, ok, detail}] for scripts/series-test.mjs

(function (global) {
  'use strict';

  function L() { return global.Li; }

  // ─────────────────────────────────────────── electrode alignment ──
  // The fresh cell is the series' LG M50 (Li.cell.m50, as in Parts 1, 2 and 5).
  // Capacities are in units of the fresh cathode's measured window, Qp0 = 1. The
  // anode holds np = 1.04 of that, and the cell's cyclable lithium is
  // L0 = 1 - loss = 0.946. q is the lithium in the anode: anode fill x = q / Qn,
  // cathode fill y = (L - q) / Qp, and the resting cell voltage is
  // U_NMC(y) - U_graphite(x) from the shared curves (both Chen et al. 2020 fits
  // for the LG M50: NMC811 and graphite). Charging moves q up until the cell
  // reads vMax; discharging moves it down to vMin. Aging shrinks the three stocks:
  //   LLI    L  = L0 (1 - lli)      lithium locked in SEI (lli is a share of L0)
  //   LAM_NE Qn = np (1 - lamNE)    graphite that no longer takes lithium
  //   LAM_PE Qp = 1 - lamPE         cathode that no longer takes lithium
  // If the anode is full (x = 1) before the cell reaches vMax, charge stops
  // there and `anodeFull` is set: any further charge has no graphite site to
  // go to, which is the plating condition of Attia et al. 2022. As in Part 1,
  // the top of charge may run past the cathode window's delithiated end to
  // y = Li.ocv.nmcYMin (sto 0.2488), and no further.
  var ALIGN = (function () {
    var m = global.Li.cell.m50;
    return { np: m.np, L0: 1 - m.loss, vMax: m.vMax, vMin: m.vMin };
  })();
  function yMin() { return L().ocv.nmcYMin; }
  function cathode(y) { return L().ocv.NMC(y); }
  function align(o) {
    var Li = L();
    o = o || {};
    var np = o.np == null ? ALIGN.np : o.np, L0 = o.L0 == null ? ALIGN.L0 : o.L0;
    var vMax = o.vMax == null ? ALIGN.vMax : o.vMax, vMin = o.vMin == null ? ALIGN.vMin : o.vMin;
    var Qp = 1 - (o.lamPE || 0), Qn = np * (1 - (o.lamNE || 0)), Lt = L0 * (1 - (o.lli || 0));
    var qLo = Math.max(0, Lt - Qp), qHi = Math.min(Qn, Lt - yMin() * Qp);
    function volt(q) { return Li.ocv.NMC((Lt - q) / Qp) - Li.ocv.graphite(q / Qn); }
    // volt rises with q; bisection for the q at which it reads v, clamped to [qLo, qHi]
    function solve(v) {
      var a = qLo, b = qHi;
      if (volt(a) >= v) return { q: a, clamped: true };
      if (volt(b) <= v) return { q: b, clamped: true };
      for (var i = 0; i < 60; i++) { var m = 0.5 * (a + b); if (volt(m) < v) a = m; else b = m; }
      return { q: 0.5 * (a + b), clamped: false };
    }
    var top = solve(vMax), bot = solve(vMin);
    var anodeFull = top.clamped && qHi === Qn;
    return {
      Qp: Qp, Qn: Qn, L: Lt, volt: volt,
      qTop: top.q, qBot: bot.q, cap: top.q - bot.q,
      xTop: top.q / Qn, xBot: bot.q / Qn, yTop: (Lt - top.q) / Qp, yBot: (Lt - bot.q) / Qp,
      headroom: Qn - top.q,         // empty graphite left at top of charge, units of Qp0
      anodeFull: anodeFull,
      vTop: volt(top.q)
    };
  }
  var FRESH = null;
  function alignRel(o) {
    if (!FRESH) FRESH = align({});
    var r = align(o);
    r.rel = r.cap / FRESH.cap;
    r.fresh = FRESH;
    return r;
  }
  // Smallest LAM_NE (with the given LLI and LAM_PE) at which the anode is
  // full at top of charge, by bisection; null if it never fills below 0.6.
  function lamNEToFill(o) {
    function full(l) { return align(Object.assign({}, o, { lamNE: l })).anodeFull; }
    if (!full(0.6)) return null;
    var a = 0, b = 0.6;
    if (full(a)) return 0;
    for (var i = 0; i < 40; i++) { var m = 0.5 * (a + b); if (full(m)) b = m; else a = m; }
    return b;
  }

  // ─────────────────────────────────────────── Sandia cycling data ──
  // Each cell: { chem, T, soc: [lo, hi], crateC, crateD, pts: [[efc, cycle, rel], ...] }.
  // Two comparisons, each a set of groups with one varied condition:
  //   'T'      full-depth (0-100%) cells discharged at 1C or 2C, by temperature
  //   'window' 25 °C cells discharged at 0.5C, by SOC window
  var MODES = {
    T: {
      keep: function (c) { return c.soc[0] === 0 && c.soc[1] === 100 && (c.crateD === 1 || c.crateD === 2); },
      key: function (c) { return c.T; },
      order: [15, 25, 35],
      label: function (k) { return k + ' °C'; }
    },
    window: {
      keep: function (c) { return c.T === 25 && c.crateD === 0.5; },
      key: function (c) { return c.soc[0] + '-' + c.soc[1]; },
      order: ['0-100', '20-80', '40-60'],
      label: function (k) { return k.replace('-', ' to ') + '%'; }
    }
  };
  function groups(cells, chem, mode) {
    var m = MODES[mode], out = {};
    m.order.forEach(function (k) { out[k] = []; });
    cells.forEach(function (c) {
      if (c.chem !== chem || !m.keep(c)) return;
      var k = m.key(c);
      if (out[k]) out[k].push(c);
    });
    return m.order.map(function (k) { return { key: k, label: m.label(k), cells: out[k] }; });
  }
  // Equivalent full cycles at which a cell drops below `th` for good: the
  // last downward crossing, interpolated, after which every point is below.
  // Returns { efc, reached } and, when never below at the end, the end EFC.
  function crossing(pts, th) {
    var n = pts.length;
    if (!n) return null;
    if (pts[n - 1][2] >= th) return { efc: pts[n - 1][0], reached: false };
    var i = n - 1;
    while (i > 0 && pts[i - 1][2] < th) i--;
    if (i === 0) return { efc: pts[0][0], reached: true };
    var a = pts[i - 1], b = pts[i];
    return { efc: a[0] + (b[0] - a[0]) * (a[2] - th) / (a[2] - b[2]), reached: true };
  }
  function median(v) {
    var s = v.slice().sort(function (a, b) { return a - b; }), n = s.length;
    if (!n) return NaN;
    return n % 2 ? s[(n - 1) / 2] : 0.5 * (s[n / 2 - 1] + s[n / 2]);
  }

  // ─────────────────────────────────────────── DLA onto a flat anode ──
  // Grid W x H, x periodic. Rows >= anodeTop are anode (2); deposits are 1.
  // A walker starts a few rows above the highest deposit at a uniform x (in
  // a periodic strip fed from far above, that is where the far-field flux
  // first crosses that row), steps up with probability (1 - b)/4, down with
  // (1 + b)/4, left and right 1/4 each, and reflects at row 0. Each time it
  // stands next to the deposit or the anode it sticks with probability
  // `stick`; otherwise it keeps walking. It never steps into an occupied cell.
  function dla(W, H, anodeTop, rand) {
    var grid = new Uint8Array(W * H);
    for (var y = anodeTop; y < H; y++) for (var x = 0; x < W; x++) grid[y * W + x] = 2;
    var s = {
      W: W, H: H, grid: grid, anodeTop: anodeTop, top: anodeTop, count: 0, lost: 0,
      stick: 1, bias: 0, rand: rand || Math.random,
      occupied: function (x, y) { return y >= 0 && y < H && grid[y * W + x] !== 0; },
      touching: function (x, y) {
        return (y + 1 < H && grid[(y + 1) * W + x]) || (y > 0 && grid[(y - 1) * W + x]) ||
               grid[y * W + (x + 1) % W] || grid[y * W + (x - 1 + W) % W];
      },
      // One walker; returns true when it deposits.
      walk: function (maxSteps) {
        var r = this.rand, b = this.bias, pu = 0.25 * (1 - b), pd = pu + 0.25 * (1 + b), pl = pd + 0.25;
        var x = Math.floor(r() * W), y = Math.max(0, this.top - 4);
        for (var k = 0; k < maxSteps; k++) {
          if (this.touching(x, y) && r() < this.stick) {
            grid[y * W + x] = 1;
            this.count++;
            if (y < this.top) this.top = y;
            return true;
          }
          var u = r(), nx = x, ny = y;
          if (u < pu) ny = y - 1; else if (u < pd) ny = y + 1; else if (u < pl) nx = (x - 1 + W) % W; else nx = (x + 1) % W;
          if (ny < 0) ny = 0;
          if (!grid[ny * W + nx]) { x = nx; y = ny; }
        }
        this.lost++;
        return false;
      },
      height: function () { return anodeTop - this.top; },
      // Deposited cells over the area between the anode and the front.
      density: function () { var h = this.height(); return h > 0 ? this.count / (W * h) : 0; }
    };
    return s;
  }
  // Grow until the front reaches `gap` rows above the anode (or `cap` walkers).
  function growToShort(W, H, anodeTop, gap, stick, bias, seed, cap) {
    var s = dla(W, H, anodeTop, L().rand.rng(seed));
    s.stick = stick; s.bias = bias;
    var n = 0;
    cap = cap || 60000;
    while (s.height() < gap && n < cap) { s.walk(200000); n++; }
    return s;
  }

  // ─────────────────────────────────────────── checks ──
  function runChecks() {
    var out = [];
    function ok(name, cond, detail) { out.push({ name: name, ok: !!cond, detail: detail || '' }); }
    function near(a, b, tol) { return Math.abs(a - b) <= tol; }
    function pct(x) { return (x * 100).toFixed(1); }

    // alignment: the fresh cell is the series' LG M50, 2.5 to 4.2 V
    var f = align({});
    ok('fresh cell reads 4.2 V at top and 2.5 V at bottom', near(f.volt(f.qTop), 4.2, 1e-6) && near(f.volt(f.qBot), 2.5, 1e-6),
      f.volt(f.qTop).toFixed(4) + ' V, ' + f.volt(f.qBot).toFixed(4) + ' V');
    var w = L().cell.window.NMC;
    ok('fresh anode is 91% full at top of charge, 3% at bottom, the shared cell window', near(f.xTop, w[1], 1e-4) && near(f.xBot, w[0], 1e-4),
      'x ' + f.xTop.toFixed(4) + ' / ' + f.xBot.toFixed(4) + ' (Li.cell ' + w[1].toFixed(4) + ' / ' + w[0].toFixed(4) + ')');
    ok('fresh capacity matches Part 1: 0.922 of the cathode window', near(f.cap, 0.922, 0.001), f.cap.toFixed(4));
    ok('top of charge runs 0.4% of the measured NMC window past its end', f.yTop < 0 && f.yTop > -0.005, 'y ' + f.yTop.toFixed(4));
    var lli = alignRel({ lli: 0.1 }), lne = alignRel({ lamNE: 0.1 }), lpe = alignRel({ lamPE: 0.1 });
    ok('10% LLI costs 10.1% of capacity', near(1 - lli.rel, 0.101, 0.002), pct(1 - lli.rel) + '%');
    ok('10% LAM_NE fills the anode and costs 0.9% of capacity', lne.anodeFull && near(1 - lne.rel, 0.009, 0.001), pct(1 - lne.rel) + '%');
    ok('10% LAM_PE costs 2.1% of capacity', near(1 - lpe.rel, 0.021, 0.001), pct(1 - lpe.rel) + '%');
    ok('LLI widens anode headroom, LAM_NE narrows it',
      lli.headroom > f.headroom && lne.headroom < f.headroom,
      'headroom ' + f.headroom.toFixed(3) + ' fresh, ' + lli.headroom.toFixed(3) + ' LLI, ' + lne.headroom.toFixed(3) + ' LAM_NE');
    var t0 = lamNEToFill({}), t1 = lamNEToFill({ lli: 0.1 });
    ok('anode fills at top of charge after 8.9% LAM_NE alone, 18.0% with 10% LLI',
      near(t0, 0.089, 0.002) && near(t1, 0.180, 0.002), (t0 * 100).toFixed(1) + '%, ' + (t1 * 100).toFixed(1) + '%');
    var fl = align({ lamNE: 0.3 });
    ok('30% LAM_NE fills the anode below 4.2 V', fl.anodeFull && fl.vTop < 4.2, 'top ' + fl.vTop.toFixed(3) + ' V');

    // crossings
    var pts = [[0, 0, 1], [100, 0, 0.9], [150, 0, 0.78], [200, 0, 0.82], [300, 0, 0.7]];
    var c = crossing(pts, 0.8);
    ok('crossing takes the last downward pass', c.reached && near(c.efc, 200 + 100 * (0.02 / 0.12), 1e-9), c.efc.toFixed(2));
    ok('crossing reports an unreached threshold at the end', crossing(pts, 0.6).reached === false && crossing(pts, 0.6).efc === 300);
    ok('median of even and odd lists', median([3, 1, 2]) === 2 && median([4, 1, 3, 2]) === 2.5);

    // What Figure 2 opens on
    var op = alignRel({ lamNE: 0.15 });
    ok('15% LAM_NE fills the anode at 4.11 V and costs 6.4% of capacity', op.anodeFull && near(op.vTop, 4.108, 0.002) && near(1 - op.rel, 0.064, 0.001),
      op.vTop.toFixed(3) + ' V, ' + pct(1 - op.rel) + '%');

    // Figure 3's chosen cycle term against the Sandia cells of Figure 4
    if (global.LI_SANDIA) {
      var at300 = function (chem) {
        var g = groups(global.LI_SANDIA.cells, chem, 'T')[1];
        return 1 - median(g.cells.map(function (cell) {
          var p = cell.pts, i = 1;
          while (p[i][0] < 300) i++;
          return p[i - 1][2] + (p[i][2] - p[i - 1][2]) * (300 - p[i - 1][0]) / (p[i][0] - p[i - 1][0]);
        }));
      };
      var duty5 = function (T, SOC, DOD, N) {
        var d = L().aging.duty({ T: T + 273.15, SOC: SOC, DOD: DOD, cyclesPerYear: N }, 5);
        return d[d.length - 1];
      };
      var mod = duty5(25, 0.5, 1, 60).cycle, lfp = at300('LFP'), nmc = at300('NMC');
      ok('300 full-depth cycles at 25 C: model 1.1%, Sandia LFP 1.2%, NMC 17%',
        near(mod, 0.0114, 0.0005) && near(lfp, 0.012, 0.001) && near(nmc, 0.17, 0.005), pct(mod) + ', ' + pct(lfp) + ', ' + pct(nmc) + '%');
      // presets of Figure 3: EV, grid, phone, Phoenix, then the cabin
      var pre = [[25, 0.5, 0.6, 300], [25, 0.5, 0.4, 365], [32, 0.7, 0.5, 500], [40, 0.9, 0.8, 150], [20, 0.9, 0.8, 20]];
      var asIs = pre.map(function (p) { var d = duty5(p[0], p[1], p[2], p[3]); return d.cycle / d.calendar; });
      var k = nmc / mod;
      ok('calendar wins every preset as chosen; scaled to the NMC cells, cycling wins all but the cabin',
        asIs.every(function (r) { return r < 1; }) && asIs.slice(0, 4).every(function (r) { return k * r > 1; }) && k * asIs[4] < 1,
        'scale ' + k.toFixed(1) + ', cycle/calendar ' + asIs.map(function (r) { return (k * r).toFixed(2); }).join(', '));
      var med = groups(global.LI_SANDIA.cells, 'NMC', 'T').map(function (g) {
        return Math.round(median(g.cells.map(function (cell) { return crossing(cell.pts, 0.8); }).filter(function (x) { return x.reached; }).map(function (x) { return x.efc; })));
      });
      ok('NMC below 80% after a median of 119, 476, 623 EFC at 15, 25, 35 C', med.join() === '119,476,623', med.join(', '));
    }

    // DLA: walker steps balance; deposits connect; sticking changes density
    var s = dla(40, 40, 36, L().rand.rng(7));
    for (var i = 0; i < 300; i++) s.walk(200000);
    var orphan = 0;
    for (var y = 0; y < 36; y++) for (var x = 0; x < 40; x++) {
      if (s.grid[y * 40 + x] !== 1) continue;
      if (!(s.grid[(y + 1) * 40 + x] || (y > 0 && s.grid[(y - 1) * 40 + x]) || s.grid[y * 40 + (x + 1) % 40] || s.grid[y * 40 + (x + 39) % 40])) orphan++;
    }
    ok('every deposit touches the deposit or the anode', orphan === 0 && s.count === 300 && s.lost === 0, s.count + ' deposited, ' + s.lost + ' lost');
    var dHi = growToShort(140, 120, 110, 100, 1, 0, 20240611), dLo = growToShort(140, 120, 110, 100, 0.05, 0, 20240611);
    var dB = growToShort(140, 120, 110, 100, 1, 0.3, 20240611);
    ok('default seed: stickiness 1 shorts a 100-row gap with ' + dHi.count + ' walkers, density ' + dHi.density().toFixed(3),
      dHi.count === DLA_REF.stick1 && dHi.lost === 0);
    ok('stickiness 0.05 needs more lithium to short (' + dLo.count + ')', dLo.count === DLA_REF.stick005 && dLo.count > 1.5 * dHi.count);
    ok('drift 0.3 needs more lithium to short (' + dB.count + ')', dB.count === DLA_REF.bias03 && dB.count > dHi.count);
    return out;
  }
  // Walkers to short a 100-row gap, seed 20240611, 140 x 120 grid (set from a node run).
  var DLA_REF = { stick1: 1256, stick005: 4025, bias03: 3614 };

  var api = {
    align: align, alignRel: alignRel, lamNEToFill: lamNEToFill, ALIGN: ALIGN, cathode: cathode, yMin: yMin,
    fade: { groups: groups, crossing: crossing, median: median, MODES: MODES },
    dla: dla, growToShort: growToShort, DLA_REF: DLA_REF,
    runChecks: runChecks
  };
  global.LI03 = api;
  // In a browser (or series-test's window sandbox) the global is enough; plain node gets exports.
  if (typeof module !== 'undefined' && module.exports && typeof window === 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : this);
