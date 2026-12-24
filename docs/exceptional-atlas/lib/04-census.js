// 04-census.js: the arithmetic behind "Pruning and the Diophantine Threshold".
// No dependencies. Exact integer arithmetic decides every verdict; floats only place dots.
//
// For a graph with single bonds the symmetrised Gram matrix of Part 4 is B = 2I - A, with A the
// adjacency matrix, so B is positive definite exactly when the largest eigenvalue of A is below 2.
//
// Public API (window.EA04):
//   TREE_COUNTS              unlabelled trees on n = 1..14 vertices, OEIS A000055 (b-file, fetched 2026-10-21)
//   trees(nMax)              every unlabelled tree on 1..nMax vertices: [[{n, edges, key}], ...] indexed by n
//   lambdaMax(n, edges)      largest adjacency eigenvalue (power iteration on A + I, to 1e-12)
//   verdict(n, edges)        'finite' | 'affine' | 'indefinite' for B = 2I - A, decided exactly:
//                            finite iff every leading minor of B is positive; affine iff det B = 0 and
//                            B with one vertex removed is positive definite (connected graph)
//   name(n, edges, verdict)  A_n, D_n, E_6..8 for finite trees; D~_k, E~_6..8 for affine ones
//   census(nMax)             trees with lambda, verdict and name, plus counts per n
//   tpqr(p, q, r)            the matrix B of the T-shaped tree with arms p, q, r (each counting the
//                            branch node), p + q + r - 2 nodes, branch node last
//   det(M)                   exact determinant (Bareiss, BigInt), returned as a Number
//   leadingMinors(M)         exact leading principal minors, as Numbers
//   runChecks()              -> [{name, ok, detail}]
(function (global) {
  'use strict';

  var TREE_COUNTS = [1, 1, 1, 2, 3, 6, 11, 23, 47, 106, 235, 551, 1301, 3159];

  function adjList(n, edges) {
    var adj = [];
    for (var i = 0; i < n; i++) adj.push([]);
    edges.forEach(function (e) { adj[e[0]].push(e[1]); adj[e[1]].push(e[0]); });
    return adj;
  }

  // Canonical string of a free tree: AHU encoding rooted at its centre (the smaller of two).
  function canon(n, edges) {
    if (n === 1) return '()';
    var adj = adjList(n, edges), deg = adj.map(function (a) { return a.length; });
    var left = n, layer = [], removed = [];
    for (var i = 0; i < n; i++) if (deg[i] <= 1) layer.push(i);
    while (left > 2) {
      var next = [];
      layer.forEach(function (v) {
        removed[v] = true; left--;
        adj[v].forEach(function (w) { if (!removed[w] && --deg[w] === 1) next.push(w); });
      });
      layer = next;
    }
    var centres = [];
    for (var c = 0; c < n; c++) if (!removed[c]) centres.push(c);
    var full = adjList(n, edges);
    function enc(v, parent) {
      var kids = full[v].filter(function (w) { return w !== parent; }).map(function (w) { return enc(w, v); });
      return '(' + kids.sort().join('') + ')';
    }
    var codes = centres.map(function (r) { return enc(r, -1); }).sort();
    return codes[0];
  }

  function trees(nMax) {
    var out = [null, [{ n: 1, edges: [], key: '()' }]];
    for (var n = 2; n <= nMax; n++) {
      var seen = {}, list = [];
      out[n - 1].forEach(function (t) {
        for (var v = 0; v < n - 1; v++) {
          var edges = t.edges.concat([[v, n - 1]]);
          var key = canon(n, edges);
          if (!seen[key]) { seen[key] = true; list.push({ n: n, edges: edges, key: key }); }
        }
      });
      out.push(list);
    }
    return out;
  }

  function lambdaMax(n, edges) {
    if (n === 1) return 0;
    var adj = adjList(n, edges), x = [], i, it;
    for (i = 0; i < n; i++) x.push(1 + i / (7 * n));
    var lam = 0;
    for (it = 0; it < 20000; it++) {
      var y = x.map(function (xi, v) { var s = xi; adj[v].forEach(function (w) { s += x[w]; }); return s; });
      var norm = Math.sqrt(y.reduce(function (s, t) { return s + t * t; }, 0));
      y = y.map(function (t) { return t / norm; });
      var Ay = y.map(function (yi, v) { var s = yi; adj[v].forEach(function (w) { s += y[w]; }); return s; });
      var next = y.reduce(function (s, t, v) { return s + t * Ay[v]; }, 0) - 1;
      x = y;
      if (Math.abs(next - lam) < 1e-13 && it > 20) { lam = next; break; }
      lam = next;
    }
    return lam;
  }

  function bMatrix(n, edges) {
    var B = [];
    for (var i = 0; i < n; i++) { B.push([]); for (var j = 0; j < n; j++) B[i].push(i === j ? 2 : 0); }
    edges.forEach(function (e) { B[e[0]][e[1]] = -1; B[e[1]][e[0]] = -1; });
    return B;
  }

  // Bareiss without pivoting: returns the leading principal minors while they are nonzero
  // (a zero minor stops the elimination; the remaining entries are null).
  function leadingMinorsBig(M) {
    var n = M.length, A = M.map(function (r) { return r.map(function (v) { return BigInt(v); }); });
    var out = [], prev = 1n;
    for (var k = 0; k < n; k++) {
      var piv = A[k][k];
      out.push(piv);
      if (piv === 0n) { while (out.length < n) out.push(null); return out; }
      for (var i = k + 1; i < n; i++) for (var j = k + 1; j < n; j++) {
        A[i][j] = (A[i][j] * piv - A[i][k] * A[k][j]) / prev;
      }
      prev = piv;
    }
    return out;
  }
  function leadingMinors(M) { return leadingMinorsBig(M).map(function (v) { return v === null ? null : Number(v); }); }

  // Exact determinant with row pivoting (Bareiss), BigInt.
  function det(M) {
    var n = M.length;
    if (!n) return 1;
    var A = M.map(function (r) { return r.map(function (v) { return BigInt(v); }); });
    var sign = 1n, prev = 1n;
    for (var k = 0; k < n - 1; k++) {
      if (A[k][k] === 0n) {
        var p = -1;
        for (var r = k + 1; r < n; r++) if (A[r][k] !== 0n) { p = r; break; }
        if (p < 0) return 0;
        var t = A[k]; A[k] = A[p]; A[p] = t; sign = -sign;
      }
      for (var i = k + 1; i < n; i++) for (var j = k + 1; j < n; j++) {
        A[i][j] = (A[i][j] * A[k][k] - A[i][k] * A[k][j]) / prev;
      }
      prev = A[k][k];
    }
    return Number(sign * A[n - 1][n - 1]);
  }

  function isPD(M) { return leadingMinorsBig(M).every(function (v) { return v !== null && v > 0n; }); }

  function verdict(n, edges) {
    var B = bMatrix(n, edges);
    if (isPD(B)) return 'finite';
    if (det(B) !== 0) return 'indefinite';
    var sub = B.slice(1).map(function (r) { return r.slice(1); });   // delete vertex 0
    return isPD(sub) ? 'affine' : 'indefinite';
  }

  function sub(k) { return String(k).replace(/\d/g, function (d) { return '₀₁₂₃₄₅₆₇₈₉'[+d]; }); }

  function name(n, edges, v) {
    var adj = adjList(n, edges), deg = adj.map(function (a) { return a.length; });
    var hubs = [];
    for (var i = 0; i < n; i++) if (deg[i] >= 3) hubs.push(i);
    function arms(c) {
      return adj[c].map(function (w) {
        var len = 1, prev = c, cur = w;
        while (adj[cur].length === 2) { var nx = adj[cur][0] === prev ? adj[cur][1] : adj[cur][0]; prev = cur; cur = nx; len++; }
        return len;
      }).sort(function (a, b) { return a - b; });
    }
    if (v === 'finite') {
      if (!hubs.length) return 'A' + sub(n);
      var a = arms(hubs[0]).join(',');
      if (a.indexOf('1,1,') === 0) return 'D' + sub(n);
      return { '1,2,2': 'E₆', '1,2,3': 'E₇', '1,2,4': 'E₈' }[a] || '?';
    }
    if (v === 'affine') {
      if (hubs.length === 1 && deg[hubs[0]] === 4) return 'D̃₄';
      if (hubs.length === 2) return 'D̃' + sub(n - 1);
      return { '2,2,2': 'Ẽ₆', '1,3,3': 'Ẽ₇', '1,2,5': 'Ẽ₈' }[arms(hubs[0]).join(',')] || '?';
    }
    return '';
  }

  function census(nMax) {
    var T = trees(nMax), all = [], counts = [];
    for (var n = 1; n <= nMax; n++) {
      var c = { n: n, total: T[n].length, finite: 0, affine: 0 };
      T[n].forEach(function (t) {
        t.lambda = lambdaMax(n, t.edges);
        t.verdict = verdict(n, t.edges);
        t.name = name(n, t.edges, t.verdict);
        if (t.verdict === 'finite') c.finite++;
        if (t.verdict === 'affine') c.affine++;
        all.push(t);
      });
      counts.push(c);
    }
    return { trees: all, counts: counts };
  }

  // T-shaped tree: arms of p, q, r nodes counting the branch node; branch node is last.
  function tpqr(p, q, r) {
    var n = p + q + r - 2, edges = [], id = 0, centre = n - 1;
    [p, q, r].forEach(function (len) {
      var prev = centre;
      for (var k = 1; k < len; k++) { edges.push([prev, id]); prev = id; id++; }
    });
    return { n: n, edges: edges, B: bMatrix(n, edges) };
  }

  function runChecks() {
    var out = [];
    function check(nm, ok, detail) { out.push({ name: nm, ok: !!ok, detail: detail || '' }); }

    var C = census(12);
    var totals = C.counts.map(function (c) { return c.total; });
    check('tree counts n = 1..12 match OEIS A000055', totals.join(',') === TREE_COUNTS.slice(0, 12).join(','), totals.join(','));
    var fin = C.counts.map(function (c) { return c.finite; }).join(',');
    var aff = C.counts.map(function (c) { return c.affine; }).join(',');
    check('finite trees per n: 1,1,1,2,2,3,3,3,2,2,2,2 (A; D from 4; E6..E8)', fin === '1,1,1,2,2,3,3,3,2,2,2,2', fin);
    check('affine trees per n: D~ from 5 vertices, E~6,7,8 at 7,8,9', aff === '0,0,0,0,1,1,2,2,2,1,1,1', aff);
    var bad = C.trees.filter(function (t) {
      var l = t.lambda;
      return t.verdict === 'finite' ? !(l < 2 - 1e-9) : t.verdict === 'affine' ? Math.abs(l - 2) > 1e-9 : !(l > 2 + 1e-9);
    });
    check('exact verdict agrees with lambda_max against 2 (float, 1e-9) for all 987 trees', !bad.length && C.trees.length === 987,
      bad.length + ' disagree');
    var names = C.trees.filter(function (t) { return t.verdict !== 'indefinite'; }).map(function (t) { return t.name; });
    check('every finite or affine tree gets a name', names.indexOf('?') < 0, names.join(' '));
    var totalFinite = C.counts.reduce(function (s, c) { return s + c.finite; }, 0);
    var totalAffine = C.counts.reduce(function (s, c) { return s + c.affine; }, 0);
    check('up to 12 vertices: 987 trees, 24 finite, 11 affine', C.trees.length === 987 && totalFinite === 24 && totalAffine === 11,
      C.trees.length + ' / ' + totalFinite + ' / ' + totalAffine);
    var path12 = C.trees.filter(function (t) { return t.n === 12 && t.name === 'A₁₂'; })[0];
    check('path on 12 vertices: lambda = 2 cos(pi/13)', path12 && Math.abs(path12.lambda - 2 * Math.cos(Math.PI / 13)) < 1e-10,
      path12 ? path12.lambda.toFixed(12) : 'missing');

    // det of T(p, q, r) equals pq + qr + rp - pqr = pqr (1/p + 1/q + 1/r - 1), for p, q, r = 2..12.
    var badDet = [], badInertia = [];
    for (var p = 2; p <= 12; p++) for (var q = 2; q <= 12; q++) for (var r = 2; r <= 4; r++) {
      var T = tpqr(p, q, r), d = det(T.B), f = p * q + q * r + r * p - p * q * r;
      if (d !== f) badDet.push(p + ',' + q + ',' + r + ':' + d);
      var lm = leadingMinors(T.B);
      // branch node last: the first n - 1 leading minors are of disjoint chains, so all positive
      var chainsPos = lm.slice(0, T.n - 1).every(function (v) { return v > 0; });
      if (!chainsPos || lm[T.n - 1] !== f) badInertia.push(p + ',' + q + ',' + r);
    }
    check('det T(p,q,r) = pq + qr + rp - pqr for 2 <= p, q <= 12, r = 2..4 (exact)', !badDet.length, badDet.slice(0, 4).join(' '));
    check('T(p,q,r) with branch node last: first n-1 leading minors positive, last = det', !badInertia.length, badInertia.slice(0, 4).join(' '));
    var e = [3, 4, 5, 6, 7, 8].map(function (pp) { return det(tpqr(pp, 3, 2).B); });
    check('E_n = T(n-3, 3, 2): det 3, 2, 1, 0, -1, -2 for n = 6..11', e.join(',') === '3,2,1,0,-1,-2', e.join(','));
    var dn = [2, 3, 6, 10].map(function (pp) { return det(tpqr(pp, 2, 2).B); });
    check('D_n = T(n-2, 2, 2): det 4', dn.join(',') === '4,4,4,4', dn.join(','));
    var aff3 = [[3, 3, 3], [4, 4, 2], [6, 3, 2]].map(function (t) { var T = tpqr(t[0], t[1], t[2]); return det(T.B) + '/' + verdict(T.n, T.edges); });
    check('(3,3,3), (4,4,2), (6,3,2): det 0 and affine', aff3.join(',') === '0/affine,0/affine,0/affine', aff3.join(','));
    // Multiple bonds. B has -sqrt(m) for a bond of weight m; on a tree the minors only see m, so
    // they stay integers: D(v) = 2 prod D(c) - sum_c m_c E(c) prod_{c' != c} D(c'), E(c) the
    // product of D over c's children, and B > 0 exactly when every D(v) > 0.
    function weightedPD(n, edges, m) {
      var adj = [], i, ok = true;
      for (i = 0; i < n; i++) adj.push([]);
      edges.forEach(function (e, k) { adj[e[0]].push([e[1], m[k]]); adj[e[1]].push([e[0], m[k]]); });
      function go(v, parent) {
        var kids = adj[v].filter(function (x) { return x[0] !== parent; }).map(function (x) { var r = go(x[0], v); r.m = x[1]; return r; });
        var E = kids.reduce(function (t, c) { return t * c.D; }, 1);
        var D = 2 * E - kids.reduce(function (t, c, j) { return t + c.m * c.E * kids.reduce(function (u, d, l) { return l === j ? u : u * d.D; }, 1); }, 0);
        if (D <= 0) ok = false;
        return { D: D, E: E };
      }
      var top = go(0, -1);
      return { pd: ok, det: top.D };
    }
    var tested = 0, odd = [], found = {};
    trees(7).forEach(function (list) {
      (list || []).forEach(function (t) {
        var E = t.edges.length, deg = new Array(t.n).fill(0);
        t.edges.forEach(function (e) { deg[e[0]]++; deg[e[1]]++; });
        for (var c = 1; c < Math.pow(3, E); c++) {
          var m = t.edges.map(function (e, k) { return 1 + Math.floor(c / Math.pow(3, k)) % 3; });
          tested++;
          if (!weightedPD(t.n, t.edges, m).pd) continue;
          var multi = m.filter(function (x) { return x > 1; }), k = m.findIndex(function (x) { return x > 1; }), e = t.edges[k];
          var chain = Math.max.apply(null, deg) <= 2, end = deg[e[0]] === 1 || deg[e[1]] === 1;
          var nm = !chain || multi.length !== 1 ? '?' : multi[0] === 3 ? (t.n === 2 ? 'G2' : '?') : end ? 'B/C' + t.n : t.n === 4 ? 'F4' : '?';
          if (nm === '?') odd.push(t.key + m.join('')); else found[nm] = 1;
        }
      });
    });
    check('trees on up to 7 nodes with a double or triple bond: only B/C, F4 and G2 are positive definite', !odd.length && Object.keys(found).sort().join(' ') === 'B/C2 B/C3 B/C4 B/C5 B/C6 B/C7 F4 G2',
      tested + ' weighted trees; ' + Object.keys(found).sort().join(' '));
    var badChain = [];
    for (var cp = 1; cp <= 12; cp++) for (var cq = 1; cq <= 12; cq++) {
      var ce = [], cm = [];
      for (var ci = 0; ci < cp + cq - 1; ci++) { ce.push([ci, ci + 1]); cm.push(ci === cp - 1 ? 2 : 1); }
      var cr = weightedPD(cp + cq, ce, cm);
      if (cr.det !== 2 - (cp - 1) * (cq - 1) || cr.pd !== ((cp - 1) * (cq - 1) < 2)) badChain.push([cp, cq]);
    }
    check('chain with a double bond between p and q nodes: det B = 2 - (p-1)(q-1), positive definite iff (p-1)(q-1) < 2', !badChain.length, badChain.slice(0, 4).join(' '));
    return out;
  }

  var api = {
    TREE_COUNTS: TREE_COUNTS, trees: trees, lambdaMax: lambdaMax, verdict: verdict, name: name,
    census: census, tpqr: tpqr, det: det, leadingMinors: leadingMinors, bMatrix: bMatrix, runChecks: runChecks
  };
  global.EA04 = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
