// EA05: finite subgroups of SU(2), their character tables and McKay graphs,
// for Part 5. Attaches one global, EA05; no DOM access.
//
// Groups are generated as unit quaternions. Characters are found numerically
// (tensor with V, split off new constituents by the class-sum operator), then
// made exact: on an element g of order m every character is a sum of m-th
// roots of unity, and the multiplicity of each root is an integer read off
// by a discrete Fourier transform over the powers of g. From there the
// orthogonality relations, the McKay matrix a_ij and the eigenvector identity
// A X_c = chi_V(c) X_c are checked in Z[zeta_M] with integer arithmetic
// (M the exponent of the group; every integer stays far below 2^53).
(function (root) {
  'use strict';

  var PHI = (1 + Math.sqrt(5)) / 2;
  var IPHI = 1 / PHI;

  // ── quaternions and groups ──
  function qmul(p, q) {
    return [
      p[0]*q[0] - p[1]*q[1] - p[2]*q[2] - p[3]*q[3],
      p[0]*q[1] + p[1]*q[0] + p[2]*q[3] - p[3]*q[2],
      p[0]*q[2] - p[1]*q[3] + p[2]*q[0] + p[3]*q[1],
      p[0]*q[3] + p[1]*q[2] - p[2]*q[1] + p[3]*q[0]
    ];
  }
  function qconj(q) { return [q[0], -q[1], -q[2], -q[3]]; }
  function qkey(q) {
    return q.map(function (x) { var v = Math.round(x * 1e5); return v === 0 ? 0 : v; }).join(',');
  }
  function dedupe(qs) {
    var set = {}, out = [];
    qs.forEach(function (q) { var k = qkey(q); if (!set[k]) { set[k] = 1; out.push(q); } });
    return out;
  }

  // Z/n: n-th roots of unity in the (1, i) plane
  function makeCyclic(n) {
    var out = [];
    for (var k = 0; k < n; k++) { var t = 2 * Math.PI * k / n; out.push([Math.cos(t), Math.sin(t), 0, 0]); }
    return out;
  }
  // 2T: ±1, ±i, ±j, ±k and the 16 quaternions (±1 ± i ± j ± k)/2
  function make2T() {
    var out = [];
    for (var i = 0; i < 4; i++) { var q = [0, 0, 0, 0]; q[i] = 1; out.push(q.slice()); q[i] = -1; out.push(q.slice()); }
    for (var m = 0; m < 16; m++) out.push([0, 1, 2, 3].map(function (b) { return (m >> b & 1) ? 0.5 : -0.5; }));
    return out;
  }
  // 2O: 2T and 2T·ω, ω = (1 + i)/√2
  function make2O() {
    var s = Math.SQRT1_2, w = [s, s, 0, 0], t = make2T();
    return dedupe(t.concat(t.map(function (q) { return qmul(q, w); })));
  }
  // 2I: 2T and the 96 even permutations of (0, ±1, ±φ, ±1/φ)/2
  function make2I() {
    var evenPerms = [[0,1,2,3], [0,2,3,1], [0,3,1,2], [1,0,3,2], [1,2,0,3], [1,3,2,0],
                     [2,0,1,3], [2,1,3,0], [2,3,0,1], [3,0,2,1], [3,1,0,2], [3,2,1,0]];
    var base = [0, 1, PHI, IPHI].map(function (x) { return x / 2; });
    var out = make2T();
    evenPerms.forEach(function (p) {
      for (var m = 0; m < 8; m++) {
        var q = [0, 0, 0, 0], s = [1, m & 1 ? 1 : -1, m & 2 ? 1 : -1, m & 4 ? 1 : -1];
        for (var k = 0; k < 4; k++) q[p[k]] = base[k] * s[k];
        out.push(q);
      }
    });
    return dedupe(out);
  }
  // BD_{4n} = <e^{iπ/n}, j>: 2n points on the (1, i) circle and 2n on the (j, k) circle
  function makeBD(n) {
    var out = [];
    for (var k = 0; k < 2 * n; k++) { var t = Math.PI * k / n; out.push([Math.cos(t), Math.sin(t), 0, 0]); }
    for (var k2 = 0; k2 < 2 * n; k2++) { var t2 = Math.PI * k2 / n; out.push(qmul([Math.cos(t2), Math.sin(t2), 0, 0], [0, 0, 1, 0])); }
    return dedupe(out);
  }
  function groupPoints(key, n) {
    if (key === 'cyclic') return makeCyclic(n);
    if (key === 'BD') return makeBD(n);
    if (key === '2T') return make2T();
    if (key === '2O') return make2O();
    if (key === '2I') return make2I();
    return [];
  }

  // ── complex helpers: [re, im] ──
  function cadd(a, b) { return [a[0] + b[0], a[1] + b[1]]; }
  function csub(a, b) { return [a[0] - b[0], a[1] - b[1]]; }
  function cmul(a, b) { return [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]]; }
  function cdiv(a, b) { var d = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; }
  function cscale(a, s) { return [a[0] * s, a[1] * s]; }
  function cconj(a) { return [a[0], -a[1]]; }

  // ── numerical character table ──
  var CACHE = {};
  function computeCharacters(groupKey, n) {
    var ck = groupKey + ':' + n;
    if (CACHE[ck]) return CACHE[ck];
    var els = groupPoints(groupKey, n);
    var N = els.length;
    var index = {};
    els.forEach(function (q, i) { index[qkey(q)] = i; });
    function idx(q) { var i = index[qkey(q)]; if (i === undefined) throw new Error('not closed'); return i; }
    var mul = els.map(function (p) { return els.map(function (q) { return idx(qmul(p, q)); }); });
    var inv = els.map(function (q) { return idx(qconj(q)); });
    var e = idx([1, 0, 0, 0]);
    var classOf = new Array(N).fill(-1), classes = [];
    for (var g = 0; g < N; g++) {
      if (classOf[g] >= 0) continue;
      var members = {};
      for (var h = 0; h < N; h++) members[mul[mul[h][g]][inv[h]]] = true;
      var list = Object.keys(members).map(Number);
      list.forEach(function (m) { classOf[m] = classes.length; });
      classes.push(list);
    }
    var k = classes.length;
    var size = classes.map(function (c) { return c.length; });
    var rep = classes.map(function (c) { return c[0]; });
    var chiV = rep.map(function (r) { return [2 * els[r][0], 0]; });
    function inner(f, h) {
      var s = [0, 0];
      for (var c = 0; c < k; c++) s = cadd(s, cscale(cmul(f[c], cconj(h[c])), size[c]));
      return cscale(s, 1 / N);
    }
    function times(f, h) { return f.map(function (x, c) { return cmul(x, h[c]); }); }
    function lin(f, h, a) { return f.map(function (x, c) { return cadd(x, cmul(a, h[c])); }); }
    // K = sum_C w_C (convolution by class indicators); it acts on each
    // irreducible character by a scalar, generically distinct ones.
    var W = classes.map(function (_, c) { return Math.sqrt(2 + 3 * c) - 1.3 + 0.37 * c; });
    function applyK(f) {
      return rep.map(function (x) {
        var s = [0, 0];
        for (var c = 0; c < k; c++) {
          var t = [0, 0];
          classes[c].forEach(function (y) { t = cadd(t, f[classOf[mul[inv[y]][x]]]); });
          s = cadd(s, cscale(t, W[c]));
        }
        return s;
      });
    }
    function roots(coef) { // monic x^d + coef[d-1] x^{d-1} + ... + coef[0]; Durand-Kerner
      var d = coef.length;
      if (d === 1) return [cscale(coef[0], -1)];
      var z = [];
      for (var i = 0; i < d; i++) { var r = 1 + i, t = 2 * Math.PI * i / d + 0.3; z.push([r * Math.cos(t), r * Math.sin(t)]); }
      function p(x) { var s = [1, 0]; for (var j = d - 1; j >= 0; j--) s = cadd(cmul(s, x), coef[j]); return s; }
      for (var it = 0; it < 500; it++) {
        z = z.map(function (zi, i) {
          var den = [1, 0];
          z.forEach(function (zj, j) { if (j !== i) den = cmul(den, csub(zi, zj)); });
          return csub(zi, cdiv(p(zi), den));
        });
      }
      return z;
    }
    function solve(M, b) { // complex Gaussian elimination
      var d = b.length, A = M.map(function (r, i) { return r.concat([b[i]]); });
      for (var c = 0; c < d; c++) {
        var piv = c;
        for (var r = c + 1; r < d; r++) if (Math.hypot.apply(null, A[r][c]) > Math.hypot.apply(null, A[piv][c])) piv = r;
        var t = A[c]; A[c] = A[piv]; A[piv] = t;
        for (var r2 = 0; r2 < d; r2++) if (r2 !== c) {
          var f = cdiv(A[r2][c], A[c][c]);
          for (var j = c; j <= d; j++) A[r2][j] = csub(A[r2][j], cmul(f, A[c][j]));
        }
      }
      return A.map(function (r, i) { return cdiv(r[d], r[i]); });
    }
    // Split r = sum m_i psi_i (psi_i new irreducibles) into its constituents.
    function split(r) {
      var vs = [r];
      for (var d = 1; d <= k; d++) {
        var next = applyK(vs[d - 1]);
        var G = vs.map(function (a) { return vs.map(function (b) { return inner(b, a); }); });
        var rhs = vs.map(function (a) { return inner(next, a); });
        var c = solve(G, rhs);
        var resid = next.slice();
        vs.forEach(function (v, i) { resid = lin(resid, v, cscale(c[i], -1)); });
        if (inner(resid, resid)[0] < 1e-8 * Math.max(1, inner(next, next)[0])) {
          var lam = roots(c.map(function (x) { return cscale(x, -1); }));
          return lam.map(function (li, i) {
            var comp = r, den = [1, 0];
            lam.forEach(function (lj, j) {
              if (j === i) return;
              comp = lin(applyK(comp), comp, cscale(lj, -1));
              den = cmul(den, csub(li, lj));
            });
            comp = comp.map(function (x) { return cdiv(x, den); });
            var m = Math.sqrt(inner(comp, comp)[0]);
            return comp.map(function (x) { return cscale(x, 1 / m); });
          });
        }
        vs.push(next);
      }
      throw new Error('split failed');
    }
    var trivial = rep.map(function () { return [1, 0]; });
    var irr = [trivial], queue = [trivial];
    while (queue.length) {
      var psi = queue.shift();
      var t = times(chiV, psi), r = t;
      irr.forEach(function (phi) { r = lin(r, phi, cscale(inner(t, phi), -1)); });
      if (inner(r, r)[0] > 0.5) split(r).forEach(function (nu) { irr.push(nu); queue.push(nu); });
    }
    var dims = irr.map(function (f) { return Math.round(f[classOf[e]][0]); });
    var A = irr.map(function (fi) {
      var t = times(chiV, fi);
      return irr.map(function (fj) { return Math.round(inner(t, fj)[0]); });
    });
    // element orders and the class of each power of each class representative
    var order = rep.map(function (g) { var m = 1, x = g; while (x !== e) { x = mul[x][g]; m++; } return m; });
    var powers = rep.map(function (g, c) {
      var out = [], x = e;
      for (var j = 0; j < order[c]; j++) { out.push(classOf[x]); x = mul[x][g]; }
      return out;
    });
    var res = { key: groupKey, n: n, els: els, order: N, classes: k, size: size, rep: rep,
                q0: rep.map(function (g) { return els[g][0]; }), elOrder: order, powers: powers,
                chiV: chiV, irr: irr, dims: dims, A: A };
    CACHE[ck] = res;
    return res;
  }

  // ── exact arithmetic in Z[zeta_M]: integer arrays of length M, exponents mod M ──
  function gcd(a, b) { while (b) { var t = a % b; a = b; b = t; } return a; }
  var CYC = {};
  function cyclotomic(n) { // Φ_n as integer coefficients, low to high
    if (CYC[n]) return CYC[n];
    var p = new Array(n + 1).fill(0); p[0] = -1; p[n] = 1;
    for (var d = 1; d < n; d++) if (n % d === 0) p = polyDivExact(p, cyclotomic(d));
    CYC[n] = p;
    return p;
  }
  function polyDivExact(a, b) { // a / b, b monic, remainder must be zero
    a = a.slice();
    var db = b.length - 1, q = new Array(a.length - db).fill(0);
    for (var i = a.length - 1; i >= db; i--) {
      var c = a[i]; q[i - db] = c;
      if (c) for (var j = 0; j <= db; j++) a[i - db + j] -= c * b[j];
    }
    for (var r = 0; r < db; r++) if (a[r] !== 0) throw new Error('inexact division');
    return q;
  }
  function Z(M) {
    var phi = cyclotomic(M), deg = phi.length - 1;
    function zero() { return new Array(M).fill(0); }
    function of(int) { var a = zero(); a[0] = int; return a; }
    function add(a, b) { return a.map(function (x, i) { return x + b[i]; }); }
    function sub(a, b) { return a.map(function (x, i) { return x - b[i]; }); }
    function scale(a, s) { return a.map(function (x) { return x * s; }); }
    function mul(a, b) {
      var c = zero();
      for (var i = 0; i < M; i++) if (a[i]) for (var j = 0; j < M; j++) if (b[j]) c[(i + j) % M] += a[i] * b[j];
      return c;
    }
    function conj(a) { var c = zero(); for (var i = 0; i < M; i++) c[(M - i) % M] += a[i]; return c; }
    function reduce(a) { // remainder mod Φ_M, length deg
      var r = a.slice();
      for (var i = M - 1; i >= deg; i--) {
        var c = r[i];
        if (c) for (var j = 0; j <= deg; j++) r[i - deg + j] -= c * phi[j];
      }
      return r.slice(0, deg);
    }
    function asInt(a) { // the rational integer a equals, or null
      var r = reduce(a);
      for (var i = 1; i < r.length; i++) if (r[i] !== 0) return null;
      return r[0];
    }
    function isZero(a) { return asInt(a) === 0; }
    function value(a) {
      var s = [0, 0];
      for (var i = 0; i < M; i++) if (a[i]) s = cadd(s, [a[i] * Math.cos(2 * Math.PI * i / M), a[i] * Math.sin(2 * Math.PI * i / M)]);
      return s;
    }
    return { M: M, zero: zero, of: of, add: add, sub: sub, scale: scale, mul: mul, conj: conj,
             reduce: reduce, asInt: asInt, isZero: isZero, value: value };
  }

  // Exact character table: each value as eigenvalue multiplicities over Z[zeta_M].
  function exactTable(C) {
    var M = C.elOrder.reduce(function (a, b) { return a / gcd(a, b) * b; }, 1);
    var R = Z(M), maxErr = 0;
    function exactChar(f) {
      return C.powers.map(function (pw, c) {
        var m = C.elOrder[c], v = R.zero(), total = 0;
        for (var kk = 0; kk < m; kk++) {
          var s = [0, 0];
          for (var j = 0; j < m; j++) s = cadd(s, cmul(f[pw[j]], [Math.cos(-2 * Math.PI * j * kk / m), Math.sin(-2 * Math.PI * j * kk / m)]));
          s = cscale(s, 1 / m);
          var nk = Math.round(s[0]);
          maxErr = Math.max(maxErr, Math.abs(s[0] - nk), Math.abs(s[1]));
          if (nk < 0) throw new Error('negative multiplicity');
          v[(kk * (M / m)) % M] += nk; total += nk;
        }
        return v;
      });
    }
    var X = C.irr.map(exactChar);
    var V = exactChar(C.chiV);
    return { M: M, R: R, X: X, V: V, maxErr: maxErr };
  }

  // Exact identities: orthogonality, a_ij, and A X_c = chi_V(c) X_c.
  function exactChecks(C, T) {
    var R = T.R, k = C.classes, X = T.X, n = X.length, N = C.order;
    var orth = true, Aex = [], aMatch = true, eig = true;
    for (var i = 0; i < n; i++) {
      Aex.push([]);
      for (var j = 0; j < n; j++) {
        var s = R.zero(), t = R.zero();
        for (var c = 0; c < k; c++) {
          var p = R.mul(X[i][c], R.conj(X[j][c]));
          s = R.add(s, R.scale(p, C.size[c]));
          t = R.add(t, R.scale(R.mul(T.V[c], p), C.size[c]));
        }
        if (R.asInt(s) !== (i === j ? N : 0)) orth = false;
        var ti = R.asInt(t), a = ti === null || ti % N ? NaN : ti / N;
        Aex[i].push(a);
        if (a !== C.A[i][j]) aMatch = false;
      }
    }
    for (var c2 = 0; c2 < k; c2++) for (var i2 = 0; i2 < n; i2++) {
      var lhs = R.zero();
      for (var j2 = 0; j2 < n; j2++) if (Aex[i2][j2]) lhs = R.add(lhs, R.scale(X[j2][c2], Aex[i2][j2]));
      if (!R.isZero(R.sub(lhs, R.mul(T.V[c2], X[i2][c2])))) eig = false;
    }
    return { orthogonal: orth, A: Aex, aMatchesFloat: aMatch, eigen: eig };
  }

  // Readable labels for exact values: integers, a + bφ, a + b√2, a + b√3,
  // the cube roots of unity, a + bi, and for cyclic groups sums of powers of ζ.
  // The exact element is matched numerically against these forms (1e-7).
  function labelFor(v, groupKey, n, exact) {
    var re = v[0], im = v[1], eps = 1e-7;
    function isInt(x) { return Math.abs(x - Math.round(x)) < eps; }
    function near(a, b) { return Math.abs(re - a) < eps && Math.abs(im - b) < eps; }
    if (Math.abs(im) < eps && isInt(re)) return fmtInt(Math.round(re));
    var s3 = Math.sqrt(3) / 2;
    var named = [[-0.5, s3, 'ω'], [-0.5, -s3, 'ω̄'], [0.5, -s3, '−ω'], [0.5, s3, '−ω̄'], [0, 1, 'i'], [0, -1, '−i']];
    if (groupKey === 'cyclic') {
      for (var kk = 1; kk < n; kk++) if (near(Math.cos(2 * Math.PI * kk / n), Math.sin(2 * Math.PI * kk / n))) return 'ζ' + sup(kk);
      if (exact) {
        var terms = [], M = exact.length;
        for (var e = 0; e < M; e++) for (var r = 0; r < Math.abs(exact[e]); r++) terms.push((exact[e] < 0 ? '−' : '+') + (e ? 'ζ' + sup(e * n / M) : '1'));
        var str = terms.join('');
        return str[0] === '+' ? str.slice(1) : str;
      }
    }
    for (var c = 0; c < named.length; c++) if (near(named[c][0], named[c][1])) return named[c][2];
    if (Math.abs(im) < eps) {
      var surds = [[PHI, 'φ'], [Math.SQRT2, '√2'], [Math.sqrt(3), '√3']];
      for (var si = 0; si < surds.length; si++) for (var b = -6; b <= 6; b++) {
        if (!b) continue;
        var a = re - b * surds[si][0];
        if (isInt(a)) return linear(Math.round(a), b, surds[si][1]);
      }
    } else {
      var bw = im / s3, aw = re + bw / 2; // a + bω
      if (isInt(aw) && isInt(bw)) return linear(Math.round(aw), Math.round(bw), 'ω');
      if (isInt(re) && isInt(im)) return linear(Math.round(re), Math.round(im), 'i');
    }
    return (Math.abs(im) < eps ? re.toFixed(3) : re.toFixed(2) + (im < 0 ? '−' : '+') + Math.abs(im).toFixed(2) + 'i').replace('-', '−');
  }
  function linear(a, b, sym) { // a + b·sym, symbol term first when a < 0
    var t = (Math.abs(b) === 1 ? '' : Math.abs(b)) + sym;
    if (!a) return (b < 0 ? '−' : '') + t;
    if (a < 0) return (b < 0 ? '−' + t : t) + '−' + (-a);
    return a + (b < 0 ? '−' : '+') + t;
  }
  function fmtInt(x) { return x < 0 ? '−' + (-x) : String(x); }
  var SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
  function sup(x) { return String(x).split('').map(function (c) { return SUP[+c]; }).join(''); }

  // ── spectra ──
  function jacobiEigenvalues(A) { // symmetric real matrix
    var n = A.length, a = A.map(function (r) { return r.slice(); });
    for (var sweep = 0; sweep < 100; sweep++) {
      var off = 0;
      for (var p = 0; p < n; p++) for (var q = p + 1; q < n; q++) off += a[p][q] * a[p][q];
      if (off < 1e-24) break;
      for (var p2 = 0; p2 < n; p2++) for (var q2 = p2 + 1; q2 < n; q2++) {
        if (Math.abs(a[p2][q2]) < 1e-300) continue;
        var th = (a[q2][q2] - a[p2][p2]) / (2 * a[p2][q2]);
        var t = (th >= 0 ? 1 : -1) / (Math.abs(th) + Math.sqrt(th * th + 1));
        var c = 1 / Math.sqrt(t * t + 1), s = t * c;
        for (var k = 0; k < n; k++) {
          var akp = a[k][p2], akq = a[k][q2];
          a[k][p2] = c * akp - s * akq; a[k][q2] = s * akp + c * akq;
        }
        for (var k2 = 0; k2 < n; k2++) {
          var apk = a[p2][k2], aqk = a[q2][k2];
          a[p2][k2] = c * apk - s * aqk; a[q2][k2] = s * apk + c * aqk;
        }
      }
    }
    return a.map(function (r, i) { return r[i]; }).sort(function (x, y) { return x - y; });
  }

  // Affine spectrum, finite spectrum (delete rho_0), A d, h = sum of dims.
  function spectrum(groupKey, n) {
    var C = computeCharacters(groupKey, n);
    var A = C.A, d = C.dims;
    var Ad = A.map(function (row) { return row.reduce(function (s, a, j) { return s + a * d[j]; }, 0); });
    var finite = A.slice(1).map(function (r) { return r.slice(1); });
    var h = d.reduce(function (s, x) { return s + x; }, 0);
    var affEig = jacobiEigenvalues(A);
    var finEig = finite.length ? jacobiEigenvalues(finite) : [];
    var classVals = C.q0.map(function (x) { return 2 * x; }).sort(function (x, y) { return x - y; });
    return { C: C, Ad: Ad, h: h, affine: affEig, finite: finEig, classValues: classVals,
             finiteTop: finEig.length ? finEig[finEig.length - 1] : NaN, coxeterBound: 2 * Math.cos(Math.PI / h) };
  }

  var CASES = [['cyclic', 2], ['cyclic', 3], ['cyclic', 5], ['cyclic', 10], ['BD', 2], ['BD', 3], ['BD', 4], ['BD', 5], ['BD', 6], ['2T', 0], ['2O', 0], ['2I', 0]];

  function runChecks() {
    var out = [];
    function chk(name, ok, detail) { out.push({ name: name, ok: !!ok, detail: detail || '' }); }
    var orders = { '2T': 24, '2O': 48, '2I': 120 };
    CASES.forEach(function (cs) {
      var key = cs[0], n = cs[1], tag = key + (n ? ' n=' + n : '');
      var C = computeCharacters(key, n);
      var want = key === 'cyclic' ? n : key === 'BD' ? 4 * n : orders[key];
      chk(tag + ': order', C.order === want, C.order + ' elements');
      chk(tag + ': one irrep per class', C.dims.length === C.classes, C.classes + ' classes');
      chk(tag + ': sum of dim^2 = |G|', C.dims.reduce(function (s, x) { return s + x * x; }, 0) === C.order);
      var T = exactTable(C), E = exactChecks(C, T);
      chk(tag + ': eigenvalue multiplicities are integers', T.maxErr < 1e-6, 'max distance from an integer ' + T.maxErr.toExponential(1));
      chk(tag + ': exact row orthogonality', E.orthogonal, 'in Z[ζ' + T.M + ']');
      chk(tag + ': exact a_ij equal the float ones', E.aMatchesFloat);
      chk(tag + ': A X_c = chi_V(c) X_c exactly for every class', E.eigen);
      var S = spectrum(key, n);
      chk(tag + ': A d = 2 d', S.Ad.every(function (x, i) { return x === 2 * C.dims[i]; }));
      chk(tag + ': affine spectrum = 2 Re(g) over classes',
        S.affine.every(function (x, i) { return Math.abs(x - S.classValues[i]) < 1e-9; }));
      chk(tag + ': top affine eigenvalue is 2', Math.abs(S.affine[S.affine.length - 1] - 2) < 1e-9);
      chk(tag + ': top finite eigenvalue = 2cos(pi/h), h = sum of dims',
        Math.abs(S.finiteTop - S.coxeterBound) < 1e-9, 'h = ' + S.h + ', ' + S.finiteTop.toFixed(6));
    });
    var I = spectrum('2I', 0);
    chk('2I: h = 30 and finite top eigenvalue 1.989044', I.h === 30 && Math.abs(I.finiteTop - 1.989044) < 5e-7, I.finiteTop.toFixed(7));
    chk('2T and 2O: h = 12 and 18', spectrum('2T', 0).h === 12 && spectrum('2O', 0).h === 18);
    chk('2I dims as a multiset are 1,2,2,3,3,4,4,5,6',
      computeCharacters('2I', 0).dims.slice().sort().join() === '1,2,2,3,3,4,4,5,6');
    var C2 = computeCharacters('2I', 0), T2 = exactTable(C2);
    var labels = {};
    T2.X.forEach(function (row) { row.forEach(function (v) { labels[labelFor(T2.R.value(v), '2I', 0)] = 1; }); });
    chk('2I table values are integers and ±φ, ±(φ−1)', Object.keys(labels).every(function (l) { return /^−?\d$|^−?φ$|^φ−1$|^1−φ$/.test(l); }), Object.keys(labels).join(' '));
    var C3 = computeCharacters('2T', 0), T3 = exactTable(C3), l3 = {};
    T3.X.forEach(function (row) { row.forEach(function (v) { l3[labelFor(T3.R.value(v), '2T', 0)] = 1; }); });
    chk('2T table has complex values ω, ω̄', l3['ω'] && l3['ω̄'], Object.keys(l3).join(' '));
    chk('cyclotomic Φ_60 has degree 16', cyclotomic(60).length - 1 === 16);
    return out;
  }

  var api = { PHI: PHI, qmul: qmul, groupPoints: groupPoints, computeCharacters: computeCharacters,
              exactTable: exactTable, exactChecks: exactChecks, labelFor: labelFor, spectrum: spectrum,
              jacobiEigenvalues: jacobiEigenvalues, runChecks: runChecks };
  root.EA05 = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
