// 13-orbifold.js: the counts behind the two lattice figures of Part 13. Exact BigInt
// q-series throughout. Attaches MF13 (and module.exports when present).
//
//   MF13.series(K)          coefficient arrays for weights 0..K:
//                             p1[k]    partitions of k, prod (1 - q^n)^-1 (one boson)
//                             p24[k]   oscillator states of 24 bosons, prod (1 - q^n)^-24
//                             b24[k]   trace of theta on them, prod (1 + q^n)^-24
//                             e43[n], delta[n]   E4^3 and Delta = q prod (1 - q^n)^24
//                             theta[n] Leech theta series E4^3 - 720 Delta, by norm 2n
//                             tw[k]    theta-fixed twisted states at weight k,
//                                      2^12 times the q^(k - 3/2) coefficient of
//                                      prod (1 - q^(n - 1/2))^-24
//                             J[k]     dim of grade k - 1 in J = j - 744 (J[1] = 0)
//   MF13.assemble(k)        weight k of V_Leech split by where the states sit: rows
//                           {key, shell (norm 2m), vectors, osc, total, kept, dropped} for
//                           momentum 0 and each nonempty shell, plus the twisted row
//                           {key: 'tw', added}; and sums kept, dropped, added
//   MF13.niemeier           the 24 even unimodular rank-24 lattices, as root-system
//                           components [type, n, power] (Cheng, Duncan, Harvey 2014,
//                           eqs. 2.8 to 2.10), Leech with none
//   MF13.lattice(L)         {name, rank, roots, h, theta: [...], weight1, weight2} where
//                           theta = E4^3 + (roots - 720) Delta and the lattice VOA's
//                           graded dimension is theta / eta^24 = j - 720 + roots
//   MF13.runChecks()        [{name, ok, detail}]
(function (global) {
  'use strict';

  var cache = null;
  function series(K) {
    if (cache && cache.K >= K) return cache;
    var L = K + 2, n, m, t;
    function sig3(x) { var s = 0n; for (var d = 1; d <= x; d++) if (x % d === 0) s += BigInt(d) ** 3n; return s; }
    function mul(a, b) {
      var r = new Array(L).fill(0n);
      for (var i = 0; i < L; i++) for (var j = 0; i + j < L; j++) r[i + j] += a[i] * b[j];
      return r;
    }
    var p1 = new Array(L).fill(0n), p24 = new Array(L).fill(0n), b24 = new Array(L).fill(0n), e24 = new Array(L).fill(0n);
    p1[0] = p24[0] = b24[0] = e24[0] = 1n;
    for (n = 1; n < L; n++) {
      for (m = n; m < L; m++) p1[m] += p1[m - n];
      for (t = 0; t < 24; t++) {
        for (m = n; m < L; m++) p24[m] += p24[m - n];          // / (1 - q^n)
        for (m = n; m < L; m++) b24[m] -= b24[m - n];          // / (1 + q^n)
        for (m = L - 1; m >= n; m--) e24[m] -= e24[m - n];     // * (1 - q^n)
      }
    }
    var e4 = [1n]; for (n = 1; n < L; n++) e4.push(240n * sig3(n));
    var e43 = mul(mul(e4, e4), e4);
    var delta = [0n].concat(e24.slice(0, L - 1));               // delta[n] = tau(n)
    var theta = e43.map(function (x, i) { return x - 720n * delta[i]; });
    var leech = mul(theta, p24);                                // weight k at index k
    var S = 2 * L, half = new Array(S).fill(0n); half[0] = 1n;  // index = 2 * exponent
    for (n = 1; 2 * n - 1 < S; n++) {
      var d = 2 * n - 1;
      for (t = 0; t < 24; t++) for (m = d; m < S; m++) half[m] += half[m - d];
    }
    var tw = [], J = [];
    for (var k = 0; k < L; k++) tw.push(k >= 2 ? 4096n * half[2 * k - 3] : 0n);
    // J = E4^3 / Delta - 744, read as dims by weight: J[k] is the q^(k-1) coefficient.
    var inv = new Array(L).fill(0n); inv[0] = 1n;
    for (var i = 1; i < L; i++) { var s = 0n; for (var j = 1; j <= i; j++) s += e24[j] * inv[i - j]; inv[i] = -s; }
    var jq = mul(e43, inv);
    for (k = 0; k < L; k++) J.push(k === 1 ? 0n : jq[k]);
    cache = { K: K, p1: p1, p24: p24, b24: b24, e43: e43, delta: delta, theta: theta, leech: leech, half: half, tw: tw, J: J };
    return cache;
  }

  function assemble(k) {
    var s = series(Math.max(k, 8));
    var rows = [], kept = 0n, dropped = 0n;
    // momentum 0: theta acts on oscillators only, +1 on even and -1 on odd numbers of them
    var osc0 = s.p24[k];
    var even0 = (s.p24[k] + s.b24[k]) / 2n;
    rows.push({ key: 'm0', shell: 0, vectors: 1n, osc: osc0, total: osc0, kept: even0, dropped: osc0 - even0 });
    kept += even0; dropped += osc0 - even0;
    // shell of norm 2m: theta swaps e^a with e^-a, so exactly half of each pair space is fixed
    for (var m = 1; m <= k; m++) {
      var N = s.theta[m];
      if (N === 0n) continue;
      var tot = N * s.p24[k - m];
      rows.push({ key: 'm' + m, shell: 2 * m, vectors: N, osc: s.p24[k - m], total: tot, kept: tot / 2n, dropped: tot / 2n });
      kept += tot / 2n; dropped += tot / 2n;
    }
    var added = s.tw[k];
    rows.push({ key: 'tw', shell: null, vectors: 4096n, osc: k >= 2 ? s.half[2 * k - 3] : 0n, total: added, added: added });
    return { k: k, rows: rows, kept: kept, dropped: dropped, added: added, total: kept + added, J: s.J[k] };
  }

  // Root systems: [type, n, power]. Roots of A_n: n(n+1); D_n: 2n(n-1); E6, E7, E8: 72, 126, 240.
  // Coxeter numbers: A_n n+1, D_n 2n-2, E6 12, E7 18, E8 30.
  var NIEMEIER = [
    { name: 'Leech', parts: [] },
    { name: 'A1²⁴', parts: [['A', 1, 24]] },
    { name: 'A2¹²', parts: [['A', 2, 12]] },
    { name: 'A3⁸', parts: [['A', 3, 8]] },
    { name: 'A4⁶', parts: [['A', 4, 6]] },
    { name: 'A5⁴D4', parts: [['A', 5, 4], ['D', 4, 1]] },
    { name: 'D4⁶', parts: [['D', 4, 6]] },
    { name: 'A6⁴', parts: [['A', 6, 4]] },
    { name: 'A7²D5²', parts: [['A', 7, 2], ['D', 5, 2]] },
    { name: 'A8³', parts: [['A', 8, 3]] },
    { name: 'A9²D6', parts: [['A', 9, 2], ['D', 6, 1]] },
    { name: 'D6⁴', parts: [['D', 6, 4]] },
    { name: 'A11D7E6', parts: [['A', 11, 1], ['D', 7, 1], ['E', 6, 1]] },
    { name: 'E6⁴', parts: [['E', 6, 4]] },
    { name: 'A12²', parts: [['A', 12, 2]] },
    { name: 'D8³', parts: [['D', 8, 3]] },
    { name: 'A15D9', parts: [['A', 15, 1], ['D', 9, 1]] },
    { name: 'A17E7', parts: [['A', 17, 1], ['E', 7, 1]] },
    { name: 'D10E7²', parts: [['D', 10, 1], ['E', 7, 2]] },
    { name: 'D12²', parts: [['D', 12, 2]] },
    { name: 'A24', parts: [['A', 24, 1]] },
    { name: 'D16E8', parts: [['D', 16, 1], ['E', 8, 1]] },
    { name: 'E8³', parts: [['E', 8, 3]] },
    { name: 'D24', parts: [['D', 24, 1]] }
  ];
  function rootsOf(t, n) { return t === 'A' ? n * (n + 1) : t === 'D' ? 2 * n * (n - 1) : { 6: 72, 7: 126, 8: 240 }[n]; }
  function coxeterOf(t, n) { return t === 'A' ? n + 1 : t === 'D' ? 2 * n - 2 : { 6: 12, 7: 18, 8: 30 }[n]; }

  function lattice(L, K) {
    K = K || 5;
    var s = series(Math.max(K, 8));
    var rank = 0, roots = 0, hs = [];
    L.parts.forEach(function (p) {
      rank += p[1] * p[2]; roots += rootsOf(p[0], p[1]) * p[2];
      if (hs.indexOf(coxeterOf(p[0], p[1])) < 0) hs.push(coxeterOf(p[0], p[1]));
    });
    if (!L.parts.length) rank = 24;
    var R = BigInt(roots), theta = [];
    for (var n = 0; n <= K; n++) theta.push(s.e43[n] + (R - 720n) * s.delta[n]);
    return { name: L.name, rank: rank, roots: roots, h: hs.length === 1 ? hs[0] : (hs.length ? null : 0),
      theta: theta, weight1: 24n + R, weight2: s.J[2] };
  }

  function runChecks() {
    var out = [];
    function check(name, ok, detail) { out.push({ name: name, ok: !!ok, detail: detail || '' }); }
    var s = series(8);
    var A8408 = [1n, 0n, 196560n, 16773120n, 398034000n, 4629381120n];
    check('Leech theta = E4^3 - 720 Delta matches OEIS A008408 to norm 10',
      A8408.every(function (v, i) { return s.theta[i] === v; }), s.theta.slice(0, 6).join(', '));
    var J = [1n, 0n, 196884n, 21493760n, 864299970n, 20245856256n, 333202640600n, 4252023300096n, 44656994071935n];
    check('one boson: partitions 1, 1, 2, 3, 5, 7, 11, 15, 22', s.p1.slice(0, 9).join(',') === '1,1,2,3,5,7,11,15,22');
    check('24 bosons: 1, 24, 324, 3200, 25650 (coefficients of q/Delta)', s.p24.slice(0, 5).join(',') === '1,24,324,3200,25650');
    check('Leech VOA weights 0..3: 1, 24, 196884, 21493760 (j - 720)', s.leech.slice(0, 4).join(',') === '1,24,196884,21493760');
    check('J coefficients by weight 0..8 (A000521 with c(0) set to 0)',
      J.every(function (v, i) { return s.J[i] === v; }));
    var allSum = true, swap = true, detail = [];
    for (var k = 0; k <= 8; k++) {
      var a = assemble(k);
      if (a.kept + a.added !== s.J[k]) allSum = false;
      if (a.kept + a.dropped !== s.leech[k]) allSum = false;
      if (k >= 2 && a.dropped !== a.added) swap = false;
      detail.push(k + ':' + a.dropped + '/' + a.added);
    }
    check('kept + added equals J, and kept + dropped equals V_Leech, at weights 0..8', allSum);
    check('dropped equals added at every weight 2..8', swap, detail.slice(2, 5).join(' '));
    var a1 = assemble(1);
    check('weight 1: 24 oscillators dropped, nothing kept or added',
      a1.kept === 0n && a1.dropped === 24n && a1.added === 0n);
    var a2 = assemble(2);
    check('weight 2: 300 + 98280 kept, 98304 = 2^12 * 24 added, 196884 total',
      a2.rows[0].kept === 300n && a2.rows[1].kept === 98280n && a2.added === 98304n && a2.total === 196884n,
      a2.rows.map(function (r) { return r.key + '=' + (r.kept !== undefined ? r.kept : r.added); }).join(' '));
    var a3 = assemble(3);
    check('weight 3: kept 10745856 and added 10747904 sum to c(2) = 21493760',
      a3.kept === 10745856n && a3.added === 10747904n && a3.total === 21493760n, a3.kept + ' + ' + a3.added);
    check('24 lattices listed, Leech first', NIEMEIER.length === 24 && NIEMEIER[0].parts.length === 0);
    var bad = [];
    NIEMEIER.forEach(function (L) {
      var x = lattice(L);
      if (x.rank !== 24) bad.push(L.name + ' rank ' + x.rank);
      if (L.parts.length && (x.h === null || x.roots !== 24 * x.h)) bad.push(L.name + ' roots ' + x.roots);
      if (x.theta[0] !== 1n || x.theta[1] !== BigInt(x.roots)) bad.push(L.name + ' theta head');
      if (x.theta[2] !== 196560n - 24n * BigInt(x.roots)) bad.push(L.name + ' norm 4');
      if (x.theta.some(function (v) { return v < 0n; })) bad.push(L.name + ' negative');
      if (x.weight2 !== 196884n) bad.push(L.name + ' weight 2');
    });
    check('each Niemeier root system has rank 24, one Coxeter number h, 24h roots; theta has N2 at norm 2, 196560 - 24 N2 at norm 4, no negative counts', !bad.length, bad.join('; '));
    var d24 = lattice(NIEMEIER[23]);
    check('D24: 1104 roots, weight-1 space 1128, 170064 vectors of norm 4',
      d24.roots === 1104 && d24.weight1 === 1128n && d24.theta[2] === 170064n);
    var counts = NIEMEIER.map(function (L) { return lattice(L).roots; });
    check('root counts run 0, 48, 72, ... 1104 (24h for h = 0, 2, 3, ..., 46)',
      counts.join(',') === '0,48,72,96,120,144,144,168,192,216,240,240,288,288,312,336,384,432,432,528,600,720,720,1104', counts.join(','));
    return out;
  }

  var api = { series: series, assemble: assemble, niemeier: NIEMEIER, lattice: lattice, runChecks: runChecks };
  global.MF13 = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : this);
