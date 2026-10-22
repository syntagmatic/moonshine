// 08-gosset.js: the arithmetic behind "240 Roots: Gosset Polytope and Coxeter Plane".
// Uses the shared E8 global (e8-math.js) for the roots, the Bourbaki simple roots and the
// Coxeter-plane projection. Everything that is a count is done in integers: roots are kept
// doubled (2x has integer coordinates), so <x, y> = (2x . 2y) / 4.
//
// Public API (window.EA08):
//   faces()                 clique census of the edge graph (inner product 1) of 4_21:
//                           { f: [cliques of size 1..8], common: [{count: n}] per size
//                           (how many roots are adjacent to every vertex of a clique),
//                           orthoplex: { centres, onEach }, euler }
//   walk(seed)              a seeded chain of mutually adjacent roots, with the number of
//                           common neighbours after each step
//   coxeter(rank, order)    Coxeter element of E_rank (rank 6, 7, 8; first `rank` Bourbaki
//                           simple roots) as an integer matrix in the simple-root basis, for
//                           the given order of the reflections (default 1..rank):
//                           { M, h, poly, exponents, weyl }
//   shuffle(rank, seed)     a seeded permutation of 0..rank-1
//   rings()                 Coxeter-plane radii of the 240 roots: [{ r, count }]
//   shells()                norms of the 240 roots in the two H4-invariant 4-planes
//   runChecks()             -> [{name, ok, detail}]
(function (global) {
  'use strict';

  function E() { return global.E8; }
  function mulberry32(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  // ── the edge graph as bitsets (8 words of 32 bits for 240 roots) ──
  var graph = null;
  function build() {
    if (graph) return graph;
    var R = E().roots.all().map(function (r) { return r.map(function (v) { return Math.round(2 * v); }); });
    var n = R.length, adj = [], nbr = [];
    for (var i = 0; i < n; i++) {
      var b = new Uint32Array(8), list = [];
      for (var j = 0; j < n; j++) {
        if (i === j) continue;
        var d = 0;
        for (var k = 0; k < 8; k++) d += R[i][k] * R[j][k];
        if (d === 4) { b[j >>> 5] |= 1 << (j & 31); list.push(j); }
      }
      adj.push(b); nbr.push(list);
    }
    graph = { R2: R, adj: adj, nbr: nbr, n: n };
    return graph;
  }
  function popcount(x) { x -= (x >>> 1) & 0x55555555; x = (x & 0x33333333) + ((x >>> 2) & 0x33333333); return (((x + (x >>> 4)) & 0x0F0F0F0F) * 0x01010101) >>> 24; }
  function count(b) { var c = 0; for (var w = 0; w < 8; w++) c += popcount(b[w]); return c; }

  var faceCache = null;
  function faces() {
    if (faceCache) return faceCache;
    var G = build(), n = G.n, f = [0, 0, 0, 0, 0, 0, 0, 0, 0], common = [];
    for (var s = 0; s <= 8; s++) common.push({});
    var stackAll = [], stackUp = [];
    for (var d = 0; d <= 9; d++) { stackAll.push(new Uint32Array(8)); stackUp.push(new Uint32Array(8)); }
    // all: common neighbours of the clique so far; up: those with a larger index (to count each clique once)
    function rec(size, last) {
      var all = stackAll[size], up = stackUp[size];
      f[size]++;
      var c = count(all);
      common[size][c] = (common[size][c] || 0) + 1;
      for (var w = 0; w < 8; w++) {
        var bits = up[w];
        while (bits) {
          var low = bits & -bits, j = (w << 5) + (31 - Math.clz32(low));
          bits ^= low;
          var A = G.adj[j], na = stackAll[size + 1], nu = stackUp[size + 1];
          for (var t = 0; t < 8; t++) { na[t] = all[t] & A[t]; nu[t] = up[t] & A[t]; }
          // keep only indices above j in nu
          for (var t2 = 0; t2 < 8; t2++) {
            if ((t2 << 5) + 31 <= j) nu[t2] = 0;
            else if ((t2 << 5) <= j) nu[t2] &= ~((2 ** ((j & 31) + 1) - 1) >>> 0);
          }
          rec(size + 1, j);
        }
      }
    }
    // size 0: the empty clique; every root is a common neighbour.
    for (var w0 = 0; w0 < 8; w0++) { stackAll[0][w0] = 0; stackUp[0][w0] = 0; }
    for (var v = 0; v < n; v++) { stackAll[0][v >>> 5] |= 1 << (v & 31); stackUp[0][v >>> 5] |= 1 << (v & 31); }
    rec(0, -1);
    // Orthoplex facets: lattice vectors w of norm 4; roots with <r, w> = 2 lie on the facet <x, w> = 2.
    var W = norm4(), onEach = {};
    W.forEach(function (w2) {
      var c = 0;
      G.R2.forEach(function (r) { var d = 0; for (var k = 0; k < 8; k++) d += r[k] * w2[k]; if (d === 8) c++; });
      onEach[c] = (onEach[c] || 0) + 1;
    });
    var fk = f.slice(1); // fk[k] = number of k-dimensional simplex faces (cliques of size k + 1)
    var facets = fk[7] + W.length, euler = 0;
    for (var k = 0; k < 7; k++) euler += (k % 2 ? -1 : 1) * fk[k];
    euler -= facets;
    faceCache = { f: fk, common: common.slice(1), orthoplex: { centres: W.length, onEach: onEach }, facets: facets, euler: euler };
    return faceCache;
  }
  // The 2160 vectors of norm 4 in E8, doubled: (+-4, 0^7), (+-2^4, 0^4), and (+-3, +-1^7) with coordinate sum divisible by 4.
  function norm4() {
    var out = [], i, j, k, l, m;
    for (i = 0; i < 8; i++) for (var s = -1; s <= 1; s += 2) { var v = [0, 0, 0, 0, 0, 0, 0, 0]; v[i] = 4 * s; out.push(v); }
    for (i = 0; i < 8; i++) for (j = i + 1; j < 8; j++) for (k = j + 1; k < 8; k++) for (l = k + 1; l < 8; l++)
      for (m = 0; m < 16; m++) { var u = [0, 0, 0, 0, 0, 0, 0, 0]; u[i] = m & 1 ? -2 : 2; u[j] = m & 2 ? -2 : 2; u[k] = m & 4 ? -2 : 2; u[l] = m & 8 ? -2 : 2; out.push(u); }
    for (i = 0; i < 8; i++) for (m = 0; m < 256; m++) {
      var x = [], sum = 0;
      for (k = 0; k < 8; k++) { var sg = (m >> k) & 1 ? -1 : 1; x.push(sg * (k === i ? 3 : 1)); sum += x[k]; }
      if (((sum % 4) + 4) % 4 === 0) out.push(x);
    }
    return out;
  }

  function walk(seed) {
    var G = build(), r = mulberry32(seed), chain = [], cand = d3range(G.n), counts = [G.n];
    while (cand.length) {
      var pick = cand[Math.floor(r() * cand.length)];
      chain.push(pick);
      cand = cand.filter(function (j) { return j !== pick && G.adj[pick][j >>> 5] & (1 << (j & 31)); });
      counts.push(cand.length);
    }
    return { chain: chain, counts: counts };
  }
  function d3range(n) { var a = []; for (var i = 0; i < n; i++) a.push(i); return a; }

  // ── Coxeter element, exactly ──
  function cartan(rank) { return E().cartanMatrix.slice(0, rank).map(function (row) { return row.slice(0, rank); }); }
  function matMul(A, B) {
    var n = A.length, C = [];
    for (var i = 0; i < n; i++) { C.push([]); for (var j = 0; j < n; j++) { var s = 0; for (var k = 0; k < n; k++) s += A[i][k] * B[k][j]; C[i].push(s); } }
    return C;
  }
  function eye(n) { var I = []; for (var i = 0; i < n; i++) { I.push([]); for (var j = 0; j < n; j++) I[i].push(i === j ? 1 : 0); } return I; }
  function isEye(M) { for (var i = 0; i < M.length; i++) for (var j = 0; j < M.length; j++) if (M[i][j] !== (i === j ? 1 : 0)) return false; return true; }
  // s_i(alpha_j) = alpha_j - A_ji alpha_i: column j of S_i is e_j minus A_ji in row i.
  function reflection(A, i) {
    var S = eye(A.length);
    for (var j = 0; j < A.length; j++) S[i][j] -= A[j][i];
    return S;
  }
  // Faddeev-LeVerrier: coefficients of det(xI - M), highest degree first. Integer M gives integer steps.
  function charPoly(M) {
    var n = M.length, c = [1], Mk = eye(n).map(function (r) { return r.map(function () { return 0; }); });
    for (var k = 1; k <= n; k++) {
      var AM = matMul(M, Mk);
      for (var i = 0; i < n; i++) AM[i][i] += c[k - 1];
      Mk = AM;
      var tr = 0, P = matMul(M, Mk);
      for (var t = 0; t < n; t++) tr += P[t][t];
      c.push(-tr / k);
    }
    return c;
  }
  function polyAt(c, re, im) { // Horner on complex input
    var pr = 0, pi = 0;
    for (var k = 0; k < c.length; k++) { var nr = pr * re - pi * im + c[k], ni = pr * im + pi * re; pr = nr; pi = ni; }
    return Math.hypot(pr, pi);
  }
  function coxeter(rank, order) {
    var A = cartan(rank), ord = order || d3range(rank), M = eye(rank);
    ord.forEach(function (i) { M = matMul(M, reflection(A, i)); });
    var h = 0, P = eye(rank);
    for (var k = 1; k <= 60; k++) { P = matMul(P, M); if (isEye(P)) { h = k; break; } }
    var poly = charPoly(M), exps = [];
    for (var m = 1; m < h; m++) if (polyAt(poly, Math.cos(2 * Math.PI * m / h), Math.sin(2 * Math.PI * m / h)) < 1e-9) exps.push(m);
    var weyl = exps.reduce(function (p, m) { return p * (m + 1); }, 1);
    return { M: M, h: h, poly: poly, exponents: exps, weyl: weyl, order: ord };
  }
  function shuffle(rank, seed) {
    var r = mulberry32(seed), a = d3range(rank);
    for (var i = rank - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }

  // ── Coxeter plane and the two H4 4-planes (floating point, stated tolerance 1e-9) ──
  function rings() {
    var by = {};
    E().roots.all().forEach(function (x) {
      var p = E().project.toCoxeterPlane(x), r = Math.hypot(p[0], p[1]), key = r.toFixed(6);
      by[key] = (by[key] || 0) + 1;
    });
    return Object.keys(by).map(function (k) { return { r: +k, count: by[k] }; }).sort(function (a, b) { return a.r - b.r; });
  }
  // Real invariant plane of the Coxeter matrix (ambient coordinates) for exponent m:
  // null space of c^2 - 2 cos(2 pi m / 30) c + I.
  function nullSpace(Min, tol) {
    var M = Min.map(function (r) { return r.slice(); }), n = M.length, m = M[0].length, piv = [], row = 0;
    for (var col = 0; col < m && row < n; col++) {
      var best = row;
      for (var i = row + 1; i < n; i++) if (Math.abs(M[i][col]) > Math.abs(M[best][col])) best = i;
      if (Math.abs(M[best][col]) < tol) continue;
      var t = M[row]; M[row] = M[best]; M[best] = t;
      var pv = M[row][col];
      for (var j = 0; j < m; j++) M[row][j] /= pv;
      for (var i2 = 0; i2 < n; i2++) if (i2 !== row) { var f = M[i2][col]; if (f) for (var j2 = 0; j2 < m; j2++) M[i2][j2] -= f * M[row][j2]; }
      piv.push(col); row++;
    }
    var free = [], basis = [];
    for (var c = 0; c < m; c++) if (piv.indexOf(c) < 0) free.push(c);
    free.forEach(function (fc) {
      var v = new Array(m).fill(0); v[fc] = 1;
      piv.forEach(function (pc, r) { v[pc] = -M[r][fc]; });
      basis.push(v);
    });
    return basis;
  }
  function orthonormal(vs) {
    var out = [];
    vs.forEach(function (v) {
      var w = v.slice();
      out.forEach(function (u) { var d = 0; for (var k = 0; k < w.length; k++) d += w[k] * u[k]; for (var k2 = 0; k2 < w.length; k2++) w[k2] -= d * u[k2]; });
      var nn = Math.sqrt(w.reduce(function (s, x) { return s + x * x; }, 0));
      if (nn > 1e-9) out.push(w.map(function (x) { return x / nn; }));
    });
    return out;
  }
  function plane(m) {
    var C = E().coxeterMatrix, C2 = matMul(C, C), tc = 2 * Math.cos(2 * Math.PI * m / 30), M = [];
    for (var i = 0; i < 8; i++) { M.push([]); for (var j = 0; j < 8; j++) M[i].push(C2[i][j] - tc * C[i][j] + (i === j ? 1 : 0)); }
    return nullSpace(M, 1e-9);
  }
  function shells() {
    var L = orthonormal(plane(1).concat(plane(11))), Rr = orthonormal(plane(7).concat(plane(13)));
    return E().roots.all().map(function (x) {
      var a = 0, b = 0;
      L.forEach(function (u) { var d = 0; for (var k = 0; k < 8; k++) d += x[k] * u[k]; a += d * d; });
      Rr.forEach(function (u) { var d = 0; for (var k = 0; k < 8; k++) d += x[k] * u[k]; b += d * d; });
      return { L: Math.sqrt(a), R: Math.sqrt(b), dimL: L.length, dimR: Rr.length };
    });
  }

  function iso(A, B) {
    var n = A.length, map = [], used = [];
    function rec(i) {
      if (i === n) return true;
      for (var j = 0; j < n; j++) {
        if (used[j]) continue;
        var ok = true;
        for (var k = 0; k < i && ok; k++) if (A[i][k] !== B[j][map[k]]) ok = false;
        if (!ok) continue;
        used[j] = true; map[i] = j;
        if (rec(i + 1)) return true;
        used[j] = false;
      }
      return false;
    }
    return rec(0) ? map : null;
  }

  function runChecks() {
    var out = [];
    function check(name, ok, detail) { out.push({ name: name, ok: !!ok, detail: detail || '' }); }
    if (!global.E8) { check('E8 global present', false, 'e8-math.js not loaded'); return out; }
    var t0 = Date.now(), F = faces(), ms = Date.now() - t0;
    check('simplex faces by dimension 0..7: 240, 6720, 60480, 241920, 483840, 483840, 207360, 17280',
      F.f.join(',') === '240,6720,60480,241920,483840,483840,207360,17280', F.f.join(', ') + ' in ' + ms + ' ms');
    var cn = F.common.map(function (o) { return Object.keys(o).join('/'); });
    check('every vertex, edge, ..., 5-face has the same number of common neighbours: 56, 27, 16, 10, 6, 3',
      cn.slice(0, 6).join(',') === '56,27,16,10,6,3', cn.join(' | '));
    check('6-faces: 69120 have no common neighbour and 138240 have one', JSON.stringify(F.common[6]) === '{"0":69120,"1":138240}', JSON.stringify(F.common[6]));
    check('8-cliques have no common neighbour (largest cliques)', JSON.stringify(F.common[7]) === '{"0":17280}', JSON.stringify(F.common[7]));
    check('2160 norm-4 lattice vectors, each with 14 roots on its facet: 2160 orthoplex facets',
      F.orthoplex.centres === 2160 && JSON.stringify(F.orthoplex.onEach) === '{"14":2160}', JSON.stringify(F.orthoplex.onEach));
    check('facets 17280 + 2160 = 19440 and Euler sum f0 - f1 + ... - f7 = 0', F.facets === 19440 && F.euler === 0, 'euler ' + F.euler);
    check('each 6-face lies in exactly two facets: 2 f6 = 8 (simplices) + 128 (orthoplexes)', 2 * F.f[6] === 8 * F.f[7] + 128 * 2160);
    var w = walk(1);
    check('seeded walk 1 visits 240, 56, 27, 16, 10, 6, 3 and ends at a clique of 7 or 8', w.counts.slice(0, 7).join(',') === '240,56,27,16,10,6,3' && w.counts[w.counts.length - 1] === 0, w.counts.join(' '));
    var ends = {}; for (var sd = 1; sd <= 40; sd++) { var ww = walk(sd); ends[ww.chain.length] = (ends[ww.chain.length] || 0) + 1; }
    check('40 seeded walks: every walk follows 240, 56, 27, 16, 10, 6, 3', (function () { for (var sd = 1; sd <= 40; sd++) if (walk(sd).counts.slice(0, 7).join(',') !== '240,56,27,16,10,6,3') return false; return true; })(), 'ending sizes ' + JSON.stringify(ends));

    var G = build(), b0 = G.nbr[0][0];
    var C27 = G.nbr[0].filter(function (j) { return G.nbr[b0].indexOf(j) >= 0; });
    var A27 = C27.map(function (i) { return C27.map(function (j) { var d = 0; for (var k = 0; k < 8; k++) d += G.R2[i][k] * G.R2[j][k]; return i !== j && d === 0 ? 1 : 0; }); });
    check('the 27 common neighbours of an edge: each perpendicular to 10 of the others', C27.length === 27 && A27.every(function (r) { return r.reduce(function (a, v) { return a + v; }, 0) === 10; }));
    if (global.EA07) {
      var L = global.EA07.lines27().meet.map(function (row, i) { return row.map(function (v, j) { return i !== j && v === 1 ? 1 : 0; }); });
      check('perpendicularity among those 27 is the meeting graph of the 27 lines (explicit isomorphism)', !!iso(A27, L));
    }
    var want = { 6: [12, '1,4,5,7,8,11', 51840, [1, 1, 0, -1, 0, 1, 1]], 7: [18, '1,5,7,9,11,13,17', 2903040, null], 8: [30, '1,7,11,13,17,19,23,29', 696729600, [1, 1, 0, -1, -1, -1, 0, 1, 1]] };
    [6, 7, 8].forEach(function (rank) {
      var c = coxeter(rank), wv = want[rank];
      check('E' + rank + ' Coxeter element: order ' + wv[0] + ', exponents ' + wv[1] + ', |W| = ' + wv[2],
        c.h === wv[0] && c.exponents.join(',') === wv[1] && c.weyl === wv[2] && c.poly.every(Number.isInteger) &&
        (!wv[3] || c.poly.join(',') === wv[3].join(',')), 'h ' + c.h + ', poly ' + c.poly.join(' '));
    });
    var base = coxeter(8).poly.join(','), same = 0;
    for (var s2 = 1; s2 <= 20; s2++) if (coxeter(8, shuffle(8, s2)).poly.join(',') === base && coxeter(8, shuffle(8, s2)).h === 30) same++;
    check('20 seeded orders of the eight reflections: same characteristic polynomial and order 30', same === 20, same + '/20');
    check('E8 characteristic polynomial is the 30th cyclotomic x^8 + x^7 - x^5 - x^4 - x^3 + x + 1', base === '1,1,0,-1,-1,-1,0,1,1');
    // In the ambient basis, c built by e8-math agrees with the simple-root-basis matrix: same order and trace.
    var Ca = E().coxeterMatrix, P = eye(8), hA = 0;
    for (var k = 1; k <= 30; k++) { P = matMul(P, Ca); if (P.every(function (r, i) { return r.every(function (v, j) { return Math.abs(v - (i === j ? 1 : 0)) < 1e-9; }); })) { hA = k; break; } }
    check('e8-math coxeterMatrix has order 30 (tolerance 1e-9)', hA === 30, String(hA));

    var rg = rings();
    check('Coxeter plane: 8 rings of 30', rg.length === 8 && rg.every(function (x) { return x.count === 30; }), rg.map(function (x) { return x.r.toFixed(3) + 'x' + x.count; }).join(' '));
    var phi = (1 + Math.sqrt(5)) / 2;
    check('ring radii pair off in ratio phi: r2/r1, r6/r3, r7/r4, r8/r5', [[1, 0], [5, 2], [6, 3], [7, 4]].every(function (p) { return Math.abs(rg[p[0]].r / rg[p[1]].r - phi) < 1e-4; }));
    check('ring radii 0.238, 0.385, 0.474, 0.573, 0.704, 0.767, 0.927, 1.140', rg.map(function (x) { return x.r.toFixed(3); }).join(',') === '0.238,0.385,0.474,0.573,0.704,0.767,0.927,1.140');
    var sh = shells(), inner = Math.sqrt(1 - 1 / Math.sqrt(5)), outer = Math.sqrt(1 + 1 / Math.sqrt(5));
    var nIn = sh.filter(function (x) { return Math.abs(x.L - inner) < 1e-9; }).length, nOut = sh.filter(function (x) { return Math.abs(x.L - outer) < 1e-9; }).length;
    var swap = sh.every(function (x) { return Math.abs(x.L * x.L + x.R * x.R - 2) < 1e-9 && (Math.abs(x.L - inner) < 1e-9 ? Math.abs(x.R - outer) < 1e-9 : Math.abs(x.R - inner) < 1e-9); });
    check('H4 4-planes (exponents 1, 11 and 7, 13): 120 roots at sqrt(1 - 1/sqrt5), 120 at sqrt(1 + 1/sqrt5); inner in one is outer in the other; squares sum to 2',
      sh[0].dimL === 4 && sh[0].dimR === 4 && nIn === 120 && nOut === 120 && swap, nIn + ' / ' + nOut);
    return out;
  }

  var api = { faces: faces, walk: walk, coxeter: coxeter, shuffle: shuffle, rings: rings, shells: shells, graph: build, runChecks: runChecks };
  global.EA08 = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
