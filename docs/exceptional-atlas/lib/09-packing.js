// 09-packing.js: exact arithmetic behind Exceptional Atlas part 9 (sphere packing and
// the Leech lattice). E8 shell counts from the lattice's definition, Delsarte's
// kissing-number certificates as Gegenbauer expansions, the Hamming and Golay codes,
// Construction A shell counts, the Leech lattice's minimal vectors and theta series.
// Attaches the global EA09 (and module.exports in node). Touches no DOM at load time.
(function (root) {
  'use strict';

  // ── divisor sums ────────────────────────────────────────────────────────────────
  function divisors(n) { var d = []; for (var i = 1; i <= n; i++) if (n % i === 0) d.push(i); return d; }
  function sigma3(n) { return divisors(n).reduce(function (s, d) { return s + d * d * d; }, 0); }
  // sum of d^3 over divisors d with n/d odd
  function sigma3Odd(n) { return divisors(n).reduce(function (s, d) { return (n / d) % 2 ? s + d * d * d : s; }, 0); }

  // ── E8 shells, counted coordinate by coordinate ─────────────────────────────────
  // E8 = integer vectors with even coordinate sum, plus vectors with every coordinate
  // in Z + 1/2 and even sum. Count each family's vectors of squared length 2n by
  // adding one coordinate at a time and tracking (squared length, sum parity).
  // For the half-integer family write y = 2x (all odd): |y|^2 = 4|x|^2, and sum x
  // is even exactly when sum y is divisible by 4.
  function familyCounts(maxNorm, odd) {
    var scale = odd ? 4 : 1, M = maxNorm * scale, mod = odd ? 4 : 2;
    var lim = Math.floor(Math.sqrt(M)), A = [], i, s, p, x;
    for (s = 0; s <= M; s++) { A.push(new Array(mod).fill(0)); }
    A[0][0] = 1;
    for (var c = 0; c < 8; c++) {
      var B = [];
      for (s = 0; s <= M; s++) B.push(new Array(mod).fill(0));
      for (s = 0; s <= M; s++) for (p = 0; p < mod; p++) {
        if (!A[s][p]) continue;
        for (x = -lim; x <= lim; x++) {
          if (odd && Math.abs(x) % 2 === 0) continue;
          var s2 = s + x * x;
          if (s2 > M) continue;
          B[s2][(((p + x) % mod) + mod) % mod] += A[s][p];
        }
      }
      A = B;
    }
    var out = [];
    for (i = 0; i <= maxNorm; i++) out.push(A[i * scale][0]);
    return out; // out[m] = vectors of squared length m in this family
  }
  // rows n = 1..N: { n, norm, int, half, total, formula, sigma3 }
  function e8Shells(N) {
    var I = familyCounts(2 * N, false), H = familyCounts(2 * N, true), rows = [];
    for (var n = 1; n <= N; n++) {
      var tot = I[2 * n] + H[2 * n];
      rows.push({ n: n, norm: 2 * n, int: I[2 * n], half: H[2 * n], total: tot,
        sigma3: sigma3(n), formula: 240 * sigma3(n), divisors: divisors(n) });
    }
    return rows;
  }

  // ── exact rationals ────────────────────────────────────────────────────────────
  function gcd(a, b) { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) { var t = a % b; a = b; b = t; } return a; }
  function Q(n, d) {
    n = BigInt(n); d = d === undefined ? 1n : BigInt(d);
    if (d < 0n) { n = -n; d = -d; }
    var g = gcd(n, d) || 1n;
    return { n: n / g, d: d / g };
  }
  function qadd(a, b) { return Q(a.n * b.d + b.n * a.d, a.d * b.d); }
  function qsub(a, b) { return Q(a.n * b.d - b.n * a.d, a.d * b.d); }
  function qmul(a, b) { return Q(a.n * b.n, a.d * b.d); }
  function qdiv(a, b) { return Q(a.n * b.d, a.d * b.n); }
  function qstr(a) { return a.d === 1n ? String(a.n) : a.n + '/' + a.d; }
  function qnum(a) { return Number(a.n) / Number(a.d); }

  // ── Delsarte certificates ─────────────────────────────────────────────────────
  // For unit vectors in R^n, the Gegenbauer polynomials G_k (scaled so G_k(1) = 1)
  // are orthogonal for the weight (1 - t^2)^((n-3)/2). Moments of that weight,
  // normalised: E[t^(2j)] = 1*3*...*(2j-1) / (n (n+2) ... (n+2j-2)), odd moments 0.
  // Delsarte: if f = sum f_k G_k with f_0 > 0, f_k >= 0, and f(t) <= 0 on
  // [-1, 1/2], at most f(1)/f_0 unit vectors are pairwise >= 60 degrees apart.
  function polyFromRoots(roots, R) {
    // R: arithmetic {zero, one, add, sub, mul}; roots in that arithmetic
    var p = [R.one];
    roots.forEach(function (r) {
      var q = [];
      for (var i = 0; i <= p.length; i++) q.push(R.zero);
      for (i = 0; i < p.length; i++) {
        q[i + 1] = R.add(q[i + 1], p[i]);
        q[i] = R.sub(q[i], R.mul(p[i], r));
      }
      p = q;
    });
    return p;
  }
  function polyMul(a, b, R) {
    var c = [];
    for (var i = 0; i < a.length + b.length - 1; i++) c.push(R.zero);
    a.forEach(function (x, i) { b.forEach(function (y, j) { c[i + j] = R.add(c[i + j], R.mul(x, y)); }); });
    return c;
  }
  var RQ = { zero: Q(0), one: Q(1), add: qadd, sub: qsub, mul: qmul, div: qdiv, of: function (v) { return v; } };
  var RF = { zero: 0, one: 1, add: function (a, b) { return a + b; }, sub: function (a, b) { return a - b; },
    mul: function (a, b) { return a * b; }, div: function (a, b) { return a / b; }, of: function (v) { return v; } };
  function moments(n, K, R) {
    var m = [R.one];
    for (var k = 1; k <= K; k++) {
      if (k % 2) m.push(R.zero);
      else m.push(R.mul(m[k - 2], R === RQ ? Q(k - 1, n + k - 2) : (k - 1) / (n + k - 2)));
    }
    return m;
  }
  // Gegenbauer polynomials by Gram-Schmidt on 1, t, t^2, ... against the moments,
  // then scaled so G_k(1) = 1.
  function gegenbauer(n, K, R) {
    var m = moments(n, 2 * K, R), G = [];
    function ip(p, q) { return polyMul(p, q, R).reduce(function (s, c, i) { return R.add(s, R.mul(c, m[i])); }, R.zero); }
    for (var k = 0; k <= K; k++) {
      var p = [];
      for (var i = 0; i < k; i++) p.push(R.zero);
      p.push(R.one);
      G.forEach(function (g) {
        var c = R.div(ip(p, g), ip(g, g));
        g.forEach(function (gi, i) { p[i] = R.sub(p[i], R.mul(c, gi)); });
      });
      var at1 = p.reduce(function (s, c) { return R.add(s, c); }, R.zero);
      G.push(p.map(function (c) { return R.div(c, at1); }));
    }
    return { G: G, ip: ip };
  }
  function evalPoly(p, t, R) { return p.reduceRight(function (s, c) { return R.add(R.mul(s, t), c); }, R.zero); }
  // f = product of (t - r) over roots; returns its Gegenbauer coefficients and bound
  function delsarte(n, roots, exact) {
    var R = exact ? RQ : RF;
    var f = polyFromRoots(roots, R), K = f.length - 1, gb = gegenbauer(n, K, R);
    var coeffs = gb.G.map(function (g) { return R.div(gb.ip(f, g), gb.ip(g, g)); });
    var f1 = evalPoly(f, R.one, R);
    var nonneg = coeffs.every(function (c) { return exact ? c.n >= 0n : c >= -1e-12; });
    return { f: f, coeffs: coeffs, f1: f1, bound: R.div(f1, coeffs[0]), valid: nonneg && (exact ? coeffs[0].n > 0n : coeffs[0] > 0) };
  }
  // The certificates: zeros at the inner products between distinct minimal vectors
  // (double zeros inside (-1, 1/2)), scaled to unit length.
  var E8_ROOTS = [Q(-1), Q(-1, 2), Q(-1, 2), Q(0), Q(0), Q(1, 2)];
  var LEECH_ROOTS = [Q(-1), Q(-1, 2), Q(-1, 2), Q(-1, 4), Q(-1, 4), Q(0), Q(0), Q(1, 4), Q(1, 4), Q(1, 2)];
  // the movable version used by the figure: (t+1)(t-a)^2(t-b)^2(t-1/2)
  function e8Family(a, b) { return delsarte(8, [-1, a, a, b, b, 0.5], false); }

  // ── codes ──────────────────────────────────────────────────────────────────────
  function span(gens, len) {
    var words = [];
    for (var mask = 0; mask < (1 << gens.length); mask++) {
      var w = new Array(len).fill(0);
      gens.forEach(function (g, i) { if (mask & (1 << i)) for (var j = 0; j < len; j++) w[j] ^= g[j]; });
      words.push(w);
    }
    return words;
  }
  function weight(w) { return w.reduce(function (a, b) { return a + b; }, 0); }
  function byWeight(a, b) {
    var d = weight(a) - weight(b);
    if (d) return d;
    for (var i = 0; i < a.length; i++) if (a[i] !== b[i]) return b[i] - a[i];
    return 0;
  }
  // extended Hamming [8, 4, 4]: the [7, 4] Hamming code (columns of the parity
  // check are 1..7 in binary) plus an overall parity bit
  function hamming8() {
    var gens = [[1, 1, 1, 0, 0, 0, 0, 1], [1, 0, 0, 1, 1, 0, 0, 1], [0, 1, 0, 1, 0, 1, 0, 1], [1, 1, 0, 1, 0, 0, 1, 0]];
    return span(gens, 8).sort(byWeight);
  }
  // extended binary Golay [24, 12, 8]: cyclic shifts of g(x) = 1 + x^2 + x^4 + x^5
  // + x^6 + x^10 + x^11 generate the [23, 12, 7] quadratic-residue code; add parity.
  function golay24() {
    var g = [0, 2, 4, 5, 6, 10, 11], gens = [];
    for (var s = 0; s < 12; s++) {
      var w = new Array(24).fill(0);
      g.forEach(function (e) { w[e + s] = 1; });
      w[23] = weight(w.slice(0, 23)) % 2;
      gens.push(w);
    }
    return span(gens, 24);
  }
  function weightDistribution(words) {
    var d = {};
    words.forEach(function (w) { var k = weight(w); d[k] = (d[k] || 0) + 1; });
    return d;
  }

  // Construction A: vectors x in Z^len with x = c (mod 2), of squared length m.
  // Count those for one codeword of weight w: odd entries on its support, even off it.
  function coordCounts(maxNorm, odd) {
    var c = new Array(maxNorm + 1).fill(0);
    for (var x = -Math.floor(Math.sqrt(maxNorm)); x * x <= maxNorm; x++) if ((Math.abs(x) % 2 === 1) === odd) c[x * x]++;
    return c;
  }
  function convolve(a, b, M) {
    var c = new Array(M + 1).fill(0);
    for (var i = 0; i <= M; i++) if (a[i]) for (var j = 0; i + j <= M; j++) c[i + j] += a[i] * b[j];
    return c;
  }
  function constructionACount(w, len, m) {
    var o = coordCounts(m, true), e = coordCounts(m, false), acc = new Array(m + 1).fill(0);
    acc[0] = 1;
    for (var i = 0; i < len; i++) acc = convolve(acc, i < w ? o : e, m);
    return acc[m];
  }
  // the vectors themselves, for small shells (used to list them in the figure)
  function constructionAVectors(c, m) {
    var out = [], len = c.length, lim = Math.floor(Math.sqrt(m)), cur = new Array(len).fill(0);
    (function rec(i, s) {
      if (i === len) { if (s === m) out.push(cur.slice()); return; }
      for (var x = -lim; x <= lim; x++) {
        if ((Math.abs(x) % 2) !== c[i] || s + x * x > m) continue;
        cur[i] = x; rec(i + 1, s + x * x);
      }
      cur[i] = 0;
    })(0, 0);
    return out;
  }

  // nearest-codeword decoding: tally outcomes over every codeword and every error
  // pattern of each weight
  function decode(code, r) {
    var best = Infinity, near = [];
    code.forEach(function (c) {
      var d = 0;
      for (var i = 0; i < r.length; i++) if (c[i] !== r[i]) d++;
      if (d < best) { best = d; near = [c]; } else if (d === best) near.push(c);
    });
    return { distance: best, candidates: near };
  }
  function decoderTally(code) {
    var len = code[0].length, tally = {};
    for (var mask = 1; mask < (1 << len); mask++) {
      var e = [], w = 0;
      for (var i = 0; i < len; i++) { e.push((mask >> i) & 1); w += e[i]; }
      if (w > 3) continue;
      var t = tally[w] || (tally[w] = { patterns: 0, corrected: 0, tie: 0, wrong: 0, tieSizes: {} });
      code.forEach(function (c) {
        var r = c.map(function (b, i) { return b ^ e[i]; }), d = decode(code, r);
        t.patterns++;
        if (d.candidates.length > 1) { t.tie++; t.tieSizes[d.candidates.length] = (t.tieSizes[d.candidates.length] || 0) + 1; }
        else if (d.candidates[0].every(function (b, i) { return b === c[i]; })) t.corrected++;
        else t.wrong++;
      });
    }
    return tally;
  }

  // ── the Leech lattice (Construction B plus a glue vector, scaled by sqrt 8) ─────
  // In these coordinates x is in the lattice iff all x_i have one parity m, the set
  // {i : x_i = m + 2 mod 4} is a Golay codeword (so its complement is one too), and
  // sum x_i = 4m mod 8 (Conway and Sloane, SPLAG ch. 4, sec. 11).
  function leechMember(x, codeSet) {
    var m = ((x[0] % 2) + 2) % 2, key = 0, sum = 0;
    for (var i = 0; i < 24; i++) {
      if ((((x[i] % 2) + 2) % 2) !== m) return false;
      var r = ((x[i] % 4) + 4) % 4;
      if (r === (m + 2) % 4) key |= (1 << i);
      sum += x[i];
    }
    return codeSet.has(key) && (((sum - 4 * m) % 8) + 8) % 8 === 0;
  }
  function codeKeys(code) {
    var s = new Set();
    code.forEach(function (w) { var k = 0; w.forEach(function (b, i) { if (b) k |= (1 << i); }); s.add(k); });
    return s;
  }
  // Part 9's recipe, read literally. B = {x in Z^24 : x mod 2 is a codeword, 4 | sum x};
  // the lattice is 2B together with its translate by g = (-3, 1, ..., 1), before the
  // scaling by 1/sqrt 8. (Leaving B undoubled puts norm-1 vectors into the scaled set.)
  function constructionB(x, codeSet) {
    var key = 0, sum = 0;
    for (var i = 0; i < 24; i++) { if (x[i] !== Math.round(x[i])) return false; if (x[i] % 2) key |= (1 << i); sum += x[i]; }
    return codeSet.has(key) && sum % 4 === 0;
  }
  function leechRecipe(x, codeSet) {
    return constructionB(x.map(function (v) { return v / 2; }), codeSet) ||
      constructionB(x.map(function (v, i) { return (v - (i ? 1 : -3)) / 2; }), codeSet);
  }
  // Generators of that set: 2 x a basis of the code (all weights are multiples of 4),
  // 4(e_i +- e_j), and g.
  function leechGenerators(code) {
    var gens = [], seen = [], i, j, rows = code.filter(function (w) { return weight(w) === 8; });
    // greedy basis of octads over F_2
    rows.forEach(function (w) {
      var k = 0; w.forEach(function (b, t) { if (b) k |= (1 << t); });
      seen.forEach(function (r) { if ((k ^ r) >>> 0 < k >>> 0) k ^= r; });
      if (k) { seen.push(k); seen.sort(function (a, b) { return (b >>> 0) - (a >>> 0); }); gens.push(w.map(function (b) { return 2 * b; })); }
    });
    for (i = 0; i < 23; i++) for (j = -1; j <= 1; j += 2) { var v = new Array(24).fill(0); v[i] = 4; v[i + 1] = 4 * j; gens.push(v); }
    gens.push([-3].concat(new Array(23).fill(1)));
    return gens;
  }

  // count lattice vectors of each candidate shape of squared length 32 (that is,
  // norm 4 after scaling by 1/sqrt 8), and of the shapes below it
  function leechShapeCounts(code) {
    var keys = codeKeys(code), counts = {};
    function tally(name, x) { if (leechMember(x, keys)) counts[name] = (counts[name] || 0) + 1; else counts[name] = counts[name] || 0; }
    var i, j, k, s, x;
    // (+-2^8, 0^16): the 2s must sit on a codeword of weight 8 (an octad)
    code.filter(function (w) { return weight(w) === 8; }).forEach(function (w) {
      var sup = [];
      w.forEach(function (b, t) { if (b) sup.push(t); });
      for (s = 0; s < 256; s++) {
        x = new Array(24).fill(0);
        for (k = 0; k < 8; k++) x[sup[k]] = (s >> k) & 1 ? -2 : 2;
        tally('2^8', x);
      }
    });
    // (-+3, +-1^23): the entries = 3 mod 4 (the -1s and a +3) must form a codeword,
    // so enumerate that codeword and the position of the entry of size 3
    code.forEach(function (w) {
      for (j = 0; j < 24; j++) {
        x = w.map(function (b) { return b ? -1 : 1; });
        x[j] = w[j] ? 3 : -3;
        tally('3,1^23', x);
      }
    });
    // (+-4^2, 0^22); and shapes that must fail: (+-4, 0^23), (4, 2^4, 0^19) on sample
    // supports, (+-1^24) on every codeword
    for (i = 0; i < 24; i++) for (j = i + 1; j < 24; j++) for (s = 0; s < 4; s++) {
      x = new Array(24).fill(0); x[i] = s & 1 ? -4 : 4; x[j] = s & 2 ? -4 : 4; tally('4^2', x);
    }
    for (i = 0; i < 24; i++) for (s = 0; s < 2; s++) { x = new Array(24).fill(0); x[i] = s ? -4 : 4; tally('4 (norm 16)', x); }
    for (i = 0; i < 20; i++) { x = new Array(24).fill(0); x[i] = 4; for (k = 1; k <= 4; k++) x[(i + k) % 24] = 2; tally('4,2^4', x); }
    code.forEach(function (w) { x = w.map(function (b) { return b ? -1 : 1; }); tally('1^24 (norm 24)', x); });
    return counts;
  }
  // theta series of the Leech lattice as E4^3 - 720 Delta, in Q = e^(2 pi i tau),
  // where the coefficient of Q^m counts vectors of squared length 2m (BigInt)
  function leechTheta(M) {
    var E4 = [1n], i, j;
    for (i = 1; i <= M; i++) E4.push(240n * BigInt(sigma3(i)));
    function mul(a, b) {
      var c = new Array(M + 1).fill(0n);
      for (i = 0; i <= M; i++) for (j = 0; i + j <= M; j++) c[i + j] += a[i] * b[j];
      return c;
    }
    var E43 = mul(mul(E4, E4), E4);
    var D = new Array(M + 1).fill(0n); D[0] = 1n;
    for (var n = 1; n <= M; n++) for (var r = 0; r < 24; r++) for (i = M; i >= n; i--) D[i] -= D[i - n];
    var Delta = [0n].concat(D.slice(0, M)); // q * prod (1 - q^n)^24
    return E43.map(function (c, m) { return c - 720n * Delta[m]; });
  }

  // ── the Cohn-Elkies family f = (a + b r^2) e^(-alpha r^2) in R^8 ────────────────
  // valid iff a > 0, a + 2b <= 0, b <= 0, a + 4b/alpha >= 0 (see the page's figure);
  // bound in units of E8's density: a alpha^4 / (pi^4 (a + 4b/alpha))
  function ceRatio(a, b, al) {
    if (!(a > 0 && b <= 0 && a + 2 * b <= 1e-12 && a + 4 * b / al >= -1e-12)) return null;
    var den = a + 4 * b / al;
    return den > 1e-12 ? a * Math.pow(al, 4) / (Math.pow(Math.PI, 4) * den) : null;
  }

  // ── checks ─────────────────────────────────────────────────────────────────────
  function runChecks() {
    var out = [];
    function check(name, ok, detail) { out.push({ name: 'EA09 ' + name, ok: !!ok, detail: detail || '' }); }

    var rows = e8Shells(30);
    check('E8 shells n = 1..30 equal 240 sigma3(n)', rows.every(function (r) { return r.total === r.formula; }),
      rows.slice(0, 5).map(function (r) { return r.total; }).join(', ') + ', ...; n = 30: ' + rows[29].total);
    check('largest count stays an exact integer', rows[29].total < Number.MAX_SAFE_INTEGER, String(rows[29].total));
    check('n = 1 splits 112 integer + 128 half-integer', rows[0].int === 112 && rows[0].half === 128);
    check('n = 2 splits 1136 + 1024', rows[1].int === 1136 && rows[1].half === 1024);
    check('half-integer family = 128 * sum of d^3 over d | n with n/d odd (n <= 30)',
      rows.every(function (r) { return r.half === 128 * sigma3Odd(r.n); }));
    check('odd shells are exactly 8/15 half-integer (n <= 30)',
      rows.every(function (r) { return r.n % 2 === 0 || r.half * 15 === r.total * 8; }));
    var v2 = function (n) { var k = 0; while (n % 2 === 0) { n /= 2; k++; } return k; }, byV = {};
    check('even shells: half-integer share strictly between 7/15 and 1/2, fixed by the power of 2 in n (n <= 30)',
      rows.every(function (r) {
        if (r.n % 2) return true;
        var key = v2(r.n), sh = r.half / r.total;
        if (byV[key] === undefined) byV[key] = r.half * 1e6 / r.total;
        return r.half * 15 > r.total * 7 && r.half * 2 < r.total && Math.abs(byV[key] - r.half * 1e6 / r.total) < 1e-6 && sh > 0;
      }), JSON.stringify(byV));
    check('table values 240 .. 140400 for n = 1..8',
      [240, 2160, 6720, 17520, 30240, 60480, 82560, 140400].every(function (v, i) { return rows[i].total === v; }));
    if (root.E8 && root.E8.lattice && root.E8.lattice.shell) {
      var ok = true, det = [];
      for (var n = 1; n <= 4; n++) { var L = root.E8.lattice.shell(2 * n).length; det.push(L); if (L !== rows[n - 1].total) ok = false; }
      check('explicit enumeration (e8-math.js) agrees for n <= 4', ok, det.join(', '));
    }

    var e8 = delsarte(8, E8_ROOTS, true), le = delsarte(24, LEECH_ROOTS, true);
    check('E8 certificate: Gegenbauer coefficients all >= 0', e8.valid, e8.coeffs.map(qstr).join(', '));
    check('E8 certificate: f_0 = 3/320, f(1) = 9/4', qstr(e8.coeffs[0]) === '3/320' && qstr(e8.f1) === '9/4');
    check('E8 certificate bound f(1)/f_0 = 240 exactly', qstr(e8.bound) === '240');
    check('Leech certificate bound = 196560 exactly, coefficients >= 0', le.valid && qstr(le.bound) === '196560', qstr(le.bound));
    var fl = e8Family(-0.5, 0);
    check('float family at (-1/2, 0) gives 240', Math.abs(fl.bound - 240) < 1e-6, fl.bound.toFixed(9));
    var minB = Infinity, arg = null, allValid = true;
    for (var ia = -100; ia <= 50; ia++) for (var ib = -100; ib <= 50; ib++) {
      var r = e8Family(ia / 100, ib / 100);
      if (!r.valid) { allValid = false; continue; }
      if (r.bound < minB - 1e-9) { minB = r.bound; arg = [ia / 100, ib / 100]; }
    }
    check('over the slider grid the least bound is 240 at (-1/2, 0)', Math.abs(minB - 240) < 1e-6 && arg[0] === -0.5 && arg[1] === 0,
      minB.toFixed(4) + ' at ' + arg + (allValid ? '; every grid point a valid certificate' : '; some grid points invalid'));
    var a6 = e8Family(-0.6, 0), b1 = e8Family(-0.5, 0.1);
    check('caption values: a = -0.6 gives 246.7, b = 0.1 gives 262.7', a6.bound.toFixed(1) === '246.7' && b1.bound.toFixed(1) === '262.7',
      a6.bound.toFixed(3) + ', ' + b1.bound.toFixed(3));

    var H = hamming8(), hw = weightDistribution(H);
    check('Hamming [8,4,4]: weights 1, 14, 1 at 0, 4, 8', H.length === 16 && hw[0] === 1 && hw[4] === 14 && hw[8] === 1);
    var selfDual = H.every(function (a) { return H.every(function (b) { return weight(a.map(function (x, i) { return x & b[i]; })) % 2 === 0; }); });
    check('Hamming code is self-orthogonal (hence self-dual at dimension 4)', selfDual);
    var ok2 = true, det2 = [];
    for (var k = 1; k <= 4; k++) {
      var tot = H.reduce(function (s, c) { return s + constructionACount(weight(c), 8, 4 * k); }, 0);
      det2.push(tot);
      if (tot !== rows[k - 1].total) ok2 = false;
    }
    check('Construction A on Hamming: norm 4k shells = E8 norm 2k shells (k <= 4)', ok2, det2.join(', '));
    check('norm-4 split 16 + 14 x 16 + 0', constructionACount(0, 8, 4) === 16 && constructionACount(4, 8, 4) === 16 && constructionACount(8, 8, 4) === 0);
    check('listed vectors match the counts', constructionAVectors(H[1], 4).length === 16 && constructionAVectors(H[0], 8).length === constructionACount(0, 8, 8));

    var T = decoderTally(H);
    check('1 flip: all 128 corrected', T[1].patterns === 128 && T[1].corrected === 128);
    check('2 flips: all 448 tie four ways', T[2].patterns === 448 && T[2].tie === 448 && T[2].tieSizes[4] === 448);
    check('3 flips: all 896 decode to a wrong codeword', T[3].patterns === 896 && T[3].wrong === 896);

    var G = golay24(), gw = weightDistribution(G);
    check('Golay [24,12,8]: weights 1, 759, 2576, 759, 1', G.length === 4096 && gw[0] === 1 && gw[8] === 759 && gw[12] === 2576 && gw[16] === 759 && gw[24] === 1);
    check('Construction A on Golay: 48 vectors of norm 4 (norm 2 after 1/sqrt 2)', G.reduce(function (s, c) { return s + constructionACount(weight(c), 24, 4); }, 0) === 48);
    var sc = leechShapeCounts(G);
    check('Leech minimal vectors 97152 + 98304 + 1104 = 196560', sc['2^8'] === 97152 && sc['3,1^23'] === 98304 && sc['4^2'] === 1104,
      JSON.stringify(sc));
    check('no Leech vectors of the shorter or excluded shapes', sc['4 (norm 16)'] === 0 && sc['4,2^4'] === 0 && sc['1^24 (norm 24)'] === 0);
    // The recipe as Part 9 words it: even, integral, and the same set as leechMember.
    // Covolume: Z^24 / B has order 2^12 * 2, doubling multiplies by 2^24, the second coset
    // halves it, so 2^36 = 8^12 and the scaled lattice is unimodular.
    var keys = codeKeys(G), gen = leechGenerators(G), ip = function (x, y) { return x.reduce(function (t, v, i) { return t + v * y[i]; }, 0); };
    check('Leech recipe: 12 code generators + 46 + g, all in the set, inner products in 8Z, squared lengths in 16Z, none below 32',
      gen.length === 59 && gen.every(function (x) { return leechRecipe(x, keys) && ip(x, x) % 16 === 0 && ip(x, x) >= 32; }) &&
      gen.every(function (x) { return gen.every(function (y) { return ip(x, y) % 8 === 0; }); }), String(gen.length));
    var seed = 7, rnd = function (n) { seed = (seed * 1103515245 + 12345) % 2147483648; return Math.floor(seed / 2147483648 * n); }, agree = 0, inside = 0, shortest = Infinity;
    for (var t = 0; t < 4000; t++) {
      var y = new Array(24).fill(0);
      for (var u = 0; u < 5; u++) { var g0 = gen[rnd(59)], sg = rnd(2) ? 1 : -1; y = y.map(function (v, i) { return v + sg * g0[i]; }); }
      if (t % 2) y[rnd(24)] += 2 * (1 + rnd(2));   // half the samples nudged, most of them out of the lattice
      var r1 = leechRecipe(y, keys), r2 = leechMember(y, keys);
      if (r1 === r2) agree++; if (r1) { inside++; if (ip(y, y)) shortest = Math.min(shortest, ip(y, y)); }
    }
    check('Leech recipe agrees with the Conway-Sloane membership test on 4000 seeded vectors, shortest found 32', agree === 4000 && inside >= 2000 && inside < 4000 && shortest === 32, inside + ' in the lattice, shortest ' + shortest);
    check('Undoubled, the recipe would hold (+-1^8, 0^16), of squared length 1 after scaling', constructionB(G.filter(function (w) { return weight(w) === 8; })[0], keys));
    var th = leechTheta(4);
    check('Leech theta E4^3 - 720 Delta: 1, 0, 196560, 16773120, 398034000', th.join(',') === '1,0,196560,16773120,398034000', th.join(', '));

    var best = ceRatio(2, -1, 2.5), better = false;
    for (var a = -1; a <= 4.0001; a += 0.05) for (var b = -2; b <= 1.0001; b += 0.05) for (var al = 0.5; al <= 5.0001; al += 0.05) {
      var v = ceRatio(a, b, al);
      if (v !== null && v < best - 1e-9) better = true;
    }
    check('Cohn-Elkies family: (2, -1, 2.5) gives 2.005 and nothing on a 0.05 grid beats it', best.toFixed(3) === '2.005' && !better, best.toFixed(5));
    check('E8 density pi^4/384 = 0.25367', (Math.pow(Math.PI, 4) / 384).toFixed(5) === '0.25367');
    check('Leech density pi^12/12! = 0.001930', (Math.pow(Math.PI, 12) / 479001600).toFixed(6) === '0.001930');
    return out;
  }

  var EA09 = {
    sigma3: sigma3, sigma3Odd: sigma3Odd, divisors: divisors, e8Shells: e8Shells,
    Q: Q, qstr: qstr, qnum: qnum, delsarte: delsarte, e8Family: e8Family, E8_ROOTS: E8_ROOTS, LEECH_ROOTS: LEECH_ROOTS,
    hamming8: hamming8, golay24: golay24, weight: weight, weightDistribution: weightDistribution,
    constructionACount: constructionACount, constructionAVectors: constructionAVectors,
    decode: decode, decoderTally: decoderTally, leechShapeCounts: leechShapeCounts, leechRecipe: leechRecipe, leechTheta: leechTheta,
    ceRatio: ceRatio, runChecks: runChecks
  };
  root.EA09 = EA09;
  if (typeof module !== 'undefined' && module.exports) module.exports = EA09;
})(typeof window !== 'undefined' ? window : this);
