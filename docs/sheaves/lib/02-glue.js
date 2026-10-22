// 02-glue.js: computations behind "When local sections don't glue" (essay 2).
//
// Exact pieces (BigInt rationals) for every dimension the page states, and the
// float least squares for the obstruction cocycle of Figure 4. Uses the shared
// Sheaf library (sheaf-math.js), looked up when a function runs.
//
//   SH02.rankQ(M)                     exact rank of a matrix of rationals or integers
//   SH02.cellularH1(S)                dim H^1 of a scalar sheaf with integer maps, exact
//   SH02.pieceH1(S, U)                dim H^1(U; F) of an open set U (vertices, edges),
//                                     from the complex vertices + bare edges -> inner edges
//   SH02.cechExact(S, cover)          { c0, c1, c2, h0, h1 } of a cover by open sets, exact
//   SH02.grid(rows, cols)             { n, edges, pos } of a grid graph
//   SH02.refineChain(G, seed)         nested vertex partitions with 1, 2, ..., n blocks
//   SH02.partitionCover(S, blocks)    the cover by open stars of the blocks
//   SH02.ladder(S, chain)             per level: { blocks, hidden: [H^1(U_i)], seen, total }
//   SH02.holonomySample(d, fam, rng)  random orthogonal sheaf of R^d on the hexagon:
//                                     { hol (float), h1 (exact d - rank(I - Hol)), det }
//   SH02.eigenvalues(A)               complex eigenvalues of a small real matrix, [re, im]
//   SH02.localPotentials(S, cover, b) Figure 4: local solutions of delta y = b on each
//                                     piece, the Cech cocycle on the overlaps, the
//                                     least-squares coboundary and what it cannot remove
(function (global) {
  'use strict';

  function Sh() { return global.Sheaf; }

  // ── exact rationals ──────────────────────────────────────────────────────
  function big(x) { return typeof x === 'bigint' ? x : BigInt(x); }
  function gcd(a, b) { if (a < 0n) a = -a; if (b < 0n) b = -b; while (b) { var t = a % b; a = b; b = t; } return a; }
  function q(n, d) {
    n = big(n); d = d === undefined ? 1n : big(d);
    if (d < 0n) { n = -n; d = -d; }
    var g = gcd(n, d) || 1n;
    return { n: n / g, d: d / g };
  }
  function qa(a, b) { return q(a.n * b.d + b.n * a.d, a.d * b.d); }
  function qs(a, b) { return q(a.n * b.d - b.n * a.d, a.d * b.d); }
  function qm(a, b) { return q(a.n * b.n, a.d * b.d); }
  function qd(a, b) { return q(a.n * b.d, a.d * b.n); }
  function qz(a) { return a.n === 0n; }
  function qf(a) { return Number(a.n) / Number(a.d); }
  function asQ(x) { return x && x.d !== undefined ? x : q(x); }

  // Row reduction over Q. Returns { rank, pivots, R } with R in reduced echelon form.
  function rref(M0, cols) {
    var M = M0.map(function (r) { return r.map(asQ); });
    cols = cols == null ? (M[0] ? M[0].length : 0) : cols;
    var pivots = [], row = 0;
    for (var c = 0; c < cols && row < M.length; c++) {
      var p = -1;
      for (var r = row; r < M.length; r++) if (!qz(M[r][c])) { p = r; break; }
      if (p < 0) continue;
      var t = M[p]; M[p] = M[row]; M[row] = t;
      var inv = M[row][c];
      M[row] = M[row].map(function (v) { return qd(v, inv); });
      for (var r2 = 0; r2 < M.length; r2++) {
        if (r2 === row || qz(M[r2][c])) continue;
        var f = M[r2][c];
        M[r2] = M[r2].map(function (v, k) { return qs(v, qm(f, M[row][k])); });
      }
      pivots.push(c); row++;
    }
    return { rank: pivots.length, pivots: pivots, R: M };
  }
  function rankQ(M, cols) { return M.length ? rref(M, cols).rank : 0; }

  // Null space over Q in free-variable form: basis vector j is 1 at free column
  // free[j] and 0 at the other free columns, so the coordinates of any vector in
  // the span are its values at the free columns.
  function nullQ(M, cols) {
    var red = rref(M.length ? M : [new Array(cols).fill(0)], cols), isPiv = {};
    red.pivots.forEach(function (c) { isPiv[c] = 1; });
    var free = [];
    for (var c = 0; c < cols; c++) if (!isPiv[c]) free.push(c);
    var basis = free.map(function (f) {
      var v = new Array(cols).fill(null).map(function () { return q(0); });
      v[f] = q(1);
      red.pivots.forEach(function (pc, i) { v[pc] = q(-red.R[i][f].n, red.R[i][f].d); });
      return v;
    });
    return { basis: basis, free: free };
  }

  // Integer matrices of a sheaf whose maps are integers (signed graphs here).
  function coboundaryInt(S) { return Sh().coboundary(S).map(function (r) { return Array.from(r, Math.round); }); }
  function cellularH1(S) { return S.n1 - rankQ(coboundaryInt(S), S.n0); }
  function cellularH0(S) { return S.n0 - rankQ(coboundaryInt(S), S.n0); }

  // H^*(U) for an open set U: vertices of U and edges of U with no endpoint in U
  // in degree 0, edges with both endpoints in U in degree 1. (An edge with one
  // endpoint in U adds a cancelling pair and drops out.)
  function pieceComplex(S, U) {
    var inV = {}; U.verts.forEach(function (v) { inV[v] = 1; });
    var colOf = {}, n0 = 0;
    U.verts.forEach(function (v) { colOf[v] = n0; n0 += S.dims[v]; });
    var bare = 0, rows = [];
    U.edges.forEach(function (k) {
      var e = S.edges[k];
      if (!inV[e.u] && !inV[e.v]) { bare += e.de; return; }
      if (!(inV[e.u] && inV[e.v])) return;
      for (var a = 0; a < e.de; a++) {
        var row = new Array(n0).fill(0);
        for (var b = 0; b < S.dims[e.v]; b++) row[colOf[e.v] + b] += Math.round(e.Fv[a][b]);
        for (var c = 0; c < S.dims[e.u]; c++) row[colOf[e.u] + c] -= Math.round(e.Fu[a][c]);
        rows.push(row);
      }
    });
    var r = rankQ(rows, n0);
    return { h0: n0 - r + bare, h1: rows.length - r };
  }
  function pieceH1(S, U) { return pieceComplex(S, U).h1; }

  // Sections over U, exactly: the same equations as Sheaf.sectionsOver.
  function sectionsExact(S, U) {
    var cells = [], n = 0, at = {};
    U.verts.forEach(function (v) { cells.push({ kind: 'v', i: v, dim: S.dims[v], off: n }); at['v' + v] = n; n += S.dims[v]; });
    U.edges.forEach(function (k) { cells.push({ kind: 'e', i: k, dim: S.edges[k].de, off: n }); at['e' + k] = n; n += S.edges[k].de; });
    var rows = [];
    U.edges.forEach(function (k) {
      var e = S.edges[k];
      [[e.u, e.Fu], [e.v, e.Fv]].forEach(function (end) {
        if (at['v' + end[0]] == null) return;
        for (var a = 0; a < e.de; a++) {
          var row = new Array(n).fill(0);
          row[at['e' + k] + a] = 1;
          for (var b = 0; b < S.dims[end[0]]; b++) row[at['v' + end[0]] + b] -= Math.round(end[1][a][b]);
          rows.push(row);
        }
      });
    });
    var ns = nullQ(rows, n);
    return { cells: cells, n: n, at: at, basis: ns.basis, free: ns.free };
  }
  // Restriction F(U) -> F(W) in the free-variable bases: read each U basis vector
  // at the cells of W that carry W's free columns.
  function restrictExact(secU, secW) {
    var colToCell = [];
    secW.cells.forEach(function (c) { for (var a = 0; a < c.dim; a++) colToCell[c.off + a] = { key: c.kind + c.i, a: a }; });
    return secW.free.map(function (f) {
      var cc = colToCell[f];
      return secU.basis.map(function (bu) { return bu[secU.at[cc.key] + cc.a]; });
    });
  }
  function cechExact(S, cover) {
    var I = Sh().intersect, empty = function (U) { return U.verts.length + U.edges.length === 0; };
    var pieces = cover.map(function (U) { return { set: U, sec: sectionsExact(S, U) }; });
    var pairs = [], triples = [], i, j, k;
    for (i = 0; i < cover.length; i++) for (j = i + 1; j < cover.length; j++) {
      var Uij = I(cover[i], cover[j]);
      if (!empty(Uij)) pairs.push({ idx: [i, j], set: Uij, sec: sectionsExact(S, Uij) });
    }
    for (i = 0; i < cover.length; i++) for (j = i + 1; j < cover.length; j++) for (k = j + 1; k < cover.length; k++) {
      var T = I(I(cover[i], cover[j]), cover[k]);
      if (!empty(T)) triples.push({ idx: [i, j, k], set: T, sec: sectionsExact(S, T) });
    }
    function offs(list) { var o = [0]; list.forEach(function (p) { o.push(o[o.length - 1] + p.sec.basis.length); }); return o; }
    var o0 = offs(pieces), o1 = offs(pairs), o2 = offs(triples);
    var c0 = o0[o0.length - 1], c1 = o1[o1.length - 1], c2 = o2[o2.length - 1];
    function zero(r, c) { var M = []; for (var a = 0; a < r; a++) { M.push([]); for (var b = 0; b < c; b++) M[a].push(q(0)); } return M; }
    function block(M, r0, cc, R, sign) { R.forEach(function (row, a) { row.forEach(function (v, b) { M[r0 + a][cc + b] = sign > 0 ? qa(M[r0 + a][cc + b], v) : qs(M[r0 + a][cc + b], v); }); }); }
    var d0 = zero(c1, c0);
    pairs.forEach(function (p, r) {
      block(d0, o1[r], o0[p.idx[1]], restrictExact(pieces[p.idx[1]].sec, p.sec), 1);
      block(d0, o1[r], o0[p.idx[0]], restrictExact(pieces[p.idx[0]].sec, p.sec), -1);
    });
    var pairAt = {};
    pairs.forEach(function (p, r) { pairAt[p.idx.join(',')] = r; });
    var d1 = zero(c2, c1);
    triples.forEach(function (t, r) {
      var a = t.idx[0], b = t.idx[1], c = t.idx[2];
      [[[b, c], 1], [[a, c], -1], [[a, b], 1]].forEach(function (f) {
        var qq = pairAt[f[0].join(',')];
        block(d1, o2[r], o1[qq], restrictExact(pairs[qq].sec, t.sec), f[1]);
      });
    });
    var r0 = rankQ(d0, c0), r1 = rankQ(d1, c1);
    return { c0: c0, c1: c1, c2: c2, rank0: r0, rank1: r1, h0: c0 - r0, h1: c1 - r1 - r0, pairs: pairs.length, triples: triples.length };
  }

  // ── grids, nested partitions and the refinement ladder (Figure 5) ────────
  function grid(rows, cols) {
    var edges = [], pos = [];
    for (var r = 0; r < rows; r++) for (var c = 0; c < cols; c++) {
      var v = r * cols + c;
      pos.push([c, r]);
      if (c + 1 < cols) edges.push([v, v + 1]);
      if (r + 1 < rows) edges.push([v, v + cols]);
    }
    return { n: rows * cols, edges: edges, pos: pos, rows: rows, cols: cols };
  }
  function adjacency(G) {
    var adj = []; for (var v = 0; v < G.n; v++) adj.push([]);
    G.edges.forEach(function (e) { adj[e[0]].push(e[1]); adj[e[1]].push(e[0]); });
    return adj;
  }
  // Breadth-first distances inside a vertex set.
  function bfs(adj, inside, from) {
    var d = {}; d[from] = 0; var queue = [from];
    for (var h = 0; h < queue.length; h++) {
      var u = queue[h];
      adj[u].forEach(function (w) { if (inside[w] && d[w] == null) { d[w] = d[u] + 1; queue.push(w); } });
    }
    return d;
  }
  // Split a connected block in two connected halves: a random vertex a, the vertex
  // b farthest from it, and a two-source breadth-first race (ties go to a).
  function splitBlock(adj, block, rng) {
    var inside = {}; block.forEach(function (v) { inside[v] = 1; });
    var a = block[Math.floor(rng() * block.length)], da = bfs(adj, inside, a);
    var b = block.reduce(function (best, v) { return da[v] > da[best] ? v : best; }, a);
    var owner = {}; owner[a] = 0; owner[b] = 1;
    var queue = [a, b];
    for (var h = 0; h < queue.length; h++) {
      var u = queue[h];
      adj[u].forEach(function (w) { if (inside[w] && owner[w] == null) { owner[w] = owner[u]; queue.push(w); } });
    }
    return [block.filter(function (v) { return owner[v] === 0; }), block.filter(function (v) { return owner[v] === 1; })];
  }
  // Level k (k = 1..n) has k blocks; each level splits the largest block of the
  // one before (ties broken at random), so every cover refines the previous one.
  function refineChain(G, seed) {
    var rng = Sh().mulberry32(seed), adj = adjacency(G);
    var all = []; for (var v = 0; v < G.n; v++) all.push(v);
    var levels = [[all]];
    while (levels[levels.length - 1].length < G.n) {
      var cur = levels[levels.length - 1], big0 = d3max(cur);
      var cands = cur.map(function (bl, i) { return i; }).filter(function (i) { return cur[i].length === big0; });
      var pick = cands[Math.floor(rng() * cands.length)];
      var halves = splitBlock(adj, cur[pick], rng);
      var next = cur.slice(0, pick).concat(halves, cur.slice(pick + 1));
      levels.push(next);
    }
    return levels;
  }
  function d3max(blocks) { return blocks.reduce(function (m, b) { return Math.max(m, b.length); }, 0); }
  function partitionCover(S, blocks) { return blocks.map(function (bl) { return Sh().openStar(S, bl); }); }

  // H^1 of the whole graph, of each piece, and of the Cech complex, for every level.
  function ladder(S, chain) {
    var total = cellularH1(S);
    return chain.map(function (blocks) {
      var cover = partitionCover(S, blocks), C = cechExact(S, cover);
      var hidden = cover.map(function (U) { return pieceH1(S, U); });
      return { blocks: blocks, hidden: hidden, hiddenSum: hidden.reduce(function (a, b) { return a + b; }, 0),
        seen: C.h1, total: total, c0: C.c0, c1: C.c1, c2: C.c2 };
    });
  }

  // ── holonomy of random orthogonal sheaves on the hexagon (Figure 2) ──────
  // Integer matrices as BigInt: product, transpose and a fraction-free determinant.
  function bmul(A, B) {
    return A.map(function (r) { return B[0].map(function (_, j) { var s = 0n; for (var k = 0; k < B.length; k++) s += r[k] * B[k][j]; return s; }); });
  }
  function bT(A) { return A[0].map(function (_, j) { return A.map(function (r) { return r[j]; }); }); }
  function bdet(M0) {
    var M = M0.map(function (r) { return r.slice(); }), n = M.length, prev = 1n, sign = 1n;
    if (!n) return 1n;
    for (var c = 0; c < n; c++) {
      var p = -1;
      for (var r = c; r < n; r++) if (M[r][c] !== 0n) { p = r; break; }
      if (p < 0) return 0n;
      if (p !== c) { var t = M[p]; M[p] = M[c]; M[c] = t; sign = -sign; }
      for (r = c + 1; r < n; r++) {
        for (var k = c + 1; k < n; k++) M[r][k] = (M[c][c] * M[r][k] - M[r][c] * M[c][k]) / prev;
        M[r][c] = 0n;
      }
      prev = M[c][c];
    }
    return sign * prev;
  }
  // Rank of a BigInt matrix by fraction-free elimination. A column with no
  // pivot is skipped; each update is a 2 x 2 minor divided exactly by the
  // previous pivot, as in Bareiss.
  function brank(M0) {
    var M = M0.map(function (r) { return r.slice(); }), n = M.length, m = n ? M[0].length : 0, prev = 1n, row = 0;
    for (var c = 0; c < m && row < n; c++) {
      var p = -1;
      for (var r = row; r < n; r++) if (M[r][c] !== 0n) { p = r; break; }
      if (p < 0) continue;
      var t = M[p]; M[p] = M[row]; M[row] = t;
      for (r = row + 1; r < n; r++) {
        for (var k = c + 1; k < m; k++) M[r][k] = (M[row][c] * M[r][k] - M[r][c] * M[row][k]) / prev;
        M[r][c] = 0n;
      }
      prev = M[row][c]; row++;
    }
    return row;
  }
  function badj(P) {
    var n = P.length;
    return P.map(function (_, i) { return P.map(function (__, j) {
      // adj(P)[i][j] = (-1)^(i+j) det of P without row j and column i.
      var minor = P.filter(function (r, a) { return a !== j; }).map(function (r) { return r.filter(function (x, b) { return b !== i; }); });
      var m = bdet(minor);
      return (i + j) % 2 ? -m : m;
    }); });
  }
  // Cayley transform (I - A)(I + A)^-1 of a random skew-symmetric integer A with
  // entries in -SKEW..SKEW: an exactly rational rotation, kept as an integer
  // matrix over the integer det(I + A) > 0. With `reflect`, the first row is
  // negated half the time, which makes the determinant -1.
  var SKEW = 20;
  function randomOrthogonal(d, rng, reflect) {
    var A = [];
    for (var i = 0; i < d; i++) { A.push(new Array(d).fill(0)); }
    for (i = 0; i < d; i++) for (var j = i + 1; j < d; j++) { var v = Math.floor(rng() * (2 * SKEW + 1)) - SKEW; A[i][j] = v; A[j][i] = -v; }
    var P = A.map(function (r, a) { return r.map(function (x, b) { return BigInt((a === b ? 1 : 0) + x); }); });
    var N = A.map(function (r, a) { return r.map(function (x, b) { return BigInt((a === b ? 1 : 0) - x); }); });
    var num = bmul(N, badj(P)), den = bdet(P), det = 1;
    if (reflect && rng() < 0.5) { num[0] = num[0].map(function (x) { return -x; }); det = -1; }
    return { num: num, den: den, det: det };
  }
  // A sheaf of R^d on the hexagon with a random orthogonal map at each end of
  // each edge. Going round, x_v = F_v^T F_u x_u on each edge, and the holonomy is
  // the product. On a cycle with invertible maps, H^0 = ker(I - Hol) and
  // H^1 = coker(I - Hol), so both have dimension d - rank(I - Hol), computed
  // exactly as d - rank(den I - num).
  function holonomySample(d, fam, rng) {
    var reflect = fam === 'orthogonal', det = 1, maps = [];
    var H = [], den = 1n;
    for (var i = 0; i < d; i++) { H.push([]); for (var j = 0; j < d; j++) H[i].push(i === j ? 1n : 0n); }
    for (var e = 0; e < 6; e++) {
      var Fu = randomOrthogonal(d, rng, reflect), Fv = randomOrthogonal(d, rng, reflect);
      maps.push([Fu, Fv]);
      H = bmul(bmul(bT(Fv.num), Fu.num), H);
      den *= Fu.den * Fv.den;
      det *= Fu.det * Fv.det;
    }
    var IH = H.map(function (r, a) { return r.map(function (x, b) { return (a === b ? den : 0n) - x; }); });
    var dn = Number(den);
    return { d: d, hol: H.map(function (r) { return r.map(function (x) { return Number(x) / dn; }); }),
      maps: maps, det: det, h1: d - brank(IH) };
  }

  // The page's samples: n sheaves of R^d from one seed per (family, batch, d).
  function holonomyBatch(fam, batch, d, n) {
    var rng = Sh().mulberry32(1009 * (batch + 1) + 31 * d + (fam === 'rotation' ? 0 : 7)), out = [];
    for (var i = 0; i < n; i++) out.push(holonomySample(d, fam, rng));
    return out;
  }

  // Eigenvalues of a small real matrix: characteristic polynomial by
  // Faddeev-LeVerrier, roots by Durand-Kerner. Display only; dimensions come
  // from exact ranks.
  function eigenvalues(A) {
    var n = A.length, c = new Array(n + 1).fill(0), M = A.map(function (r) { return r.map(function () { return 0; }); });
    c[n] = 1;
    for (var k = 1; k <= n; k++) {
      var AM = A.map(function (r, i) { return r.map(function (_, j) { var s = 0; for (var t = 0; t < n; t++) s += A[i][t] * M[t][j]; return s; }); });
      M = AM.map(function (r, i) { return r.map(function (v, j) { return v + (i === j ? c[n - k + 1] : 0); }); });
      var AM2 = A.map(function (r, i) { var s = 0; for (var t = 0; t < n; t++) s += A[i][t] * M[t][i]; return s; });
      c[n - k] = -AM2.reduce(function (a, b) { return a + b; }, 0) / k;
    }
    // Monic polynomial with coefficients c[0..n] (c[k] multiplies z^k).
    var z = [];
    for (var i = 0; i < n; i++) z.push([0.9 * Math.cos(0.4 + 2 * Math.PI * i / n), 0.9 * Math.sin(0.4 + 2 * Math.PI * i / n)]);
    function mul(a, b) { return [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]]; }
    function div(a, b) { var m = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / m, (a[1] * b[0] - a[0] * b[1]) / m]; }
    for (var it = 0; it < 800; it++) {
      var moved = 0;
      for (i = 0; i < n; i++) {
        var p = [1, 0];
        for (k = n - 1; k >= 0; k--) { p = mul(p, z[i]); p[0] += c[k]; }
        var den = [1, 0];
        for (var j2 = 0; j2 < n; j2++) if (j2 !== i) den = mul(den, [z[i][0] - z[j2][0], z[i][1] - z[j2][1]]);
        if (den[0] === 0 && den[1] === 0) den = [1e-12, 0];
        var step = div(p, den);
        z[i] = [z[i][0] - step[0], z[i][1] - step[1]];
        moved = Math.max(moved, Math.hypot(step[0], step[1]));
      }
      if (moved < 1e-14) break;
    }
    return z;
  }

  // ── the obstruction cocycle of a cover (Figure 4) ────────────────────────
  // Least-squares solution of A y = r with A given as rows over `cols` unknowns:
  // the minimum-norm minimiser, from the eigendecomposition of A^T A.
  function lsq(rows, cols, rhs) {
    var S = Sh(), G = [], y = new Float64Array(cols), Atr = new Float64Array(cols);
    for (var i = 0; i < cols; i++) G.push(new Float64Array(cols));
    rows.forEach(function (row, r) {
      for (var a = 0; a < cols; a++) {
        if (!row[a]) continue;
        Atr[a] += row[a] * rhs[r];
        for (var b = 0; b < cols; b++) G[a][b] += row[a] * row[b];
      }
    });
    if (!cols) return y;
    var e = S.symEig(G), top = Math.max(1, e.values[cols - 1]);
    e.values.forEach(function (l, k) {
      if (l < 1e-10 * top) return;
      var c = S.dot(e.vectors[k], Atr) / l;
      for (var i = 0; i < cols; i++) y[i] += c * e.vectors[k][i];
    });
    return y;
  }
  // On piece U solve y_e - F_{w,e} y_w = beta for every edge e of U and endpoint
  // w in U, where beta = b_e at the tail u and 0 at the head v. When b = delta x,
  // y = (x, F_v x_v) solves it, so these are local potentials for b; two of them
  // differ by a section over U. The cocycle on U_ij is y^j - y^i restricted.
  function localPotentials(S0, cover, b) {
    var S = Sh(), C = S.cech(S0, cover);
    var ys = C.pieces.map(function (p) {
      var sec = p.sec, rows = [], rhs = [];
      p.set.edges.forEach(function (k) {
        var e = S0.edges[k];
        [[e.u, e.Fu, true], [e.v, e.Fv, false]].forEach(function (end) {
          if (sec.at['v' + end[0]] == null) return;
          for (var a = 0; a < e.de; a++) {
            var row = new Float64Array(sec.n);
            row[sec.at['e' + k] + a] = 1;
            for (var c = 0; c < S0.dims[end[0]]; c++) row[sec.at['v' + end[0]] + c] -= end[1][a][c];
            rows.push(row); rhs.push(end[2] ? b[S0.offE[k] + a] : 0);
          }
        });
      });
      var y = lsq(rows, sec.n, rhs);
      var res = rows.reduce(function (m, row, r) { return Math.max(m, Math.abs(S.dot(row, y) - rhs[r])); }, 0);
      return { y: y, exact: res < 1e-9 };
    });
    function restrictVals(pi, sec) {
      var from = C.pieces[pi].sec, out = new Float64Array(sec.n);
      sec.cells.forEach(function (c) { for (var a = 0; a < c.dim; a++) out[c.off + a] = ys[pi].y[from.at[c.kind + c.i] + a]; });
      return out;
    }
    // Cocycle in each overlap's orthonormal basis.
    var coc = [];
    C.pairs.forEach(function (p) {
      var diff = restrictVals(p.idx[1], p.sec), di = restrictVals(p.idx[0], p.sec);
      for (var t = 0; t < diff.length; t++) diff[t] -= di[t];
      p.sec.basis.forEach(function (bv) { coc.push(S.dot(bv, diff)); });
    });
    var s = lsq(C.d0, C.c0, coc);
    var resid = coc.map(function (v, r) { return v - S.dot(C.d0[r], s); });
    // Shifted potentials: y^i minus the section s_i, in cell coordinates.
    var shifted = ys.map(function (Y, pi) {
      var out = Float64Array.from(Y.y);
      C.pieces[pi].sec.basis.forEach(function (bv, k) {
        var c = s[C.o0[pi] + k];
        for (var t = 0; t < out.length; t++) out[t] -= c * bv[t];
      });
      return out;
    });
    var norm = function (v) { return Math.sqrt(v.reduce(function (a, x) { return a + x * x; }, 0)); };
    return { C: C, ys: ys.map(function (Y) { return Y.y; }), exact: ys.every(function (Y) { return Y.exact; }),
      shifted: shifted, cocycle: coc, coboundary: s, residual: resid,
      cocycleNorm: norm(coc), residualNorm: norm(resid) };
  }

  // Walking once round the hexagon through the arcs of a cover in order, the
  // potential jumps by y^next - y^prev at the first vertex of each next arc.
  // Returns the jumps for the raw (`ys`) or shifted potentials.
  function walkJumps(F, arcs, which) {
    var vals = which === 'shifted' ? F.shifted : F.ys, m = arcs.length, out = [];
    for (var i = 0; i < m; i++) {
      var j = (i + 1) % m, v = arcs[j][0], Pj = F.C.pieces[j].sec, Pi = F.C.pieces[i].sec;
      out.push(vals[j][Pj.at['v' + v]] - vals[i][Pi.at['v' + v]]);
    }
    return out;
  }

  // ── checks ───────────────────────────────────────────────────────────────
  var HEX_COVERS = {
    three: [[0, 1, 2], [2, 3, 4], [4, 5, 0]],
    two: [[0, 1, 2, 3], [3, 4, 5, 0]],
    four: [[0, 1], [1, 2, 3], [3, 4], [4, 5, 0]],
    wide: [[0, 1, 2, 3], [2, 3, 4, 5], [4, 5, 0, 1]],
    one: [[0, 1, 2, 3, 4, 5]]
  };
  function hexSheaf(twist) { return Sh().signedGraph(6, [0, 1, 2, 3, 4, 5].map(function (k) { return [k, (k + 1) % 6, twist && k === 2 ? -1 : 1]; })); }
  function gridSheaf(G, kind, seed) {
    var rng = Sh().mulberry32(seed || 1);
    return Sh().signedGraph(G.n, G.edges.map(function (e, k) {
      var s = kind === 'twist' ? (k === TWIST_EDGE ? -1 : 1) : kind === 'random' ? (rng() < 0.5 ? -1 : 1) : 1;
      return [e[0], e[1], s];
    }));
  }
  // In the 4 x 4 grid, edge 9 joins the second-row vertices 5 and 6.
  var TWIST_EDGE = 9;

  function runChecks() {
    var out = [], S = Sh();
    function check(name, ok, detail) { out.push({ name: name, ok: !!ok, detail: detail || '' }); }

    check('exact rank: [[1,2],[2,4]] has rank 1, [[1,2],[3,4]] rank 2', rankQ([[1, 2], [2, 4]]) === 1 && rankQ([[1, 2], [3, 4]]) === 2);
    // Fraction-free rank against rational elimination on 300 random low-rank integer matrices.
    var rr = S.mulberry32(9), okB = true;
    for (var tr = 0; tr < 300; tr++) {
      var nr = 1 + Math.floor(rr() * 6), nc = 1 + Math.floor(rr() * 6), kk = Math.floor(rr() * 4);
      var U0 = [], V0 = [];
      for (var i0 = 0; i0 < nr; i0++) { U0.push([]); for (var j0 = 0; j0 < kk; j0++) U0[i0].push(BigInt(Math.floor(rr() * 7) - 3)); }
      for (i0 = 0; i0 < kk; i0++) { V0.push([]); for (j0 = 0; j0 < nc; j0++) V0[i0].push(BigInt(Math.floor(rr() * 7) - 3)); }
      var Mx = kk ? bmul(U0, V0) : U0.map(function () { return new Array(nc).fill(0n); });
      if (brank(Mx) !== rankQ(Mx.map(function (r) { return r.map(function (x) { return q(x); }); }), nc)) okB = false;
    }
    check('fraction-free rank equals rational rank on 300 random integer matrices of rank 0 to 3', okB);

    // Exact Cech of the five hexagon covers matches the float Cech the figure uses.
    var okC = true, detC = [];
    ['const', 'twist'].forEach(function (sk) {
      var Sx = hexSheaf(sk === 'twist');
      Object.keys(HEX_COVERS).forEach(function (ck) {
        var cov = HEX_COVERS[ck].map(function (vs) { return S.openStar(Sx, vs); });
        var E = cechExact(Sx, cov), F = S.cech(Sx, cov);
        if (E.h0 !== F.h0 || E.h1 !== F.h1 || E.c0 !== F.c0 || E.c1 !== F.c1 || E.c2 !== F.c2) { okC = false; detC.push(sk + ' ' + ck); }
      });
    });
    check('exact Cech dims of the five hexagon covers equal the figure\'s float ones, both sheaves', okC, detC.join(', '));

    // Figure 5: on the 4 x 4 grid, H^1 = Cech H^1 + sum of the pieces' H^1 at every
    // level, for 20 chains and three sheaves.
    var G = grid(4, 4), okL = true, nLevels = 0, leray = { const: [], twist: [], random: [] };
    var totals = {};
    for (var seed = 1; seed <= 20; seed++) {
      var chain = refineChain(G, seed);
      ['const', 'twist', 'random'].forEach(function (kind) {
        var Sx = gridSheaf(G, kind, 7), L = ladder(Sx, chain);
        totals[kind] = L[0].total;
        L.forEach(function (lv, i) {
          nLevels++;
          if (lv.seen + lv.hiddenSum !== lv.total) okL = false;
          if (i && lv.seen < L[i - 1].seen) okL = false;
        });
        leray[kind].push(L.findIndex(function (lv) { return lv.hiddenSum === 0; }) + 1);
      });
    }
    check('grid 4x4: H^1 = Cech H^1 + sum H^1(U_i) at every level, Cech H^1 never falls (20 chains x 3 sheaves)', okL, nLevels + ' levels');
    check('grid 4x4 H^1: constant 9, one -1 edge 8, random signs (seed 7) 8', totals.const === 9 && totals.twist === 8 && totals.random === 8,
      JSON.stringify(totals));
    var chain1 = refineChain(G, 1);
    var L1 = ladder(gridSheaf(G, 'const'), chain1);
    check('chain is nested: every block of level k+1 lies in a block of level k', chain1.every(function (lv, i) {
      if (!i) return true;
      return lv.every(function (bl) { return chain1[i - 1].some(function (B) { return bl.every(function (v) { return B.indexOf(v) >= 0; }); }); });
    }) && chain1.length === 16 && chain1[15].length === 16);
    check('one piece hides all 9 loops of the constant grid; singletons hide none', L1[0].hiddenSum === 9 && L1[0].seen === 0 && L1[15].hiddenSum === 0 && L1[15].seen === 9);

    // Partition covers have no triple overlaps (an edge lies in at most two stars).
    check('partition covers of the grid have no triple overlaps', chain1.every(function (bl) {
      return cechExact(gridSheaf(G, 'const'), partitionCover(gridSheaf(G, 'const'), bl)).c2 === 0;
    }));

    // Piece H^1 against the cellular H^1 of the induced subgraph.
    var Sg = gridSheaf(G, 'random', 7), okP = true;
    chain1.forEach(function (lv) {
      lv.forEach(function (bl) {
        var inB = {}; bl.forEach(function (v) { inB[v] = 1; });
        var idx = []; G.edges.forEach(function (e, k) { if (inB[e[0]] && inB[e[1]]) idx.push(k); });
        var sub = S.create({ dims: bl.map(function () { return 1; }), edges: idx.map(function (k) {
          var e = Sg.edges[k]; return { u: bl.indexOf(e.u), v: bl.indexOf(e.v), Fu: e.Fu, Fv: e.Fv };
        }) });
        if (pieceH1(Sg, S.openStar(Sg, bl)) !== cellularH1(sub)) okP = false;
      });
    });
    check('H^1 of an open star of a block = cellular H^1 of the block\'s induced subgraph', okP);

    // A block's H^1 is its number of independent loops, less one when some loop is odd
    // (an odd number of -1 edges): then the block has no section, and rank-nullity takes one off.
    var okT = true, sawQuiet = false;
    for (var sd5 = 1; sd5 <= 20; sd5++) {
      ['twist', 'random'].forEach(function (kind) {
        var Sx = gridSheaf(G, kind, 7);
        refineChain(G, sd5).forEach(function (lv) {
          lv.forEach(function (bl) {
            var inB = {}; bl.forEach(function (v) { inB[v] = 1; });
            var es = []; G.edges.forEach(function (e, k) { if (inB[e[0]] && inB[e[1]]) es.push(k); });
            var beta = es.length - bl.length + 1;
            // Sign propagation from the block's first vertex; a conflict is an odd loop.
            var sg = {}; sg[bl[0]] = 1; var queue = [bl[0]], odd = false;
            for (var h = 0; h < queue.length; h++) {
              es.forEach(function (k) {
                var e = Sx.edges[k], s0 = e.Fu[0][0], a = e.u, c = e.v;
                [[a, c], [c, a]].forEach(function (pr) {
                  if (pr[0] !== queue[h]) return;
                  var want = sg[pr[0]] * s0;
                  if (sg[pr[1]] == null) { sg[pr[1]] = want; queue.push(pr[1]); } else if (sg[pr[1]] !== want) odd = true;
                });
              });
            }
            var h1 = pieceH1(Sx, S.openStar(Sx, bl));
            if (h1 !== beta - (odd ? 1 : 0)) okT = false;
            if (beta === 1 && odd && h1 === 0) sawQuiet = true;
          });
        });
      });
    }
    check('grid blocks: H^1(U) = loops - 1 when a loop is odd, else loops; a one-loop odd block has H^1 = 0', okT && sawQuiet);
    // The page's default samples (batch 0, 40 per dimension).
    var rowsOK = [1, 2, 3, 4, 5, 6].every(function (d) {
      return holonomyBatch('rotation', 0, d, 40).filter(function (x) { return x.h1 === d % 2; }).length === 40;
    });
    check('Figure 2 default: all 40 rotation sheaves have dim H^1 = 1 for odd d and 0 for even d', rowsOK);

    // Figure 2: random rotation sheaves of R^d on the hexagon. For rotations dim H^1 = d mod 2
    // in every sample; for orthogonal maps dim H^1 >= 1 exactly when det Hol = (-1)^(d+1).
    var parityOK = true, orthOK = true, counts = {}, nSamp = 0;
    for (var sd = 1; sd <= 20; sd++) {
      for (var d = 1; d <= 6; d++) {
        var rng = S.mulberry32(1000 * sd + d);
        for (var t = 0; t < 4; t++) {
          var hs = holonomySample(d, 'rotation', rng), ho = holonomySample(d, 'orthogonal', rng);
          nSamp++;
          if (hs.h1 !== d % 2) parityOK = false;
          var want = ho.det === (d % 2 ? 1 : -1);
          if ((ho.h1 >= 1) !== want) orthOK = false;
          counts[ho.h1] = (counts[ho.h1] || 0) + 1;
        }
      }
    }
    check('random rotation sheaves on the hexagon: dim H^1 = d mod 2 in every sample (20 seeds x 6 dims x 4)', parityOK, nSamp + ' samples');
    check('random orthogonal sheaves: dim H^1 >= 1 exactly when det Hol = (-1)^(d+1)', orthOK, JSON.stringify(counts));
    var hsx = holonomySample(5, 'orthogonal', S.mulberry32(5)), okO = true;
    hsx.maps.forEach(function (m) { m.forEach(function (F) {
      var QTQ = bmul(bT(F.num), F.num);
      QTQ.forEach(function (r, i) { r.forEach(function (x, j) { if (x !== (i === j ? F.den * F.den : 0n)) okO = false; }); });
    }); });
    check('Cayley maps are exactly orthogonal (num^T num = den^2 I in integers)', okO);
    // The reduction H^1 = coker(I - Hol) against the full coboundary of the sheaf.
    var okRed = true;
    for (var dd = 1; dd <= 4; dd++) {
      var smp = holonomySample(dd, dd % 2 ? 'orthogonal' : 'rotation', S.mulberry32(77 + dd));
      var Sfull = S.create({ dims: [dd, dd, dd, dd, dd, dd], edges: smp.maps.map(function (m, k) {
        var fl = function (F) { return F.num.map(function (r) { return r.map(function (x) { return Number(x) / Number(F.den); }); }); };
        return { u: k, v: (k + 1) % 6, Fu: fl(m[0]), Fv: fl(m[1]) };
      }) });
      // Exact coboundary from the rational maps.
      var D = [];
      for (var k = 0; k < 6; k++) for (var a = 0; a < dd; a++) {
        var row = []; for (var c = 0; c < 6 * dd; c++) row.push(q(0));
        for (var bb = 0; bb < dd; bb++) {
          row[((k + 1) % 6) * dd + bb] = qa(row[((k + 1) % 6) * dd + bb], q(smp.maps[k][1].num[a][bb], smp.maps[k][1].den));
          row[k * dd + bb] = qs(row[k * dd + bb], q(smp.maps[k][0].num[a][bb], smp.maps[k][0].den));
        }
        D.push(row);
      }
      if (6 * dd - rankQ(D, 6 * dd) !== smp.h1 || S.cohomology(Sfull).h1 !== smp.h1) okRed = false;
    }
    check('d - rank(I - Hol) equals dim H^1 from the full 6d x 6d coboundary (exact and float), d = 1..4', okRed);
    var ev = eigenvalues([[0, -1, 0], [1, 0, 0], [0, 0, 1]]);
    check('eigenvalues of a quarter turn about an axis: i, -i, 1', ev.every(function (z) {
      return [[0, 1], [0, -1], [1, 0]].some(function (w) { return Math.hypot(z[0] - w[0], z[1] - w[1]) < 1e-9; });
    }));

    // Figure 4: local potentials are exact on arcs, the cocycle is a coboundary exactly
    // when b is explainable, and the residual is proportional to the loop total.
    var Sc = hexSheaf(false), St = hexSheaf(true), okF = true, ratios = {};
    ['three', 'two', 'four', 'wide'].forEach(function (ck) {
      var rs = [];
      [1, 2, 3, 4, 5].forEach(function (sd2) {
        var r2 = S.mulberry32(sd2), b = [0, 1, 2, 3, 4, 5].map(function () { return r2() * 2 - 1; });
        var tot = b.reduce(function (a2, x) { return a2 + x; }, 0);
        var Fc = localPotentials(Sc, HEX_COVERS[ck].map(function (vs) { return S.openStar(Sc, vs); }), b);
        var Ft = localPotentials(St, HEX_COVERS[ck].map(function (vs) { return S.openStar(St, vs); }), b);
        if (!Fc.exact || !Ft.exact || Ft.residualNorm > 1e-9) okF = false;
        rs.push(Fc.residualNorm / (Math.abs(tot) / Math.sqrt(6)));
        var bx = b.map(function (x) { return x - tot / 6; });
        if (localPotentials(Sc, HEX_COVERS[ck].map(function (vs) { return S.openStar(Sc, vs); }), bx).residualNorm > 1e-9) okF = false;
      });
      if (Math.max.apply(null, rs) - Math.min.apply(null, rs) > 1e-9) okF = false;
      ratios[ck] = +rs[0].toFixed(4);
    });
    var okW = true, wdet = [];
    ['three', 'two', 'four'].forEach(function (ck) {
      [11, 12, 13].forEach(function (sd3) {
        var r3 = S.mulberry32(sd3), b = [0, 1, 2, 3, 4, 5].map(function () { return r3() * 2 - 1; });
        var tot = b.reduce(function (a3, x) { return a3 + x; }, 0);
        var F = localPotentials(Sc, HEX_COVERS[ck].map(function (vs) { return S.openStar(Sc, vs); }), b);
        ['raw', 'shifted'].forEach(function (w) {
          var sum = walkJumps(F, HEX_COVERS[ck], w).reduce(function (a3, x) { return a3 + x; }, 0);
          if (Math.abs(Math.abs(sum) - Math.abs(tot)) > 1e-9) { okW = false; wdet.push(ck + ' ' + w + ' ' + sum.toFixed(4) + ' vs ' + tot.toFixed(4)); }
        });
      });
    });
    check('walking once round the arcs, the jumps add up to the loop total (up to sign), raw and shifted', okW, wdet.join('; '));
    var okE = true;
    ['three', 'two', 'four', 'wide'].forEach(function (ck) {
      var r4 = S.mulberry32(21), b = [0, 1, 2, 3, 4, 5].map(function () { return r4() * 2 - 1; });
      var tot = b.reduce(function (a4, x) { return a4 + x; }, 0);
      var F = localPotentials(Sc, HEX_COVERS[ck].map(function (vs) { return S.openStar(Sc, vs); }), b);
      walkJumps(F, HEX_COVERS[ck], 'shifted').forEach(function (j) { if (Math.abs(Math.abs(j) - Math.abs(tot) / HEX_COVERS[ck].length) > 1e-9) okE = false; });
    });
    check('after the least-squares shift the k jumps are equal, each the loop total over k (three, two, four, wide arcs)', okE);
    check('cocycle: exact local potentials; zero class for twisted or zero loop total; |residual| / (|sum b|/sqrt 6) fixed per cover', okF, JSON.stringify(ratios));
    return out;
  }

  var api = {
    rankQ: rankQ, nullQ: nullQ, cellularH1: cellularH1, cellularH0: cellularH0, pieceH1: pieceH1, pieceComplex: pieceComplex,
    cechExact: cechExact, grid: grid, refineChain: refineChain, partitionCover: partitionCover, ladder: ladder,
    gridSheaf: gridSheaf, hexSheaf: hexSheaf, HEX_COVERS: HEX_COVERS, TWIST_EDGE: TWIST_EDGE,
    holonomySample: holonomySample, holonomyBatch: holonomyBatch, walkJumps: walkJumps, eigenvalues: eigenvalues, localPotentials: localPotentials, runChecks: runChecks
  };
  if (typeof module === 'object' && module.exports) module.exports = api;
  global.SH02 = api;
})(this);
