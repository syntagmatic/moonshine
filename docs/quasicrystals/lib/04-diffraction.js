// 04-diffraction.js: the Fourier sums behind article 04's new figures. Pure math,
// no DOM. A global QC04 in the browser and module.exports in node, like qc.js.
//
//   fibChain       the first N points of the Fibonacci chain from x = 0, window
//                  [-1/phi, 1), with each point's internal coordinate x*
//   fibPeaks       the Bragg peaks (m + n phi)/sqrt5 with their conjugates k*
//   windowI        the window prediction (sin(pi k* phi) / (pi k* phi))^2
//   flipChain      the chain after seeded phason flips LS -> SL
//   flipI          the peak height the flips predict: the window's Fourier
//                  transform with a fraction p of the flippable strip moved by phi
//   amp, growth    direct sums: one wave number, or |S_N|^2 for N = 1..Nmax
//   tmChain        L and S in Thue-Morse order; randomChain, seeded
//   ico            the icosahedral model set from Z^6: projections, the
//                  triacontahedron window's exact Fourier transform, zone patterns

(function (root) {
  'use strict';

  var PHI = (1 + Math.sqrt(5)) / 2, SQ5 = Math.sqrt(5), TAU = 2 * Math.PI;

  function seeded(seed) { return function () { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }; }

  // A point at x* takes a long tile next (x* -> x* - 1/phi) when x* >= 0 and a
  // short one (x* -> x* + 1) otherwise; this is the window [-1/phi, 1) read from 0.
  function fibChain(N) {
    var x = new Float64Array(N), xs = new Float64Array(N), a = 0, b = 0;
    for (var j = 0; j < N; j++) {
      x[j] = a * PHI + b; xs[j] = b - a / PHI;
      if (xs[j] >= 0) a++; else b++;
    }
    return { x: x, xs: xs };
  }

  // Peak k = (m + n phi)/sqrt5 has conjugate k* = (n/phi - m)/sqrt5, chosen so
  // that k x + k* x* is an integer for every lattice point, hence
  // exp(-2 pi i k x) = exp(2 pi i k* x*).
  function fibPeaks(kmax, ksMax) {
    var out = [], R = Math.ceil((kmax + ksMax) * 2) + 2;
    for (var m = -4 * R; m <= 4 * R; m++) for (var n = -4 * R; n <= 4 * R; n++) {
      var k = (m + n * PHI) / SQ5, ks = (n / PHI - m) / SQ5;
      if (k > 1e-9 && k <= kmax && Math.abs(ks) <= ksMax) out.push({ m: m, n: n, k: k, ks: ks, I: windowI(ks) });
    }
    return out.sort(function (p, q) { return p.k - q.k; });
  }

  function windowI(ks) {
    var a = Math.PI * ks * PHI;
    return Math.abs(a) < 1e-12 ? 1 : Math.pow(Math.sin(a) / a, 2);
  }

  // Integral of exp(i w y) over [lo, hi), as [re, im].
  function cexpInt(w, lo, hi) {
    if (Math.abs(w) < 1e-12) return [hi - lo, 0];
    return [(Math.sin(w * hi) - Math.sin(w * lo)) / w, (Math.cos(w * lo) - Math.cos(w * hi)) / w];
  }

  // The points with x* in [-1/phi, 0) are the middles of LS pairs. A flip LS -> SL
  // moves one from lattice point (a, b) to (a - 1, b + 1): x falls by phi - 1 and
  // x* rises by phi. Site j flips when its fixed uniform draw is below p, so
  // raising p only adds flips; at p = 1 every one has moved and the window is [0, phi).
  function flipChain(N, p, seed) {
    var c = fibChain(N), r = seeded(seed), x = new Float64Array(N), xs = new Float64Array(N), flips = 0;
    for (var j = 0; j < N; j++) {
      var u = r();
      x[j] = c.x[j]; xs[j] = c.xs[j];
      if (xs[j] < 0 && u < p) { x[j] -= PHI - 1; xs[j] += PHI; flips++; }
    }
    return { x: x, xs: xs, flips: flips };
  }

  // Expected amplitude (1/phi) [ int_W e^{i w y} + p int_{-1/phi}^{0} (e^{i w (y + phi)} - e^{i w y}) ], w = 2 pi k*.
  function flipI(ks, p) {
    var w = TAU * ks, W = cexpInt(w, -1 / PHI, 1), F = cexpInt(w, -1 / PHI, 0);
    var c = Math.cos(w * PHI) - 1, s = Math.sin(w * PHI);
    var re = W[0] + p * (F[0] * c - F[1] * s), im = W[1] + p * (F[0] * s + F[1] * c);
    return (re * re + im * im) / (PHI * PHI);
  }

  // |(1/N) sum exp(-2 pi i k x_j)|^2
  function amp(x, k, N) {
    var re = 0, im = 0, n = N || x.length;
    for (var j = 0; j < n; j++) { var a = TAU * k * x[j]; re += Math.cos(a); im -= Math.sin(a); }
    return (re * re + im * im) / (n * n);
  }

  // |S_N(k)|^2 = |sum_{j<N} exp(-2 pi i k x_j)|^2 for N = 1..Nmax (index N - 1).
  function growth(x, k, Nmax) {
    var out = new Float64Array(Nmax), re = 0, im = 0;
    for (var j = 0; j < Nmax; j++) { var a = TAU * k * x[j]; re += Math.cos(a); im -= Math.sin(a); out[j] = re * re + im * im; }
    return out;
  }

  // Least-squares slope of log y against log N over log-spaced N in [N0, N1].
  function slope(curve, N0, N1) {
    var X = [], Y = [];
    for (var t = 0; t <= 60; t++) {
      var N = Math.round(N0 * Math.pow(N1 / N0, t / 60));
      if (curve[N - 1] > 0) { X.push(Math.log(N)); Y.push(Math.log(curve[N - 1])); }
    }
    var mx = 0, my = 0;
    X.forEach(function (v, i) { mx += v; my += Y[i]; }); mx /= X.length; my /= X.length;
    var sxy = 0, sxx = 0;
    X.forEach(function (v, i) { sxy += (v - mx) * (Y[i] - my); sxx += (v - mx) * (v - mx); });
    return sxy / sxx;
  }

  function fromWord(isL, N) {
    var x = new Float64Array(N), s = 0;
    for (var j = 0; j < N; j++) { x[j] = s; s += isL(j) ? PHI : 1; }
    return x;
  }
  function popParity(n) { var p = 0; while (n) { p ^= n & 1; n >>>= 1; } return p; }
  // Thue-Morse: tile j is L when j has an even number of 1 bits (L -> LS, S -> SL).
  function tmChain(N) { return fromWord(function (j) { return popParity(j) === 0; }, N); }
  function randomChain(N, seed) { var r = seeded(seed); return fromWord(function () { return r() < 1 / PHI; }, N); }
  // |S_N(k)|^2 averaged over `count` seeded random chains: one chain's curve is a
  // random walk's squared distance and too ragged to read a slope from.
  function randomGrowth(k, Nmax, count) {
    var avg = new Float64Array(Nmax);
    for (var s = 1; s <= count; s++) {
      var g = growth(randomChain(Nmax, s * 7919), k, Nmax);
      for (var i = 0; i < Nmax; i++) avg[i] += g[i] / count;
    }
    return avg;
  }
  // Pairs LS or SL each span phi^2, and the first tile of pair j is L when t_j = 0.
  // So S_N = (lattice sum) + beta * sum_j t'_j e^{-2 pi i k phi^2 j}, t' = +-1, with
  // |beta| = |sin(pi k (phi - 1))|. At k phi^2 = 7/3 the +-1 sum over 2^m pairs has
  // |.|^2 = 3^m exactly, so |S_N|^2 grows like N^(log2 3).
  var TM_K = 7 / (3 * PHI * PHI);

  // ------------------------------------------------------------ icosahedral
  // Six five-fold axes of an icosahedron (rows of E) and their Galois conjugates
  // phi -> -1/phi (rows of Ep). Scaled to unit row length, the 3 x 6 matrices
  // P and Pp have orthonormal rows and complementary row spaces in R^6, so Z^6
  // (its own dual) gives peaks k = P m with k_perp = Pp m and |m|^2 = |k|^2 + |k_perp|^2.
  var ico = (function () {
    var E = [[1, PHI, 0], [-1, PHI, 0], [0, 1, PHI], [0, -1, PHI], [PHI, 0, 1], [-PHI, 0, 1]];
    var Ep = E.map(function (v) { return v.map(function (c) { return c === PHI ? -1 / PHI : c === -PHI ? 1 / PHI : c; }); });
    var s = 1 / Math.sqrt(2 * (1 + PHI * PHI)), sp = 1 / Math.sqrt(2 * (1 + 1 / (PHI * PHI)));
    var P = [0, 1, 2].map(function (r) { return E.map(function (v) { return v[r] * s; }); });
    var Pp = [0, 1, 2].map(function (r) { return Ep.map(function (v) { return v[r] * sp; }); });
    // Window: Pp applied to the unit cube, a rhombic triacontahedron, i.e. the
    // zonotope of the six columns g_i of Pp. No three g_i are coplanar, so adding
    // the generators one at a time sweeps parallelograms into parallelepipeds,
    // C(6,3) = 20 of them, which tile it exactly. Its Fourier transform is then a
    // sum of products of sincs.
    var g = [0, 1, 2, 3, 4, 5].map(function (i) { return [Pp[0][i], Pp[1][i], Pp[2][i]]; });
    function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
    function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
    var pieces = [{ v: [g[0], g[1], g[2]], t: [0, 0, 0] }];
    for (var n = 3; n < 6; n++) for (var a = 0; a < n; a++) for (var b = a + 1; b < n; b++) {
      var nu = cross(g[a], g[b]); if (dot(nu, g[n]) < 0) nu = nu.map(function (c) { return -c; });
      var t = [0, 0, 0];
      for (var j = 0; j < n; j++) if (j !== a && j !== b && dot(nu, g[j]) > 0) t = [t[0] + g[j][0], t[1] + g[j][1], t[2] + g[j][2]];
      pieces.push({ v: [g[a], g[b], g[n]], t: t });
    }
    pieces.forEach(function (pc) { pc.vol = Math.abs(dot(pc.v[0], cross(pc.v[1], pc.v[2]))); });
    var vol = pieces.reduce(function (sum, pc) { return sum + pc.vol; }, 0);
    // (1/vol) int_W exp(2 pi i q.y) dy, as [re, im]
    function windowFT(q) {
      var re = 0, im = 0;
      pieces.forEach(function (pc) {
        var ph = dot(q, pc.t), mag = pc.vol;
        pc.v.forEach(function (v) {
          var u = Math.PI * dot(q, v);
          mag *= Math.abs(u) < 1e-12 ? 1 : Math.sin(u) / u;
          ph += dot(q, v) / 2;
        });
        re += mag * Math.cos(TAU * ph); im += mag * Math.sin(TAU * ph);
      });
      return [re / vol, im / vol];
    }
    // All peaks with |m|^2 <= M2 and intensity >= Imin.
    function peaks(M2, Imin) {
      var out = [], R = Math.floor(Math.sqrt(M2)), m = [0, 0, 0, 0, 0, 0];
      (function rec(i, r2) {
        if (i === 6) {
          if (r2 === 0) return;
          var k = [0, 1, 2].map(function (r) { var z = 0; for (var c = 0; c < 6; c++) z += P[r][c] * m[c]; return z; });
          var kp = [0, 1, 2].map(function (r) { var z = 0; for (var c = 0; c < 6; c++) z += Pp[r][c] * m[c]; return z; });
          var F = windowFT(kp), I = F[0] * F[0] + F[1] * F[1];
          if (I >= Imin) out.push({ m: m.slice(), k: k, kp: kp, I: I });
          return;
        }
        for (var v = -R; v <= R; v++) if (r2 + v * v <= M2) { m[i] = v; rec(i + 1, r2 + v * v); }
      })(0, 0);
      return out;
    }
    // Beam along u = (0, sin th, cos th): the tilt runs about the x axis through
    // a two-fold axis (th = 0), a five-fold (atan(1/phi)), a three-fold
    // (atan(phi^2)) and a two-fold again (90 degrees). Returns spots in the plane
    // normal to u, in coordinates (x, along the tilt), each with its distance
    // from that plane.
    function zone(list, th, kmax) {
      var u = [0, Math.sin(th), Math.cos(th)], e2 = [0, Math.cos(th), -Math.sin(th)], out = [];
      list.forEach(function (p) {
        var h = dot(p.k, u), X = p.k[0], Y = dot(p.k, e2);
        if (X * X + Y * Y <= kmax * kmax) out.push({ x: X, y: Y, h: h, I: p.I });
      });
      return out;
    }
    var AXES = [
      { th: 0, name: 'two-fold' },
      { th: Math.atan(1 / PHI), name: 'five-fold' },
      { th: Math.atan(PHI * PHI), name: 'three-fold' },
      { th: Math.PI / 2, name: 'two-fold' }
    ];
    return { E: E, Ep: Ep, P: P, Pp: Pp, pieces: pieces, vol: vol, windowFT: windowFT, peaks: peaks, zone: zone, AXES: AXES, dot: dot, cross: cross };
  })();

  // Weighted spots [{x, y, w}] (w > 0). The share of total weight that lands
  // within tol of a spot of similar weight after rotation by 2 pi / n.
  function rotationMatch(spots, n, tol) {
    var a = TAU / n, c = Math.cos(a), s = Math.sin(a), tot = 0, hit = 0;
    spots.forEach(function (p) {
      tot += p.w;
      var X = c * p.x - s * p.y, Y = s * p.x + c * p.y, best = null, bd = tol * tol;
      spots.forEach(function (q) { var d = (q.x - X) * (q.x - X) + (q.y - Y) * (q.y - Y); if (d < bd) { bd = d; best = q; } });
      if (best && Math.abs(best.w - p.w) <= 0.1 * Math.max(best.w, p.w)) hit += p.w;
    });
    return tot ? hit / tot : 0;
  }
  // The largest n in 2..12 whose rotation maps the spots onto themselves (match >= 0.97).
  function symmetryOrder(spots, tol) {
    for (var n = 12; n >= 2; n--) if (rotationMatch(spots, n, tol) >= 0.97) return n;
    return 1;
  }

  function runChecks() {
    var out = [];
    function check(name, ok, detail) { out.push({ name: name, ok: !!ok, detail: detail || '' }); }
    function f(x, d) { return (+x).toFixed(d == null ? 4 : d); }

    // k x + k* x* is an integer on lattice points
    var c = fibChain(2000), worst = 0;
    [[1, 0], [0, 1], [3, -2]].forEach(function (mn) {
      var k = (mn[0] + mn[1] * PHI) / SQ5, ks = (mn[1] / PHI - mn[0]) / SQ5;
      for (var j = 0; j < 2000; j += 37) { var z = k * c.x[j] + ks * c.xs[j]; worst = Math.max(worst, Math.abs(z - Math.round(z))); }
    });
    check('k x + k* x* is an integer on the chain', worst < 1e-8, 'max distance ' + worst.toExponential(1));
    var inW = true; for (var j = 0; j < 2000; j++) if (c.xs[j] < -1 / PHI - 1e-12 || c.xs[j] >= 1) inW = false;
    check('every x* lies in the window [-1/phi, 1)', inW);
    if (root.QC && root.QC.fibonacciChain) {
      var q = root.QC.fibonacciChain(1300, 0).filter(function (p) { return p.x >= -1e-9; }), same = true;
      for (var i = 0; i < 800; i++) if (Math.abs(q[i].x - c.x[i]) > 1e-9) same = false;
      check('fibChain matches QC.fibonacciChain from x = 0', same, '800 points');
    }

    // Figure 3: direct-sum heights against the window, perfect and flipped
    var pk = fibPeaks(3.2, 3);
    check('Fig 3 plots 43 peaks with 0 < k <= 3.2 and |k*| <= 3', pk.length === 43, pk.length + ' peaks');
    var N = 3000, base = fibChain(N), gap0 = 0;
    pk.forEach(function (p) { gap0 = Math.max(gap0, Math.abs(amp(base.x, p.k) - p.I)); });
    check('perfect chain, N = 3000: every peak within 0.002 of the window curve', gap0 < 0.002, 'max gap ' + f(gap0));
    var bright = pk.filter(function (p) { return p.I > 0.1; }).length, faint = pk.filter(function (p) { return p.I < 0.01; }).length;
    check('of the 43, 7 above 0.1 and 24 below 0.01', bright === 7 && faint === 24, bright + ' above 0.1, ' + faint + ' below 0.01');
    var share = 0; for (j = 0; j < N; j++) if (base.xs[j] < 0) share++;
    check('flippable share of points is 1/phi^2 = 0.382', Math.abs(share / N - 1 / (PHI * PHI)) < 0.002, f(share / N, 3));
    [0.3, 0.5].forEach(function (p) {
      var fc = flipChain(N, p, 4), g = 0;
      pk.forEach(function (pp) { g = Math.max(g, Math.abs(amp(fc.x, pp.k) - flipI(pp.ks, p))); });
      check('p = ' + p + ': peaks within 0.01 of the flipped-window prediction', g < 0.01, 'max gap ' + f(g) + ', ' + fc.flips + ' flips');
    });
    var full = flipChain(N, 1, 4), g1 = 0;
    pk.forEach(function (pp) { g1 = Math.max(g1, Math.abs(amp(full.x, pp.k) - pp.I)); });
    check('p = 1 restores every peak (window shifted to [0, phi))', g1 < 0.002 && Math.abs(flipI(0.3, 1) - windowI(0.3)) < 1e-12, 'max gap ' + f(g1));
    var b11 = pk.filter(function (p) { return p.m === 1 && p.n === 1; })[0];
    check('peak (1, 1): k = 1.171, k* = -0.171, height 0.773 -> 0.691 at p = 1/2',
      Math.abs(b11.k - 1.1708) < 1e-4 && Math.abs(b11.ks + 0.1708) < 1e-4 && Math.abs(b11.I - 0.7726) < 1e-4 && Math.abs(flipI(b11.ks, 0.5) - 0.6907) < 1e-4,
      f(b11.k) + ', ' + f(b11.ks) + ', ' + f(b11.I) + ', ' + f(flipI(b11.ks, 0.5)));

    // Figure 4: growth exponents
    var NM = 4096, fx = fibChain(NM).x, tx = tmChain(NM);
    var sF = slope(growth(fx, b11.k, NM), 64, NM), sR = slope(randomGrowth(b11.k, NM, 16), 64, NM), sT = slope(growth(tx, TM_K, NM), 64, NM);
    check('Fibonacci at peak (1, 1) grows like N^2', Math.abs(sF - 2) < 0.02, 'slope ' + f(sF, 3));
    check('random chains (mean of 16) at the same k grow like N', Math.abs(sR - 1) < 0.05, 'slope ' + f(sR, 3));
    check('Thue-Morse at k = 7/(3 phi^2) grows like N^1.585', Math.abs(sT - Math.log2(3)) < 0.05, 'slope ' + f(sT, 3) + ' vs log2 3 = ' + f(Math.log2(3), 3));
    var tq = tmChain(4096), t1 = amp(tq, 1 / (PHI * PHI), 1024), t4 = amp(tq, 1 / (PHI * PHI));
    check('Thue-Morse keeps a (weak) peak at k = 1/phi^2', t1 > 0.01 && Math.abs(t1 - t4) < 0.01 * t1, f(t1) + ' at N = 1024, ' + f(t4) + ' at 4096');
    var tmR = growth(tq, TM_K, 4096)[4095] / Math.pow(3, 11), beta2 = Math.pow(Math.sin(Math.PI * TM_K * (PHI - 1)), 2);
    check('Thue-Morse |S|^2 over 2^12 tiles is about |beta|^2 3^11', Math.abs(tmR - beta2) < 0.02, f(tmR) + ' vs ' + f(beta2));
    // Figure 4's default, the 15th brightest peak with I >= 1e-3, overtakes the random chains at N = 60
    var ranked = fibPeaks(3.2, 3).filter(function (p) { return p.I >= 1e-3; }).sort(function (p, q) { return q.I - p.I; }), p15 = ranked[14];
    var g15 = growth(fx, p15.k, NM), r15 = randomGrowth(p15.k, NM, 16), last = 0;
    for (j = 0; j < NM; j++) if (g15[j] <= r15[j]) last = j + 1;
    check('Fig 4 default (rank 15 of ' + ranked.length + ', peak (-1, 4)) starts below the random mean and stays above from N = 60',
      p15.m === -1 && p15.n === 4 && ranked.length === 36 && last === 59, '(' + p15.m + ', ' + p15.n + '), from N = ' + (last + 1));
    // Figure 3's prose: at p = 1/2 peaks near |k*| = 0.8 nearly vanish, peaks near 0 barely move
    var near0 = flipI(-0.0652, 0.5) / windowI(-0.0652), near8 = flipI(-0.789, 0.5) / windowI(-0.789);
    check('p = 1/2 keeps 98% of peak (2, 3) and 0.2% of peak (3, 2)', near0 > 0.98 && near8 < 0.005, f(near0, 3) + ', ' + f(near8, 4));
    var tm = tmChain(9), word = ''; for (j = 0; j < 8; j++) word += (tm[j + 1] - tm[j]) > 1.3 ? 'L' : 'S';
    check('Thue-Morse chain starts LSSLSLLS', word === 'LSSLSLLS', word);
    // exact identity at N = 2^m pairs: |sum_j t'_j e^{-2 pi i j/3}|^2 = 3^m
    var ok3 = true;
    for (var mm = 1; mm <= 10; mm++) {
      var re = 0, im = 0, M = 1 << mm;
      for (j = 0; j < M; j++) { var sg = popParity(j) ? -1 : 1; re += sg * Math.cos(TAU * j / 3); im -= sg * Math.sin(TAU * j / 3); }
      if (Math.abs(re * re + im * im - Math.pow(3, mm)) > 1e-6 * Math.pow(3, mm)) ok3 = false;
    }
    check('Thue-Morse +-1 sum at 1/3 over 2^m terms has |.|^2 = 3^m, m = 1..10', ok3);

    // Figure 6: icosahedral model set
    var P = ico.P, Pp = ico.Pp, orth = 0;
    for (var r = 0; r < 3; r++) for (var s2 = 0; s2 < 3; s2++) {
      var d1 = 0, d2 = 0, d3 = 0;
      for (var cc = 0; cc < 6; cc++) { d1 += P[r][cc] * P[s2][cc]; d2 += Pp[r][cc] * Pp[s2][cc]; d3 += P[r][cc] * Pp[s2][cc]; }
      orth = Math.max(orth, Math.abs(d1 - (r === s2)), Math.abs(d2 - (r === s2)), Math.abs(d3));
    }
    check('P and P_perp have orthonormal, mutually orthogonal rows', orth < 1e-12, 'max error ' + orth.toExponential(1));
    var cubeVol = 0; // volume of Pp(unit cube) = sum over 3-subsets of |det|
    for (var a = 0; a < 6; a++) for (var b = a + 1; b < 6; b++) for (var d = b + 1; d < 6; d++) {
      var ga = [Pp[0][a], Pp[1][a], Pp[2][a]], gb = [Pp[0][b], Pp[1][b], Pp[2][b]], gd = [Pp[0][d], Pp[1][d], Pp[2][d]];
      cubeVol += Math.abs(ico.dot(ga, ico.cross(gb, gd)));
    }
    check('20 parallelepipeds with the zonotope volume', ico.pieces.length === 20 && Math.abs(ico.vol - cubeVol) < 1e-12, f(ico.vol, 5));
    // Monte Carlo: the window's Fourier transform at two q against the pieces' union
    (function () {
      var rr = seeded(99), pts = [], lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
      ico.pieces.forEach(function (pc) {
        for (var cnr = 0; cnr < 8; cnr++) {
          var v = pc.t.slice();
          for (var e = 0; e < 3; e++) if (cnr >> e & 1) v = [v[0] + pc.v[e][0], v[1] + pc.v[e][1], v[2] + pc.v[e][2]];
          for (e = 0; e < 3; e++) { lo[e] = Math.min(lo[e], v[e]); hi[e] = Math.max(hi[e], v[e]); }
        }
      });
      // a point is in the window iff it is in the zonotope: test via the cube preimage being solvable is
      // hard, so test membership in the union of pieces and count overlaps
      var inside = 0, overlap = 0, tries = 40000, acc = [[0, 0], [0, 0]], qs = [[0.4, 0.1, -0.2], [0.9, -0.5, 0.3]];
      for (var t = 0; t < tries; t++) {
        var y = [lo[0] + rr() * (hi[0] - lo[0]), lo[1] + rr() * (hi[1] - lo[1]), lo[2] + rr() * (hi[2] - lo[2])], hits = 0;
        ico.pieces.forEach(function (pc) {
          var z = [y[0] - pc.t[0], y[1] - pc.t[1], y[2] - pc.t[2]], D = ico.dot(pc.v[0], ico.cross(pc.v[1], pc.v[2]));
          var l0 = ico.dot(z, ico.cross(pc.v[1], pc.v[2])) / D, l1 = ico.dot(pc.v[0], ico.cross(z, pc.v[2])) / D, l2 = ico.dot(pc.v[0], ico.cross(pc.v[1], z)) / D;
          if (l0 >= 0 && l0 < 1 && l1 >= 0 && l1 < 1 && l2 >= 0 && l2 < 1) hits++;
        });
        if (hits) { inside++; qs.forEach(function (q, qi) { acc[qi][0] += Math.cos(TAU * ico.dot(q, y)); acc[qi][1] += Math.sin(TAU * ico.dot(q, y)); }); }
        if (hits > 1) overlap++;
      }
      var boxVol = (hi[0] - lo[0]) * (hi[1] - lo[1]) * (hi[2] - lo[2]);
      check('pieces do not overlap (Monte Carlo, 40,000 points)', overlap === 0, overlap + ' points in two pieces');
      check('union volume matches (Monte Carlo)', Math.abs(inside / tries * boxVol - ico.vol) < 0.03 * ico.vol, f(inside / tries * boxVol, 4) + ' vs ' + f(ico.vol, 4));
      var worstFT = 0;
      qs.forEach(function (q, qi) {
        var F = ico.windowFT(q);
        worstFT = Math.max(worstFT, Math.abs(acc[qi][0] / inside - F[0]), Math.abs(acc[qi][1] / inside - F[1]));
      });
      check('window Fourier transform matches Monte Carlo', worstFT < 0.02, 'max gap ' + f(worstFT));
    })();
    var ip = ico.peaks(14, 1e-3);
    var orders = ico.AXES.map(function (ax) {
      var z = ico.zone(ip, ax.th, 1.8).filter(function (p) { return Math.abs(p.h) < 1e-9; }).map(function (p) { return { x: p.x, y: p.y, w: p.I }; });
      return symmetryOrder(z, 0.01);
    });
    check('zone patterns: two-fold axis 2, five-fold 10, three-fold 6, two-fold 2', orders.join(',') === '2,10,6,2', orders.join(','));
    var ang = function (A, B) { return Math.abs(B.th - A.th) * 180 / Math.PI; };
    check('tilt angles 31.72, 37.38, 20.91 degrees', f(ang(ico.AXES[0], ico.AXES[1]), 2) === '31.72' && f(ang(ico.AXES[1], ico.AXES[2]), 2) === '37.38' && f(ang(ico.AXES[2], ico.AXES[3]), 2) === '20.91',
      [f(ang(ico.AXES[0], ico.AXES[1]), 2), f(ang(ico.AXES[1], ico.AXES[2]), 2), f(ang(ico.AXES[2], ico.AXES[3]), 2)].join(', '));
    return out;
  }

  var QC04 = {
    PHI: PHI, seeded: seeded, fibChain: fibChain, fibPeaks: fibPeaks, windowI: windowI,
    flipChain: flipChain, flipI: flipI, amp: amp, growth: growth, slope: slope,
    tmChain: tmChain, randomChain: randomChain, randomGrowth: randomGrowth, TM_K: TM_K, ico: ico,
    rotationMatch: rotationMatch, symmetryOrder: symmetryOrder, runChecks: runChecks
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = QC04;
  else root.QC04 = QC04;
})(typeof window !== 'undefined' ? window : this);
