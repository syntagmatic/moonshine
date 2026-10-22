// 04-laplacian.js: helpers for essay 4 (the sheaf Laplacian), on top of sheaf-math.js.
//
//   SH04.paceFamilies               the graph shapes of the time-to-agreement figure:
//                                   [{ id, name, sizes }]
//   SH04.paceSheaf(id, n)           that family's sheaf on n vertices (scalar stalks;
//                                   the Mobius cycle has one -1 edge), or null
//   SH04.paceLambda(id, n)          closed form of the smallest nonzero eigenvalue where
//                                   there is one (null for the random 4-regular graph)
//   SH04.agreeTime(S, x0, eps)      integrates x' = -Lx by RK4, without an eigensolver,
//                                   until |x(t) - x_inf| <= eps |x(0) - x_inf|, where
//                                   x_inf is the projection of x(0) onto H^0; returns
//                                   { t, steps, h }
//   SH04.syncLayout(seed, N, K)     Figure 5's simulated layout: N points in the unit
//                                   square, hidden angles, each point joined to its K
//                                   nearest neighbours, per-edge noise and corruption draws
//   SH04.syncEdges(lay, sigma, frac)  measured relative angles [u, v, m], corrupted when
//                                   the edge's draw is below frac
//   SH04.bottomPhases(N, edges, tol, maxIt)  angles of the bottom eigenvector of the
//                                   rotation sheaf's Laplacian, as a complex Hermitian
//                                   N x N matrix by shifted inverse iteration (Cholesky);
//                                   { ang, it, conv }
//   SH04.syncErrors(truth, est)     per-vertex angle errors in degrees after the best
//                                   global rotation
//   SH04.median(a)
(function (global) {
  'use strict';

  var TAU = 2 * Math.PI, DEG = Math.PI / 180;
  function Sh() { return global.Sheaf || (typeof require === 'function' ? require('./sheaf-math.js') : null); }

  // ─── Time to agreement ───
  var paceFamilies = [
    { id: 'complete', name: 'complete graph', sizes: [4, 6, 8, 12, 16, 24, 32, 48, 64] },
    { id: 'reg4', name: 'random 4-regular', sizes: [6, 8, 12, 16, 24, 32, 48, 64] },
    { id: 'grid', name: 'square grid', sizes: [4, 9, 16, 25, 36, 49, 64] },
    { id: 'cycle', name: 'cycle', sizes: [4, 6, 8, 12, 16, 24, 32, 48, 64] },
    { id: 'path', name: 'path', sizes: [4, 6, 8, 12, 16, 24, 32, 48, 64] },
    { id: 'mobius', name: 'cycle, one enemy edge', sizes: [4, 6, 8, 12, 16, 24, 32, 48, 64] }
  ];

  // Random simple connected 4-regular graph: pair up four half-edges per
  // vertex at random and retry until there is no loop, no repeat, and the
  // graph is connected. Seeded by n, so every load draws the same graphs.
  function regular4(n) {
    var r = Sh().mulberry32(4000 + n);
    for (var tries = 0; tries < 10000; tries++) {
      var pts = [];
      for (var v = 0; v < n; v++) for (var k = 0; k < 4; k++) pts.push(v);
      for (var i = pts.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), tmp = pts[i]; pts[i] = pts[j]; pts[j] = tmp; }
      var seen = {}, E = [], ok = true;
      for (var q = 0; q < pts.length; q += 2) {
        var a = Math.min(pts[q], pts[q + 1]), b = Math.max(pts[q], pts[q + 1]);
        if (a === b || seen[a + ',' + b]) { ok = false; break; }
        seen[a + ',' + b] = 1; E.push([a, b]);
      }
      if (ok && connected(n, E)) return E;
    }
    return null;
  }
  function connected(n, E) {
    var adj = [], seen = [0], mark = { 0: 1 };
    for (var i = 0; i < n; i++) adj.push([]);
    E.forEach(function (e) { adj[e[0]].push(e[1]); adj[e[1]].push(e[0]); });
    for (var q = 0; q < seen.length; q++) adj[seen[q]].forEach(function (w) { if (!mark[w]) { mark[w] = 1; seen.push(w); } });
    return seen.length === n;
  }

  function paceEdges(id, n) {
    var E = [], i, j;
    if (id === 'path') for (i = 0; i + 1 < n; i++) E.push([i, i + 1, 1]);
    else if (id === 'cycle' || id === 'mobius') for (i = 0; i < n; i++) E.push([i, (i + 1) % n, id === 'mobius' && i === n - 1 ? -1 : 1]);
    else if (id === 'complete') for (i = 0; i < n; i++) for (j = i + 1; j < n; j++) E.push([i, j, 1]);
    else if (id === 'grid') {
      var s = Math.round(Math.sqrt(n));
      if (s * s !== n) return null;
      for (i = 0; i < s; i++) for (j = 0; j < s; j++) {
        if (j + 1 < s) E.push([i * s + j, i * s + j + 1, 1]);
        if (i + 1 < s) E.push([i * s + j, (i + 1) * s + j, 1]);
      }
    } else if (id === 'reg4') {
      var R = regular4(n);
      if (!R) return null;
      E = R.map(function (e) { return [e[0], e[1], 1]; });
    } else return null;
    return E;
  }
  function paceSheaf(id, n) {
    var E = paceEdges(id, n);
    return E ? Sh().signedGraph(n, E) : null;
  }

  // Closed forms. Path P_n: 2 - 2cos(pi k/n). Cycle C_n: 2 - 2cos(2 pi k/n).
  // Mobius cycle (one -1 edge): 2 - 2cos((2k + 1) pi/n), whose smallest is the
  // path's lambda_2. Grid P_s x P_s: sums of two path eigenvalues. K_n: n.
  function paceLambda(id, n) {
    if (id === 'path' || id === 'mobius') return 2 - 2 * Math.cos(Math.PI / n);
    if (id === 'cycle') return 2 - 2 * Math.cos(TAU / n);
    if (id === 'grid') return 2 - 2 * Math.cos(Math.PI / Math.round(Math.sqrt(n)));
    if (id === 'complete') return n;
    return null;
  }

  // Sparse matvec y = Lx straight from the edges of a scalar sheaf, so the
  // integration never touches an eigendecomposition.
  function agreeTime(S, x0, eps) {
    var n = S.n0, E = S.edges.map(function (e) { return [e.u, e.v, e.Fu[0][0], e.Fv[0][0]]; });
    var deg = new Float64Array(n);
    E.forEach(function (e) { deg[e[0]] += e[2] * e[2]; deg[e[1]] += e[3] * e[3]; });
    var maxDeg = Math.max.apply(null, Array.from(deg));
    // Limit: the projection of x0 onto ker L (an orthonormal basis of H^0).
    var coh = Sh().cohomology(S), xinf = new Float64Array(n);
    coh.sections.forEach(function (s) {
      var c = 0, i; for (i = 0; i < n; i++) c += s[i] * x0[i];
      for (i = 0; i < n; i++) xinf[i] += c * s[i];
    });
    function lap(x, out) {
      out.fill(0);
      for (var k = 0; k < E.length; k++) {
        var e = E[k], d = e[3] * x[e[1]] - e[2] * x[e[0]];
        out[e[1]] += e[3] * d; out[e[0]] -= e[2] * d;
      }
    }
    function dist(x) { var s = 0; for (var i = 0; i < n; i++) s += (x[i] - xinf[i]) * (x[i] - xinf[i]); return Math.sqrt(s); }
    // lambda_max <= 2 max degree, so h lambda <= 0.5: RK4 is stable below 2.78,
    // and its per-step factor is within 3e-4 of exp(-h lambda) even at 0.5.
    var h = 0.25 / maxDeg, x = Float64Array.from(x0), d0 = dist(x), dPrev = d0, t = 0, steps = 0;
    var k1 = new Float64Array(n), k2 = new Float64Array(n), k3 = new Float64Array(n), k4 = new Float64Array(n), y = new Float64Array(n);
    while (steps < 2e6) {
      lap(x, k1);
      for (var i = 0; i < n; i++) y[i] = x[i] - 0.5 * h * k1[i]; lap(y, k2);
      for (i = 0; i < n; i++) y[i] = x[i] - 0.5 * h * k2[i]; lap(y, k3);
      for (i = 0; i < n; i++) y[i] = x[i] - h * k3[i]; lap(y, k4);
      for (i = 0; i < n; i++) x[i] -= h / 6 * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]);
      steps++; t += h;
      var d = dist(x);
      if (d <= eps * d0) {
        // Log-linear interpolation inside the last step.
        var f = Math.log(dPrev / (eps * d0)) / Math.log(dPrev / d);
        return { t: t - h + h * f, steps: steps, h: h };
      }
      dPrev = d;
    }
    return { t: NaN, steps: steps, h: h };
  }

  // ─── Angular synchronization ───
  function gauss(r) { var u = Math.max(1e-12, r()), v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(TAU * v); }

  // The same draws, in the same order, as the figure always made with K = 7.
  function syncLayout(seed, N, K) {
    var r = Sh().mulberry32(seed), P = [], truth = [], i, m;
    for (i = 0; i < N; i++) P.push([0.04 + 0.92 * r(), 0.04 + 0.92 * r()]);
    for (i = 0; i < N; i++) truth.push(r() * TAU);
    var set = new Set();
    P.forEach(function (p, i) {
      var d = P.map(function (q, j) { return [Math.hypot(p[0] - q[0], p[1] - q[1]), j]; }).sort(function (a, b) { return a[0] - b[0]; });
      for (m = 1; m <= K; m++) { var j = d[m][1]; set.add(i < j ? i + ',' + j : j + ',' + i); }
    });
    var E = Array.from(set).map(function (s) { return s.split(',').map(Number); });
    var noise = E.map(function () { return gauss(r); });
    var isOut = E.map(function () { return r(); });
    var wild = E.map(function () { return r() * TAU; });
    return { N: N, K: K, P: P, truth: truth, E: E, noise: noise, isOut: isOut, wild: wild };
  }
  function syncEdges(lay, sigma, frac) {
    return lay.E.map(function (e, k) {
      return [e[0], e[1], lay.isOut[k] < frac ? lay.wild[k] : lay.truth[e[1]] - lay.truth[e[0]] + sigma * lay.noise[k]];
    });
  }

  // The rotation sheaf with edge [u, v, m] asks x_v = rot(m) x_u. As complex
  // numbers that is z_v = e^{im} z_u, with energy |z_v - e^{im} z_u|^2, so the
  // N x N Hermitian Laplacian has the degrees on the diagonal, -e^{im} at
  // (v, u) and -e^{-im} at (u, v). Its real 2N x 2N form is Sheaf.laplacian of
  // the rotation sheaf, with every eigenvalue doubled; the bottom eigenvector
  // z gives the same angles, arg z_i, as the real one.
  function bottomPhases(N, edges, tol, maxIt, start) {
    tol = tol || 1e-7; maxIt = maxIt || 4000;
    // Lower triangle of A and of its Cholesky factor G, row-major, flat.
    var re = new Float64Array(N * N), im = new Float64Array(N * N), i, j, k;
    var gr = new Float64Array(N * N), gi = new Float64Array(N * N);
    edges.forEach(function (e) {
      var u = e[0], v = e[1], c = Math.cos(e[2]), s = Math.sin(e[2]);
      re[u * N + u] += 1; re[v * N + v] += 1;
      if (v > u) { re[v * N + u] -= c; im[v * N + u] -= s; }
      else { re[u * N + v] -= c; im[u * N + v] += s; }
    });
    // A tiny shift keeps the Cholesky factor defined when lambda_1 = 0 (clean data).
    var top = 0;
    for (i = 0; i < N; i++) top = Math.max(top, re[i * N + i]);
    for (i = 0; i < N; i++) re[i * N + i] += 1e-9 * top;
    for (j = 0; j < N; j++) {
      var d = re[j * N + j], jN = j * N;
      for (k = 0; k < j; k++) d -= gr[jN + k] * gr[jN + k] + gi[jN + k] * gi[jN + k];
      d = Math.sqrt(Math.max(d, 1e-300)); gr[jN + j] = d;
      for (i = j + 1; i < N; i++) {
        var iN = i * N, sr = re[iN + j], si = im[iN + j];
        for (k = 0; k < j; k++) { sr -= gr[iN + k] * gr[jN + k] + gi[iN + k] * gi[jN + k]; si -= gi[iN + k] * gr[jN + k] - gr[iN + k] * gi[jN + k]; }
        gr[iN + j] = sr / d; gi[iN + j] = si / d;
      }
    }
    var zr = new Float64Array(N), zi = new Float64Array(N);
    var yr = new Float64Array(N), yi = new Float64Array(N), wr = new Float64Array(N), wi = new Float64Array(N);
    // Start from the given angles (a neighbouring problem's answer), else at random.
    var r = Sh().mulberry32(7), n0 = 0;
    for (i = 0; i < N; i++) {
      if (start) { zr[i] = Math.cos(start[i]); zi[i] = Math.sin(start[i]); }
      else { zr[i] = r() - 0.5; zi[i] = r() - 0.5; }
      n0 += zr[i] * zr[i] + zi[i] * zi[i];
    }
    n0 = Math.sqrt(n0);
    for (i = 0; i < N; i++) { zr[i] /= n0; zi[i] /= n0; }
    var it = 0, conv = false;
    while (it < maxIt) {
      it++;
      // Solve G y = z, then G^H w = y.
      for (i = 0; i < N; i++) {
        var iN2 = i * N, ar = zr[i], ai = zi[i];
        for (k = 0; k < i; k++) { ar -= gr[iN2 + k] * yr[k] - gi[iN2 + k] * yi[k]; ai -= gr[iN2 + k] * yi[k] + gi[iN2 + k] * yr[k]; }
        yr[i] = ar / gr[iN2 + i]; yi[i] = ai / gr[iN2 + i];
      }
      wr[N - 1] = yr[N - 1] / gr[N * N - 1]; wi[N - 1] = yi[N - 1] / gr[N * N - 1];
      for (i = N - 1; i >= 0; i--) {
        // Column sweep: once w_i is final, take conj(G[i][k]) w_i off every y_k, k < i.
        var w1 = wr[i], w2 = wi[i], iN3 = i * N;
        for (k = 0; k < i; k++) {
          yr[k] -= gr[iN3 + k] * w1 + gi[iN3 + k] * w2;
          yi[k] -= gr[iN3 + k] * w2 - gi[iN3 + k] * w1;
        }
        if (i > 0) { wr[i - 1] = yr[i - 1] / gr[(i - 1) * N + i - 1]; wi[i - 1] = yi[i - 1] / gr[(i - 1) * N + i - 1]; }
      }
      // Normalise and turn w to line up with z before comparing them.
      var nn = 0, cr = 0, ci = 0;
      for (i = 0; i < N; i++) { nn += wr[i] * wr[i] + wi[i] * wi[i]; cr += wr[i] * zr[i] + wi[i] * zi[i]; ci += wi[i] * zr[i] - wr[i] * zi[i]; }
      nn = Math.sqrt(nn);
      var ph = Math.atan2(ci, cr), pc = Math.cos(ph) / nn, ps = -Math.sin(ph) / nn, diff = 0;
      for (i = 0; i < N; i++) {
        var a = wr[i] * pc - wi[i] * ps, b = wr[i] * ps + wi[i] * pc;
        diff = Math.max(diff, Math.abs(a - zr[i]) + Math.abs(b - zi[i]));
        zr[i] = a; zi[i] = b;
      }
      if (diff < tol) { conv = true; break; }
    }
    var ang = [];
    for (i = 0; i < N; i++) ang.push(Math.atan2(zi[i], zr[i]));
    return { ang: ang, it: it, conv: conv };
  }

  function syncErrors(truth, est) {
    var c = 0, s = 0, i;
    for (i = 0; i < truth.length; i++) { c += Math.cos(truth[i] - est[i]); s += Math.sin(truth[i] - est[i]); }
    var off = Math.atan2(s, c);
    return est.map(function (a, i) { var d = truth[i] - a - off; return Math.abs(Math.atan2(Math.sin(d), Math.cos(d))) / DEG; });
  }

  function median(a) {
    var b = Array.from(a).sort(function (x, y) { return x - y; }), n = b.length;
    return n % 2 ? b[(n - 1) / 2] : (b[n / 2 - 1] + b[n / 2]) / 2;
  }

  // ─── Checks ───
  function runChecks() {
    var out = [], Sheaf = Sh();
    function check(name, ok, detail) { out.push({ name: name, ok: !!ok, detail: detail || '' }); }
    var close = function (a, b, tol) { return Math.abs(a - b) <= (tol || 1e-9) * Math.max(1, Math.abs(b)); };
    if (!Sheaf) { check('SH04 needs sheaf-math.js', false); return out; }

    // Closed forms against the eigensolver, for every size the figure draws.
    var worst = 0, bad = [];
    paceFamilies.forEach(function (f) {
      f.sizes.forEach(function (n) {
        var S = paceSheaf(f.id, n), ev = Sheaf.symEig(Sheaf.laplacian(S)).values;
        var lam = ev.filter(function (l) { return l > 1e-8; })[0], cf = paceLambda(f.id, n);
        if (!S || !(lam > 0)) bad.push(f.id + n);
        if (cf != null) worst = Math.max(worst, Math.abs(lam - cf));
      });
    });
    check('Fig 4: smallest nonzero eigenvalue matches the closed form for path, cycle, Mobius cycle, grid and K_n', worst < 1e-9 && !bad.length,
      'max deviation ' + worst.toExponential(1) + (bad.length ? '; bad ' + bad.join(',') : ''));
    var mob = paceSheaf('mobius', 64);
    check('Mobius cycle (one enemy edge) has H^0 = 0 and lambda_min equal to the path lambda_2, 4 sin^2(pi/2n)',
      Sheaf.kernelDim(Sheaf.symEig(Sheaf.laplacian(mob)), 1e-8) === 0 &&
      close(Sheaf.symEig(Sheaf.laplacian(mob)).values[0], Sheaf.symEig(Sheaf.laplacian(paceSheaf('path', 64))).values[1], 1e-9));
    var degOk = [6, 16, 64].every(function (n) {
      var d = new Array(n).fill(0); paceSheaf('reg4', n).edges.forEach(function (e) { d[e.u]++; d[e.v]++; });
      return d.every(function (x) { return x === 4; });
    });
    check('random 4-regular graphs are simple, connected and 4-regular', degOk);
    var r4 = paceFamilies[1].sizes.map(function (n) { return Sheaf.symEig(Sheaf.laplacian(paceSheaf('reg4', n))).values[1]; });
    check('random 4-regular lambda_2 stays between 0.75 and 1.1 from n = 16 to 64, so the bound hardly grows', r4.slice(3).every(function (l) { return l > 0.75 && l < 1.1; }),
      r4.map(function (l) { return l.toFixed(3); }).join(', '));

    // Figure 4 itself: vertex 0 knocked to 1, every family, size and eps.
    var under = 0, count = 0, lo = Infinity, cmpl = 0, at = {};
    [1e-2, 1e-3, 1e-6].forEach(function (eps) {
      paceFamilies.forEach(function (f) {
        f.sizes.forEach(function (n) {
          var S = paceSheaf(f.id, n), x0 = new Array(n).fill(0); x0[0] = 1;
          var lam = Sheaf.symEig(Sheaf.laplacian(S)).values.filter(function (l) { return l > 1e-8; })[0];
          var m = agreeTime(S, x0, eps), q = m.t * lam / Math.log(1 / eps);
          count++; if (q <= 1 + 1e-3) under++;
          if (f.id === 'complete') cmpl = Math.max(cmpl, Math.abs(q - 1)); else lo = Math.min(lo, q);
          at[f.id + n + ':' + eps] = m.t;
        });
      });
    });
    check('Fig 4: every measured time is under the bound ln(1/eps)/lambda (to 0.1%), and meets it on K_n', under === count && cmpl < 1e-3,
      under + ' of ' + count + '; lowest ratio off K_n ' + lo.toFixed(2) + ', K_n within ' + cmpl.toExponential(1));
    var g = function (id, e) { return at[id + 64 + ':' + e] / at[id + 16 + ':' + e]; };
    check('Fig 4 readout at 0.1%: 16 to 64 vertices multiplies the time by 14 (path), 14 (cycle), 3.4 (grid), 1.3 (4-regular), 0.25 (K_n)',
      Math.round(g('path', 1e-3)) === 14 && Math.round(g('cycle', 1e-3)) === 14 && g('grid', 1e-3).toFixed(1) === '3.4' &&
      g('reg4', 1e-3).toFixed(1) === '1.3' && g('complete', 1e-3).toFixed(2) === '0.25',
      [g('path', 1e-3), g('cycle', 1e-3), g('grid', 1e-3), g('reg4', 1e-3), g('complete', 1e-3)].map(function (v) { return v.toFixed(2); }).join(', '));
    check('Fig 4: path and enemy-edge cycle on 64 vertices take 2151 and 2148 at 0.1%', Math.round(at['path64:0.001']) === 2151 && Math.round(at['mobius64:0.001']) === 2148,
      at['path64:0.001'].toFixed(1) + ', ' + at['mobius64:0.001'].toFixed(1));

    var tp = agreeTime(paceSheaf('path', 64), [1].concat(new Array(63).fill(0)), 1e-3);
    var exact = (function () {
      var S = paceSheaf('path', 64), eig = Sheaf.symEig(Sheaf.laplacian(S)), x0 = [1].concat(new Array(63).fill(0)), lo = 0, hi = 1e5;
      var xinf = Sheaf.projectKernel(eig, x0, 1e-8), d = function (t) {
        var x = Sheaf.heat(eig, x0, t), s = 0; for (var i = 0; i < 64; i++) s += (x[i] - xinf[i]) * (x[i] - xinf[i]); return Math.sqrt(s);
      }, d0 = d(0);
      for (var q = 0; q < 80; q++) { var mid = (lo + hi) / 2; if (d(mid) > 1e-3 * d0) lo = mid; else hi = mid; }
      return hi;
    })();
    check('RK4 time to agreement matches the eigendecomposition (path on 64, spike start)', close(tp.t, exact, 1e-3),
      'RK4 ' + tp.t.toFixed(3) + ', exact ' + exact.toFixed(3));

    // Synchronization: the layout generator is the one Figure 5 always used.
    var lay = syncLayout(11, 40, 7);
    check('Fig 5 default layout: 182 edges on 40 points, mean degree 9.1', lay.E.length === 182);
    // Complex inverse iteration against the real 80 x 80 eigensolver.
    var dmax = 0, itMax = 0;
    [[1, 0.1, 0], [11, 10, 0.2], [3, 10, 0.5], [7, 30, 0.4], [11, 10, 0.6]].forEach(function (c) {
      var L = syncLayout(c[0], 40, 7), ed = syncEdges(L, c[1] * DEG, c[2]);
      var a = bottomPhases(40, ed, 1e-10, 6000), e = Sheaf.symEig(Sheaf.laplacian(Sheaf.rotationSheaf(40, ed))), v = e.vectors[0], b = [];
      for (var i = 0; i < 40; i++) b.push(Math.atan2(v[2 * i + 1], v[2 * i]));
      var ea = syncErrors(L.truth, a.ang), eb = syncErrors(L.truth, b);
      ea.forEach(function (x, i) { dmax = Math.max(dmax, Math.abs(x - eb[i])); });
      itMax = Math.max(itMax, a.it);
    });
    check('complex inverse iteration gives the same per-vertex errors as Sheaf.symEig on the real form', dmax < 1e-4,
      'max difference ' + dmax.toExponential(1) + ' deg, at most ' + itMax + ' iterations');
    var def = syncErrors(lay.truth, bottomPhases(40, syncEdges(lay, 10 * DEG, 0.2)).ang);
    check('Fig 5 default (10 deg, 20%): median 9.5 deg, worst 39.0 deg', Math.abs(median(def) - 9.5) < 0.05 && Math.abs(Math.max.apply(null, def) - 39.0) < 0.05,
      'median ' + median(def).toFixed(2) + ', worst ' + Math.max.apply(null, def).toFixed(2));

    // Figure 6 numbers quoted in the caption and prose.
    function cell(K, frac, sigma) {
      var meds = [];
      for (var s = 1; s <= 20; s++) {
        var L = syncLayout(s, 40, K);
        meds.push(median(syncErrors(L.truth, bottomPhases(40, syncEdges(L, sigma * DEG, frac)).ang)));
      }
      return median(meds);
    }
    var c7 = [0.6, 0.7].map(function (f) { return cell(7, f, 10); }), cK = [0.7, 0.8, 0.9].map(function (f) { return cell(39, f, 10); });
    check('Fig 6 at 10 deg: seven neighbours first reach 45 deg at 70% (' + c7.map(function (v) { return v.toFixed(1); }).join(', ') + ' at 60, 70%); all 39 at 90% (' +
      cK.map(function (v) { return v.toFixed(1); }).join(', ') + ' at 70, 80, 90%)', c7[0] < 45 && c7[1] >= 45 && cK[1] < 45 && cK[2] >= 45);
    var n0 = cell(7, 0, 30), n1 = cell(7, 0, 10);
    check('Fig 6: seven neighbours, nothing corrupted: 2.5 deg at 10 deg noise, 7.9 deg at 30 deg', n1.toFixed(1) === '2.5' && n0.toFixed(1) === '7.9', n1.toFixed(2) + ', ' + n0.toFixed(2));
    // A random guess, scored the same way (median error after the best rotation).
    var rg = Sheaf.mulberry32(5), meds = [];
    for (var q = 0; q < 2000; q++) {
      var tr = [], es = [];
      for (var i = 0; i < 40; i++) { tr.push(rg() * TAU); es.push(rg() * TAU); }
      meds.push(median(syncErrors(tr, es)));
    }
    check('a random guess scores a median error of about 75 deg after the best rotation', Math.abs(median(meds) - 75) < 1, median(meds).toFixed(1) + ' over 2000 draws');
    return out;
  }

  var api = {
    paceFamilies: paceFamilies, paceSheaf: paceSheaf, paceLambda: paceLambda, agreeTime: agreeTime,
    syncLayout: syncLayout, syncEdges: syncEdges, bottomPhases: bottomPhases, syncErrors: syncErrors,
    median: median, runChecks: runChecks
  };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else global.SH04 = api;
})(this);
