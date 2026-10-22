// 01-roots.js: exact linear algebra behind the new figures of Part 1.
// Attaches EA01. Builds matrix Lie algebras as exact nullspaces (sl_n, gl_n,
// so(n) and sp(2n) for the antidiagonal forms, Der(O) on the imaginary
// octonions), writes ad(x) in their bases, finds roots as the integer pairs
// (a, b) where ad(H1) - a and ad(H2) - b share a kernel, and computes the
// Killing form tr(ad x ad y). Everything that is counted or compared is done
// in BigInt rationals or in integers checked to be safe. No DOM access.
(function (root) {
  'use strict';

  // ---------- BigInt rationals: [num, den], den > 0, reduced ----------
  function gcd(a, b) { if (a < 0n) a = -a; if (b < 0n) b = -b; while (b) { var t = a % b; a = b; b = t; } return a; }
  function q(n, d) {
    n = BigInt(n); d = d === undefined ? 1n : BigInt(d);
    if (d < 0n) { n = -n; d = -d; }
    var g = gcd(n, d); if (g > 1n) { n /= g; d /= g; }
    return [n, d];
  }
  var Q0 = [0n, 1n], Q1 = [1n, 1n];
  function qadd(a, b) { return q(a[0] * b[1] + b[0] * a[1], a[1] * b[1]); }
  function qsub(a, b) { return q(a[0] * b[1] - b[0] * a[1], a[1] * b[1]); }
  function qmul(a, b) { return q(a[0] * b[0], a[1] * b[1]); }
  function qdiv(a, b) { return q(a[0] * b[1], a[1] * b[0]); }
  function qz(a) { return a[0] === 0n; }
  function qstr(a) { return a[1] === 1n ? String(a[0]) : a[0] + '/' + a[1]; }
  function qnum(a) { return Number(a[0]) / Number(a[1]); }

  // Reduced row echelon form in place; returns pivot columns.
  function rref(M, ncols) {
    var piv = [], r = 0;
    for (var c = 0; c < ncols && r < M.length; c++) {
      var p = -1;
      for (var i = r; i < M.length; i++) if (!qz(M[i][c])) { p = i; break; }
      if (p < 0) continue;
      var t = M[p]; M[p] = M[r]; M[r] = t;
      var inv = qdiv(Q1, M[r][c]);
      for (var k = c; k < ncols; k++) M[r][k] = qmul(M[r][k], inv);
      for (var i2 = 0; i2 < M.length; i2++) {
        if (i2 === r || qz(M[i2][c])) continue;
        var f = M[i2][c];
        for (var k2 = c; k2 < ncols; k2++) M[i2][k2] = qsub(M[i2][k2], qmul(f, M[r][k2]));
      }
      piv.push(c); r++;
    }
    return piv;
  }
  function copyQ(rows) { return rows.map(function (r) { return r.map(function (x) { return Array.isArray(x) ? x : q(x); }); }); }
  function rank(rows, ncols) { return rows.length ? rref(copyQ(rows), ncols).length : 0; }
  // Basis of {v : rows v = 0}. Each basis vector is 1 at its own free column
  // and 0 at the other free columns, so coordinates are read off there.
  function nullspace(rows, ncols) {
    var M = copyQ(rows), piv = rref(M, ncols), isPiv = {};
    piv.forEach(function (c) { isPiv[c] = true; });
    var free = [], basis = [];
    for (var c = 0; c < ncols; c++) if (!isPiv[c]) free.push(c);
    free.forEach(function (f) {
      var v = []; for (var k = 0; k < ncols; k++) v.push(Q0);
      v[f] = Q1;
      piv.forEach(function (pc, i) { v[pc] = qsub(Q0, M[i][f]); });
      basis.push(v);
    });
    return { basis: basis, free: free };
  }

  // ---------- integer n x n matrices (Numbers, checked safe) ----------
  function zeros(n) { var M = []; for (var i = 0; i < n; i++) { M.push([]); for (var j = 0; j < n; j++) M[i].push(0); } return M; }
  function mmul(A, B) {
    var n = A.length, C = zeros(n);
    for (var i = 0; i < n; i++) for (var k = 0; k < n; k++) { var a = A[i][k]; if (a) for (var j = 0; j < n; j++) C[i][j] += a * B[k][j]; }
    return C;
  }
  function comm(A, B) { var P = mmul(A, B), R = mmul(B, A); return P.map(function (r, i) { return r.map(function (v, j) { return v - R[i][j]; }); }); }
  function tr(A) { var s = 0; for (var i = 0; i < A.length; i++) s += A[i][i]; return s; }
  function trProd(A, B) { var s = 0, n = A.length; for (var i = 0; i < n; i++) for (var k = 0; k < n; k++) s += A[i][k] * B[k][i]; return s; }
  function flat(M) { var v = []; M.forEach(function (r) { r.forEach(function (x) { v.push(x); }); }); return v; }
  function unflat(v, n) { var M = zeros(n); for (var i = 0; i < n; i++) for (var j = 0; j < n; j++) M[i][j] = v[i * n + j]; return M; }
  function allSafe(M) { return M.every(function (r) { return r.every(function (x) { return Number.isSafeInteger(x); }); }); }

  // ---------- algebras as nullspaces of linear conditions on n x n matrices ----------
  // conds(n) returns rows over the n^2 entries (row-major). The basis is the
  // exact nullspace; every basis matrix here turns out to be integral.
  function fromConditions(name, n, rows, cartan, opts) {
    var ns = nullspace(rows, n * n);
    var basis = ns.basis.map(function (v) {
      return unflat(v.map(function (x) {
        if (x[1] !== 1n) throw new Error(name + ': non-integral basis entry ' + qstr(x));
        return Number(x[0]);
      }), n);
    });
    var free = ns.free;
    var alg = {
      name: name, n: n, dim: basis.length, basis: basis, free: free, cartan: cartan,
      compact: !!(opts && opts.compact), note: opts && opts.note,
      // coordinates of an element of the algebra in the basis above
      coords: function (M) { return free.map(function (f) { return M[Math.floor(f / n)][f % n]; }); },
      fromCoords: function (c) {
        var M = zeros(n);
        c.forEach(function (x, k) { if (x) basis[k].forEach(function (r, i) { r.forEach(function (y, j) { M[i][j] += x * y; }); }); });
        return M;
      }
    };
    alg.contains = function (M) {
      var back = alg.fromCoords(alg.coords(M));
      return back.every(function (r, i) { return r.every(function (x, j) { return x === M[i][j]; }); });
    };
    return alg;
  }
  function unit(n, i, j) { var M = zeros(n); M[i][j] = 1; return M; }
  function diag(d) { var M = zeros(d.length); d.forEach(function (x, i) { M[i][i] = x; }); return M; }

  // X^T B + B X = 0 for a fixed form B (n x n integer matrix)
  function formRows(n, B) {
    var rows = [];
    for (var i = 0; i < n; i++) for (var j = 0; j < n; j++) {
      var row = new Array(n * n).fill(0);
      // (X^T B)_{ij} = sum_k X_{ki} B_{kj};  (B X)_{ij} = sum_k B_{ik} X_{kj}
      for (var k = 0; k < n; k++) { row[k * n + i] += B[k][j]; row[k * n + j] += B[i][k]; }
      if (row.some(function (x) { return x; })) rows.push(row);
    }
    return rows;
  }
  function antidiag(n, signs) { var B = zeros(n); for (var i = 0; i < n; i++) B[i][n - 1 - i] = signs ? signs[i] : 1; return B; }
  function cartanDiag(n, m) {
    // H_k = E_kk - E_{n-1-k, n-1-k}, k < m
    var H = [];
    for (var k = 0; k < m; k++) { var d = new Array(n).fill(0); d[k] = 1; d[n - 1 - k] = -1; H.push(diag(d)); }
    return H;
  }

  function sl(n) {
    var row = new Array(n * n).fill(0); for (var i = 0; i < n; i++) row[i * n + i] = 1;
    var H = []; for (var k = 0; k < n - 1; k++) { var d = new Array(n).fill(0); d[k] = 1; d[k + 1] = -1; H.push(diag(d)); }
    return fromConditions('sl' + n, n, [row], H);
  }
  function gl(n) { return fromConditions('gl' + n, n, [], []); }
  function so(n) { return fromConditions('so' + n, n, formRows(n, antidiag(n)), cartanDiag(n, Math.floor(n / 2))); }
  function sp(n2) {
    var m = n2 / 2, signs = []; for (var i = 0; i < n2; i++) signs.push(i < m ? 1 : -1);
    return fromConditions('sp' + n2, n2, formRows(n2, antidiag(n2, signs)), cartanDiag(n2, m));
  }

  // Octonions: imaginary units e1..e7, e_a e_b = e_c on the seven triples
  // (i, i+1, i+3) mod 7 and their cyclic shifts (Baez; same table as Part 6).
  var TRIPLES = [];
  for (var t = 1; t <= 7; t++) TRIPLES.push([t, (t % 7) + 1, ((t + 2) % 7) + 1]);
  // returns [sign, k] with e_a e_b = sign e_k (k = 0 is the real unit)
  function omul(a, b) {
    if (a === b) return [-1, 0];
    for (var i = 0; i < 7; i++) {
      var T = TRIPLES[i];
      for (var r = 0; r < 3; r++) {
        var x = T[r], y = T[(r + 1) % 3], z = T[(r + 2) % 3];
        if (a === x && b === y) return [1, z];
        if (a === y && b === x) return [-1, z];
      }
    }
    throw new Error('omul ' + a + ',' + b);
  }
  // Der(O): 7 x 7 matrices D on the imaginary units (D e_j = sum_i D_ij e_i)
  // with D(e_a e_b) = D(e_a) e_b + e_a D(e_b) for all a, b. Index (i, j) -> (i-1)*7 + (j-1).
  function derRows() {
    var rows = [];
    function u(i, j) { return (i - 1) * 7 + (j - 1); }
    for (var a = 1; a <= 7; a++) for (var b = 1; b <= 7; b++) {
      // one equation per output component m = 0..7
      var eq = []; for (var m = 0; m < 8; m++) eq.push(new Array(49).fill(0));
      var ab = omul(a, b);
      if (ab[1] !== 0) for (var i = 1; i <= 7; i++) eq[i][u(i, ab[1])] += ab[0];      // D(e_a e_b)
      for (var i2 = 1; i2 <= 7; i2++) {
        var p = omul(i2, b); eq[p[1]][u(i2, a)] -= p[0];                              // - D(e_a) e_b
        var p2 = omul(a, i2); eq[p2[1]][u(i2, b)] -= p2[0];                           // - e_a D(e_b)
      }
      eq.forEach(function (r) { if (r.some(function (x) { return x; })) rows.push(r); });
    }
    return rows;
  }
  function rot(a, b) { var M = zeros(7); M[b - 1][a - 1] = 1; M[a - 1][b - 1] = -1; return M; }  // e_a -> e_b, e_b -> -e_a
  // Multiplication by e7 turns the planes (e4, e5), (e1, e3), (e2, e6). The
  // derivations inside the span of those three rotations form the Cartan.
  var G2_PLANES = [[4, 5], [1, 3], [2, 6]];
  function derO() {
    var rows = derRows();
    var R = G2_PLANES.map(function (p) { return rot(p[0], p[1]); });
    // c1 R1 + c2 R2 + c3 R3 is a derivation: rows . flat(sum) = 0
    var sys = rows.map(function (row) { return R.map(function (Rk) { var f = flat(Rk), s = 0; for (var k = 0; k < 49; k++) s += row[k] * f[k]; return s; }); });
    var ns = nullspace(sys, 3);
    var H = ns.basis.map(function (v) {
      var M = zeros(7);
      v.forEach(function (c, k) { if (c[1] !== 1n) throw new Error('Der(O) Cartan not integral'); var x = Number(c[0]); R[k].forEach(function (r, i) { r.forEach(function (y, j) { M[i][j] += x * y; }); }); });
      return M;
    });
    var alg = fromConditions('der(O)', 7, rows, H, { compact: true });
    alg.cartanCoeffs = ns.basis.map(function (v) { return v.map(qstr); });
    return alg;
  }

  // ---------- adjoint, Killing form ----------
  function ad(alg, X) {
    var d = alg.dim, A = [];
    for (var r = 0; r < d; r++) A.push(new Array(d).fill(0));
    for (var c = 0; c < d; c++) {
      var v = alg.coords(comm(X, alg.basis[c]));
      for (var r2 = 0; r2 < d; r2++) A[r2][c] = v[r2];
    }
    return A;
  }
  function killing(alg, X, Y) { return trProd(ad(alg, X), ad(alg, Y)); }

  // Joint eigenvalues of ad(H1), ad(H2). For a split algebra (real diagonal
  // Cartan) the kernel of [ad H1 - a; ad H2 - b] is the root space of (a, b).
  // For the compact Der(O), ad(H) is a rotation with eigenvalues +-i k, so
  // the pair {(a, b), (-a, -b)} is detected together on a real plane: the
  // kernel of [ad1^2 + a^2; ad2^2 + b^2; ad1 ad2 + ab], half to each sign.
  function rootScan(alg, range) {
    range = range || 4;
    var A1 = ad(alg, alg.cartan[0]), A2 = ad(alg, alg.cartan[1]), d = alg.dim;
    var S11 = mmulR(A1, A1), S22 = mmulR(A2, A2), S12 = mmulR(A1, A2);
    var K = [[trProd(A1, A1), trProd(A1, A2)], [trProd(A2, A1), trProd(A2, A2)]];
    var cells = [];
    for (var a = -range; a <= range; a++) for (var b = -range; b <= range; b++) {
      var rows = [], nul;
      if (!alg.compact) {
        for (var i = 0; i < d; i++) rows.push(A1[i].map(function (x, j) { return x - (i === j ? a : 0); }));
        for (var i2 = 0; i2 < d; i2++) rows.push(A2[i2].map(function (x, j) { return x - (i2 === j ? b : 0); }));
        nul = d - rank(rows, d);
      } else {
        if (a === 0 && b === 0) {
          for (var i3 = 0; i3 < d; i3++) { rows.push(A1[i3]); rows.push(A2[i3]); }
          nul = d - rank(rows, d);
        } else {
          for (var i4 = 0; i4 < d; i4++) {
            rows.push(S11[i4].map(function (x, j) { return x + (i4 === j ? a * a : 0); }));
            rows.push(S22[i4].map(function (x, j) { return x + (i4 === j ? b * b : 0); }));
            rows.push(S12[i4].map(function (x, j) { return x + (i4 === j ? a * b : 0); }));
          }
          nul = (d - rank(rows, d)) / 2;
        }
      }
      cells.push({ a: a, b: b, mult: nul });
    }
    var roots = cells.filter(function (c) { return c.mult > 0 && (c.a || c.b); });
    var zero = cells.filter(function (c) { return !c.a && !c.b; })[0].mult;
    // Inner product on roots: (alpha, beta) = alpha^T M beta with M = (s K)^-1,
    // s = -1 for the compact form (eigenvalues i a, Killing form negative).
    var s = alg.compact ? -1 : 1;
    var k11 = q(s * K[0][0]), k12 = q(s * K[0][1]), k22 = q(s * K[1][1]);
    var det = qsub(qmul(k11, k22), qmul(k12, k12));
    var M = [[qdiv(k22, det), qdiv(qsub(Q0, k12), det)], [qdiv(qsub(Q0, k12), det), qdiv(k11, det)]];
    function ip(x, y) {
      var X = [q(x.a), q(x.b)], Y = [q(y.a), q(y.b)], acc = Q0;
      for (var i = 0; i < 2; i++) for (var j = 0; j < 2; j++) acc = qadd(acc, qmul(qmul(X[i], M[i][j]), Y[j]));
      return acc;
    }
    roots.forEach(function (r) { r.len2 = ip(r, r); });
    // Euclidean embedding for drawing: Cholesky of M (floats, display only)
    var m11 = qnum(M[0][0]), m12 = qnum(M[0][1]), m22 = qnum(M[1][1]);
    var l11 = Math.sqrt(m11), l21 = m12 / l11, l22 = Math.sqrt(m22 - l21 * l21);
    roots.forEach(function (r) { r.x = l11 * r.a + l21 * r.b; r.y = l22 * r.b; });
    var lens = {};
    roots.forEach(function (r) { lens[qstr(r.len2)] = (lens[qstr(r.len2)] || 0) + 1; });
    // angles between distinct, non-opposite roots: cos^2 exact, degrees for display
    var angles = {};
    roots.forEach(function (x) { roots.forEach(function (y) {
      if (x === y) return;
      var c = qnum(ip(x, y)) / Math.sqrt(qnum(x.len2) * qnum(y.len2));
      angles[Math.round(Math.acos(Math.max(-1, Math.min(1, c))) * 180 / Math.PI)] = true;
    }); });
    return { cells: cells, roots: roots, zero: zero, K: K, lens: lens, ip: ip, range: range,
      angles: Object.keys(angles).map(Number).sort(function (x, y) { return x - y; }) };
  }
  function mmulR(A, B) {
    var n = A.length, C = [];
    for (var i = 0; i < n; i++) { C.push(new Array(n).fill(0)); for (var k = 0; k < n; k++) { var x = A[i][k]; if (x) for (var j = 0; j < n; j++) C[i][j] += x * B[k][j]; } }
    return C;
  }

  // ---------- Killing form against the trace form on random elements ----------
  function rng(seed) {
    return function () {
      seed |= 0; seed = seed + 0x6D2B79F5 | 0;
      var t = Math.imul(seed ^ seed >>> 15, 1 | seed);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function randomElement(alg, R) { return alg.fromCoords(alg.basis.map(function () { return Math.floor(R() * 5) - 2; })); }
  // pairs of random elements (coefficients in -2..2), seeded
  function formPairs(alg, count, seed) {
    var R = rng(seed || 1), out = [];
    var ads = null;
    for (var k = 0; k < count; k++) {
      var X = randomElement(alg, R), Y = randomElement(alg, R);
      var aX = ad(alg, X), aY = ad(alg, Y);
      var kap = trProd(aX, aY), t = trProd(X, Y);
      out.push({ k: kap, t: t, trX: tr(X), trY: tr(Y), safe: Number.isSafeInteger(kap) && allSafe(aX) && allSafe(aY) });
    }
    return out;
  }
  // The ratio kappa / tr(XY) if every pair agrees exactly, else null.
  function slope(pairs) {
    var c = null;
    for (var i = 0; i < pairs.length; i++) {
      var p = pairs[i];
      if (p.t === 0) { if (p.k !== 0) return null; continue; }
      if (c === null) c = p.k / p.t;
      if (p.k !== c * p.t) return null;
    }
    return c;
  }
  // determinant of the Killing form on the whole algebra, exact (as a rational string)
  function killingDetIsZero(alg) {
    var ads = alg.basis.map(function (B) { return ad(alg, B); });
    var G = ads.map(function (A) { return ads.map(function (B2) { return trProd(A, B2); }); });
    return rank(G, alg.dim) < alg.dim;
  }

  var BUILD = { sl: sl, gl: gl, so: so, sp: sp };
  var cache = {};
  function algebra(key) {
    if (cache[key]) return cache[key];
    var m = /^(sl|gl|so|sp)(\d+)$/.exec(key), A;
    if (key === 'g2') A = derO();
    else if (m) A = BUILD[m[1]](+m[2]);
    else throw new Error('unknown algebra ' + key);
    return (cache[key] = A);
  }

  function runChecks() {
    var out = [];
    function check(name, ok, detail) { out.push({ name: name, ok: !!ok, detail: detail || '' }); }
    var dims = { so4: 6, so5: 10, sp4: 10, g2: 14, sl3: 8, sl6: 35, so8: 28, sp6: 21, gl3: 9 };
    Object.keys(dims).forEach(function (k) { check('EA01 dim ' + k + ' = ' + dims[k], algebra(k).dim === dims[k], 'got ' + algebra(k).dim); });
    // closure: brackets of basis elements stay in the algebra; Cartan elements commute and lie in it
    ['so4', 'so5', 'sp4', 'g2'].forEach(function (k) {
      var A = algebra(k), ok = true;
      A.basis.forEach(function (X) { A.basis.forEach(function (Y) { if (!A.contains(comm(X, Y))) ok = false; }); });
      var H = A.cartan, cOk = H.length === 2 && A.contains(H[0]) && A.contains(H[1]) && comm(H[0], H[1]).every(function (r) { return r.every(function (x) { return x === 0; }); });
      check('EA01 ' + k + ' closed under the bracket, Cartan commutes', ok && cOk);
    });
    // squared lengths under the Killing form: the long root has 1/h (h the dual
    // Coxeter number: so4 factors 2, so5 = sp4 3, g2 4), short roots 1/2 or 1/3 of it
    var expect = { so4: [4, { '1/2': 4 }], so5: [8, { '1/3': 4, '1/6': 4 }], sp4: [8, { '1/3': 4, '1/6': 4 }], g2: [12, { '1/12': 6, '1/4': 6 }] };
    function sorted(o) { return JSON.stringify(Object.keys(o).sort().map(function (k) { return [k, o[k]]; })); }
    Object.keys(expect).forEach(function (k) {
      var s = algebra(k), r = rootScan(s);
      var got = sorted(r.lens), want = sorted(expect[k][1]);
      check('EA01 ' + k + ': ' + expect[k][0] + ' roots, zero eigenspace = rank 2, each root space 1-dim',
        r.roots.length === expect[k][0] && r.zero === 2 && r.roots.every(function (x) { return x.mult === 1; }) &&
        r.roots.length + r.zero === s.dim, r.roots.length + ' roots, zero ' + r.zero);
      check('EA01 ' + k + ' squared lengths ' + want, got === want, got);
    });
    check('EA01 g2 angles include 30 and 150 degrees, ratio 3', (function () { var r = rootScan(algebra('g2')); return r.angles.indexOf(30) >= 0 && r.angles.indexOf(150) >= 0; })());
    check('EA01 so4 roots split into two perpendicular pairs', (function () { var r = rootScan(algebra('so4')); return r.angles.join(',') === '90,180'; })());
    // Killing form = c tr(XY): sl_n 2n, so_n n-2, sp_2n 2n+2; gl_n has no single ratio and a degenerate Killing form
    [['sl', [2, 3, 4, 5, 6], function (n) { return 2 * n; }], ['so', [3, 4, 5, 6, 7, 8], function (n) { return n - 2; }], ['sp', [2, 4, 6], function (n) { return n + 2; }]].forEach(function (f) {
      f[1].forEach(function (n) {
        var P = formPairs(algebra(f[0] + n), 40, 7), c = slope(P);
        check('EA01 kappa = ' + f[2](n) + ' tr(XY) on ' + f[0] + n, c === f[2](n) && P.every(function (p) { return p.safe; }), 'slope ' + c);
      });
    });
    [2, 3, 4].forEach(function (n) {
      var P = formPairs(algebra('gl' + n), 40, 7);
      check('EA01 gl' + n + ': no single ratio, kappa = 2n tr(XY) - 2 trX trY, det 0',
        slope(P) === null && P.every(function (p) { return p.k === 2 * n * p.t - 2 * p.trX * p.trY; }) && killingDetIsZero(algebra('gl' + n)));
    });
    check('EA01 sl3 Killing form non-degenerate', !killingDetIsZero(algebra('sl3')));
    return out;
  }

  var EA01 = { q: q, qstr: qstr, qnum: qnum, algebra: algebra, ad: ad, killing: killing, rootScan: rootScan,
    formPairs: formPairs, slope: slope, killingDetIsZero: killingDetIsZero, comm: comm, omul: omul, G2_PLANES: G2_PLANES,
    runChecks: runChecks };
  root.EA01 = EA01;
  if (typeof module !== 'undefined' && module.exports) module.exports = EA01;
})(typeof window !== 'undefined' ? window : globalThis);
