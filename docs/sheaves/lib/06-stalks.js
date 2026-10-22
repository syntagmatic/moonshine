// 06-stalks.js: the stalk-width experiment of essay 6 (Figure 6).
//
// Seeded synthetic heterophilic graphs with k classes, 2-D node features from
// k overlapping Gaussians, diffused for t steps of X - Delta X with the
// augmented normalisation of lib/nsd.js, then classified by a linear softmax
// layer fitted on 80% of the nodes and scored on the other 20%.
//
// Fixed maps (computed in the page):
//   'none'   no diffusion, the features alone
//   'plain'  every map 1, the augmented normalised graph Laplacian
//   'sign'   O(1): F_{v <| e} = (-1)^{c_v}, a sign per class parity (d = 1)
//   'rot'    O(2): F_{v <| e} = R(-2 pi c_v / k), class c turned by c / k of a
//            full turn (d = 2); path-independent, so dim H^0 = 2
// Learned maps (precomputed by scripts/sh-06-stalks.mjs; too slow for a page):
//   'lscalar'  F = tanh(V [x_v || x_u] + b), d = 1, from the input features
//   'lrot'     F = R(pi tanh(V [x_v || x_u] + b)), d = 2
// Learned maps are computed once from X(0) and held fixed through the steps,
// as in the synthetic experiment of Bodnar et al. (Sec. 6, App. F).
//
// API (window.SH06, or module.exports in node; needs NSD from lib/nsd.js):
//   SH06.instance(k, seed)              { n, k, lab, edges, X, train, test, G, same }
//   SH06.diffuse(S, kind, steps)        n x 2 features after steps (fixed maps)
//   SH06.fit(X, S, seed)                { train, test } of the linear classifier
//   SH06.learned(S, kind, steps, seed)  { train, test, transport }
//   SH06.fixedRow(kind, steps, k)       test accuracies over SH06.SEEDS seeds
//   SH06.runChecks()                    [{ name, ok, detail }]
(function (global) {
  'use strict';

  var N = global.NSD || (typeof require === 'function' ? require('./nsd.js') : null);
  var PER = 20, SEEDS = 20, EPOCHS = 300, LR = 0.05, RAD = 1;
  var KS = [2, 3, 4, 5, 6], STEPS = [2, 8, 32];

  function ops() { return (N || global.NSD)._ops; }
  function rng(seed) { return (N || global.NSD).rng(seed); }
  function gauss(r) { return Math.sqrt(-2 * Math.log(r() + 1e-12)) * Math.cos(2 * Math.PI * r()); }

  // k classes of PER nodes. A random spanning tree with every edge between
  // classes, then extra edges to a mean degree of 4 with 20% of all edges
  // inside a class (edge homophily 0.2). Features: class c centred at RAD on
  // the ray at angle 2 pi c / k, plus unit Gaussian noise. Split 80 / 20.
  function instance(k, seed) {
    var O = ops(), r = rng(1000 * k + seed), n = k * PER, lab = [], E = [], seen = {}, v, u, q;
    for (v = 0; v < n; v++) lab.push(v % k);
    function put(a, b, sameClass) {
      var key = Math.min(a, b) * n + Math.max(a, b);
      if (a === b || seen[key] || (lab[a] === lab[b]) !== sameClass) return false;
      seen[key] = 1; E.push([Math.min(a, b), Math.max(a, b)]); return true;
    }
    for (v = 1; v < n; v++) { do { u = Math.floor(r() * v); } while (lab[u] === lab[v]); put(u, v, false); }
    var total = 2 * n, same = Math.round(0.2 * total);
    for (q = n - 1; q < total - same;) if (put(Math.floor(r() * n), Math.floor(r() * n), false)) q++;
    for (q = 0; q < same;) if (put(Math.floor(r() * n), Math.floor(r() * n), true)) q++;
    var X = new O.T(n, 2);
    for (v = 0; v < n; v++) {
      var a = 2 * Math.PI * lab[v] / k;
      X.d[2 * v] = RAD * Math.cos(a) + gauss(r); X.d[2 * v + 1] = RAD * Math.sin(a) + gauss(r);
    }
    var order = []; for (v = 0; v < n; v++) order.push(v);
    for (v = n - 1; v > 0; v--) { u = Math.floor(r() * (v + 1)); q = order[v]; order[v] = order[u]; order[u] = q; }
    var train = order.slice(0, 0.8 * n), test = order.slice(0.8 * n);
    return { n: n, k: k, lab: lab, edges: E, X: X, train: train, test: test, G: N.graph(n, E), same: same };
  }

  // Per-incidence maps for the fixed sheaves, in nsd.js's layout: incidence i
  // carries F_{dst(i) <| e}.
  function fixedMaps(S, kind) {
    var O = ops(), G = S.G, m = G.dst.length, M = new O.T(m, 1);
    for (var i = 0; i < m; i++) {
      var c = S.lab[G.dst[i]];
      M.d[i] = kind === 'sign' ? (c % 2 ? -1 : 1) : -2 * Math.PI * c / S.k;
    }
    return M;
  }
  function delta(kind) { return kind === 'sign' ? 'diag' : kind; }
  function dim(kind) { return kind === 'rot' || kind === 'lrot' ? 2 : 1; }

  function diffuse(S, kind, steps) {
    var O = ops(), X = S.X;
    if (kind === 'none') return X;
    var maps = kind === 'plain' ? null : fixedMaps(S, kind);
    for (var s = 0; s < steps; s++) X = O.sub(X, O.applyDelta(S.G, delta(kind), maps, X, dim(kind)));
    return X;
  }

  // Linear softmax layer by full-batch Adam, EPOCHS steps at LR, no weight
  // decay; prepare(params) may add parameters and returns the features.
  function train(S, seed, extra, features) {
    var O = ops(), r = rng(seed), Wo = O.glorot(2, S.k, r), bo = new O.T(1, S.k);
    var params = (extra ? extra(r) : []).concat([Wo, bo]), opt = O.adam(params, LR, 0);
    function logits() { return O.addRow(O.matmul(features(params), Wo), bo); }
    for (var e = 0; e < EPOCHS; e++) {
      var run = O.taped(function () { return O.crossEntropy(logits(), S.lab, S.train); });
      O.backward(run[0], run[1]);
      opt();
    }
    var Z = logits();
    return { train: O.accuracy(Z, S.lab, S.train), test: O.accuracy(Z, S.lab, S.test) };
  }

  function fit(X, S, seed) { return train(S, seed, null, function () { return X; }); }

  // Maps learned from the input features, F = Phi(x_v, x_u), fixed over the steps.
  function learned(S, kind, steps, seed) {
    var O = ops(), G = S.G, d = dim(kind), lastMaps = null;
    var pair = O.concat(O.gather(S.X, G.dst), O.gather(S.X, G.src));
    var res = train(S, seed, function (r) { return [O.glorot(4, 1, r), new O.T(1, 1)]; }, function (p) {
      var z = O.addRow(O.matmul(pair, p[0]), p[1]);
      var maps = kind === 'lrot' ? O.scale(O.tanh(z), Math.PI) : O.tanh(z), X = S.X;
      for (var s = 0; s < steps; s++) X = O.sub(X, O.applyDelta(G, kind === 'lrot' ? 'rot' : 'diag', maps, X, d));
      lastMaps = maps;
      return X;
    });
    // Transport per undirected edge: F_v F_u for scalars, the angle for rotations.
    res.transport = S.edges.map(function (e, q) {
      var a = lastMaps.d[2 * q], b = lastMaps.d[2 * q + 1];
      return { same: S.lab[e[0]] === S.lab[e[1]], t: kind === 'lrot' ? Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b))) : a * b };
    });
    return res;
  }

  function fixedRow(kind, steps, k) {
    var out = [];
    for (var s = 1; s <= SEEDS; s++) { var S = instance(k, s); out.push(fit(diffuse(S, kind, steps), S, s).test); }
    return out;
  }

  // ---------- checks ----------
  function runChecks() {
    var out = [], O = ops();
    function check(name, ok, detail) { out.push({ name: name, ok: !!ok, detail: detail || '' }); }

    // Every instance is connected, has mean degree 4 and edge homophily 0.2.
    var bad = [];
    KS.forEach(function (k) {
      for (var s = 1; s <= SEEDS; s++) {
        var S = instance(k, s), same = S.edges.filter(function (e) { return S.lab[e[0]] === S.lab[e[1]]; }).length;
        if (S.edges.length !== 2 * S.n || same !== S.same || Math.abs(same / S.edges.length - 0.2) > 0.01) bad.push(k + '/' + s);
        var seen = [0], mark = new Uint8Array(S.n); mark[0] = 1;
        for (var i = 0; i < seen.length; i++) S.edges.forEach(function (e) {
          var a = e[0], b = e[1];
          if (a === seen[i] && !mark[b]) { mark[b] = 1; seen.push(b); } else if (b === seen[i] && !mark[a]) { mark[a] = 1; seen.push(a); }
        });
        if (seen.length !== S.n) bad.push(k + '/' + s + ' disconnected');
      }
    });
    check('100 instances: connected, 2n edges, homophily 0.2', !bad.length, bad.length ? bad.slice(0, 4).join(', ') : 'k = 2..6, seeds 1..20');

    // The O(2) sheaf is gauge-equivalent to the constant one, so many steps
    // put class c on the ray at angle 2 pi c / k: each node's angle within
    // 1e-6 of its class ray, any k.
    var worst = 0;
    [3, 5].forEach(function (k) {
      var S = instance(k, 1), X = diffuse(S, 'rot', 4000), a0 = null;
      for (var v = 0; v < S.n; v++) {
        var a = Math.atan2(X.d[2 * v + 1], X.d[2 * v]) - 2 * Math.PI * S.lab[v] / k;
        if (a0 === null) a0 = a;
        worst = Math.max(worst, Math.abs(Math.atan2(Math.sin(a - a0), Math.cos(a - a0))));
      }
    });
    check('O(2) sheaf: in the limit class c sits on one ray turned by 2 pi c / k', worst < 1e-6, 'worst angle off its ray ' + worst.toExponential(1) + ' rad, k = 3 and 5');

    // The O(1) sign sheaf on two classes is the sign flip of Figure 1: in the
    // limit the two classes sit on opposite rays.
    var S2 = instance(2, 1), X2 = diffuse(S2, 'sign', 4000), okSign = true, ref = null;
    for (var v = 0; v < S2.n; v++) {
      var dot = X2.d[2 * v] * (S2.lab[v] ? -1 : 1);
      if (ref === null) ref = Math.sign(dot);
      if (Math.sign(dot) !== ref) okSign = false;
    }
    check('O(1) sign sheaf on two classes: the classes end on opposite rays', okSign);

    // Plain diffusion and the gauge-equivalent rotation sheaf share a spectrum,
    // so they lose energy at the same rate: |X_t| / |X_0| in the gauge frame.
    var S3 = instance(3, 2), Y = new O.T(S3.n, 2);
    for (v = 0; v < S3.n; v++) {
      var a = 2 * Math.PI * S3.lab[v] / 3, c = Math.cos(a), s = Math.sin(a);
      Y.d[2 * v] = c * S3.X.d[2 * v] + s * S3.X.d[2 * v + 1]; Y.d[2 * v + 1] = -s * S3.X.d[2 * v] + c * S3.X.d[2 * v + 1];
    }
    var Xr = diffuse(S3, 'rot', 8), Yp = diffuse({ G: S3.G, X: Y, lab: S3.lab, k: 3 }, 'plain', 8), err = 0;
    for (v = 0; v < S3.n; v++) {
      a = 2 * Math.PI * S3.lab[v] / 3; c = Math.cos(a); s = Math.sin(a);
      err = Math.max(err, Math.abs(c * Xr.d[2 * v] + s * Xr.d[2 * v + 1] - Yp.d[2 * v]), Math.abs(-s * Xr.d[2 * v] + c * Xr.d[2 * v + 1] - Yp.d[2 * v + 1]));
    }
    check('O(2) diffusion is plain diffusion in the rotated frame', err < 1e-12, 'max error ' + err.toExponential(1));

    // The numbers the essay quotes for Figure 6's fixed maps at 32 steps (percent, 20 seeds).
    function m(kind, k) { var a = fixedRow(kind, 32, k); return +(100 * a.reduce(function (x, y) { return x + y; }, 0) / a.length).toFixed(1); }
    var rot = KS.map(function (k) { return m('rot', k); });
    check('32 steps: the O(2) sheaf classifies every test node for k = 2..6', rot.every(function (v) { return v === 100; }), rot.join(', '));
    var got = [m('sign', 2), m('sign', 3), m('sign', 6), m('none', 2), m('none', 3), m('none', 6)], want = [100, 63.7, 20.4, 80.6, 60.4, 37.1];
    check('32 steps: O(1) signs 100, 63.7, 20.4 at k = 2, 3, 6; features alone 80.6, 60.4, 37.1',
      got.every(function (v, q) { return v === want[q]; }), got.join(', '));

    // The learned maps reproduce data/06-stalks.js (2 steps, correct test nodes).
    var lr = [];
    [['lscalar', 2, 1, 7], ['lscalar', 2, 2, 5], ['lrot', 2, 1, 6], ['lrot', 3, 2, 9]].forEach(function (q) {
      var S = instance(q[1], q[2]), r = learned(S, q[0], 2, q[2]);
      lr.push(Math.round(r.test * S.test.length) + '/' + q[3]);
    });
    check('learned maps reproduce the precomputed test counts', lr.every(function (t) { var a = t.split('/'); return a[0] === a[1]; }), lr.join(', '));
    return out;
  }

  var api = { instance: instance, diffuse: diffuse, fit: fit, learned: learned, fixedRow: fixedRow, runChecks: runChecks,
    SEEDS: SEEDS, KS: KS, STEPS: STEPS, EPOCHS: EPOCHS, LR: LR, PER: PER };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else global.SH06 = api;
})(this);
