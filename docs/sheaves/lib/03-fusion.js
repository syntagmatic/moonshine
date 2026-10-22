// 03-fusion.js: helpers for sheaves essay 03 (sensor fusion). Attaches SH03; uses Sheaf
// (sheaf-math.js) for its checks only. No DOM at load time.
//
//   SH03.spread(x, edges, n, skip)  constant sheaf on a graph, readings x on the vertices,
//                                   edge values at the midpoints, vertex `skip` withheld:
//                                   { c, worst, lo, hi, mid, Dmid, mean, Dmean, hops }.
//                                   c is the consistency radius; mid (the midrange) is the
//                                   global section nearest in Robinson's sup distance, at
//                                   Dmid = (hi - lo)/2; mean is the least-squares section, at
//                                   sup distance Dmean; hops is the graph distance between the
//                                   coldest and hottest kept vertex, so Dmid <= hops * c.
//   SH03.diameter(edges, n, skip)  graph diameter in hops with vertex `skip` removed
//   SH03.fillMap(L, fixed)          harmonic fill as a linear map: { free, W } with
//                                   x[free[a]] = sum_b W[a][b] * x[fixed[b]]
//   SH03.consensus(x, edges, n, eps) cut every edge whose threshold |x_u - x_v|/2 reaches eps
//                                   and return the vertices of the largest piece left (ties go
//                                   to the piece holding the lowest index)
//   SH03.breakdown(bins, edges, n, opt)  k motes of each half hour read opt.delta too high,
//                                   chosen at random (seeded); for k = 0..opt.kMax, quantiles
//                                   of the error, against the clean least-squares section, of
//                                   three fusions: the mean (least squares), the median, and
//                                   the mean over the consensus piece at opt.eps. A bin is
//                                   { x: clean filled readings, fixed, free, W } (fillMap).
//   SH03.lab(INTEL_LAB)             the page's lab sheaf and fill, for the data checks
//   SH03.runChecks()                [{ name, ok, detail }]; adds the checks on the essay's lab
//                                   numbers when window.INTEL_LAB is loaded
(function (global) {
  'use strict';

  function spread(x, edges, n, skip) {
    var c = 0, worst = -1, lo = Infinity, hi = -Infinity, ilo = -1, ihi = -1, sum = 0, cnt = 0;
    for (var i = 0; i < n; i++) {
      if (i === skip) continue;
      if (x[i] < lo) { lo = x[i]; ilo = i; }
      if (x[i] > hi) { hi = x[i]; ihi = i; }
      sum += x[i]; cnt++;
    }
    // an edge to a withheld vertex takes the kept end's value, so its threshold is 0
    edges.forEach(function (e, k) {
      if (e[0] === skip || e[1] === skip) return;
      var t = Math.abs(x[e[0]] - x[e[1]]) / 2;
      if (t > c) { c = t; worst = k; }
    });
    var mean = sum / cnt, mid = (lo + hi) / 2;
    return { c: c, worst: worst, lo: lo, hi: hi, ilo: ilo, ihi: ihi, mid: mid, Dmid: (hi - lo) / 2,
      mean: mean, Dmean: Math.max(hi - mean, mean - lo), hops: hops(edges, n, ilo, ihi, skip) };
  }

  function hops(edges, n, a, b, skip) {
    var nb = [];
    for (var i = 0; i < n; i++) nb.push([]);
    edges.forEach(function (e) {
      if (e[0] === skip || e[1] === skip) return;
      nb[e[0]].push(e[1]); nb[e[1]].push(e[0]);
    });
    var d = new Array(n).fill(-1), q = [a];
    d[a] = 0;
    while (q.length) {
      var u = q.shift();
      if (u === b) return d[u];
      nb[u].forEach(function (v) { if (d[v] < 0) { d[v] = d[u] + 1; q.push(v); } });
    }
    return Infinity;
  }

  // largest graph distance between two kept vertices (Infinity when they are not connected)
  function diameter(edges, n, skip) {
    var d = 0;
    for (var a = 0; a < n; a++) {
      if (a === skip) continue;
      for (var b = a + 1; b < n; b++) if (b !== skip) d = Math.max(d, hops(edges, n, a, b, skip));
    }
    return d;
  }

  // Harmonic extension is linear in the fixed values: x_free = -L_FF^{-1} L_FB x_fixed.
  // Columns come from extending unit vectors with Sheaf.harmonicExtend.
  function fillMap(L, fixed) {
    var n = L.length, isFixed = new Uint8Array(n), free = [];
    fixed.forEach(function (i) { isFixed[i] = 1; });
    for (var i = 0; i < n; i++) if (!isFixed[i]) free.push(i);
    var W = free.map(function () { return new Float64Array(fixed.length); });
    if (free.length) {
      fixed.forEach(function (_, b) {
        var unit = fixed.map(function (_, k) { return k === b ? 1 : 0; });
        var x = global.Sheaf.harmonicExtend(L, fixed, unit);
        free.forEach(function (f, a) { W[a][b] = x[f]; });
      });
    }
    return { free: free, W: W };
  }

  function consensus(x, edges, n, eps) {
    var p = new Int32Array(n);
    for (var i = 0; i < n; i++) p[i] = i;
    function find(a) { while (p[a] !== a) { p[a] = p[p[a]]; a = p[a]; } return a; }
    edges.forEach(function (e) {
      if (Math.abs(x[e[0]] - x[e[1]]) / 2 < eps) { var a = find(e[0]), b = find(e[1]); if (a !== b) p[Math.max(a, b)] = Math.min(a, b); }
    });
    var size = new Int32Array(n), best = 0;
    for (i = 0; i < n; i++) size[find(i)]++;
    for (i = 0; i < n; i++) if (size[i] > size[best]) best = i;
    var keep = [];
    for (i = 0; i < n; i++) if (find(i) === best) keep.push(i);
    return keep;
  }

  function median(a) {
    var s = Array.from(a).sort(function (p, q) { return p - q; }), m = s.length >> 1;
    return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
  }
  function quantile(sorted, q) {
    var h = (sorted.length - 1) * q, lo = Math.floor(h);
    return sorted[lo] + (h - lo) * ((sorted[Math.min(lo + 1, sorted.length - 1)]) - sorted[lo]);
  }

  // One random order of the reporting motes per (bin, seed); the faulty set for k is its first k,
  // so the sets are nested and the curves change smoothly with k.
  function orders(bins, seeds, seed) {
    var rng = global.Sheaf.mulberry32(seed);
    return bins.map(function (b) {
      var out = [];
      for (var s = 0; s < seeds; s++) {
        var o = b.fixed.slice();
        for (var i = o.length - 1; i > 0; i--) { var j = Math.floor(rng() * (i + 1)), t = o[i]; o[i] = o[j]; o[j] = t; }
        out.push(o);
      }
      return out;
    });
  }

  function breakdown(bins, edges, n, opt) {
    var ord = opt.orders || orders(bins, opt.seeds, opt.seed);
    var res = [];
    for (var k = 0; k <= opt.kMax; k++) res.push({ k: k, err: [[], [], []], kept: [] });
    bins.forEach(function (b, bi) {
      var ref = 0;
      for (var i = 0; i < n; i++) ref += b.x[i];
      ref /= n;
      var col = {};
      b.fixed.forEach(function (f, j) { col[f] = j; });
      ord[bi].forEach(function (o) {
        var x = Float64Array.from(b.x);
        for (var k = 0; k <= opt.kMax; k++) {
          if (k > 0) {
            // add delta to the k-th faulty mote; filled values move with it through the fill map
            var v = o[k - 1], j = col[v];
            x[v] += opt.delta;
            b.free.forEach(function (f, a) { x[f] += opt.delta * b.W[a][j]; });
          }
          var mean = 0;
          for (var i = 0; i < n; i++) mean += x[i];
          mean /= n;
          var keep = consensus(x, edges, n, opt.eps), cm = 0;
          keep.forEach(function (i) { cm += x[i]; });
          cm /= keep.length;
          var r = res[k];
          r.err[0].push(Math.abs(mean - ref)); r.err[1].push(Math.abs(median(x) - ref)); r.err[2].push(Math.abs(cm - ref));
          r.kept.push(keep.length);
        }
      });
    });
    return res.map(function (r) {
      return { k: r.k, kept: median(r.kept), q: r.err.map(function (a) {
        var s = a.sort(function (p, q) { return p - q; });
        return [quantile(s, 0.1), quantile(s, 0.5), quantile(s, 0.9)];
      }) };
    });
  }

  function runChecks() {
    var Sheaf = global.Sheaf, out = [];
    function check(name, ok, detail) { out.push({ name: 'SH03 ' + name, ok: !!ok, detail: detail || '' }); }
    if (!Sheaf) { check('Sheaf loaded', false, 'sheaf-math.js missing'); return out; }
    var rng = Sheaf.mulberry32(303);

    // a hexagon with a chord and a pendant vertex
    var n = 7, edges = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [0, 3], [5, 6]];
    var S = Sheaf.signedGraph(n, edges.map(function (e) { return [e[0], e[1], 1]; }));
    var bad = 0, worstRatio = Infinity, lsRatio = 0, gridBad = 0;
    for (var t = 0; t < 300; t++) {
      var x = Float64Array.from({ length: n }, function () { return 10 * rng() - 5; });
      var sp = spread(x, edges, n), cons = Sheaf.consistency(S, x);
      if (Math.abs(sp.c - cons.radius) > 1e-12) bad++;
      // sup distance to the constant section s, with Robinson's edge values at the midpoints
      var Dmid = Sheaf.supDistance(S, x, cons.y, new Float64Array(n).fill(sp.mid));
      if (Math.abs(Dmid - sp.Dmid) > 1e-12) bad++;
      if (Math.abs(Sheaf.supDistance(S, x, cons.y, new Float64Array(n).fill(sp.mean)) - sp.Dmean) > 1e-12) bad++;
      if (sp.Dmid < sp.c - 1e-12 || sp.Dmid > sp.hops * sp.c + 1e-12 || sp.Dmean > 2 * sp.Dmid + 1e-12 || sp.Dmean < sp.Dmid - 1e-12) bad++;
      worstRatio = Math.min(worstRatio, sp.Dmid / sp.c); lsRatio = Math.max(lsRatio, sp.Dmean / sp.Dmid);
      for (var g = 0; g <= 200; g++) {
        var s = sp.lo - 1 + (sp.hi - sp.lo + 2) * g / 200;
        if (Sheaf.supDistance(S, x, cons.y, new Float64Array(n).fill(s)) < sp.Dmid - 1e-12) gridBad++;
      }
    }
    check('constant sheaf: spread matches Sheaf.consistency and supDistance; c <= Dmid <= hops c, Dmid <= Dmean <= 2 Dmid (300 random)',
      bad === 0, bad + ' failures; min Dmid/c ' + worstRatio.toFixed(3) + ', max Dmean/Dmid ' + lsRatio.toFixed(3));
    check('the midrange is the sup-nearest constant section (grid of 201 constants, 300 random)', gridBad === 0, gridBad + ' grid points closer');

    // D(a, s) >= c / K for vertex readings with midpoint edges, every global section s
    var P = Sheaf.positionSheaf(35 * Math.PI / 180, [0, 120 * Math.PI / 180]), K = Sheaf.lipschitz(P), fl = 0, minR = Infinity;
    var Rm = Sheaf.rot(-35 * Math.PI / 180), u = [[1, 0], [Math.cos(2 * Math.PI / 3), Math.sin(2 * Math.PI / 3)]];
    for (t = 0; t < 300; t++) {
      var a = Float64Array.from({ length: 6 }, function () { return rng() - 0.5; }), cp = Sheaf.consistency(P, a);
      for (var q = 0; q < 20; q++) {
        var p = [rng() - 0.5, rng() - 0.5];
        var sec = [p[0], p[1], Rm[0][0] * p[0] + Rm[0][1] * p[1], Rm[1][0] * p[0] + Rm[1][1] * p[1], u[0][0] * p[0] + u[0][1] * p[1], u[1][0] * p[0] + u[1][1] * p[1]];
        var Dp = Sheaf.supDistance(P, a, cp.y, sec);
        if (Dp < cp.radius / K - 1e-12) fl++;
        minR = Math.min(minR, Dp * K / cp.radius);
      }
    }
    check('Figure 1 sheaf: D(a, s) >= c / K for readings on vertices (K = 1; 6000 random pairs)', fl === 0 && Math.abs(K - 1) < 1e-12,
      fl + ' below; K = ' + K.toFixed(6) + ', min D K / c ' + minR.toFixed(3));

    // fill map reproduces harmonic extension
    var Lh = Sheaf.laplacian(S), fixed = [0, 2, 3, 5], fm = fillMap(Lh, fixed), xf = [1.5, -2, 0.25, 4];
    var he = Sheaf.harmonicExtend(Lh, fixed, xf), fe = 0;
    fm.free.forEach(function (f, a) { var v = 0; xf.forEach(function (z, b) { v += fm.W[a][b] * z; }); fe = Math.max(fe, Math.abs(v - he[f])); });
    check('fillMap reproduces Sheaf.harmonicExtend', fe < 1e-12, 'max diff ' + fe.toExponential(1));

    // consensus: one large fault on a quiet graph is cut out alone
    var xq = [0.1, -0.2, 0.3, 0, 0.2, -0.1, 0], keep0 = consensus(xq, edges, n, 1);
    xq[2] += 5;
    var keep1 = consensus(xq, edges, n, 1);
    check('consensus keeps every vertex with no fault and drops exactly a lone large fault', keep0.length === 7 && keep1.length === 6 && keep1.indexOf(2) < 0,
      keep0.length + ', then ' + keep1.join(' '));

    // breakdown on a toy bin: no faults gives zero error for the mean; the mean moves by k delta / n exactly
    var bin = { x: Float64Array.from(xq.map(function (v, i) { return i === 2 ? 0.3 : v; })), fixed: [0, 1, 2, 3, 4, 5, 6], free: [], W: [] };
    var br = breakdown([bin], edges, n, { delta: 4, eps: 1, kMax: 3, seeds: 5, seed: 1 });
    var meanOk = br.every(function (r) { return Math.abs(r.q[0][1] - r.k * 4 / n) < 1e-12 && Math.abs(r.q[0][0] - r.q[0][2]) < 1e-12; });
    check('breakdown: the least-squares section moves by exactly k delta / n', meanOk && br[0].q[2][1] === 0,
      br.map(function (r) { return r.q[0][1].toFixed(3); }).join(' '));
    // the numbers the essay quotes from the lab data, when it is loaded (the page, or a node script that loads it)
    if (global.INTEL_LAB) dataChecks(global.INTEL_LAB, check);
    return out;
  }

  // Lab readings as the page builds them: constant sheaf on the Delaunay graph, gaps filled harmonically
  function lab(D) {
    var Sheaf = global.Sheaf, n = D.motes.length, E = D.edges;
    var L = Sheaf.laplacian(Sheaf.signedGraph(n, E.map(function (e) { return [e[0], e[1], 1]; })));
    function fill(b, skip) {
      var fixed = [], vals = [];
      for (var i = 0; i < n; i++) { var v = D.temp[i][b]; if (v != null && i !== skip) { fixed.push(i); vals.push(v); } }
      return fixed.length === n ? Float64Array.from(vals) : Sheaf.harmonicExtend(L, fixed, vals);
    }
    function quiet(nb) {
      var bins = [];
      for (var b = 0; b < nb; b++) {
        var fixed = [];
        for (var i = 0; i < n; i++) if (D.temp[i][b] != null) fixed.push(i);
        var fm = fillMap(L, fixed);
        bins.push({ x: fill(b), fixed: fixed, free: fm.free, W: fm.W });
      }
      return bins;
    }
    return { n: n, E: E, L: L, fill: fill, quiet: quiet, ids: D.motes.map(function (m) { return m.id; }) };
  }

  function dataChecks(D, check) {
    var Lb = lab(D), n = Lb.n, E = Lb.E, s18 = Lb.ids.indexOf(18), NB = D.temp[0].length;
    // Figure 3
    var rw = [], ra = [];
    for (var b = 0; b < NB; b++) {
      var w = spread(Lb.fill(b, s18), E, n, s18), a = spread(Lb.fill(b), E, n);
      rw.push(w.Dmid / w.c); ra.push(a.Dmid / a.c);
    }
    var lo = Math.min.apply(null, rw), hi = Math.max.apply(null, rw), loA = Math.min.apply(null, ra);
    check('lab, 18 withheld: D/c over all 144 half hours runs 1.4 to 3.6; with 18 it falls to 1.01', lo.toFixed(1) === '1.4' && hi.toFixed(1) === '3.6' && loA.toFixed(2) === '1.01',
      lo.toFixed(3) + ' to ' + hi.toFixed(3) + '; all motes min ' + loA.toFixed(3));
    var t = spread(Lb.fill(138), E, n), tw = spread(Lb.fill(138, s18), E, n, s18);
    check('lab, Tue 21:00: radius about 50, sup-nearest 71.7, mean 24.7, mean without 18 22.7', Math.round(t.c) === 50 && t.mid.toFixed(1) === '71.7' && t.mean.toFixed(1) === '24.7' && tw.mean.toFixed(1) === '22.7',
      [t.c, t.mid, t.mean, tw.mean].map(function (v) { return v.toFixed(2); }).join(', '));
    check('lab graph diameter is 11 edges, with or without mote 18', diameter(E, n) === 11 && diameter(E, n, s18) === 11, diameter(E, n) + ', ' + diameter(E, n, s18));
    // Figure 5, the page's defaults: 15 quiet half hours, 20 orders each, seed 1
    var bins = Lb.quiet(15), ord = orders(bins, 20, 1);
    function run(delta, eps) { return breakdown(bins, E, n, { delta: delta, eps: eps, kMax: 30, orders: ord }); }
    var r = run(5, 1), brk = function (q, i) { for (var k = 0; k <= 30; k++) if (r[k].q[q][i] > 2.5) return k; return -1; };
    var ratio = r[10].q[1][1] / r[10].q[2][1];
    check('Fig 5 default: at k = 10 least squares 50/51, median 0.25, consensus 0.04 (ratio 5 to 6.5)', Math.abs(r[10].q[0][1] - 50 / 51) < 1e-9 && r[10].q[1][1].toFixed(2) === '0.25' && r[10].q[2][1].toFixed(2) === '0.04' && ratio > 5 && ratio < 6.5,
      r[10].q.map(function (q) { return q[1].toFixed(3); }).join(', ') + '; ratio ' + ratio.toFixed(2));
    check('Fig 5 default: median and consensus break (median error > delta/2) at k = 26, consensus worst tenth at 22; largest piece 13 to 14 at k = 25',
      brk(1, 1) === 26 && brk(2, 1) === 26 && brk(2, 2) === 22 && r[25].kept >= 13 && r[25].kept <= 14, [brk(1, 1), brk(2, 1), brk(2, 2), r[25].kept].join(', '));
    var r2 = run(2, 1), r3 = run(5, 0.3);
    check('Fig 5: a 2 C fault is barely cut (consensus within 0.02 of least squares at k = 10); eps 0.3 keeps 47 of 51 with no fault',
      Math.abs(r2[10].q[2][1] - r2[10].q[0][1]) < 0.02 && r3[0].kept === 47, r2[10].q[2][1].toFixed(3) + ' vs ' + r2[10].q[0][1].toFixed(3) + '; kept ' + r3[0].kept);
  }

  var api = { spread: spread, diameter: diameter, fillMap: fillMap, consensus: consensus, orders: orders, breakdown: breakdown, median: median, lab: lab, runChecks: runChecks };
  global.SH03 = api;
  if (typeof module === 'object' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : this);
