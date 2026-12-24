// 03-inflation.js: helpers for quasicrystals article 03 (Inflation).
// Pure math, no DOM. Exposes a global QC03 in the browser and module.exports
// in node. Self-contained, so its checks run without qc.js.
//
//   golden     the Fibonacci chain walked tile by tile, with each point's
//              conjugate (window [-1/phi, 1), as in QC.fibonacciChain)
//   deflate    undo L -> LS, S -> L one level at a time, tracking which
//              letters of the original word each new letter covers
//   flips      swap one LS pair and record the step at which deflation fails
//   rules      two-letter substitutions, their matrices and eigenvalues, and
//              the spread of the letter-count deviation per generation
//   penrose    multiplication by phi on the five star vectors

(function (root) {
  'use strict';

  var PHI = (1 + Math.sqrt(5)) / 2;

  // ------------------------------------------------------------ golden chain
  // Points x = a*phi + b with conjugate xs = b - a/phi in [-1/phi, 1). From a
  // point with xs >= 0 the next tile is L (a+1, xs - 1/phi stays inside); with
  // xs < 0 it is S (b+1, xs + 1 stays inside). Starts at the origin, skips
  // `skip` tiles, and returns n tiles with their n+1 end points.
  function golden(skip, n) {
    var a = 0, b = 0, pts = [], word = '';
    for (var i = 0; i < skip + n; i++) {
      var xs = b - a / PHI;
      if (i >= skip) pts.push({ a: a, b: b, xs: xs });
      if (xs >= 0) { a++; if (i >= skip) word += 'L'; } else { b++; if (i >= skip) word += 'S'; }
    }
    pts.push({ a: a, b: b, xs: b - a / PHI });
    return { word: word, pts: pts };
  }

  // Seeded generator (mulberry32), so a "random" chain is the same on every load.
  function rng(seed) {
    return function () {
      seed |= 0; seed = seed + 0x6D2B79F5 | 0;
      var t = Math.imul(seed ^ seed >>> 15, 1 | seed);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function randomWord(n, seed) {
    var r = rng(seed), w = '';
    for (var i = 0; i < n; i++) w += r() < 1 / PHI ? 'L' : 'S';
    return w;
  }
  // Smallest period of a word, or 0 if it has none shorter than half its length.
  function period(w) {
    for (var p = 1; p <= w.length / 2; p++) {
      var ok = true;
      for (var i = 0; i + p < w.length; i++) if (w[i] !== w[i + p]) { ok = false; break; }
      if (ok) return p;
    }
    return 0;
  }
  function periodicWord(n, block) {
    var w = '';
    while (w.length < n) w += block;
    return w.slice(0, n);
  }

  // --------------------------------------------------------------- deflation
  // One level of L S -> L, lone L -> S. A leading S and a trailing L are
  // dropped, since their partners lie outside the word. An S that does not
  // follow an L cannot be undone: its index is returned in fails.
  function deflateOnce(w, spans) {
    var i = w[0] === 'S' ? 1 : 0, end = w.length;
    if (end && w[end - 1] === 'L') end--;
    var out = '', sp = [], fails = [];
    while (i < end) {
      if (w[i] === 'S') { fails.push(i); i++; }
      else if (i + 1 < end && w[i + 1] === 'S') { out += 'L'; sp.push([spans[i][0], spans[i + 1][1]]); i += 2; }
      else { out += 'S'; sp.push(spans[i]); i++; }
    }
    return { word: out, spans: sp, fails: fails };
  }

  // Deflate until a level fails or the word is shorter than two letters.
  // levels[k] is the word after k steps, with spans [start, end) in the
  // original word. fail = { step, fails } when step `step` could not be done;
  // the failing letters are indices into levels[step - 1].
  function deflateAll(word, maxSteps) {
    var spans = [];
    for (var i = 0; i < word.length; i++) spans.push([i, i + 1]);
    var levels = [{ word: word, spans: spans }], fail = null;
    for (var k = 1; k <= (maxSteps || 64) && levels[k - 1].word.length >= 2; k++) {
      var r = deflateOnce(levels[k - 1].word, levels[k - 1].spans);
      if (r.fails.length) { fail = { step: k, fails: r.fails }; break; }
      levels.push({ word: r.word, spans: r.spans });
    }
    return { levels: levels, fail: fail };
  }

  // Swap the pair LS at i, i+1 to SL. The vertex between them has conjugate
  // xs; after the swap it becomes xs + phi, outside the window by
  // delta = xs + 1/phi. Returns delta and the step at which deflation fails,
  // and with keep the whole deflation run.
  function flip(ch, i, keep) {
    var w = ch.word.slice(0, i) + 'SL' + ch.word.slice(i + 2);
    var d = deflateAll(w);
    var delta = ch.pts[i + 1].xs + 1 / PHI;
    return { i: i, delta: delta, step: d.fail ? d.fail.step : null, predicted: Math.floor(Math.log(1 / delta) / Math.log(PHI)), run: keep ? d : null };
  }
  // Every LS pair with index in [lo, hi).
  function flips(ch, lo, hi) {
    var out = [];
    for (var i = lo; i < hi; i++) if (ch.word[i] === 'L' && ch.word[i + 1] === 'S') out.push(flip(ch, i));
    return out;
  }

  // ------------------------------------------------------------------- rules
  var RULES = [
    { id: 'fib', name: 'Fibonacci', a: 'ab', b: 'a' },
    { id: 'silver', name: 'silver', a: 'aab', b: 'a' },
    { id: 'pd', name: 'period doubling', a: 'ab', b: 'aa' },
    { id: 'np', name: 'a → ab, b → aaa', a: 'ab', b: 'aaa' }
  ];
  function count(s, c) { return s.split(c).length - 1; }
  // Column j counts the letters in the image of letter j.
  function matrix(rule) {
    return [[count(rule.a, 'a'), count(rule.b, 'a')], [count(rule.a, 'b'), count(rule.b, 'b')]];
  }
  // Eigenvalues l1 > l2 and the frequency of a (the l1 eigenvector, normalized).
  function eigen(M) {
    var tr = M[0][0] + M[1][1], det = M[0][0] * M[1][1] - M[0][1] * M[1][0];
    var disc = Math.sqrt(tr * tr - 4 * det), l1 = (tr + disc) / 2, l2 = (tr - disc) / 2;
    var y = (l1 - M[0][0]) / M[0][1];
    return { l1: l1, l2: l2, rho: 1 / (1 + y) };
  }
  // Iterate the rule from 'a' while the word stays under maxLen. Since the
  // image of a starts with a, each generation is a prefix of the next, so one
  // array dev[N-1] = (#a in the first N letters) - rho*N serves every row.
  // gens[g-1] = { g, n, min, max } over the first n prefixes.
  function deviations(rule, maxLen) {
    var e = eigen(matrix(rule)), w = 'a', lens = [];
    for (;;) {
      var o = '';
      for (var j = 0; j < w.length; j++) o += rule[w[j]];
      if (o.length > maxLen) break;
      w = o; lens.push(w.length);
    }
    var dev = new Float64Array(w.length), na = 0;
    for (var i = 0; i < w.length; i++) { if (w[i] === 'a') na++; dev[i] = na - e.rho * (i + 1); }
    var gens = [], mn = Infinity, mx = -Infinity, at = 0;
    lens.forEach(function (n, g) {
      for (; at < n; at++) { if (dev[at] < mn) mn = dev[at]; if (dev[at] > mx) mx = dev[at]; }
      gens.push({ g: g + 1, n: n, min: mn, max: mx });
    });
    return { dev: dev, gens: gens, eig: e, M: matrix(rule) };
  }

  // ----------------------------------------------------------------- penrose
  // phi e_j = -(e_{j+2} + e_{j-2}) for the star e_j = (cos 72j, sin 72j), so
  // multiplying by phi sends K to a vector whose entries sum to -2 times the
  // old sum: the index j goes to -2j mod 5.
  function indexAfterPhi(k) { return (((-2 * k) % 5) + 5) % 5; }
  // The index whose window, flipped and shrunk, holds the carried-over
  // vertices of index k: the j with -2j = k mod 5, which is 2k mod 5.
  function parentIndex(k) { return (2 * k) % 5; }

  // The chain walked rightward from the origin, long wherever xs >= cut:
  // cut 0 for the window [-1/phi, 1), cut -1/phi^2 for [-1, 1/phi).
  function walk(cut, n) {
    var a = 0, b = 0, pts = [], word = '';
    for (var i = 0; i < n; i++) {
      pts.push([a, b]);
      if (b - a / PHI >= cut) { a++; word += 'L'; } else { b++; word += 'S'; }
    }
    return { word: word, pts: pts };
  }
  // Inflate and cut: a phi + b goes to (a + b) phi + a, and a long tile gets
  // one more point phi further on. Is the result the start of the same chain?
  function sameUnderRule(ch) {
    var img = [];
    ch.pts.forEach(function (p, i) {
      img.push([p[0] + p[1], p[0]]);
      if (ch.word[i] === 'L') img.push([p[0] + p[1] + 1, p[0]]);
    });
    return ch.pts.every(function (p, i) { return img[i][0] === p[0] && img[i][1] === p[1]; });
  }

  // ------------------------------------------------------------------ checks
  function runChecks() {
    var out = [];
    function check(name, ok, detail) { out.push({ name: name, ok: !!ok, detail: detail || '' }); }

    var ch = golden(600, 2584);
    check('golden chain: no SS and no LLL in 2584 letters', !/SS|LLL/.test(ch.word));
    var nl = count(ch.word, 'L');
    check('golden chain: L/S ratio near phi', Math.abs(nl / (2584 - nl) - PHI) < 0.002, (nl / (2584 - nl)).toFixed(4));
    var dg = deflateAll(ch.word);
    check('golden chain deflates 14 times without a failure', !dg.fail && dg.levels.length - 1 === 14,
      'steps ' + (dg.levels.length - 1) + ', fail ' + (dg.fail && dg.fail.step));
    var ok = true;
    dg.levels.forEach(function (lv) { if (/SS|LLL/.test(lv.word)) ok = false; });
    check('every deflated level is again a legal Fibonacci word (no SS, no LLL)', ok);

    var dp = deflateAll(periodicWord(2584, 'LSLSLLSL'));
    check('periodic chain LSLSLLSL fails at step 6', dp.fail && dp.fail.step === 6, 'step ' + (dp.fail && dp.fail.step));
    check('periodic chain: periods 8, 5, 3, 2, 1 after 0 to 4 steps', [0, 1, 2, 3, 4].map(function (k) {
      return period(dp.levels[k].word.slice(1, -1)); }).join() === '8,5,3,2,1');
    check('periodic chain is all L after 4 steps and all S after 5',
      /^L+$/.test(dp.levels[4].word) && /^S+$/.test(dp.levels[5].word));
    var dr = deflateAll(randomWord(2584, 1));
    check('random chain (seed 1) fails at step 1', dr.fail && dr.fail.step === 1);
    var firstFail = 99;
    for (var s = 1; s <= 50; s++) { var f = deflateAll(randomWord(2584, s)).fail; firstFail = Math.min(firstFail, f ? f.step : 99); }
    check('random chains, seeds 1 to 50: none survives two steps', firstFail <= 2 && (function () {
      for (var s2 = 1; s2 <= 50; s2++) { var f2 = deflateAll(randomWord(2584, s2)).fail; if (!f2 || f2.step > 2) return false; }
      return true;
    })());

    // Figure 1's window [-1, 1/phi): from the origin rightward the chain is its
    // own substitution. A long tile starts where xs >= -1/phi^2.
    var W0 = walk(-1 / (PHI * PHI), 4181), W1 = walk(0, 4181), fib = 'L';
    while (fib.length < 4181) fib = fib.replace(/./g, function (c) { return c === 'L' ? 'LS' : 'L'; });
    check('window [-1, 1/phi) from the origin reads the substitution word (4181 letters)', W0.word === fib.slice(0, 4181));
    check('window [-1/phi, 1) from the origin does not', W1.word !== fib.slice(0, 4181), W1.word.slice(0, 8) + ' against ' + fib.slice(0, 8));
    check('window [-1, 1/phi): phi x, and phi x + phi in long tiles, are exactly the chain again', sameUnderRule(W0));
    check('window [-1/phi, 1): the same rule leaves that window', !sameUnderRule(W1));

    var fl = flips(ch, 900, 1700), caught = fl.filter(function (r) { return r.step != null; });
    var match = caught.filter(function (r) { return r.step === r.predicted; }).length;
    check('every caught swap is caught at step floor(log_phi(1/delta))', match === caught.length, match + ' of ' + caught.length);
    check('swaps never caught need more steps than the chain has (14)', fl.every(function (r) { return r.step != null || r.predicted > 14; }),
      (fl.length - caught.length) + ' not caught');
    var def = flip(ch, DEFAULT_FLIP);
    check('default swap (pair ' + DEFAULT_FLIP + ') is an LS pair caught at step 5',
      ch.word.slice(DEFAULT_FLIP, DEFAULT_FLIP + 2) === 'LS' && def.step === 5, 'step ' + def.step + ', delta ' + def.delta.toFixed(4));

    var e = eigen(matrix(RULES[0]));
    check('Fibonacci matrix eigenvalues are phi and -1/phi', Math.abs(e.l1 - PHI) < 1e-12 && Math.abs(e.l2 + 1 / PHI) < 1e-12);
    check('Fibonacci frequency of L is 1/phi', Math.abs(e.rho - 1 / PHI) < 1e-12);
    var df = deviations(RULES[0], 30000), gl = df.gens[df.gens.length - 1];
    check('Fibonacci: deviation spread tends to 1 (window phi scaled by 1/phi)', Math.abs(gl.max - gl.min - 1) < 0.002,
      'gen ' + gl.g + ', spread ' + (gl.max - gl.min).toFixed(4));
    check('Fibonacci: deviation stays in (-1/phi^2, 1/phi]', gl.min > -1 / (PHI * PHI) - 1e-9 && gl.max <= 1 / PHI + 1e-9,
      gl.min.toFixed(4) + ' to ' + gl.max.toFixed(4));
    var dn = deviations(RULES[3], 30000), G = dn.gens, rN = (G[G.length - 1].max - G[G.length - 1].min) / (G[G.length - 2].max - G[G.length - 2].min);
    check('a->ab, b->aaa: l2 = (1 - sqrt 13)/2', Math.abs(dn.eig.l2 - (1 - Math.sqrt(13)) / 2) < 1e-12, dn.eig.l2.toFixed(4));
    check('a->ab, b->aaa: spread grows by about |l2| per generation', Math.abs(rN - Math.abs(dn.eig.l2)) < 0.05, rN.toFixed(3));
    var dd = deviations(RULES[2], 30000), okpd = true;
    for (var g = 3; g < dd.gens.length; g++) {
      var inc = (dd.gens[g].max - dd.gens[g].min) - (dd.gens[g - 1].max - dd.gens[g - 1].min);
      if (Math.abs(inc - 1 / 3) > 1e-9) okpd = false;
    }
    check('period doubling: spread grows by exactly 1/3 per generation from gen 3', okpd);
    var ds = deviations(RULES[1], 30000), gs = ds.gens[ds.gens.length - 1];
    check('silver: |l2| = sqrt2 - 1 and spread tends to 1', Math.abs(Math.abs(ds.eig.l2) - (Math.SQRT2 - 1)) < 1e-12 && Math.abs(gs.max - gs.min - 1) < 0.002,
      (gs.max - gs.min).toFixed(4));

    var okstar = true;
    for (var j = 0; j < 5; j++) {
      var c = function (k) { return [Math.cos(2 * Math.PI * k / 5), Math.sin(2 * Math.PI * k / 5)]; };
      var a2 = c(j + 2), b2 = c(j + 3), e0 = c(j);
      if (Math.abs(PHI * e0[0] + a2[0] + b2[0]) > 1e-12 || Math.abs(PHI * e0[1] + a2[1] + b2[1]) > 1e-12) okstar = false;
    }
    check('phi e_j = -(e_{j+2} + e_{j-2})', okstar);
    check('index map j -> -2j mod 5 is 1->3, 2->1, 3->4, 4->2',
      [1, 2, 3, 4].map(indexAfterPhi).join() === '3,1,4,2' && [1, 2, 3, 4].every(function (k) { return indexAfterPhi(parentIndex(k)) === k; }));
    // half-rhomb counts (thick, thin) from ten thin halves under [[2,1],[1,1]]
    var v = [0, 10];
    for (var n = 0; n < 5; n++) v = [2 * v[0] + v[1], v[0] + v[1]];
    check('Robinson halves after 5 steps: 550 thick, 340 thin', v[0] === 550 && v[1] === 340);
    return out;
  }

  // The swapped pair shown by default in the deflation figure.
  var DEFAULT_FLIP = 1277;

  var QC03 = {
    PHI: PHI, golden: golden, rng: rng, randomWord: randomWord, periodicWord: periodicWord, period: period,
    deflateOnce: deflateOnce, deflateAll: deflateAll, flip: flip, flips: flips,
    RULES: RULES, matrix: matrix, eigen: eigen, deviations: deviations,
    indexAfterPhi: indexAfterPhi, parentIndex: parentIndex,
    DEFAULT_FLIP: DEFAULT_FLIP, runChecks: runChecks
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = QC03;
  else root.QC03 = QC03;
})(typeof window !== 'undefined' ? window : this);
