// 05-discourse.js: helpers for essay 5 (opinion dynamics on discourse sheaves).
//
// Two computations that run on Zachary's karate club:
//
//   relCurve    how many directions of opinion a set U of stubborn members
//               leaves undecided, dim H^0(G, U; F), as U grows one member at a
//               time. Each member holds opinions on d topics (stalk R^d), each
//               friendship discusses one mixture of them (stalk R), and the
//               restriction maps are integer row vectors, so the ranks are
//               exact (fraction-free elimination in BigInt).
//   learn       the joint opinion-and-map flow (Hansen and Ghrist eq. 9.1) on
//               the whole club with scalar stalks and every map starting at 1,
//               by RK4; `summarize` counts the maps that end negative (lies)
//               and the members whose opinion changed sign.
//
// API (window.SH05, or module.exports in node):
//   SH05.KARATE                 { n, E, hiClub } (NetworkX karate_club_graph, 0-based)
//   SH05.degrees(n, E)
//   SH05.intMaps(E, d, seed)    [[Fu, Fv]] per edge, d nonzero integers in [-99, 99] each
//   SH05.relCurve(n, E, d, maps, order)  dim H^0(G, U_k; F) for U_k = first k of order, k = 0..n
//   SH05.greedy(n, E, d, maps)  { order, need }: pins chosen one at a time to cut the
//                               undecided dimension most (searched mod p, then the curve
//                               is recomputed exactly by relCurve)
//   SH05.shuffled(n, seed)      a seeded random order of 0..n-1
//   SH05.floor(n, E, d)         members with fewer friendships than topics
//   SH05.start(mode, seed)      starting opinions: 'club' (sign by the club each member
//                               joined, size uniform in [0.2, 1]) or 'random' (uniform [-1, 1])
//   SH05.learn(x0, alpha, beta, T, h)  Float64Array [x (n), Fu (m), Fv (m)] at time T
//   SH05.summarize(x0, z)       { lies, crossLies, bothLie, minds, converted, liars }
//   SH05.LEARN                  the grid behind data/05-learned-lies.js
(function (global) {
  'use strict';

  var KARATE = {
    n: 34,
    E: [[0,1],[0,2],[0,3],[0,4],[0,5],[0,6],[0,7],[0,8],[0,10],[0,11],[0,12],[0,13],[0,17],[0,19],[0,21],[0,31],[1,2],[1,3],[1,7],[1,13],[1,17],[1,19],[1,21],[1,30],[2,3],[2,7],[2,8],[2,9],[2,13],[2,27],[2,28],[2,32],[3,7],[3,12],[3,13],[4,6],[4,10],[5,6],[5,10],[5,16],[6,16],[8,30],[8,32],[8,33],[9,33],[13,33],[14,32],[14,33],[15,32],[15,33],[18,32],[18,33],[19,33],[20,32],[20,33],[22,32],[22,33],[23,25],[23,27],[23,29],[23,32],[23,33],[24,25],[24,27],[24,31],[25,31],[26,29],[26,33],[27,33],[28,31],[28,33],[29,32],[29,33],[30,32],[30,33],[31,32],[31,33],[32,33]],
    hiClub: [0, 1, 2, 3, 4, 5, 6, 7, 8, 10, 11, 12, 13, 16, 17, 19, 21]
  };
  var isHi = new Array(KARATE.n).fill(false);
  KARATE.hiClub.forEach(function (v) { isHi[v] = true; });
  KARATE.isHi = isHi;

  function mulberry32(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  function degrees(n, E) {
    var deg = new Array(n).fill(0);
    E.forEach(function (e) { deg[e[0]]++; deg[e[1]]++; });
    return deg;
  }

  function intMaps(E, d, seed) {
    var r = mulberry32(seed);
    function entry() { var v = 0; while (!v) v = Math.floor(r() * 199) - 99; return v; }
    return E.map(function () {
      return [0, 1].map(function () { var row = []; for (var b = 0; b < d; b++) row.push(entry()); return row; });
    });
  }

  // Column of the coboundary for coordinate b of vertex v: on edge e = (u, v)
  // the entry is +Fv[b] at the head and -Fu[b] at the tail.
  function column(E, maps, v, b) {
    return E.map(function (e, k) { return v === e[1] ? maps[k][1][b] : v === e[0] ? -maps[k][0][b] : 0; });
  }

  // dim H^0(G, U; F) = (free coordinates) - rank(delta restricted to them).
  // Order the columns so the members pinned last come first; one pass of
  // fraction-free (Bareiss) elimination then gives the rank of every prefix
  // of columns, which is the rank for every k at once.
  function relCurve(n, E, d, maps, order) {
    var cols = [];
    order.slice().reverse().forEach(function (v) { for (var b = 0; b < d; b++) cols.push(column(E, maps, v, b)); });
    var m = E.length, C = cols.length, M = [], i, j;
    for (i = 0; i < m; i++) { var row = new Array(C); for (j = 0; j < C; j++) row[j] = BigInt(cols[j][i]); M.push(row); }
    var r = 0, prev = 1n, pref = new Array(C);
    for (var c = 0; c < C; c++) {
      var p = -1;
      for (i = r; i < m; i++) if (M[i][c] !== 0n) { p = i; break; }
      if (p >= 0) {
        if (p !== r) { var tmp = M[r]; M[r] = M[p]; M[p] = tmp; }
        var a = M[r][c];
        for (i = r + 1; i < m; i++) {
          var bb = M[i][c];
          if (bb === 0n) { for (j = c + 1; j < C; j++) M[i][j] = (a * M[i][j]) / prev; }
          else { for (j = c + 1; j < C; j++) M[i][j] = (a * M[i][j] - bb * M[r][j]) / prev; }
          M[i][c] = 0n;
        }
        prev = a; r++;
      }
      pref[c] = r;
    }
    var out = [];
    for (var k = 0; k <= n; k++) { var f = d * (n - k); out.push(f ? f - pref[f - 1] : 0); }
    return out;
  }

  // Rank mod a prime below 2^26, so products stay exact in doubles. Used only
  // to search for good pins; every number shown comes from relCurve.
  var P = 67108859;
  function inv(a) { var t = 0, nt = 1, r = P, nr = a; while (nr) { var q = Math.floor(r / nr), x; x = t - q * nt; t = nt; nt = x; x = r - q * nr; r = nr; nr = x; } return t < 0 ? t + P : t; }
  function relDimModP(n, E, d, maps, pinned) {
    var cols = [];
    for (var v = 0; v < n; v++) if (!pinned[v]) for (var b = 0; b < d; b++) cols.push(column(E, maps, v, b).map(function (x) { return ((x % P) + P) % P; }));
    var C = cols.length, rank = 0, rows = E.length, used = new Array(rows).fill(false);
    // Eliminate column by column on a copy (columns as arrays over rows).
    for (var c = 0; c < C; c++) {
      var col = cols[c], piv = -1;
      for (var i = 0; i < rows; i++) if (!used[i] && col[i]) { piv = i; break; }
      if (piv < 0) continue;
      used[piv] = true; rank++;
      var ip = inv(col[piv]);
      for (var c2 = c + 1; c2 < C; c2++) {
        var f = cols[c2][piv] * ip % P;
        if (!f) continue;
        for (i = 0; i < rows; i++) if (col[i]) cols[c2][i] = ((cols[c2][i] - f * col[i] % P) % P + P) % P;
      }
    }
    return C - rank;
  }
  function greedy(n, E, d, maps) {
    var pinned = new Array(n).fill(false), order = [], dim = relDimModP(n, E, d, maps, pinned);
    while (dim > 0) {
      var best = -1, bestDim = Infinity;
      for (var v = 0; v < n; v++) {
        if (pinned[v]) continue;
        pinned[v] = true;
        var dv = relDimModP(n, E, d, maps, pinned);
        pinned[v] = false;
        if (dv < bestDim) { bestDim = dv; best = v; }
      }
      pinned[best] = true; order.push(best); dim = bestDim;
    }
    var need = order.length, deg = degrees(n, E);
    var rest = []; for (var w = 0; w < n; w++) if (!pinned[w]) rest.push(w);
    rest.sort(function (a, b) { return deg[a] - deg[b] || a - b; });
    return { order: order.concat(rest), need: need };
  }

  function shuffled(n, seed) {
    var r = mulberry32(seed), o = [];
    for (var i = 0; i < n; i++) o.push(i);
    for (i = n - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = o[i]; o[i] = o[j]; o[j] = t; }
    return o;
  }
  function floor(n, E, d) { return degrees(n, E).filter(function (g) { return g < d; }).length; }

  // ---- Learning to lie on the whole club ----
  var LEARN = { ratios: [], seeds: 24, T: 4000, h: 0.05 };
  for (var q = 0; q <= 20; q++) LEARN.ratios.push(q / 20);

  function start(mode, seed) {
    var r = mulberry32(seed), x = new Float64Array(KARATE.n);
    for (var v = 0; v < KARATE.n; v++) x[v] = mode === 'club' ? (isHi[v] ? 1 : -1) * (0.2 + 0.8 * r()) : 2 * r() - 1;
    return x;
  }

  // Eq. 9.1 with scalar stalks: x' = -alpha delta^T delta x and, on edge
  // (u, v) with g = Fv x_v - Fu x_u, Fu' = beta g x_u, Fv' = -beta g x_v.
  // Every map starts at 1 (everyone honest). RK4 with step h.
  function learn(x0, alpha, beta, T, h, E) {
    E = E || KARATE.E;
    var n = x0.length, m = E.length, N = n + 2 * m;
    var z = new Float64Array(N), k1 = new Float64Array(N), k2 = new Float64Array(N), k3 = new Float64Array(N), k4 = new Float64Array(N), w = new Float64Array(N);
    var U = E.map(function (e) { return e[0]; }), V = E.map(function (e) { return e[1]; }), i, k;
    for (i = 0; i < n; i++) z[i] = x0[i];
    for (k = 0; k < m; k++) { z[n + k] = 1; z[n + m + k] = 1; }
    function der(s, out) {
      out.fill(0);
      for (var k = 0; k < m; k++) {
        var u = U[k], v = V[k], fu = s[n + k], fv = s[n + m + k], g = fv * s[v] - fu * s[u];
        out[v] -= alpha * fv * g; out[u] += alpha * fu * g;
        out[n + k] = beta * g * s[u]; out[n + m + k] = -beta * g * s[v];
      }
    }
    var steps = Math.round(T / h);
    for (var st = 0; st < steps; st++) {
      der(z, k1); for (i = 0; i < N; i++) w[i] = z[i] + h / 2 * k1[i];
      der(w, k2); for (i = 0; i < N; i++) w[i] = z[i] + h / 2 * k2[i];
      der(w, k3); for (i = 0; i < N; i++) w[i] = z[i] + h * k3[i];
      der(w, k4); for (i = 0; i < N; i++) z[i] += h / 6 * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]);
    }
    return z;
  }

  function summarize(x0, z, E) {
    E = E || KARATE.E;
    var n = x0.length, m = E.length, out = { lies: 0, crossLies: 0, bothLie: 0, minds: 0, converted: null, liars: [], changed: [] };
    var liar = {};
    E.forEach(function (e, k) {
      var cross = isHi[e[0]] !== isHi[e[1]], fu = z[n + k], fv = z[n + m + k];
      if (fu < 0) { out.lies++; if (cross) out.crossLies++; liar[e[0]] = 1; }
      if (fv < 0) { out.lies++; if (cross) out.crossLies++; liar[e[1]] = 1; }
      if (fu < 0 && fv < 0) out.bothLie++;
    });
    var hiFlip = 0, offFlip = 0;
    for (var v = 0; v < n; v++) if ((z[v] > 0) !== (x0[v] > 0)) { out.minds++; out.changed.push(v); if (isHi[v]) hiFlip++; else offFlip++; }
    out.liars = Object.keys(liar).map(Number);
    if (hiFlip === KARATE.hiClub.length && !offFlip) out.converted = 'hi';
    if (offFlip === n - KARATE.hiClub.length && !hiFlip) out.converted = 'officers';
    return out;
  }

  function runChecks() {
    var out = [];
    function check(name, ok, detail) { out.push({ name: name, ok: !!ok, detail: detail || '' }); }
    var K = KARATE, n = K.n, E = K.E, deg = degrees(n, E);
    check('karate club: 34 members, 78 friendships, 11 cross the split, member 12 has one friend',
      E.length === 78 && E.filter(function (e) { return isHi[e[0]] !== isHi[e[1]]; }).length === 11 && deg[11] === 1);

    // Exact curves against a float rank from sheaf-math on a small case.
    var S = global.Sheaf;
    if (S) {
      var maps3 = intMaps(E, 3, 1), byHub = d3order(deg, -1), cur = relCurve(n, E, 3, maps3, byHub), agree = true;
      [0, 5, 20, 30].forEach(function (k) {
        var sh = S.create({ dims: new Array(n).fill(3), edges: E.map(function (e, j) { return { u: e[0], v: e[1], Fu: [maps3[j][0]], Fv: [maps3[j][1]] }; }) });
        if (S.relativeH0(sh, byHub.slice(0, k)) !== cur[k]) agree = false;
      });
      check('relCurve (exact) matches Sheaf.relativeH0 (float) at d = 3 for 0, 5, 20, 30 hubs pinned', agree, cur[0] + ', ' + cur[5] + ', ' + cur[20] + ', ' + cur[30]);
    }

    // The figure's headline numbers, maps from seed 1.
    var expect = { 2: [34, 1, 1, 1], 3: [34, 16, 15, 12], 4: [34, 22, 22, 18] };
    Object.keys(expect).forEach(function (dk) {
      var d = +dk, maps = intMaps(E, d, 1), hub = relCurve(n, E, d, maps, d3order(deg, -1)), low = relCurve(n, E, d, maps, d3order(deg, 1));
      var g = greedy(n, E, d, maps), gc = relCurve(n, E, d, maps, g.order);
      var got = [hub.indexOf(0), low.indexOf(0), gc.indexOf(0), floor(n, E, d)];
      check('d = ' + d + ': most-connected-first needs ' + got[0] + ', least-connected-first ' + got[1] + ', greedy ' + got[2] + ', floor ' + got[3],
        got.join() === expect[d].join() && gc.indexOf(0) === g.need, 'expected ' + expect[d].join(', '));
    });
    var maps1 = intMaps(E, 1, 1);
    check('d = 1, generic maps: H^0 = 0 with nobody stubborn', relCurve(n, E, 1, maps1, shuffled(n, 1))[0] === 0);
    // A member with fewer friends than topics keeps d - deg directions nobody hears.
    var m2 = intMaps(E, 2, 1), all = d3order(deg, -1), c2 = relCurve(n, E, 2, m2, all);
    check('d = 2: pinning everyone but member 12 (one friendship) leaves exactly 1 direction', c2[33] === 1 && all[33] === 11);

    // Learning to lie: the RK4 here agrees with Sheaf.jointFlow on the club.
    if (S) {
      var x0 = start('club', 3), z = learn(x0, 0.4, 1, 5, 0.01);
      var sh0 = S.create({ dims: new Array(n).fill(1), edges: E.map(function (e) { return { u: e[0], v: e[1], Fu: [[1]], Fv: [[1]] }; }) });
      var jf = S.jointFlow(sh0, x0, 0.4, 1, 5, 500, 1), last = jf[jf.length - 1], err = 0;
      for (var v = 0; v < n; v++) err = Math.max(err, Math.abs(last.x[v] - z[v]));
      E.forEach(function (e, k) { err = Math.max(err, Math.abs(last.S.edges[k].Fu[0][0] - z[n + k]), Math.abs(last.S.edges[k].Fv[0][0] - z[n + E.length + k])); });
      check('learn() agrees with Sheaf.jointFlow on the club to t = 5', err < 1e-9, 'max diff ' + err.toExponential(1));
    }
    // Conserved per member (proof of their Thm 9.3): alpha sum_e F_ve^2 - beta x_v^2.
    var x1 = start('random', 5), z1 = learn(x1, 0.3, 1, 40, 0.01), drift = 0, m = E.length;
    for (var w = 0; w < n; w++) {
      var s0 = 0.3 * deg[w] - x1[w] * x1[w], s1 = -z1[w] * z1[w];
      E.forEach(function (e, k) { if (e[0] === w) s1 += 0.3 * z1[n + k] * z1[n + k]; if (e[1] === w) s1 += 0.3 * z1[n + m + k] * z1[n + m + k]; });
      drift = Math.max(drift, Math.abs(s1 - s0));
    }
    check('alpha sum F^2 - beta x^2 is conserved at every member to t = 40 (RK4, h = 0.01)', drift < 1e-6, 'max drift ' + drift.toExponential(1));
    // Scaling: x -> s x with beta -> beta / s^2 traces the same maps (opinions scaled by s).
    var xa = start('random', 7), xb = xa.map(function (v) { return 2 * v; });
    var za = learn(xa, 0.2, 1, 20, 0.02), zb = learn(xb, 0.2, 0.25, 20, 0.02), sd = 0;
    for (var i = 0; i < za.length; i++) sd = Math.max(sd, Math.abs((i < n ? 2 : 1) * za[i] - zb[i]));
    check('doubling every opinion and quartering beta gives the same run (opinions doubled)', sd < 1e-9, 'max diff ' + sd.toExponential(1));
    // Two cells of the precomputed grid, rerun here.
    var a = summarize(start('club', 1), learn(start('club', 1), 0, 1, LEARN.T, LEARN.h));
    check('club start, seed 1, alpha/beta = 0: 11 lies, all on the 11 crossing friendships, nobody changes their mind',
      a.lies === 11 && a.crossLies === 11 && a.minds === 0 && a.bothLie === 0, a.lies + ' lies, ' + a.minds + ' minds');
    var b = summarize(start('club', 1), learn(start('club', 1), 1, 1, LEARN.T, LEARN.h));
    check('club start, seed 1, alpha/beta = 1: no lies, one club (17 members) changes its mind',
      b.lies === 0 && b.minds === 17 && b.converted !== null, b.lies + ' lies, ' + b.minds + ' minds, ' + b.converted);
    return out;
  }
  // Members sorted by degree (dir -1: most connected first), ties by number.
  function d3order(deg, dir) {
    return deg.map(function (g, i) { return i; }).sort(function (a, b) { return dir * (deg[a] - deg[b]) || a - b; });
  }

  var api = { KARATE: KARATE, LEARN: LEARN, degrees: degrees, intMaps: intMaps, relCurve: relCurve, greedy: greedy,
    byDegree: d3order, shuffled: shuffled, floor: floor, start: start, learn: learn, summarize: summarize, runChecks: runChecks };
  global.SH05 = api;
  if (typeof module === 'object' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
