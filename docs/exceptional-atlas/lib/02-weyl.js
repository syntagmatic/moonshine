// 02-weyl.js: integer computations behind the new figures of Part 2.
// Attaches EA02. Works from the Cartan matrix C[i][j] = 2(a_i, a_j)/(a_j, a_j)
// of lie-math.js (Bourbaki numbering) and the squared lengths of the simple
// roots. Roots live in simple-root coordinates, weights in Dynkin labels;
// everything is integer arithmetic. Provides alpha-strings, Weyl orbits of
// fundamental weights (for |W| by orbit and stabiliser), the length
// distribution of W by breadth-first search, and the same distribution from
// the heights of the positive roots. No DOM access.
(function (root) {
  'use strict';
  var Lie = root.Lie;

  var TYPES = { A2: ['A', 2], B2: ['B', 2], G2: ['G', 2], A3: ['A', 3], B3: ['B', 3], F4: ['F', 4], E6: ['E', 6], E7: ['E', 7], E8: ['E', 8] };
  var cache = {};
  function system(name) {
    if (cache[name]) return cache[name];
    var L = (root.Lie || Lie).build(TYPES[name][0], TYPES[name][1]);
    var n = L.rank, C = L.cartan;
    var d = L.simpleRoots.map(function (r) { return Math.round(r.reduce(function (s, x) { return s + x * x; }, 0) * 2); }); // 2 (a_i, a_i)
    // G[i][j] = 2 (a_i, a_j) * 2 = C[i][j] * d_j (keeps halves out); integer
    var G = C.map(function (row, i) { return row.map(function (c, j) { return c * d[j]; }); });
    function ip(x, y) { var s = 0; for (var i = 0; i < n; i++) if (x[i]) for (var j = 0; j < n; j++) s += x[i] * G[i][j] * y[j]; return s; }
    var S = { name: name, rank: n, C: C, G: G, lie: L, ip: ip };
    // positive roots by the string algorithm: from each root b and simple a_i,
    // p = how far b - k a_i stays a root, q = p - <b, a_i^v>; add b + a_i when q > 0
    var pos = [], seen = {};
    function key(v) { return v.join(','); }
    for (var i = 0; i < n; i++) { var e = new Array(n).fill(0); e[i] = 1; pos.push(e); seen[key(e)] = true; }
    for (var h = 0; h < pos.length; h++) {
      var b = pos[h];
      for (var k = 0; k < n; k++) {
        var p = 0, c = b.slice();
        while (true) { c[k] -= 1; if (seen[key(c)]) p++; else break; }
        var pair = 0; for (var j = 0; j < n; j++) pair += b[j] * C[j][k];
        if (p - pair > 0) { var nb = b.slice(); nb[k] += 1; if (!seen[key(nb)]) { seen[key(nb)] = true; pos.push(nb); } }
      }
    }
    var all = pos.concat(pos.map(function (v) { return v.map(function (x) { return -x; }); }));
    var index = {}; all.forEach(function (v, t) { index[key(v)] = t; });
    S.pos = pos; S.roots = all; S.index = index; S.key = key;
    S.has = function (v) { return index[key(v)] !== undefined; };
    S.height = function (v) { return v.reduce(function (s, x) { return s + x; }, 0); };
    return (cache[name] = S);
  }

  // <b, a^v> = 2 (b, a)/(a, a), exact
  function cartanInt(S, b, a) { var num = 2 * S.ip(b, a), den = S.ip(a, a); if (num % den) throw new Error('non-integral'); return num / den; }
  function add(x, y, k) { return x.map(function (v, i) { return v + k * y[i]; }); }
  function string(S, a, b) {
    var p = 0, q = 0;
    while (S.has(add(b, a, -(p + 1)))) p++;
    while (S.has(add(b, a, q + 1))) q++;
    return { p: p, q: q, n: cartanInt(S, b, a) };
  }
  // ordered pairs (a, b), b != +-a, counted by string length p + q + 1
  function stringHistogram(name) {
    var S = system(name), hist = {}, ok = true, pairs = 0;
    S.roots.forEach(function (a) { S.roots.forEach(function (b) {
      if (S.key(a) === S.key(b) || S.key(a) === S.key(b.map(function (x) { return -x; }))) return;
      var s = string(S, a, b); pairs++;
      if (s.p - s.q !== s.n) ok = false;
      var L = s.p + s.q + 1; hist[L] = (hist[L] || 0) + 1;
    }); });
    return { hist: hist, pairs: pairs, pMinusQ: ok };
  }

  // ---------- Weyl orbits in Dynkin labels ----------
  // Orbit of the fundamental weight w_i under W(S), S a set of node indices
  // containing i. Labels are packed into one number (offset 32, base 64).
  function orbitStepper(C, nodes, i) {
    var m = nodes.length, start = nodes.map(function (k) { return k === i ? 1 : 0; });
    var sub = nodes.map(function (a) { return nodes.map(function (b) { return C[a][b]; }); });
    function pack(v) { var s = 0; for (var t = 0; t < m; t++) s = s * 64 + (v[t] + 32); return s; }
    var seen = new Set([pack(start)]), queue = [start], head = 0;
    return {
      // advance by up to `budget` vertices; returns true when finished
      step: function (budget) {
        var stop = head + budget;
        while (head < queue.length && head < stop) {
          var v = queue[head++];
          for (var k = 0; k < m; k++) {
            var c = v[k]; if (!c) continue;
            var w = v.slice(); for (var j = 0; j < m; j++) w[j] -= c * sub[k][j];
            var key = pack(w);
            if (!seen.has(key)) { seen.add(key); queue.push(w); }
          }
        }
        if (head >= queue.length) { queue = []; return true; }
        return false;
      },
      size: function () { return seen.size; }
    };
  }
  function orbitSize(C, nodes, i) { var o = orbitStepper(C, nodes, i); o.step(Infinity); return o.size(); }
  // |W| as the product of orbit sizes along a deletion order (indices)
  function chain(name, order) {
    var S = system(name), nodes = []; for (var i = 0; i < S.rank; i++) nodes.push(i);
    var factors = [], prod = 1n;
    order.forEach(function (k) { var o = orbitSize(S.C, nodes, k); factors.push(o); prod *= BigInt(o); nodes = nodes.filter(function (x) { return x !== k; }); });
    return { factors: factors, order: prod };
  }

  // ---------- lengths in W ----------
  // w -> w(rho) is a bijection (rho = all labels 1 is regular), and
  // l(s_k w) = l(w) + 1 exactly when label k of w(rho) is positive, so layer
  // l + 1 is {s_k x : x in layer l, x_k > 0}. Only one layer is held at a time.
  function lengthStepper(name) {
    var S = system(name), n = S.rank, C = S.C;
    function pack(v) { var s = 0; for (var t = 0; t < n; t++) s = s * 128 + (v[t] + 64); return s; }
    var layer = [new Array(n).fill(1)], counts = [1], done = false;
    return {
      counts: counts,
      // compute next layers until about `budget` elements have been generated
      step: function (budget) {
        var made = 0;
        while (!done && made < budget) {
          var next = [], seen = new Set();
          for (var a = 0; a < layer.length; a++) {
            var v = layer[a];
            for (var k = 0; k < n; k++) {
              var c = v[k]; if (c <= 0) continue;
              var w = v.slice(); for (var j = 0; j < n; j++) w[j] -= c * C[k][j];
              var key = pack(w);
              if (!seen.has(key)) { seen.add(key); next.push(w); }
            }
          }
          made += next.length;
          if (!next.length) done = true; else { counts.push(next.length); layer = next; }
        }
        return done;
      }
    };
  }
  function lengthCounts(name) { var s = lengthStepper(name); s.step(Infinity); return s.counts; }

  // Heights of positive roots -> exponents (the number of exponents equal to k
  // is the number of positive roots of height k minus those of height k + 1;
  // Kostant) -> Poincare polynomial prod_i (1 + q + ... + q^{m_i}), exact.
  function heightFormula(name) {
    var S = system(name), byH = [];
    S.pos.forEach(function (v) { var h = S.height(v); byH[h] = (byH[h] || 0) + 1; });
    var exps = [];
    for (var k = 1; k < byH.length; k++) { var c = (byH[k] || 0) - (byH[k + 1] || 0); for (var t = 0; t < c; t++) exps.push(k); }
    var poly = [1n];
    exps.forEach(function (m) {
      var out = new Array(poly.length + m).fill(0n);
      poly.forEach(function (c, i) { for (var j = 0; j <= m; j++) out[i + j] += c; });
      poly = out;
    });
    var total = poly.reduce(function (s, c) { return s + c; }, 0n);
    return { heights: byH.slice(1), exponents: exps, degrees: exps.map(function (m) { return m + 1; }), counts: poly, order: total };
  }

  var E8_DEFAULT = [7, 6, 5, 4, 1, 3, 2, 0];   // delete a8, a7, a6, a5, a2, a4, a3, a1

  function runChecks() {
    var out = [];
    function check(name, ok, detail) { out.push({ name: name, ok: !!ok, detail: detail === undefined ? '' : String(detail) }); }
    var rc = { A2: 6, B2: 8, G2: 12, F4: 48, E6: 72, E7: 126, E8: 240 };
    Object.keys(rc).forEach(function (t) {
      var S = system(t);
      check('EA02 ' + t + ' string algorithm gives ' + rc[t] + ' roots, matching lie-math.js', S.roots.length === rc[t] && S.lie.roots.length === rc[t], S.roots.length);
    });
    // root strings
    var want = { A2: '2:24', B2: '1:8,2:16,3:24', G2: '1:24,2:48,4:48', F4: '1:720,2:1056,3:432', E8: '1:30240,2:26880' };
    ['A2', 'B2', 'G2', 'F4', 'E8'].forEach(function (t) {
      var H = stringHistogram(t), keys = Object.keys(H.hist).sort();
      var txt = keys.map(function (k) { return k + ':' + H.hist[k]; }).join(',');
      check('EA02 ' + t + ' p - q = Cartan integer on all ' + H.pairs + ' ordered pairs; string lengths ' + txt, H.pMinusQ && (!want[t] || want[t] === txt), txt);
    });
    var hE8 = stringHistogram('E8').hist, hF4 = stringHistogram('F4').hist, hG2 = stringHistogram('G2').hist;
    check('EA02 longest strings: 2 in E8, 3 in F4, 4 in G2 (which has none of length 3)', !hE8[3] && hF4[3] && !hF4[4] && hG2[4] === 48 && !hG2[3]);
    // the G2 caption pair: short simple a1 and the long root b = a2 give p = 0, q = 3
    var G = system('G2'), s1 = string(G, [1, 0], [0, 1]);
    check('EA02 G2 default: a1-string through a2 has p = 0, q = 3, <a2, a1^v> = -3', s1.p === 0 && s1.q === 3 && s1.n === -3, JSON.stringify(s1));
    // the highest root of E8 has Dynkin labels (0, ..., 0, 1), so it is w8 and its orbit is the roots
    var S8 = system('E8'), top = S8.pos.reduce(function (m, v) { return S8.height(v) > S8.height(m) ? v : m; });
    var labels = [0, 1, 2, 3, 4, 5, 6, 7].map(function (j) { var t = 0; for (var i = 0; i < 8; i++) t += top[i] * S8.C[i][j]; return t; });
    check('EA02 E8 highest root ' + top.join('') + ' has Dynkin labels ' + labels.join(''), labels.join('') === '00000001' && top.join('') === '23465432');
    // orbit-stabiliser chains
    var c8 = chain('E8', E8_DEFAULT);
    check('EA02 E8 chain 240 56 27 16 5 4 3 2, product 696729600', c8.factors.join(' ') === '240 56 27 16 5 4 3 2' && c8.order === 696729600n, c8.factors.join(' '));
    var c8b = chain('E8', [0, 1, 2, 3, 4, 5, 6, 7]);
    check('EA02 E8 deleting a1 first: orbit 2160, same product', c8b.factors[0] === 2160 && c8b.order === 696729600n, c8b.factors.join(' '));
    var sizes = [0, 1, 2, 3, 4, 5, 6, 7].map(function (i) { return orbitSize(system('E8').C, [0, 1, 2, 3, 4, 5, 6, 7], i); });
    check('EA02 E8 fundamental orbits 2160 17280 69120 483840 241920 60480 6720 240', sizes.join(' ') === '2160 17280 69120 483840 241920 60480 6720 240', sizes.join(' '));
    var orders = { G2: 12n, F4: 1152n, E6: 51840n, E7: 2903040n };
    Object.keys(orders).forEach(function (t) {
      var S = system(t), ord = []; for (var i = S.rank - 1; i >= 0; i--) ord.push(i);
      check('EA02 |W(' + t + ')| = ' + orders[t] + ' by orbits', chain(t, ord).order === orders[t]);
    });
    // lengths
    ['G2', 'B3', 'F4', 'E6'].forEach(function (t) {
      var bfs = lengthCounts(t), f = heightFormula(t), S = system(t);
      var same = bfs.length === f.counts.length && bfs.every(function (c, i) { return BigInt(c) === f.counts[i]; });
      var total = bfs.reduce(function (s, c) { return s + c; }, 0);
      check('EA02 ' + t + ' BFS lengths match the height formula; top length ' + (bfs.length - 1) + ' = |positive roots| ' + S.pos.length + ', one longest element, ' + total + ' elements',
        same && bfs.length - 1 === S.pos.length && bfs[bfs.length - 1] === 1 && bfs[1] === S.rank);
    });
    var f8 = heightFormula('E8');
    check('EA02 E8 exponents 1 7 11 13 17 19 23 29, formula total 696729600, top length 120', f8.exponents.join(' ') === '1 7 11 13 17 19 23 29' && f8.order === 696729600n && f8.counts.length - 1 === 120, f8.exponents.join(' '));
    return out;
  }

  var EA02 = { system: system, string: string, cartanInt: cartanInt, stringHistogram: stringHistogram,
    orbitStepper: orbitStepper, orbitSize: orbitSize, chain: chain, lengthStepper: lengthStepper, lengthCounts: lengthCounts,
    heightFormula: heightFormula, E8_DEFAULT: E8_DEFAULT, runChecks: runChecks };
  root.EA02 = EA02;
  if (typeof module !== 'undefined' && module.exports) module.exports = EA02;
})(typeof window !== 'undefined' ? window : globalThis);
