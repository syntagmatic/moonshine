// 01-words.js: the Fibonacci chain as a word, for article 01's word-count and
// discrepancy figures. Pure math, no DOM. A global QC01 in the browser and
// module.exports in node, like qc.js; the QC comparison check runs in the browser only.
//
//   fibWord        the chain from the origin, window [-1/phi, 1), as L/S letters
//   approxWord     the same construction at the rational slope F(m-2)/F(m-1),
//                  periodic with period F(m), in exact integer arithmetic
//   randomWord     L and S drawn independently, P(L) = 1/phi, seeded
//   discrepancy    N_L(n) - n f for n = 0..N
//   wordStats      distinct words of length n, and the repetitivity R(n)

(function (root) {
  'use strict';

  var PHI = (1 + Math.sqrt(5)) / 2;

  // The point at x* steps right (x* - 1/phi, a long tile) when x* >= 0 and up
  // (x* + 1, a short tile) otherwise. Exact enough: |b - a/phi| > 1/(sqrt5 a)
  // for a != 0, far above float error for the lengths used here.
  function fibWord(N) {
    var w = new Array(N), xs = 0;
    for (var i = 0; i < N; i++) {
      if (xs >= 0) { w[i] = 'L'; xs -= 1 / PHI; } else { w[i] = 'S'; xs += 1; }
    }
    return w.join('');
  }

  function fib(m) { var a = 0, b = 1; for (var i = 0; i < m; i++) { var t = a + b; a = b; b = t; } return a; }

  // Slope F(m-2)/F(m-1) replaces 1/phi. Scaled by F(m-1), the window is the
  // integer interval [-F(m-2), F(m-1)), a long tile subtracts F(m-2) and a
  // short tile adds F(m-1); the walk returns to 0 after F(m) tiles.
  function approxWord(period, N) {
    var m = 2; while (fib(m) < period) m++;
    if (fib(m) !== period) throw new Error('period must be a Fibonacci number');
    var p = fib(m - 1), q = fib(m - 2);
    var w = new Array(N), xs = 0;
    for (var i = 0; i < N; i++) {
      if (xs >= 0) { w[i] = 'L'; xs -= q; } else { w[i] = 'S'; xs += p; }
    }
    return w.join('');
  }

  function mulberry32(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  function randomWord(N, seed) {
    var r = mulberry32(seed), w = new Array(N);
    for (var i = 0; i < N; i++) w[i] = r() < 1 / PHI ? 'L' : 'S';
    return w.join('');
  }

  // D[n] = (number of L among the first n letters) - n f.
  function discrepancy(word, f) {
    var D = new Float64Array(word.length + 1), c = 0;
    for (var i = 0; i < word.length; i++) { if (word[i] === 'L') c++; D[i + 1] = c - (i + 1) * f; }
    return D;
  }

  // For n = 1..nMax: count[n], the number of distinct words of length n in the
  // sample, and rep[n], the shortest length m such that every stretch of m
  // letters in the sample contains every one of those words. Words are coded
  // as n-bit integers (n <= 40 stays below 2^53).
  function wordStats(word, nMax) {
    var N = word.length, bits = new Uint8Array(N);
    for (var i = 0; i < N; i++) bits[i] = word[i] === 'L' ? 1 : 0;
    var count = [0], rep = [0];
    for (var n = 1; n <= nMax; n++) {
      var last = new Map(), gap = new Map(), code = 0, mod = Math.pow(2, n);
      var starts = N - n + 1;
      for (var j = 0; j < N; j++) {
        code = (code * 2 + bits[j]) % mod;
        var s = j - n + 1;
        if (s < 0) continue;
        var prev = last.has(code) ? last.get(code) : -1;
        var g = s - prev;
        if (!gap.has(code) || g > gap.get(code)) gap.set(code, g);
        last.set(code, s);
      }
      var worst = 0;
      last.forEach(function (s, c) {
        var g = Math.max(gap.get(c), starts - s);
        if (g > worst) worst = g;
      });
      count.push(last.size);
      // a stretch of m letters holds m - n + 1 starts; it misses a word only if
      // it fits strictly between two of its starts (or a start and an end)
      rep.push(worst + n - 1);
    }
    return { count: count, rep: rep };
  }

  function runChecks() {
    var out = [];
    function check(name, ok, detail) { out.push({ name: name, ok: !!ok, detail: detail || '' }); }
    var QC = root.QC;
    var fw = fibWord(2000);
    check('fibWord starts L S L S L L S L S L L S L L S', fw.slice(0, 15) === 'LSLSLLSLSLLSLLS', fw.slice(0, 15));
    if (QC) {
      var ch = QC.fibonacciChain(1300, 0).filter(function (p) { return p.x >= -1e-9; });
      var w2 = QC.chainWord(ch);
      check('fibWord equals QC.fibonacciChain read from x = 0', w2.length > 700 && fw.slice(0, w2.length) === w2, w2.length + ' letters');
    }
    // the window rule: the substitution word with window [-1, 1/phi)
    var sub = (function () { var w = 'L'; for (var i = 0; i < 12; i++) w = w.replace(/./g, function (c) { return c === 'L' ? 'LS' : 'L'; }); return w; })();
    var xs = 0, sw = '';
    for (var i = 0; i < sub.length; i++) { if (xs - 1 / PHI >= -1) { sw += 'L'; xs -= 1 / PHI; } else { sw += 'S'; xs += 1; } }
    check('window [-1, 1/phi) from 0 gives the substitution word', sw === sub, sub.length + ' letters');

    var a8 = approxWord(8, 16);
    check('period-8 approximant is LSLSLLSL repeated', a8 === 'LSLSLLSLLSLSLLSL', a8);
    [8, 13, 21, 34].forEach(function (q) {
      var a = approxWord(q, 4 * q), nl = a.slice(0, q).split('L').length - 1;
      check('approximant period ' + q + ' repeats', a.slice(0, q) === a.slice(q, 2 * q) && a.slice(0, q) === a.slice(3 * q), nl + ' L');
    });

    // discrepancy of the chain: N_L(n) - n/phi = -x*_n / phi, inside (-1/phi, 1/phi^2]
    var big = fibWord(20000), D = discrepancy(big, 1 / PHI), lo = Infinity, hi = -Infinity;
    for (var n = 0; n < D.length; n++) { lo = Math.min(lo, D[n]); hi = Math.max(hi, D[n]); }
    check('chain discrepancy within (-1/phi, 1/phi^2] for n <= 20000', lo > -1 / PHI && hi <= 1 / (PHI * PHI) + 1e-9,
      'min ' + lo.toFixed(4) + ', max ' + hi.toFixed(4));
    var Da = discrepancy(approxWord(8, 2000), 1 / PHI);
    check('period-8 approximant drifts by 5/8 - 1/phi per tile', Math.abs(Da[2000] - 2000 * (5 / 8 - 1 / PHI)) < 1,
      Da[2000].toFixed(2) + ' at n = 2000');

    var st = wordStats(fibWord(5000), 30), sturm = true;
    for (var k = 1; k <= 30; k++) if (st.count[k] !== k + 1) sturm = false;
    check('chain: n + 1 distinct words of length n, n <= 30', sturm, st.count.slice(1, 8).join(','));
    var ratio = 0;
    for (var k2 = 1; k2 <= 30; k2++) ratio = Math.max(ratio, st.rep[k2] / k2);
    check('chain: R(n)/n stays below 4 for n <= 30', ratio < 4, 'max ' + ratio.toFixed(3));
    var lo2 = Infinity, hi2 = 0;
    [1000, 5000, 20000, 50000].forEach(function (N) {
      var r = wordStats(fibWord(N), 30).rep;
      for (var k = 1; k <= 30; k++) { lo2 = Math.min(lo2, r[k] / k); hi2 = Math.max(hi2, r[k] / k); }
    });
    check('chain: 2.6n <= R(n) <= 3.6n for n <= 30 at samples 1,000 to 50,000', lo2 >= 2.6 && hi2 <= 3.6,
      lo2.toFixed(3) + ' to ' + hi2.toFixed(3));
    // x*_n = n - N_L phi along the walk, so N_L - n/phi = -x*_n/phi
    var xw = 0, Dw = discrepancy(fw, 1 / PHI), worst = 0;
    for (var t = 0; t < fw.length; t++) {
      xw += fw[t] === 'L' ? -1 / PHI : 1;
      worst = Math.max(worst, Math.abs(Dw[t + 1] + xw / PHI));
    }
    check('N_L - n/phi = -x*_n/phi along 2000 tiles', worst < 1e-9, 'max error ' + worst.toExponential(1));
    if (QC) {
      // for |gamma| <= 0.6 every change between the chains at 0 and gamma is an
      // isolated LS <-> SL swap (above 1/phi, adjacent points can both cross)
      var swapsOnly = true, tested = 0;
      for (var g = -0.6; g <= 0.6001; g += 0.05) {
        var c0 = QC.fibonacciChain(200, 0), c1 = QC.fibonacciChain(200, g);
        var k0 = {}, k1 = {};
        c0.forEach(function (p) { k0[p.a + ',' + p.b] = 1; });
        c1.forEach(function (p) { k1[p.a + ',' + p.b] = 1; });
        for (var j = 1; j + 1 < c0.length; j++) {
          var pt = c0[j], key = pt.a + ',' + pt.b;
          if (Math.abs(pt.x) > 190 || k1[key]) continue;
          tested++;
          var d = g > 0 ? 1 : -1, part = (pt.a - d) + ',' + (pt.b + d);
          var neighborsStay = k1[c0[j - 1].a + ',' + c0[j - 1].b] && k1[c0[j + 1].a + ',' + c0[j + 1].b];
          if (!k1[part] || k0[part] || !neighborsStay) swapsOnly = false;
        }
      }
      check('|gamma| <= 0.6: each point that leaves is replaced 1/phi away, neighbors fixed', swapsOnly && tested > 100, tested + ' crossings');
    }
    var sa = wordStats(approxWord(13, 5000), 20), capped = true;
    for (var k3 = 1; k3 <= 20; k3++) if (sa.count[k3] !== Math.min(k3 + 1, 13)) capped = false;
    check('period-13 approximant: min(n + 1, 13) words of length n', capped, sa.count.slice(10, 16).join(','));
    var sr = wordStats(randomWord(5000, 1), 12);
    check('random: 2^n words of length n for n <= 8', sr.count[8] === 256, 'n = 8: ' + sr.count[8]);
    // brute-force R(n) against the definition on a short sample
    var tw = fibWord(300), tst = wordStats(tw, 6), bf = true;
    for (var n2 = 1; n2 <= 6; n2++) {
      var words = {}; for (var s = 0; s + n2 <= tw.length; s++) words[tw.substr(s, n2)] = 1;
      var need = Object.keys(words), m = n2;
      for (;; m++) {
        var good = true;
        for (var s2 = 0; s2 + m <= tw.length && good; s2++) {
          var piece = tw.substr(s2, m);
          for (var u = 0; u < need.length; u++) if (piece.indexOf(need[u]) < 0) { good = false; break; }
        }
        if (good) break;
      }
      if (m !== tst.rep[n2]) bf = false;
    }
    check('repetitivity matches brute force for n <= 6', bf, tst.rep.slice(1).join(','));
    return out;
  }

  var api = { PHI: PHI, fib: fib, fibWord: fibWord, approxWord: approxWord, randomWord: randomWord,
    discrepancy: discrepancy, wordStats: wordStats, runChecks: runChecks };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.QC01 = api;
})(typeof window !== 'undefined' ? window : this);
