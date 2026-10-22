// 02-words.js: words in PSL2(Z) = <S> * <U> for Part 2 (MF02), with U = ST of order 3.
//   MF02.letters                  { S, U, V } as integer matrices, V = U^2 = U^-1 in PSL2(Z)
//   MF02.mul(A, B), MF02.product(word), MF02.samePM(A, B), MF02.key(M)
//   MF02.reduce(word)             cancel S S and combine U, V powers: the reduced word
//   MF02.wordOf(M)                reduced word of a determinant-1 integer matrix, read off
//                                 the Euclidean word (T = S U and T^-1 = V S in PSL2(Z))
//   MF02.ball(n)                  every reduced word of length <= n, shortest first
//   MF02.sphereCounts(n)          how many reduced words have each length 0..n
//   MF02.distinctCheck(n)         do the reduced words of length <= n give distinct elements?
//   MF02.edge(word, k)            the tree edge word . e0 as k + 1 points of H, where e0 is
//                                 the arc of |tau| = 1 from i to rho
//   MF02.elliptic(N)              every matrix up to sign with entries in [-N, N] and
//                                 |trace| < 2, with its fixed point and where it reduces in F
//   MF02.traceCensus(N)           counts by kind (elliptic, parabolic, hyperbolic) for |entries| <= N
// Plain browser script; also sets module.exports. runChecks() returns [{name, ok, detail}].
(function (global) {
  'use strict';

  var S = [[0, -1], [1, 0]], U = [[0, -1], [1, 1]], V = [[-1, -1], [1, 0]];
  var LET = { S: S, U: U, V: V };
  var I = [[1, 0], [0, 1]];

  function mul(A, B) {
    return [[A[0][0] * B[0][0] + A[0][1] * B[1][0], A[0][0] * B[0][1] + A[0][1] * B[1][1]],
            [A[1][0] * B[0][0] + A[1][1] * B[1][0], A[1][0] * B[0][1] + A[1][1] * B[1][1]]];
  }
  function product(word) {
    var M = I;
    for (var i = 0; i < word.length; i++) M = mul(M, LET[word[i]]);
    return M;
  }
  // Canonical sign: first nonzero of (c, d) positive. Same key for M and -M.
  function key(M) {
    var a = M[0][0], b = M[0][1], c = M[1][0], d = M[1][1];
    if (c < 0 || (c === 0 && d < 0)) { a = -a; b = -b; c = -c; d = -d; }
    return a + ',' + b + ',' + c + ',' + d;
  }
  function samePM(A, B) { return key(A) === key(B); }

  function reduce(word) {
    var out = [];
    for (var i = 0; i < word.length; i++) {
      var x = word[i], top = out[out.length - 1];
      if (x === 'S' && top === 'S') { out.pop(); continue; }
      if (x !== 'S' && top && top !== 'S') {
        var e = ((top === 'U' ? 1 : 2) + (x === 'U' ? 1 : 2)) % 3;
        out.pop();
        if (e) out.push(e === 1 ? 'U' : 'V');
        continue;
      }
      out.push(x);
    }
    return out;
  }

  // The Euclidean word of the page (sign . T^n1 S T^n2 S ... T^m), rewritten in S, U, V.
  function euclidTokens(M) {
    var a = M[0][0], b = M[0][1], c = M[1][0], d = M[1][1];
    var tokens = [], guard = 0;
    while (c !== 0 && guard++ < 2000) {
      var n = Math.round(a / c);
      a -= n * c; b -= n * d;
      if (n) tokens.push(['T', n]);
      tokens.push(['S']);
      var na = c, nb = d, nc = -a, nd = -b;
      a = na; b = nb; c = nc; d = nd;
    }
    if (a * b) tokens.push(['T', a * b]);
    return tokens;
  }
  function wordOf(M) {
    var seq = [];
    euclidTokens(M).forEach(function (t) {
      if (t[0] === 'S') { seq.push('S'); return; }
      for (var i = 0; i < Math.abs(t[1]); i++) {
        if (t[1] > 0) seq.push('S', 'U'); else seq.push('V', 'S');
      }
    });
    return reduce(seq);
  }

  function ball(n) {
    var out = [[]], frontier = [[]];
    for (var len = 1; len <= n; len++) {
      var next = [];
      frontier.forEach(function (w) {
        var last = w[w.length - 1];
        var opts = !last ? ['S', 'U', 'V'] : last === 'S' ? ['U', 'V'] : ['S'];
        opts.forEach(function (x) { next.push(w.concat([x])); });
      });
      out = out.concat(next);
      frontier = next;
    }
    return out;
  }
  function sphereCounts(n) {
    var counts = [];
    ball(n).forEach(function (w) { counts[w.length] = (counts[w.length] || 0) + 1; });
    return counts;
  }
  function distinctCheck(n) {
    var words = ball(n), seen = {}, dup = 0;
    words.forEach(function (w) { var k = key(product(w)); if (seen[k]) dup++; seen[k] = true; });
    return { words: words.length, elements: Object.keys(seen).length, duplicates: dup };
  }

  function mobius(M, z) {
    var a = M[0][0], b = M[0][1], c = M[1][0], d = M[1][1];
    var nr = a * z.re + b, ni = a * z.im, dr = c * z.re + d, di = c * z.im;
    var den = dr * dr + di * di;
    return { re: (nr * dr + ni * di) / den, im: (ni * dr - nr * di) / den };
  }
  function edge(word, k) {
    var M = Array.isArray(word) ? product(word) : word, pts = [];
    k = k || 12;
    for (var j = 0; j <= k; j++) {
      var th = Math.PI / 2 + (Math.PI / 6) * j / k;   // from i (90 degrees) to rho (120 degrees)
      pts.push(mobius(M, { re: Math.cos(th), im: Math.sin(th) }));
    }
    return pts;
  }

  // Reduce into the closed fundamental domain |Re| <= 1/2, |tau| >= 1.
  function toF(z) {
    var cur = { re: z.re, im: z.im }, steps = 0;
    for (var i = 0; i < 200; i++) {
      cur.re -= Math.round(cur.re);
      var n = cur.re * cur.re + cur.im * cur.im;
      if (n >= 1 - 1e-12) break;
      cur = { re: -cur.re / n, im: cur.im / n };
      steps++;
    }
    return { z: cur, steps: steps };
  }
  var R3 = Math.sqrt(3) / 2;
  function landing(z) {
    var f = toF(z).z;
    if (Math.hypot(f.re, f.im - 1) < 1e-7) return 'i';
    if (Math.hypot(Math.abs(f.re) - 0.5, f.im - R3) < 1e-7) return 'rho';
    return 'other';
  }

  function matrices(N, fn) {
    // Every determinant-1 matrix with entries in [-N, N], one of each pair +-M (c > 0, or c = 0 and d > 0).
    for (var c = 0; c <= N; c++) for (var d = -N; d <= N; d++) {
      if (c === 0 && d <= 0) continue;
      for (var a = -N; a <= N; a++) {
        if (c === 0) { if (a * d !== 1) continue; for (var b0 = -N; b0 <= N; b0++) fn([[a, b0], [c, d]]); continue; }
        // b = (ad - 1)/c
        var num = a * d - 1;
        if (num % c !== 0) continue;
        var b = num / c;
        if (b < -N || b > N) continue;
        fn([[a, b], [c, d]]);
      }
    }
  }

  function elliptic(N) {
    var out = [];
    matrices(N, function (M) {
      var t = M[0][0] + M[1][1];
      if (Math.abs(t) >= 2) return;
      var c = M[1][0];
      // c > 0 here (c = 0 forces |t| = 2); fixed point (a - d + i sqrt(4 - t^2)) / (2c).
      var z = { re: (M[0][0] - M[1][1]) / (2 * c), im: Math.sqrt(4 - t * t) / (2 * c) };
      out.push({ M: M, trace: t, z: z, lands: landing(z) });
    });
    return out;
  }
  function traceCensus(N) {
    var n = { elliptic: 0, parabolic: 0, hyperbolic: 0, identity: 0, total: 0 };
    matrices(N, function (M) {
      var t = Math.abs(M[0][0] + M[1][1]);
      n.total++;
      if (t < 2) n.elliptic++;
      else if (t === 2) { if (M[0][1] === 0 && M[1][0] === 0) n.identity++; else n.parabolic++; }
      else n.hyperbolic++;
    });
    return n;
  }

  function runChecks() {
    var out = [];
    function check(name, ok, detail) { out.push({ name: name, ok: !!ok, detail: detail || '' }); }
    var mI = [[-1, 0], [0, -1]];
    check('02 S^2 = -I, U^3 = -I, U^2 = V up to sign',
      samePM(mul(S, S), mI) && key(mul(S, S)) === key(I) && samePM(product(['U', 'U', 'U']), I) && samePM(mul(U, U), V));
    check('02 T = S U and T^-1 = V S up to sign',
      samePM(product(['S', 'U']), [[1, 1], [0, 1]]) && samePM(product(['V', 'S']), [[1, -1], [0, 1]]));
    // Word of a matrix multiplies back to it, for every matrix with entries up to 12.
    var bad = 0, count = 0, maxLen = 0;
    matrices(12, function (M) {
      var w = wordOf(M); count++;
      if (!samePM(product(w), M)) bad++;
      if (reduce(w).length !== w.length) bad++;
      maxLen = Math.max(maxLen, w.length);
    });
    check('02 wordOf(M) is reduced and multiplies back to +-M for every matrix with entries in [-12, 12]',
      bad === 0, count + ' matrices, longest word ' + maxLen);
    check('02 [[2,1],[1,1]] and [[5,2],[7,3]] reduced words',
      wordOf([[2, 1], [1, 1]]).join('') === 'SUSV' && samePM(product(wordOf([[5, 2], [7, 3]])), [[5, 2], [7, 3]]),
      wordOf([[2, 1], [1, 1]]).join('') + ', ' + wordOf([[5, 2], [7, 3]]).join(''));
    var sc = sphereCounts(14);
    check('02 reduced words of length 0..14: 1, 3, 4, 6, 8, 12, ... (x sqrt 2 per letter)',
      sc.join(',') === '1,3,4,6,8,12,16,24,32,48,64,96,128,192,256', sc.join(','));
    var dc = distinctCheck(14);
    check('02 the 890 reduced words of length <= 14 are 890 different elements',
      dc.words === 890 && dc.elements === 890 && dc.duplicates === 0, dc.words + ' words, ' + dc.elements + ' elements');
    // Tree edges: e0 runs from i to rho; S fixes i, U fixes rho.
    var e0 = edge([], 4), eS = edge(['S'], 4), eU = edge(['U'], 4);
    check('02 e0 runs from i to rho; S.e0 shares i, U.e0 shares rho',
      Math.hypot(e0[0].re, e0[0].im - 1) < 1e-12 && Math.hypot(e0[4].re + 0.5, e0[4].im - R3) < 1e-12 &&
      Math.hypot(eS[0].re, eS[0].im - 1) < 1e-12 && Math.hypot(eU[4].re + 0.5, eU[4].im - R3) < 1e-12);
    // Elliptic matrices: every fixed point reduces to i (trace 0) or rho (trace +-1).
    [4, 8, 12].forEach(function (N) {
      var E = elliptic(N), wrong = 0, ci = 0, cr = 0;
      E.forEach(function (e) {
        var fixed = mobius(e.M, e.z);
        if (Math.hypot(fixed.re - e.z.re, fixed.im - e.z.im) > 1e-9) wrong++;
        if (e.trace === 0) { ci++; if (e.lands !== 'i') wrong++; }
        else { cr++; if (e.lands !== 'rho') wrong++; }
      });
      check('02 N = ' + N + ': every elliptic fixed point reduces to i (trace 0) or rho (trace +-1)',
        wrong === 0 && E.length > 0, E.length + ' elliptic: ' + ci + ' trace 0, ' + cr + ' trace +-1');
    });
    var c6 = traceCensus(6);
    check('02 census N = 6 adds up', c6.elliptic + c6.parabolic + c6.hyperbolic + c6.identity === c6.total && c6.identity === 1,
      JSON.stringify(c6));
    return out;
  }

  var api = {
    letters: LET, mul: mul, product: product, key: key, samePM: samePM, reduce: reduce,
    wordOf: wordOf, euclidTokens: euclidTokens, ball: ball, sphereCounts: sphereCounts,
    distinctCheck: distinctCheck, mobius: mobius, edge: edge, toF: toF, landing: landing,
    matrices: matrices, elliptic: elliptic, traceCensus: traceCensus, runChecks: runChecks
  };
  global.MF02 = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
