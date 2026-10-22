// EA06: computations for Part 6 (the octonions). Attaches one global, EA06;
// no DOM access.
//
// 1. Sign conventions. A Fano plane on e1..e7 with an orientation of each of
//    its seven lines defines a product of basis units (e_a e_b = +e_c along
//    the line's cycle, -e_c against it, e_i^2 = -1). There are 30 Fano planes
//    on seven labelled points and 2^7 orientations of each: 3840 tables. The
//    page counts which give an alternative (and which a normed) algebra, with
//    integer arithmetic on signed basis units.
// 2. Laws on random elements. Cayley-Dickson doubling builds R, C, H, O, S;
//    seeded random unit elements test five laws in each.
(function (root) {
  'use strict';

  // ── 1. sign conventions ──
  var BAEZ = [[1, 2, 4], [2, 3, 5], [3, 4, 6], [4, 5, 7], [5, 6, 1], [6, 7, 2], [7, 1, 3]];

  var PLANES = null;
  function planes() {
    if (PLANES) return PLANES;
    var trip = [];
    for (var a = 1; a <= 7; a++) for (var b = a + 1; b <= 7; b++) for (var c = b + 1; c <= 7; c++) trip.push([a, b, c]);
    PLANES = [];
    (function search(ch, st, cov) {
      if (ch.length === 7) { PLANES.push(ch.slice()); return; }
      for (var k = st; k < trip.length; k++) {
        var t = trip[k], ps = [t[0] * 10 + t[1], t[0] * 10 + t[2], t[1] * 10 + t[2]];
        if (ps.some(function (p) { return cov[p]; })) continue;
        ps.forEach(function (p) { cov[p] = 1; }); ch.push(t);
        search(ch, k + 1, cov);
        ch.pop(); ps.forEach(function (p) { delete cov[p]; });
      }
    })([], 0, {});
    return PLANES;
  }

  // lines with the lines whose bit is set in mask reversed
  function orient(lines, mask) {
    return lines.map(function (t, i) { return (mask >> i) & 1 ? [t[0], t[2], t[1]] : t.slice(); });
  }
  // S[i][j] = sign, U[i][j] = unit of e_i e_j
  function table(lines) {
    var S = [], U = [];
    for (var i = 0; i < 8; i++) { S.push([]); U.push([]); for (var j = 0; j < 8; j++) { S[i].push(1); U[i].push(i ^ j); } }
    for (var k = 0; k < 8; k++) { U[0][k] = k; U[k][0] = k; }
    for (var m = 1; m < 8; m++) { S[m][m] = -1; U[m][m] = 0; }
    lines.forEach(function (t) {
      [[t[0], t[1], t[2]], [t[1], t[2], t[0]], [t[2], t[0], t[1]]].forEach(function (x) {
        S[x[0]][x[1]] = 1; U[x[0]][x[1]] = x[2]; S[x[1]][x[0]] = -1; U[x[1]][x[0]] = x[2];
      });
    });
    return { S: S, U: U };
  }
  // [e_i, e_j, e_k] = coefficient times e_unit; both groupings land on the same unit
  function assoc(T, i, j, k) {
    var u1 = T.U[i][j], l = T.S[i][j] * T.S[u1][k], ul = T.U[u1][k];
    var u2 = T.U[j][k], r = T.S[j][k] * T.S[i][u2], ur = T.U[i][u2];
    if (ul !== ur) throw new Error('not a Fano table');
    return l - r;
  }
  // Alternative <=> the associator changes sign under swapping any two
  // arguments; checked on all 512 basis triples. Returns the failures.
  function altFailures(T) {
    var bad = 0;
    for (var i = 0; i < 8; i++) for (var j = 0; j < 8; j++) for (var k = 0; k < 8; k++) {
      var a = assoc(T, i, j, k);
      if (a + assoc(T, j, i, k) !== 0 || a + assoc(T, i, k, j) !== 0) bad++;
    }
    return bad;
  }
  // Normed <=> <ac, bd> + <ad, bc> = 2 <a, b><c, d> on all 4096 basis quadruples.
  function isNormed(T) {
    function dot(a, c, b, d) { return T.U[a][c] === T.U[b][d] ? T.S[a][c] * T.S[b][d] : 0; }
    for (var a = 0; a < 8; a++) for (var b = 0; b < 8; b++) for (var c = 0; c < 8; c++) for (var d = 0; d < 8; d++)
      if (dot(a, c, b, d) + dot(a, d, b, c) !== (a === b && c === d ? 2 : 0)) return false;
    return true;
  }
  // A concrete failure of (xx)y = x(xy) with x = e_a + e_b, y = e_c, or null.
  function witness(T) {
    function mul(x, y) {
      var r = [0, 0, 0, 0, 0, 0, 0, 0];
      for (var i = 0; i < 8; i++) if (x[i]) for (var j = 0; j < 8; j++) if (y[j]) r[T.U[i][j]] += T.S[i][j] * x[i] * y[j];
      return r;
    }
    for (var a = 1; a < 8; a++) for (var b = a + 1; b < 8; b++) for (var c = 1; c < 8; c++) {
      if (c === a || c === b) continue;
      var x = [0, 0, 0, 0, 0, 0, 0, 0], y = [0, 0, 0, 0, 0, 0, 0, 0];
      x[a] = 1; x[b] = 1; y[c] = 1;
      var l = mul(mul(x, x), y), r = mul(x, mul(x, y));
      if (l.some(function (v, t) { return v !== r[t]; })) return { a: a, b: b, c: c, left: l, right: r };
    }
    return null;
  }
  // The 7-bit masks of reversed lines when e_p -> -e_p for p in a set.
  function signFlipMasks(lines) {
    var gens = [];
    for (var p = 1; p <= 7; p++) gens.push(lines.reduce(function (s, t, i) { return s | (t.indexOf(p) >= 0 ? 1 << i : 0); }, 0));
    var span = { 0: 1 };
    gens.forEach(function (g) { Object.keys(span).forEach(function (x) { span[(+x) ^ g] = 1; }); });
    return Object.keys(span).map(Number).sort(function (a, b) { return a - b; });
  }
  // Every table: counts of alternative and normed ones.
  var CENSUS = null;
  function census() {
    if (CENSUS) return CENSUS;
    var P = planes(), alt = 0, nor = 0, both = 0, perPlane = {}, failCounts = {};
    P.forEach(function (pl, pi) {
      var cnt = 0;
      for (var m = 0; m < 128; m++) {
        var T = table(orient(pl, m)), f = altFailures(T), N = isNormed(T);
        if (!f) { alt++; cnt++; }
        if (N) nor++;
        if (!f && N) both++;
        failCounts[f] = (failCounts[f] || 0) + 1;
      }
      perPlane[cnt] = (perPlane[cnt] || 0) + 1;
    });
    CENSUS = { planes: P.length, tables: P.length * 128, alternative: alt, normed: nor, both: both, perPlane: perPlane, failCounts: failCounts };
    return CENSUS;
  }

  // ── 2. laws on random elements ──
  // Cayley-Dickson: (a, b)(c, d) = (ac - conj(d) b, da + b conj(c)), on arrays of length 2^k.
  function conj(a) { return a.map(function (x, i) { return i ? -x : x; }); }
  function cd(p, q) {
    var n = p.length;
    if (n === 1) return [p[0] * q[0]];
    var h = n / 2, a = p.slice(0, h), b = p.slice(h), c = q.slice(0, h), d = q.slice(h);
    var x = cd(a, c), y = cd(conj(d), b), z = cd(d, a), w = cd(b, conj(c));
    return x.map(function (v, i) { return v - y[i]; }).concat(z.map(function (v, i) { return v + w[i]; }));
  }
  function sub(a, b) { return a.map(function (x, i) { return x - b[i]; }); }
  function norm(a) { return Math.sqrt(a.reduce(function (s, x) { return s + x * x; }, 0)); }
  function mulberry32(seed) {
    return function () {
      seed |= 0; seed = seed + 0x6D2B79F5 | 0;
      var t = Math.imul(seed ^ seed >>> 15, 1 | seed);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function unit(rand, n) {
    var v = [];
    for (var i = 0; i < n; i++) {
      var u = 1 - rand(), w = rand();
      v.push(Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * w));
    }
    var r = norm(v);
    return v.map(function (x) { return x / r; });
  }
  var ALGEBRAS = [{ key: 'R', name: 'ℝ', dim: 1 }, { key: 'C', name: 'ℂ', dim: 2 }, { key: 'H', name: 'ℍ', dim: 4 },
                  { key: 'O', name: '𝕆', dim: 8 }, { key: 'S', name: '𝕊', dim: 16 }];
  var LAWS = [
    { key: 'comm', name: 'commutative', eq: 'ab = ba', f: function (a, b) { return norm(sub(cd(a, b), cd(b, a))); } },
    { key: 'assoc', name: 'associative', eq: '(ab)c = a(bc)', f: function (a, b, c) { return norm(sub(cd(cd(a, b), c), cd(a, cd(b, c)))); } },
    { key: 'alt', name: 'alternative', eq: '(aa)b = a(ab)', f: function (a, b) { return norm(sub(cd(cd(a, a), b), cd(a, cd(a, b)))); } },
    { key: 'mouf', name: 'Moufang', eq: 'a(b(ac)) = ((ab)a)c', f: function (a, b, c) { return norm(sub(cd(a, cd(b, cd(a, c))), cd(cd(cd(a, b), a), c))); } },
    { key: 'norm', name: 'normed', eq: '|ab| = |a||b|', f: function (a, b) { return Math.abs(norm(cd(a, b)) - 1); } }
  ];
  // residuals of one law in one algebra over N seeded random unit triples
  function sampleLaw(lawIdx, algIdx, N, seed) {
    var rand = mulberry32(seed * 7919 + lawIdx * 131 + algIdx * 17 + 1), n = ALGEBRAS[algIdx].dim, f = LAWS[lawIdx].f, out = [];
    for (var s = 0; s < N; s++) out.push(f(unit(rand, n), unit(rand, n), unit(rand, n)));
    return out;
  }
  function basis(n, i) { var v = new Array(n).fill(0); v[i] = 1; return v; }
  // Exact mean of |[a,b,c]|^2 (or |ab - ba|^2) over uniform unit a, b, c: the
  // law is multilinear, so for Gaussian vectors the mean square is the sum over
  // basis triples, and dividing by E|g|^2 = n per argument gives unit vectors.
  function exactMeanSquare(lawKey, n) {
    var s = 0;
    for (var i = 0; i < n; i++) for (var j = 0; j < n; j++) {
      if (lawKey === 'comm') { var d = sub(cd(basis(n, i), basis(n, j)), cd(basis(n, j), basis(n, i))); s += d.reduce(function (t, x) { return t + x * x; }, 0); continue; }
      for (var k = 0; k < n; k++) {
        var a = basis(n, i), b = basis(n, j), c = basis(n, k), e = sub(cd(cd(a, b), c), cd(a, cd(b, c)));
        s += e.reduce(function (t, x) { return t + x * x; }, 0);
      }
    }
    var pow = lawKey === 'comm' ? n * n : n * n * n;
    return { sum: s, denom: pow, value: s / pow };
  }

  function runChecks() {
    var out = [];
    function chk(name, ok, detail) { out.push({ name: name, ok: !!ok, detail: detail || '' }); }
    var C = census();
    chk('30 Fano planes on seven labelled points', C.planes === 30);
    chk('480 of 3840 sign tables are alternative', C.tables === 3840 && C.alternative === 480, C.alternative + ' / ' + C.tables);
    chk('the same 480 are normed', C.normed === 480 && C.both === 480);
    chk('every plane has exactly 16 alternative orientations', C.perPlane[16] === 30);
    chk('every other table fails on 144 of 512 basis triples', Object.keys(C.failCounts).join() === '0,144' && C.failCounts[144] === 3360);
    var good = [];
    for (var m = 0; m < 128; m++) if (!altFailures(table(orient(BAEZ, m)))) good.push(m);
    var span = signFlipMasks(BAEZ);
    chk("Baez's table is alternative and normed", good[0] === 0 && isNormed(table(BAEZ)));
    chk('alternative orientations of the Baez plane = sign flips of units', good.join() === span.join(), good.length + ' masks');
    var wts = {}; span.forEach(function (x) { var w = 0; for (; x; x >>= 1) w += x & 1; wts[w] = (wts[w] || 0) + 1; });
    chk('those 16 masks have weights 0, 3, 4, 7 (x1, 7, 7, 1): the Hamming code', wts[0] === 1 && wts[3] === 7 && wts[4] === 7 && wts[7] === 1);
    var ext = span.map(function (x) { var w = 0; for (; x; x >>= 1) w += x & 1; return w + w % 2; }).sort(function (p, q) { return p - q; });
    chk('with a parity bit: weights 0, 4 (x14), 8, the extended code H8 of Part 9', ext.join() === '0,4,4,4,4,4,4,4,4,4,4,4,4,4,4,8');
    chk('Baez table has no alternativity witness', witness(table(BAEZ)) === null);
    chk('one reversed line gives a witness', witness(table(orient(BAEZ, 1))) !== null);
    var eo = exactMeanSquare('assoc', 8), eh = exactMeanSquare('assoc', 4), es = exactMeanSquare('assoc', 16);
    chk('octonions: basis associators sum to 672, mean square 21/16', eo.sum === 672 && eo.value === 21 / 16);
    chk('quaternions: every basis associator is 0', eh.sum === 0);
    var ec = exactMeanSquare('comm', 4);
    chk('quaternion commutator mean square 3/2', ec.value === 1.5, ec.sum + ' / ' + ec.denom);
    chk('sedenion associator mean square', es.value > eo.value, es.sum + ' / ' + es.denom);
    // which laws hold, across 20 seeds (residual below 1e-12 on all samples)
    var expect = [[1, 1, 1, 1, 1], [1, 1, 1, 1, 1], [0, 1, 1, 1, 1], [0, 0, 1, 1, 1], [0, 0, 0, 0, 0]], patternOK = 0, meanOK = 0;
    for (var seed = 1; seed <= 20; seed++) {
      var ok = true;
      for (var ai = 0; ai < 5; ai++) for (var li = 0; li < 5; li++) {
        var r = sampleLaw(li, ai, 200, seed), mx = Math.max.apply(null, r);
        if ((mx < 1e-12) !== !!expect[ai][li]) ok = false;
      }
      if (ok) patternOK++;
      var oa = sampleLaw(1, 3, 600, seed), ms = oa.reduce(function (s, x) { return s + x * x; }, 0) / oa.length;
      if (Math.abs(ms - 21 / 16) < 0.1) meanOK++;
    }
    chk('hold/fail pattern (R, C hold all; H loses comm; O loses assoc; S loses all five) on 20 of 20 seeds', patternOK === 20, patternOK + ' / 20');
    chk('octonion sample mean square within 0.1 of 21/16 (600 samples) on 20 of 20 seeds', meanOK === 20, meanOK + ' / 20');
    return out;
  }

  var api = { BAEZ: BAEZ, planes: planes, orient: orient, table: table, altFailures: altFailures, isNormed: isNormed,
              witness: witness, signFlipMasks: signFlipMasks, census: census, cd: cd, ALGEBRAS: ALGEBRAS, LAWS: LAWS,
              sampleLaw: sampleLaw, exactMeanSquare: exactMeanSquare, runChecks: runChecks };
  root.EA06 = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
