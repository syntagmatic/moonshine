// 07-albert.js: the arithmetic behind "F4, E6 and E7".
// Uses the shared OCT global (oct-math.js) for octonion products, so the
// multiplication table is Part 6's, and Lie (lie-math.js) only for checks
// and the minuscule orbits.
//
// Public API (window.EA07):
//   Albert algebra h3(O). An element is { d: [a, b, c], x, y, z } (octonions as
//   8-arrays), standing for the Hermitian matrix
//       [ a   z   y* ]
//       [ z*  b   x  ]
//       [ y   x*  c  ]
//   el(a, b, c, x, y, z)   build one; coords(X) its 27 real coordinates
//   jordan(X, Y)           X o Y = (XY + YX) / 2, octonionic matrix products
//   T(X), S(X), N(X)       trace, quadratic invariant, cubic norm (determinant)
//   detTerms(X)            the five terms abc, -a|x|^2, -b|y|^2, -c|z|^2, 2 Re(xyz)
//   cayleyHamilton(X)      X^3 - T X^2 + S X - N 1 as an element
//   jordanIdentity(X, Y)   (X o Y) o X^2 - X o (Y o X^2)
//   associator(X, Y)       (X o Y) o Y - X o (Y o Y)
//   rankOne(X)             X^2 - T(X) X (zero exactly on multiples of points of OP^2)
//   parseOct(s), fmtOct(o), fmtNum(v)   text in and out ("2 - e3 + e7")
//   randomEl(seed)         a small integer element from a seeded generator
//
//   Blow-ups of the plane. A class D = a h - sum m_i e_i in Z^{1,n}, with
//   h.h = 1, e_i.e_i = -1, K = -3h + sum e_i, so D.D = a^2 - sum m_i^2 and
//   D.K = -3a + sum m_i.
//   classes(n, s, k, aLo, aHi)  every D with D.D = s and D.K = k and aLo <= a <= aHi,
//                          as types (m sorted, non-increasing) with multiplicities
//   degreeRange(n, s, k)   the a-range Cauchy-Schwarz allows (null bound when n = 9)
//   lines27()              the 27 classes with D.D = D.K = -1 on six points, named
//                          E_i, L_ij, C_i, and their intersection numbers
//   minusculeOrbit(rank)   size of the W(E_rank) orbit of the minuscule weight
//   runChecks()            -> [{name, ok, detail}]
(function (global) {
  'use strict';

  function O() { return global.OCT.oct; }
  function zero8() { return [0, 0, 0, 0, 0, 0, 0, 0]; }
  function real8(r) { var o = zero8(); o[0] = r; return o; }
  function add8(p, q) { return p.map(function (v, i) { return v + q[i]; }); }
  function sc8(p, s) { return p.map(function (v) { return v * s; }); }
  function conj8(p) { return p.map(function (v, i) { return i ? -v : v; }); }
  function n8(p) { var s = 0; for (var i = 0; i < 8; i++) s += p[i] * p[i]; return s; }

  // ── Albert algebra ──
  function el(a, b, c, x, y, z) { return { d: [a, b, c], x: x.slice(), y: y.slice(), z: z.slice() }; }
  function toM(X) {
    return [
      [real8(X.d[0]), X.z, conj8(X.y)],
      [conj8(X.z), real8(X.d[1]), X.x],
      [X.y, conj8(X.x), real8(X.d[2])]
    ];
  }
  function fromM(M) { return { d: [M[0][0][0], M[1][1][0], M[2][2][0]], x: M[1][2], y: M[2][0], z: M[0][1] }; }
  function mmul(A, B) {
    var mul = O().mul, P = [];
    for (var i = 0; i < 3; i++) {
      P.push([]);
      for (var k = 0; k < 3; k++) {
        var s = zero8();
        for (var j = 0; j < 3; j++) s = add8(s, mul(A[i][j], B[j][k]));
        P[i].push(s);
      }
    }
    return P;
  }
  function jordan(X, Y) {
    var A = toM(X), B = toM(Y), P = mmul(A, B), Q = mmul(B, A), R = [];
    for (var i = 0; i < 3; i++) { R.push([]); for (var k = 0; k < 3; k++) R[i].push(sc8(add8(P[i][k], Q[i][k]), 0.5)); }
    return fromM(R);
  }
  function lin(terms) { // sum of s * X over [[s, X], ...]
    var out = { d: [0, 0, 0], x: zero8(), y: zero8(), z: zero8() };
    terms.forEach(function (t) {
      var s = t[0], X = t[1];
      for (var i = 0; i < 3; i++) out.d[i] += s * X.d[i];
      out.x = add8(out.x, sc8(X.x, s)); out.y = add8(out.y, sc8(X.y, s)); out.z = add8(out.z, sc8(X.z, s));
    });
    return out;
  }
  var ONE = { d: [1, 1, 1], x: zero8(), y: zero8(), z: zero8() };
  // The figure's starting element: a = 2, b = 1, c = 3, x = 1 + e1, y = e2 + e3, z = e4 - e5.
  function DEFAULT_X() { return el(2, 1, 3, parseOct('1+e1'), parseOct('e2+e3'), parseOct('e4-e5')); }
  function coords(X) { return X.d.concat(X.x, X.y, X.z); }
  function maxAbs(X) { return coords(X).reduce(function (m, v) { return Math.max(m, Math.abs(v)); }, 0); }
  function T(X) { return X.d[0] + X.d[1] + X.d[2]; }
  function S(X) { var a = X.d[0], b = X.d[1], c = X.d[2]; return a * b + b * c + c * a - n8(X.x) - n8(X.y) - n8(X.z); }
  function detTerms(X) {
    var a = X.d[0], b = X.d[1], c = X.d[2], mul = O().mul;
    return [a * b * c, -a * n8(X.x), -b * n8(X.y), -c * n8(X.z), 2 * mul(mul(X.x, X.y), X.z)[0]];
  }
  function N(X) { return detTerms(X).reduce(function (s, v) { return s + v; }, 0); }
  function cayleyHamilton(X) {
    var X2 = jordan(X, X), X3 = jordan(X, X2);
    return lin([[1, X3], [-T(X), X2], [S(X), X], [-N(X), ONE]]);
  }
  function jordanIdentity(X, Y) {
    var X2 = jordan(X, X);
    return lin([[1, jordan(jordan(X, Y), X2)], [-1, jordan(X, jordan(Y, X2))]]);
  }
  function associator(X, Y) {
    return lin([[1, jordan(jordan(X, Y), Y)], [-1, jordan(X, jordan(Y, Y))]]);
  }
  function rankOne(X) { return lin([[1, jordan(X, X)], [-T(X), X]]); }

  // ── text ──
  function parseOct(s) {
    var str = String(s).replace(/\s+/g, '').replace(/−/g, '-');
    if (!str) return zero8();
    if (!/^[+-]?(\d*e[1-7]|\d+)([+-](\d*e[1-7]|\d+))*$/.test(str)) return null;
    var o = zero8(), re = /([+-]?)(\d*)(e([1-7]))?/g, m;
    while ((m = re.exec(str)) && m[0] !== '') {
      var sign = m[1] === '-' ? -1 : 1;
      var coef = m[2] === '' ? 1 : parseInt(m[2], 10);
      o[m[4] ? +m[4] : 0] += sign * coef;
    }
    return o;
  }
  function fmtNum(v) {
    if (Math.abs(v) < 1e-12) return '0';
    for (var d = 1; d <= 64; d *= 2) {
      var n = v * d;
      if (Math.abs(n - Math.round(n)) < 1e-9) return (Math.round(n) < 0 ? '−' : '') + Math.abs(Math.round(n)) + (d > 1 ? '/' + d : '');
    }
    return v.toFixed(4);
  }
  function fmtOct(o) {
    var parts = [];
    for (var i = 0; i < 8; i++) {
      var v = o[i];
      if (!v) continue;
      var mag = Math.abs(v), body = i === 0 ? String(mag) : (mag === 1 ? '' : mag) + 'e' + i;
      parts.push((v < 0 ? '−' : '+') + body);
    }
    if (!parts.length) return '0';
    var s = parts.join(' ').replace(/^\+/, '').replace(/ ([+−])/g, ' $1 ');
    return s.replace(/^−/, '−');
  }

  // ── seeded generator ──
  function mulberry32(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function randomEl(seed) {
    var r = mulberry32(seed), ri = function (lo, hi) { return lo + Math.floor(r() * (hi - lo + 1)); };
    function oct() {
      var o = zero8(), k = 2 + ri(0, 1);
      for (var t = 0; t < k; t++) { var v = 0; while (!v) v = ri(-2, 2); o[ri(0, 7)] = v; }
      return o;
    }
    return el(ri(-3, 3), ri(-3, 3), ri(-3, 3), oct(), oct(), oct());
  }

  // ── blow-ups of the plane ──
  function degreeRange(n, s, k) {
    // (k + 3a)^2 <= n (a^2 - s)  <=>  (9 - n) a^2 + 6 k a + k^2 + n s <= 0
    var A = 9 - n, B = 6 * k, C = k * k + n * s;
    if (A > 0) {
      var disc = B * B - 4 * A * C;
      if (disc < 0) return { lo: 1, hi: 0 };
      var r = Math.sqrt(disc);
      return { lo: Math.ceil((-B - r) / (2 * A) - 1e-9), hi: Math.floor((-B + r) / (2 * A) + 1e-9) };
    }
    if (A === 0) {
      if (B < 0) return { lo: Math.ceil(-C / B - 1e-9), hi: null };
      if (B > 0) return { lo: null, hi: Math.floor(-C / B + 1e-9) };
      return C <= 0 ? { lo: null, hi: null } : { lo: 1, hi: 0 };
    }
    return null;
  }
  function factorial(n) { var f = 1; for (var i = 2; i <= n; i++) f *= i; return f; }
  // Non-increasing integer vectors of length n with the given sum and sum of squares.
  function sortedVectors(n, sum, sq) {
    var out = [], cur = [];
    function rec(left, s, q, maxV) {
      if (left === 0) { if (s === 0 && q === 0) out.push(cur.slice()); return; }
      if (q < 0 || s * s > left * q) return;
      var top = Math.min(maxV, Math.floor(Math.sqrt(q)));
      for (var v = top; v >= -Math.floor(Math.sqrt(q)); v--) {
        // remaining entries are all <= v, so their sum is at most (left - 1) v
        if (s - v > (left - 1) * v) break;
        cur.push(v); rec(left - 1, s - v, q - v * v, v); cur.pop();
      }
    }
    rec(n, sum, sq, Infinity);
    return out;
  }
  function multiplicity(m) {
    var c = {}, d = 1;
    m.forEach(function (v) { c[v] = (c[v] || 0) + 1; });
    for (var key in c) d *= factorial(c[key]);
    return factorial(m.length) / d;
  }
  function classes(n, s, k, aLo, aHi) {
    var types = [], total = 0;
    for (var a = aLo; a <= aHi; a++) {
      var q = a * a - s;
      if (q < 0) continue;
      sortedVectors(n, k + 3 * a, q).forEach(function (m) {
        var mult = multiplicity(m);
        types.push({ a: a, m: m, mult: mult });
        total += mult;
      });
    }
    return { types: types, total: total };
  }
  function dotD(p, q) { var s = p.a * q.a; for (var i = 0; i < p.m.length; i++) s -= p.m[i] * q.m[i]; return s; }
  function lines27() {
    var L = [], i, j;
    function cls(a, m, name, kind) { L.push({ a: a, m: m, name: name, kind: kind }); }
    for (i = 0; i < 6; i++) { var m = [0, 0, 0, 0, 0, 0]; m[i] = -1; cls(0, m, 'E' + (i + 1), 'E'); }
    for (i = 0; i < 6; i++) for (j = i + 1; j < 6; j++) {
      var m2 = [0, 0, 0, 0, 0, 0]; m2[i] = 1; m2[j] = 1; cls(1, m2, 'L' + (i + 1) + (j + 1), 'L');
    }
    for (i = 0; i < 6; i++) { var m3 = [1, 1, 1, 1, 1, 1]; m3[i] = 0; cls(2, m3, 'C' + (i + 1), 'C'); }
    var meet = L.map(function (p) { return L.map(function (q) { return dotD(p, q); }); });
    return { lines: L, meet: meet, dot: dotD };
  }

  function minusculeWeights(rank) {
    var Lie = global.Lie, g = rank === 6 ? Lie.E6() : Lie.E7();
    var A = g.cartan, inv = Lie.invertMatrix(A), idx = rank === 6 ? 0 : 6;
    var w = [0, 0, 0, 0, 0, 0, 0, 0];
    for (var j = 0; j < rank; j++) for (var t = 0; t < 8; t++) w[t] += inv[idx][j] * g.simpleRoots[j][t];
    return g.orbit(w, 1000);
  }
  function minusculeOrbit(rank) { return minusculeWeights(rank).length; }
  // A graph isomorphism between two 0/1 adjacency matrices, by backtracking; null if none.
  function isomorphism(A, B) {
    var n = A.length, map = [], used = [];
    function ok(i, j) {
      for (var k = 0; k < i; k++) if (A[i][k] !== B[j][map[k]]) return false;
      return true;
    }
    function rec(i) {
      if (i === n) return true;
      for (var j = 0; j < n; j++) {
        if (used[j] || !ok(i, j)) continue;
        used[j] = true; map[i] = j;
        if (rec(i + 1)) return true;
        used[j] = false;
      }
      return false;
    }
    return rec(0) ? map.slice() : null;
  }

  function runChecks() {
    var out = [];
    function check(name, ok, detail) { out.push({ name: name, ok: !!ok, detail: detail || '' }); }
    if (!global.OCT) { check('OCT global present', false, 'oct-math.js not loaded'); return out; }
    var e = function (i) { var o = zero8(); o[i] = 1; return o; };

    // Cayley-Hamilton fixes the determinant formula, its sign and its ordering.
    var chOk = 0, jiOk = 0, asNon = 0, normOK = 0, trials = 40;
    for (var t = 0; t < trials; t++) {
      var X = randomEl(1000 + t), Y = randomEl(2000 + t);
      if (maxAbs(cayleyHamilton(X)) === 0) chOk++;
      if (maxAbs(jordanIdentity(X, Y)) === 0) jiOk++;
      if (maxAbs(associator(X, Y)) > 0) asNon++;
      if (N(X) === N(X) && Number.isInteger(N(X))) normOK++;
    }
    check('Cayley-Hamilton X^3 - T X^2 + S X - N = 0 exactly on 40 seeded integer elements', chOk === trials, chOk + '/' + trials);
    check('Jordan identity holds exactly on 40 seeded pairs', jiOk === trials, jiOk + '/' + trials);
    check('(X o Y) o Y != X o (Y o Y) on 40 seeded pairs', asNon === trials, asNon + '/' + trials);
    check('N(X) is an integer on integer elements', normOK === trials);
    // Reading the triple product backwards, Re((zy)x), breaks Cayley-Hamilton: the order matters.
    var mul = O().mul, back = 0;
    for (var u = 0; u < trials; u++) {
      var Xr = randomEl(1000 + u), tm = detTerms(Xr);
      var Nb = tm[0] + tm[1] + tm[2] + tm[3] + 2 * mul(mul(Xr.z, Xr.y), Xr.x)[0];
      var X2r = jordan(Xr, Xr), Rb = lin([[1, jordan(Xr, X2r)], [-T(Xr), X2r], [S(Xr), Xr], [-Nb, ONE]]);
      if (maxAbs(Rb) > 0) back++;
    }
    check('with Re((zy)x) in place of Re((xy)z), Cayley-Hamilton fails on most seeds', back > trials / 2, back + '/' + trials + ' fail');
    var Xb = DEFAULT_X();
    check('default X: terms 6, -4, -2, -6, -2, det -8, Cayley-Hamilton residual 0',
      detTerms(Xb).join(',') === '6,-4,-2,-6,-2' && N(Xb) === -8 && maxAbs(cayleyHamilton(Xb)) === 0, detTerms(Xb).join(','));
    var Yd = randomEl(7);
    check('default pair (X, Y seed 7): associator nonzero, Jordan identity 0',
      maxAbs(associator(Xb, Yd)) > 0 && maxAbs(jordanIdentity(Xb, Yd)) === 0, 'assoc max ' + fmtNum(maxAbs(associator(Xb, Yd))));
    // A point of OP^2 (times 3): v v* with v = (1, e1, e2), entries in one quaternion subalgebra.
    var P = el(1, 1, 1, sc8(mul(e(1), e(2)), -1), e(2), sc8(e(1), -1));
    check('v v* with v = (1, e1, e2): X o X = 3 X and det 0', maxAbs(rankOne(P)) === 0 && N(P) === 0 && T(P) === 3);
    var reOK = 0;
    for (var q = 0; q < trials; q++) {
      var R3 = randomEl(3000 + q);
      if (mul(mul(R3.x, R3.y), R3.z)[0] === mul(R3.x, mul(R3.y, R3.z))[0]) reOK++;
    }
    check('Re((xy)z) = Re(x(yz)) on 40 seeded triples', reOK === trials, reOK + '/' + trials);
    check('e1 e2 = e4 in the shared table', mul(e(1), e(2))[4] === 1);
    check('parseOct round trip', fmtOct(parseOct('2 - e3 + 3e7')) === '2 − e3 + 3e7' && parseOct('2x') === null, fmtOct(parseOct('2 - e3 + 3e7')));

    // Blow-ups.
    var want = { 1: [1, 0], 2: [3, 2], 3: [6, 8], 4: [10, 20], 5: [16, 40], 6: [27, 72], 7: [56, 126], 8: [240, 240] };
    var okAll = true, got = [];
    for (var n = 1; n <= 8; n++) {
      var rl = degreeRange(n, -1, -1), rr = degreeRange(n, -2, 0);
      var l = classes(n, -1, -1, rl.lo, rl.hi).total, r = classes(n, -2, 0, rr.lo, rr.hi).total;
      got.push(n + ':' + l + '/' + r);
      if (l !== want[n][0] || r !== want[n][1]) okAll = false;
    }
    check('exceptional classes / roots for n = 1..8 are 1/0, 3/2, 6/8, 10/20, 16/40, 27/72, 56/126, 240/240', okAll, got.join(' '));
    var t6 = classes(6, -1, -1, 0, 2).types.map(function (x) { return x.a + ':' + x.mult; }).join(',');
    check('six points: types e_i (6), h - e_i - e_j (15), 2h - five e (6)', t6 === '0:6,1:15,2:6', t6);
    var t8 = {}; classes(8, -1, -1, 0, 6).types.forEach(function (x) { t8[x.a] = (t8[x.a] || 0) + x.mult; });
    check('eight points: 8, 28, 56, 56, 56, 28, 8 by degree 0..6', JSON.stringify(t8) === '{"0":8,"1":28,"2":56,"3":56,"4":56,"5":28,"6":8}', JSON.stringify(t8));
    var c9 = [];
    for (var A = 2; A <= 12; A += 5) c9.push(classes(9, -1, -1, -1, A).total);
    check('nine points: count keeps growing with the degree bound', c9[0] < c9[1] && c9[1] < c9[2], 'a <= 2, 7, 12: ' + c9.join(', '));
    check('nine points: degrees 0, 1, 2 hold exactly 240 roots, and so does every window of three degrees checked',
      [-6, -3, 0, 3, 6].every(function (a0) { return classes(9, -2, 0, a0, a0 + 2).total === 240; }), String(classes(9, -2, 0, 0, 2).total));
    check('degreeRange is unbounded above at n = 9 for lines', degreeRange(9, -1, -1).hi === null && degreeRange(9, -1, -1).lo === -1);

    var G = lines27(), deg = G.meet.map(function (row, i) { return row.filter(function (v, j) { return j !== i && v === 1; }).length; });
    var edges = 0, offOK = true;
    G.meet.forEach(function (row, i) { row.forEach(function (v, j) { if (j > i) { if (v === 1) edges++; if (v !== 0 && v !== 1) offOK = false; } }); });
    check('27 lines: every line meets 10 others, 135 meeting pairs, distinct lines meet 0 or 1', deg.every(function (d) { return d === 10; }) && edges === 135 && offOK, 'edges ' + edges);
    function rule(p, q) {
      var a = p.name, b = q.name, K = p.kind + q.kind, has = function (L, i) { return L.indexOf(i) > 0; };
      if (K === 'EE' || K === 'CC') return 0;
      if (K === 'EL') return has(b, a[1]) ? 1 : 0;
      if (K === 'LE') return has(a, b[1]) ? 1 : 0;
      if (K === 'EC' || K === 'CE') return a[1] !== b[1] ? 1 : 0;
      if (K === 'LL') return (a[1] !== b[1] && a[1] !== b[2] && a[2] !== b[1] && a[2] !== b[2]) ? 1 : 0;
      if (K === 'LC') return has(a, b[1]) ? 1 : 0;
      if (K === 'CL') return has(b, a[1]) ? 1 : 0;
      return -1;
    }
    var agree = true;
    G.lines.forEach(function (p, i) { G.lines.forEach(function (q, j) { if (i !== j && rule(p, q) !== G.meet[i][j]) agree = false; }); });
    check('intersection numbers agree with the six blow-up rules', agree);

    if (global.Lie) {
      var f4 = global.Lie.F4(), Lg = f4.roots.filter(function (r) { return global.Lie.squaredLength(r) === 2; });
      var Sh = f4.roots.filter(function (r) { return global.Lie.squaredLength(r) === 1; });
      check('W(F4): one orbit of 24 long roots, one of 24 short', f4.orbit(Lg[0]).length === 24 && f4.orbit(Sh[0]).length === 24);
      // Each short root s picks out the long roots maximising <v, s>: an octahedral cell (6 vertices), the same height for all 24.
      var cells = Sh.map(function (sr) {
        var ips = Lg.map(function (v) { return global.Lie.dot(v, sr); }), mx = Math.max.apply(null, ips);
        return mx + ':' + ips.filter(function (x) { return x === mx; }).length;
      });
      check('short roots point at the 24 octahedral cells of the long 24-cell', cells.every(function (c) { return c === '1:6'; }), cells[0]);
      check('W(E6) orbit of the minuscule weight has 27 elements', minusculeOrbit(6) === 27, String(minusculeOrbit(6)));
      check('W(E7) orbit of the minuscule weight has 56 elements', minusculeOrbit(7) === 56, String(minusculeOrbit(7)));
      var W = minusculeWeights(6), ip = W.map(function (p) { return W.map(function (q) { var d = 0; for (var t = 0; t < 8; t++) d += p[t] * q[t]; return Math.round(d * 3); }); });
      var vals = {}; ip.forEach(function (row, i) { row.forEach(function (v, j) { if (i !== j) vals[v] = (vals[v] || 0) + 1; }); });
      check('27 weights: inner products 4/3 with itself, 1/3 with 16 others, -2/3 with 10', JSON.stringify(vals) === '{"1":432,"-2":270}' && ip[0][0] === 4, JSON.stringify(vals));
      var Aw = ip.map(function (row, i) { return row.map(function (v, j) { return i !== j && v === -2 ? 1 : 0; }); });
      var Al = G.meet.map(function (row, i) { return row.map(function (v, j) { return i !== j && v === 1 ? 1 : 0; }); });
      check('weights at inner product -2/3 form the same graph as meeting lines (explicit isomorphism)', !!isomorphism(Al, Aw));
      check('Lie.E6 has 72 roots, Lie.E7 has 126', global.Lie.E6().roots.length === 72 && global.Lie.E7().roots.length === 126);
    }
    return out;
  }

  var api = {
    el: el, coords: coords, jordan: jordan, T: T, S: S, N: N, detTerms: detTerms,
    cayleyHamilton: cayleyHamilton, jordanIdentity: jordanIdentity, associator: associator,
    rankOne: rankOne, maxAbs: maxAbs, parseOct: parseOct, fmtOct: fmtOct, fmtNum: fmtNum,
    randomEl: randomEl, defaultX: DEFAULT_X, oct: { add: add8, scale: sc8, conj: conj8, norm: n8 },
    degreeRange: degreeRange, classes: classes, lines27: lines27, minusculeOrbit: minusculeOrbit,
    runChecks: runChecks
  };
  global.EA07 = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
