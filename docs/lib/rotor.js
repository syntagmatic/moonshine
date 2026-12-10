// rotor.js: one control for rotating a d-dimensional point set under a 2D projection.
//
// Three ways to steer, all acting on the same orthonormal view basis Q (d rows in R^d:
// Q[0] screen x, Q[1] screen y, Q[2] depth, the rest hidden):
//
//   Grab   drag the tip of any axis handle. The axis e_k follows the pointer by the
//          smallest rotation that does it, turning only in the 3-space spanned by the
//          screen plane and the hidden part of e_k (Cook and Buja's manual control).
//          Hidden axes wait on a small inner ring; pull one out to see that dimension.
//          Dragging the background tumbles the screen toward the depth axis, which is
//          always the last axis touched, so "touch w, then drag" is the 4D shift-drag.
//   Glide  view buttons and the tour move along the Grassmann geodesic between planes
//          (principal angles, no wasted spin), so every animation is the shortest one.
//   Grid   the lower triangle of d(d-1)/2 cells is every coordinate rotation plane.
//          Fill shows how face-on that plane is to the screen; an outline glows while
//          the current motion turns in it. Drag a cell sideways to turn in exactly that
//          plane (Givens rotation); tap it to glide to it. Diagonal cells are the axes:
//          tap one to bring it into view or send it away.
//
// Keyboard on the view: [ and ] pick an axis, arrows steer its tip, Space tours,
// Backspace goes back. Works with motion.js (Motion.reduced, Motion.onVisible) when
// it is loaded and without it otherwise. No dependencies.
//
// Usage:
//   var r = Rotor.mount(hostEl, { points: [[...d numbers], ...], edges: [[i, j], ...],
//     dims: ['x1', ...], views: [{ name: 'Coxeter', frame: [u, v] }, { name: 'x1 x2',
//     plane: [0, 1] }], pca: true, start: 'PCA', onChange: function (state, source) {} });
//   r.goTo('PCA'); r.tour(true); r.setFrame(Q, 'linked-view'); r.state();
//
// Pages with their own look keep it: pass render(ctx, info) to draw the data yourself
// (info.rotated[i] is the full view-basis coordinate vector of point i, so [x, y, depth,
// hidden...]; info.size, info.center, info.radius) and the control draws its handles on
// top. depthFollows: false keeps the hidden rows fixed when an axis is released, for
// figures that colour or shade by a particular view row. key: false hides the grid key.
(function (global) {
  'use strict';

  // ---------------------------------------------------------------- math

  function dot(a, b) {
    var s = 0;
    for (var i = 0; i < a.length; i++) s += a[i] * b[i];
    return s;
  }

  function copyQ(Q) {
    return Q.map(function (row) { return row.slice(); });
  }

  function identity(d) {
    var Q = [];
    for (var i = 0; i < d; i++) {
      var row = new Array(d).fill(0);
      row[i] = 1;
      Q.push(row);
    }
    return Q;
  }

  // Gram-Schmidt `fixed` rows, then `candidates` in order (skipping dependent ones),
  // then standard basis vectors, until there are d orthonormal rows.
  function completeBasis(fixed, candidates, d) {
    var out = [];
    function tryAdd(v) {
      var w = v.slice();
      for (var pass = 0; pass < 2; pass++) {
        for (var j = 0; j < out.length; j++) {
          var c = dot(w, out[j]);
          for (var k = 0; k < d; k++) w[k] -= c * out[j][k];
        }
      }
      var n = Math.sqrt(dot(w, w));
      if (n < 1e-6) return false;
      for (var k = 0; k < d; k++) w[k] /= n;
      out.push(w);
      return true;
    }
    var i;
    for (i = 0; i < fixed.length; i++) tryAdd(fixed[i]);
    for (i = 0; i < candidates.length && out.length < d; i++) tryAdd(candidates[i]);
    for (i = 0; i < d && out.length < d; i++) {
      var e = new Array(d).fill(0);
      e[i] = 1;
      tryAdd(e);
    }
    return out;
  }

  // Q whose first two rows span the plane (u, v); the rest continue `prev` if given.
  function fromPlane(u, v, prev) {
    var d = u.length;
    return completeBasis([u, v], prev ? prev.slice(2) : [], d);
  }

  function axisShadow(Q, k) {
    return [Q[0][k], Q[1][k]];
  }

  function project(Q, x, out) {
    out = out || [0, 0, 0];
    out[0] = dot(Q[0], x);
    out[1] = dot(Q[1], x);
    out[2] = Q.length > 2 ? dot(Q[2], x) : 0;
    return out;
  }

  // Rotate rows a and b of Q into each other: a view-space turn (tumble).
  function rotateRows(Q, a, b, theta) {
    var c = Math.cos(theta), s = Math.sin(theta);
    var A = Q[a], B = Q[b];
    for (var k = 0; k < A.length; k++) {
      var x = A[k], y = B[k];
      A[k] = c * x + s * y;
      B[k] = -s * x + c * y;
    }
    return Q;
  }

  // Givens rotation in the data plane (e_i, e_j), applied to every view row.
  function givens(Q, i, j, theta) {
    var c = Math.cos(theta), s = Math.sin(theta);
    for (var r = 0; r < Q.length; r++) {
      var x = Q[r][i], y = Q[r][j];
      Q[r][i] = c * x - s * y;
      Q[r][j] = s * x + c * y;
    }
    return Q;
  }

  // Rotation taking unit 3-vector a to unit 3-vector b (Rodrigues), as a 3x3 row-major array.
  function rot3(a, b) {
    var cx = a[1] * b[2] - a[2] * b[1];
    var cy = a[2] * b[0] - a[0] * b[2];
    var cz = a[0] * b[1] - a[1] * b[0];
    var s = Math.sqrt(cx * cx + cy * cy + cz * cz);
    var c = Math.max(-1, Math.min(1, dot(a, b)));
    if (s < 1e-12) return [1, 0, 0, 0, 1, 0, 0, 0, 1];
    var x = cx / s, y = cy / s, z = cz / s, t = 1 - c;
    return [
      t * x * x + c, t * x * y - s * z, t * x * z + s * y,
      t * x * y + s * z, t * y * y + c, t * y * z - s * x,
      t * x * z - s * y, t * y * z + s * x, t * z * z + c
    ];
  }

  // Manual control: move axis k's shadow to target t = [tx, ty] (|t| <= 1) by the smallest
  // rotation, which lives in span(Q0, Q1, u) with u the hidden part of e_k. Returns the
  // turn angle in radians. Q is modified in place and stays orthonormal.
  function pullAxis(Q, k, t) {
    var d = Q.length;
    if (d < 3) return 0;
    var len = Math.hypot(t[0], t[1]);
    var tx = t[0], ty = t[1];
    if (len > 1) { tx /= len; ty /= len; len = 1; }
    var p0 = Q[0][k], p1 = Q[1][k];
    var u = new Array(d);
    for (var i = 0; i < d; i++) u[i] = -p0 * Q[0][i] - p1 * Q[1][i];
    u[k] += 1;
    var rn = Math.sqrt(dot(u, u));
    if (rn < 1e-7) {
      u = Q[2].slice();
      rn = 0;
    } else {
      for (var i2 = 0; i2 < d; i2++) u[i2] /= rn;
    }
    var a = [p0, p1, rn];
    var an = Math.sqrt(dot(a, a)) || 1;
    a = [a[0] / an, a[1] / an, a[2] / an];
    var b = [tx, ty, Math.sqrt(Math.max(0, 1 - len * len))];
    // New view rows satisfy Q'_a . e_k = t_a, so R^T a = b, i.e. R maps b to a.
    var R = rot3(b, a);
    var B0 = Q[0].slice(), B1 = Q[1].slice();
    var basis = [B0, B1, u];
    for (var r = 0; r < d; r++) {
      var q = Q[r];
      var c0 = dot(q, B0), c1 = dot(q, B1), c2 = dot(q, u);
      var n0 = R[0] * c0 + R[1] * c1 + R[2] * c2 - c0;
      var n1 = R[3] * c0 + R[4] * c1 + R[5] * c2 - c1;
      var n2 = R[6] * c0 + R[7] * c1 + R[8] * c2 - c2;
      for (var m = 0; m < d; m++) q[m] += n0 * basis[0][m] + n1 * basis[1][m] + n2 * basis[2][m];
    }
    return Math.acos(Math.max(-1, Math.min(1, dot(a, b))));
  }

  // Make the depth row Q[2] the hidden part of axis k, so tumbling turns e_k in and out.
  function depthTo(Q, k) {
    var d = Q.length;
    if (d < 3) return Q;
    var r = new Array(d);
    for (var i = 0; i < d; i++) r[i] = -Q[0][k] * Q[0][i] - Q[1][k] * Q[1][i];
    r[k] += 1;
    if (Math.sqrt(dot(r, r)) < 1e-6) return Q;
    var next = completeBasis([Q[0], Q[1], r], Q.slice(2), d);
    for (var j = 0; j < d; j++) Q[j] = next[j];
    return Q;
  }

  // Signed 2x2 SVD: M = Rot(phi) diag(s1, s2) Rot(theta), Rot(x) = [[c, -s], [s, c]].
  function svd2(m00, m01, m10, m11) {
    var E = (m00 + m11) / 2, F = (m00 - m11) / 2;
    var G = (m10 + m01) / 2, H = (m10 - m01) / 2;
    var q = Math.hypot(E, H), r = Math.hypot(F, G);
    var a1 = Math.atan2(G, F), a2 = Math.atan2(H, E);
    return { s1: q + r, s2: q - r, theta: (a2 - a1) / 2, phi: (a2 + a1) / 2 };
  }

  function wrapAngle(x) {
    while (x > Math.PI) x -= 2 * Math.PI;
    while (x < -Math.PI) x += 2 * Math.PI;
    return x;
  }

  // Principal angles (radians, ascending) between the planes span(Q0, Q1) and span(u, v).
  function principalAngles(Q, u, v) {
    var f = completeBasis([u, v], [], u.length);
    var sv = svd2(dot(Q[0], f[0]), dot(Q[0], f[1]), dot(Q[1], f[0]), dot(Q[1], f[1]));
    var c1 = Math.min(1, Math.abs(sv.s1)), c2 = Math.min(1, Math.abs(sv.s2));
    return [Math.acos(c1), Math.acos(c2)];
  }

  // Geodesic from Qs (its plane rows 0, 1) to the oriented plane (u, v). Returns
  // { at(t) -> Q, angles: [theta1, theta2], twist, length }. The hidden rows ride along
  // with the same rotation of R^d, so depth stays continuous and Q stays orthonormal.
  function geodesic(Qs, u, v) {
    var d = Qs.length;
    var f = completeBasis([u, v], [], d);
    var B0 = f[0], B1 = f[1], A0 = Qs[0], A1 = Qs[1];
    var sv = svd2(dot(A0, B0), dot(A0, B1), dot(A1, B0), dot(A1, B1));
    var cp = Math.cos(sv.phi), sp = Math.sin(sv.phi);
    var ct = Math.cos(sv.theta), st = Math.sin(sv.theta);
    var Ap = [new Array(d), new Array(d)], Bp = [new Array(d), new Array(d)];
    for (var k = 0; k < d; k++) {
      Ap[0][k] = cp * A0[k] + sp * A1[k];
      Ap[1][k] = -sp * A0[k] + cp * A1[k];
      Bp[0][k] = ct * B0[k] - st * B1[k];
      Bp[1][k] = st * B0[k] + ct * B1[k];
    }
    var ang = [0, 0], g = [null, null];
    for (var i = 0; i < 2; i++) {
      var sig = Math.max(-1, Math.min(1, dot(Ap[i], Bp[i])));
      var w = new Array(d);
      for (var k2 = 0; k2 < d; k2++) w[k2] = Bp[i][k2] - sig * Ap[i][k2];
      var n = Math.sqrt(dot(w, w));
      if (n > 1e-9) {
        for (var k3 = 0; k3 < d; k3++) w[k3] /= n;
        g[i] = w;
        ang[i] = Math.acos(sig);
      }
    }
    var twist = wrapAngle(sv.phi + sv.theta);
    function at(t) {
      var Q = copyQ(Qs);
      for (var i = 0; i < 2; i++) {
        if (!g[i]) continue;
        var c = Math.cos(t * ang[i]) - 1, s = Math.sin(t * ang[i]);
        var a = Ap[i], b = g[i];
        for (var r = 0; r < d; r++) {
          var q = Q[r];
          var al = dot(q, a), be = dot(q, b);
          var ka = al * c - be * s, kb = al * s + be * c;
          for (var m = 0; m < d; m++) q[m] += ka * a[m] + kb * b[m];
        }
      }
      rotateRows(Q, 0, 1, t * twist);
      return Q;
    }
    var unorientedAngles = principalAngles(Qs, u, v);
    return {
      at: at,
      angles: unorientedAngles,
      twist: twist,
      length: Math.sqrt(ang[0] * ang[0] + ang[1] * ang[1] + 0.25 * twist * twist)
    };
  }

  // Infinitesimal generator between two nearby bases, in data coordinates:
  // G = Qn^T Qo, Omega = (G - G^T) / 2. Returns the flat lower triangle |Omega_ij|.
  function planeActivity(Qo, Qn, out) {
    var d = Qo.length;
    out = out || new Float64Array(d * d);
    for (var i = 0; i < d; i++) {
      for (var j = 0; j < i; j++) {
        var gij = 0, gji = 0;
        for (var a = 0; a < d; a++) {
          gij += Qn[a][i] * Qo[a][j];
          gji += Qn[a][j] * Qo[a][i];
        }
        out[i * d + j] = Math.abs(gij - gji) / 2;
      }
    }
    return out;
  }

  function randomPlane(d, rand) {
    rand = rand || Math.random;
    function gauss() {
      var u1 = Math.max(1e-9, rand()), u2 = rand();
      return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
    }
    var u = [], v = [];
    for (var i = 0; i < d; i++) { u.push(gauss()); v.push(gauss()); }
    return completeBasis([u, v], [], d).slice(0, 2);
  }

  // Top two principal directions of the (centred) point set, by power iteration.
  function pcaPlane(points) {
    var n = points.length, d = points[0].length;
    var mean = new Array(d).fill(0);
    points.forEach(function (p) { for (var i = 0; i < d; i++) mean[i] += p[i] / n; });
    var C = [];
    for (var i = 0; i < d; i++) C.push(new Array(d).fill(0));
    points.forEach(function (p) {
      for (var i = 0; i < d; i++) {
        var di = p[i] - mean[i];
        for (var j = 0; j < d; j++) C[i][j] += di * (p[j] - mean[j]) / n;
      }
    });
    var vecs = [], vals = [];
    for (var e = 0; e < 2; e++) {
      var v = [];
      for (var k = 0; k < d; k++) v.push(Math.sin(1.7 * k + 0.3 + e));
      for (var it = 0; it < 300; it++) {
        var w = new Array(d).fill(0);
        for (var r = 0; r < d; r++) w[r] = dot(C[r], v);
        vecs.forEach(function (pv) {
          var c = dot(w, pv);
          for (var k2 = 0; k2 < d; k2++) w[k2] -= c * pv[k2];
        });
        var nn = Math.sqrt(dot(w, w)) || 1;
        for (var k3 = 0; k3 < d; k3++) w[k3] /= nn;
        v = w;
      }
      var Cv = C.map(function (row) { return dot(row, v); });
      vals.push(dot(v, Cv));
      vecs.push(v);
    }
    return { frame: vecs, values: vals, mean: mean };
  }

  function isOrthonormal(Q, tol) {
    tol = tol || 1e-9;
    for (var i = 0; i < Q.length; i++) {
      for (var j = i; j < Q.length; j++) {
        if (Math.abs(dot(Q[i], Q[j]) - (i === j ? 1 : 0)) > tol) return false;
      }
    }
    return true;
  }

  function runChecks() {
    var out = [];
    function check(name, ok, detail) { out.push({ name: name, ok: !!ok, detail: detail || '' }); }
    var seed = 7;
    function rand() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }

    var sv = svd2(0.3, -1.2, 0.8, 0.5);
    function rot(x) { return [[Math.cos(x), -Math.sin(x)], [Math.sin(x), Math.cos(x)]]; }
    function mm(A, B) {
      return [[A[0][0] * B[0][0] + A[0][1] * B[1][0], A[0][0] * B[0][1] + A[0][1] * B[1][1]],
              [A[1][0] * B[0][0] + A[1][1] * B[1][0], A[1][0] * B[0][1] + A[1][1] * B[1][1]]];
    }
    var M = mm(mm(rot(sv.phi), [[sv.s1, 0], [0, sv.s2]]), rot(sv.theta));
    var err = Math.abs(M[0][0] - 0.3) + Math.abs(M[0][1] + 1.2) + Math.abs(M[1][0] - 0.8) + Math.abs(M[1][1] - 0.5);
    check('svd2 reconstructs M', err < 1e-12, 'err ' + err.toExponential(1));

    var Q = identity(8);
    for (var s = 0; s < 40; s++) givens(Q, s % 8, (s * 3 + 1) % 8 === s % 8 ? (s + 1) % 8 : (s * 3 + 1) % 8, rand() * 2);
    check('givens keeps Q orthonormal', isOrthonormal(Q, 1e-10));

    var worst = 0, keep = true;
    for (var trial = 0; trial < 60; trial++) {
      var k = trial % 8;
      var a = rand() * 2 * Math.PI, l = Math.sqrt(rand()) * 0.98;
      var t = [l * Math.cos(a), l * Math.sin(a)];
      pullAxis(Q, k, t);
      var sh = axisShadow(Q, k);
      worst = Math.max(worst, Math.hypot(sh[0] - t[0], sh[1] - t[1]));
      keep = keep && isOrthonormal(Q, 1e-8);
    }
    check('pullAxis puts the axis shadow on target', worst < 1e-9, 'worst miss ' + worst.toExponential(1));
    check('pullAxis keeps Q orthonormal over 60 pulls', keep);

    var Q2 = identity(5);
    pullAxis(Q2, 0, [0, 0]);
    check('pulling a fully visible axis to the centre hides it', Math.hypot(Q2[0][0], Q2[1][0]) < 1e-9);
    pullAxis(Q2, 4, [0.6, 0.0]);
    var sh4 = axisShadow(Q2, 4);
    check('pulling a fully hidden axis out works', Math.abs(sh4[0] - 0.6) + Math.abs(sh4[1]) < 1e-9);

    var Qa = fromPlane.apply(null, randomPlane(8, rand).concat([null]));
    var tgt = randomPlane(8, rand);
    var geo = geodesic(Qa, tgt[0], tgt[1]);
    var Q0 = geo.at(0), Q1 = geo.at(1);
    var e0 = 0, e1 = 0;
    for (var m = 0; m < 8; m++) {
      e0 += Math.abs(Q0[0][m] - Qa[0][m]) + Math.abs(Q0[1][m] - Qa[1][m]);
      e1 += Math.abs(Q1[0][m] - tgt[0][m]) + Math.abs(Q1[1][m] - tgt[1][m]);
    }
    check('geodesic starts at the current plane', e0 < 1e-9, 'err ' + e0.toExponential(1));
    check('geodesic ends exactly on the target frame', e1 < 1e-9, 'err ' + e1.toExponential(1));
    check('geodesic stays orthonormal midway', isOrthonormal(geo.at(0.37), 1e-9));
    var pa = principalAngles(geo.at(0.5), tgt[0], tgt[1]);
    var half = [geo.angles[0] / 2, geo.angles[1] / 2];
    var mid = Math.abs(pa[0] - half[0]) + Math.abs(pa[1] - half[1]);
    check('halfway along, both principal angles are halved', mid < 1e-6,
      (geo.angles[0] * 180 / Math.PI).toFixed(1) + ' and ' + (geo.angles[1] * 180 / Math.PI).toFixed(1) + ' deg, err ' + mid.toExponential(1));

    var Qd = identity(6);
    pullAxis(Qd, 5, [0.3, 0.4]);
    depthTo(Qd, 5);
    var hid = Math.sqrt(1 - 0.25);
    check('depthTo makes the depth row the hidden part of the axis', Math.abs(Qd[2][5] - hid) < 1e-9 && isOrthonormal(Qd, 1e-9));

    var Qx = identity(4), Qy = givens(identity(4), 1, 3, 1e-3);
    var act = planeActivity(Qx, Qy);
    check('planeActivity lights only the turned plane', Math.abs(act[3 * 4 + 1] - Math.sin(1e-3)) < 1e-9 && act[2 * 4 + 0] < 1e-12);

    var cloud = [];
    for (var c = 0; c < 400; c++) {
      var g1 = rand() - 0.5, g2 = rand() - 0.5;
      cloud.push([3 * g1, 0.1 * (rand() - 0.5), 0, 2 * g2, 0.05 * (rand() - 0.5)]);
    }
    var pc = pcaPlane(cloud);
    check('pcaPlane finds the two stretched axes', Math.abs(pc.frame[0][0]) > 0.99 && Math.abs(pc.frame[1][3]) > 0.99);
    return out;
  }

  var math = {
    dot: dot, identity: identity, copy: copyQ, completeBasis: completeBasis, fromPlane: fromPlane,
    axisShadow: axisShadow, project: project, rotateRows: rotateRows, givens: givens,
    pullAxis: pullAxis, depthTo: depthTo, svd2: svd2, principalAngles: principalAngles,
    geodesic: geodesic, planeActivity: planeActivity, randomPlane: randomPlane,
    pcaPlane: pcaPlane, isOrthonormal: isOrthonormal, runChecks: runChecks
  };

  if (typeof document === 'undefined') {
    global.Rotor = { math: math };
    if (typeof module !== 'undefined') module.exports = global.Rotor;
    return;
  }

  // ---------------------------------------------------------------- widget

  var CSS = [
    '.rotor{font-family:var(--heading-font,system-ui,sans-serif);color:var(--text,#1a1a2e)}',
    '.rotor-bar{display:flex;flex-wrap:wrap;gap:.35rem;align-items:center;margin-bottom:.55rem}',
    '.rotor-bar .rotor-sep{flex:1 1 auto}',
    '.rotor-btn{font:600 .78rem var(--heading-font,system-ui,sans-serif);min-height:28px;padding:.2rem .6rem;border-radius:5px;',
    'border:1px solid var(--border,#e2e2e8);background:var(--fig-bg,#fff);color:var(--text,#1a1a2e);cursor:pointer}',
    '.rotor-btn:hover{border-color:var(--accent,#2563eb)}',
    '.rotor-btn[aria-pressed="true"]{background:var(--accent,#2563eb);border-color:var(--accent,#2563eb);color:var(--fig-bg,#fff)}',
    '.rotor-btn:disabled{opacity:.45;cursor:default}',
    '.rotor-body{display:grid;grid-template-columns:minmax(0,1fr) var(--rotor-side,200px);gap:.9rem;align-items:start}',
    '.rotor-viewbox{position:relative;width:100%;max-width:var(--rotor-max,440px);aspect-ratio:1/1;margin:0 auto}',
    '.rotor-view{position:absolute;inset:0;width:100%;height:100%;touch-action:none;cursor:grab;display:block}',
    '.rotor-view.rotor-dragging{cursor:grabbing}',
    '.rotor-side{display:flex;flex-direction:column;gap:.35rem}',
    '.rotor-gridbox{position:relative;width:100%;aspect-ratio:1/1}',
    '.rotor-grid{position:absolute;inset:0;width:100%;height:100%;touch-action:none;cursor:pointer;display:block}',
    '.rotor-key{font-size:.74rem;line-height:1.35;color:var(--text-2,#4a4a6a)}',
    '.rotor-key b{color:var(--text,#1a1a2e);font-weight:600}',
    '.rotor-readout{font-size:.82rem;line-height:1.45;margin-top:.5rem;min-height:2.9em;color:var(--text,#1a1a2e);font-variant-numeric:tabular-nums}',
    '.rotor-readout .rotor-num{font-family:var(--mono-font,monospace);font-weight:600}',
    '.rotor-hint{font-size:.76rem;line-height:1.35;color:var(--text-2,#4a4a6a);margin:0 0 .4rem}',
    '.rotor-hint kbd{font-family:var(--mono-font,monospace);font-size:.92em;padding:0 .25em;border:1px solid var(--border,#e2e2e8);border-radius:3px}',
    '.rotor-key-short{display:none}',
    '@media (max-width:640px){.rotor-body{grid-template-columns:minmax(0,1fr) minmax(0,112px);gap:.5rem}',
    '.rotor-readout{font-size:.76rem}.rotor-btn{min-height:32px;padding:.2rem .55rem;font-size:.76rem}',
    '.rotor-key{font-size:.68rem;line-height:1.3}.rotor-key-long{display:none}.rotor-key-short{display:block}',
    // Many axes: stack the grid under the view so its cells stay big enough to tap.
    // The gesture hint moves into the key beside the grid, so the figure stays short.
    '.rotor-big .rotor-body{grid-template-columns:minmax(0,1fr)}',
    // Many axes on a phone: the grid's cells would be too small to tap, so 40 px axis
    // chips stand in for it (tap to show or hide an axis); the grid stays on wider screens.
    '.rotor-big .rotor-viewbox{max-width:250px}',
    '.rotor-big .rotor-gridbox{display:none}',
    '.rotor-big .rotor-chips{display:flex}',
    '.rotor-big .rotor-key-short{display:none}}',
    '.rotor-chips{display:none;flex-wrap:wrap;gap:4px}',
    '.rotor-chip{min-width:40px;min-height:40px;padding:0 .35rem;border-radius:6px;border:1px solid var(--border,#e2e2e8);',
    'background:var(--fig-bg,#fff);color:var(--text,#1a1a2e);font:600 .78rem var(--heading-font,system-ui,sans-serif);cursor:pointer}'
  ].join('');

  function injectCSS() {
    if (document.getElementById('rotor-css')) return;
    var el = document.createElement('style');
    el.id = 'rotor-css';
    el.textContent = CSS;
    document.head.appendChild(el);
  }

  function parseRGB(str) {
    var m = String(str).match(/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/);
    return m ? [+m[1], +m[2], +m[3]] : [128, 128, 128];
  }

  function resolveColor(host, expr) {
    var probe = document.createElement('span');
    probe.style.color = expr;
    probe.style.display = 'none';
    host.appendChild(probe);
    var c = getComputedStyle(probe).color;
    host.removeChild(probe);
    return parseRGB(c);
  }

  function rgb(c, a) {
    return 'rgba(' + Math.round(c[0]) + ',' + Math.round(c[1]) + ',' + Math.round(c[2]) + ',' + (a == null ? 1 : a) + ')';
  }

  function mix(a, b, t) {
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  }

  function el(tag, cls, parent, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    if (parent) parent.appendChild(e);
    return e;
  }

  function reducedMotion() {
    if (global.Motion && typeof global.Motion.reduced === 'function') return global.Motion.reduced();
    return !!(global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  function deg(r) { return Math.round(r * 180 / Math.PI); }

  function mount(host, opts) {
    opts = opts || {};
    injectCSS();
    var points = opts.points || [];
    var d = opts.d || (points[0] ? points[0].length : 4);
    var dims = opts.dims || Array.from({ length: d }, function (_, i) { return 'x' + (i + 1); });
    var edges = opts.edges || null;
    var center = opts.center !== false;
    var listeners = [];
    if (opts.onChange) listeners.push(opts.onChange);

    var mean = new Array(d).fill(0), scale = 1, centered = [];
    function setPoints(pts) {
      points = pts;
      mean = new Array(d).fill(0);
      if (center && pts.length) {
        pts.forEach(function (p) { for (var i = 0; i < d; i++) mean[i] += p[i] / pts.length; });
      }
      var maxN = 1e-9;
      centered = pts.map(function (p) {
        var c = new Array(d);
        for (var i = 0; i < d; i++) c[i] = p[i] - mean[i];
        maxN = Math.max(maxN, Math.sqrt(dot(c, c)));
        return c;
      });
      // Every point fits inside the unit circle under every rotation.
      scale = 1 / maxN;
    }
    setPoints(points);

    // Views
    var views = [];
    if (opts.pca !== false && points.length > 2) {
      var pc = pcaPlane(points);
      views.push({ name: 'PCA', frame: pc.frame });
    }
    (opts.views || []).forEach(function (v) {
      if (v.plane) {
        var u = new Array(d).fill(0), w = new Array(d).fill(0);
        u[v.plane[0]] = 1; w[v.plane[1]] = 1;
        views.push({ name: v.name || (dims[v.plane[0]] + ' ' + dims[v.plane[1]]), frame: [u, w] });
      } else if (v.frame) {
        views.push({ name: v.name, label: v.label, frame: completeBasis(v.frame, [], d).slice(0, 2) });
      }
    });

    var Q = identity(d);
    if (opts.start) {
      var sv0 = typeof opts.start === 'string' ? views.find(function (v) { return v.name === opts.start; }) : { frame: opts.start };
      if (sv0) Q = fromPlane(sv0.frame[0], sv0.frame[1], Q);
    }
    var depthDim = null;
    var depthFollows = opts.depthFollows !== false;
    function followDepth(k) {
      if (!depthFollows) return;
      depthTo(Q, k);
      depthDim = k;
    }

    // ---- DOM
    var root = el('div', 'rotor', host);
    var bar = el('div', 'rotor-bar', root);
    var tourBtn = el('button', 'rotor-btn', bar, 'Tour');
    tourBtn.type = 'button';
    tourBtn.setAttribute('aria-pressed', 'false');
    var viewBtns = views.map(function (v) {
      var b = el('button', 'rotor-btn', bar, v.label || v.name);
      b.type = 'button';
      b.addEventListener('click', function () { goTo(v.name); });
      return b;
    });
    el('span', 'rotor-sep', bar);
    var backBtn = el('button', 'rotor-btn', bar, 'Back');
    backBtn.type = 'button';
    backBtn.disabled = true;

    var defaultHint = 'Drag an axis dot to pull that axis in or out of view. Drag empty space to tumble' +
      (opts.depthFollows === false ? '' : ' toward the last axis touched') + ' (Shift: another hidden direction).';
    var hintText = opts.hint || defaultHint;
    var keyHint = 'Keys: <kbd>[</kbd> <kbd>]</kbd> choose an axis, arrows steer it (Shift for big steps), <kbd>Space</kbd> tour, <kbd>Backspace</kbd> back.';
    var hint = el('p', 'rotor-hint', root);
    hint.textContent = hintText;
    if (d > 6) root.classList.add('rotor-big');
    var body = el('div', 'rotor-body', root);
    if (opts.sideWidth) root.style.setProperty('--rotor-side', opts.sideWidth + 'px');
    if (opts.maxHeight) root.style.setProperty('--rotor-max', opts.maxHeight + 'px');
    var viewBox = el('div', 'rotor-viewbox', body);
    var view = el('canvas', 'rotor-view', viewBox);
    view.tabIndex = 0;
    view.setAttribute('role', 'img');
    view.setAttribute('aria-label', (opts.label || d + '-dimensional point set') +
      '. Drag an axis handle to turn that dimension into or out of view; drag the background to tumble. ' +
      'Keyboard: [ and ] choose an axis, arrow keys steer it, space starts the tour, backspace goes back.');
    var side = el('div', 'rotor-side', body);
    var gridBox = el('div', 'rotor-gridbox', side);
    var grid = el('canvas', 'rotor-grid', gridBox);
    grid.setAttribute('role', 'img');
    grid.setAttribute('aria-label', 'Grid of all ' + (d * (d - 1) / 2) + ' coordinate rotation planes');
    var key = el('div', 'rotor-key', side);
    key.innerHTML = '<span class="rotor-key-long">Each cell is a rotation plane. <b>Fill</b>: how face-on it is to the screen. ' +
      '<b>Outline</b>: turning in it now. Drag a cell sideways to turn in it; tap to view it. ' +
      'Diagonal: tap an axis to bring it in or send it away.</span>' +
      '<span class="rotor-key-short">One cell per rotation plane: drag a cell sideways to turn in it, tap to view it.</span>';
    // key: false drops the long desktop key; the short phone key always stays.
    if (opts.key === false) key.querySelector('.rotor-key-long').remove();
    var chips = el('div', 'rotor-chips', side);
    chips.setAttribute('aria-label', 'Axes: tap to show or hide');
    var chipEls = dims.map(function (name, k) {
      var c = el('button', 'rotor-chip', chips, name);
      c.type = 'button';
      c.addEventListener('click', function () { toggleAxis(k); });
      return c;
    });
    var readout = el('p', 'rotor-readout', root);
    readout.setAttribute('aria-live', 'polite');

    // ---- colours (resolved, so canvas and lerps get numbers, never var())
    var col = {};
    function readColors() {
      col.text = resolveColor(root, 'var(--text, #1a1a2e)');
      col.text3 = resolveColor(root, 'var(--text-3, #64748b)');
      col.border = resolveColor(root, 'var(--border, #e2e2e8)');
      col.bg = resolveColor(root, 'var(--fig-bg, #ffffff)');
      col.accent = resolveColor(root, 'var(--rotor-accent, var(--accent, #2563eb))');
      col.hot = resolveColor(root, 'var(--rotor-hot, var(--c-budget, #c2410c))');
      col.far = resolveColor(root, 'var(--rotor-far, var(--c-hidden, #94a3b8))');
      col.near = resolveColor(root, 'var(--rotor-near, var(--c-geom, #3730a3))');
    }
    readColors();
    var darkMQ = global.matchMedia ? global.matchMedia('(prefers-color-scheme: dark)') : null;
    if (darkMQ && darkMQ.addEventListener) darkMQ.addEventListener('change', function () { readColors(); requestDraw(); });

    // ---- sizing
    var vw = 300, gw = 180, dpr = 1;
    function resize() {
      dpr = Math.min(2, global.devicePixelRatio || 1);
      vw = Math.max(120, Math.round(viewBox.clientWidth));
      var vh = Math.max(120, Math.round(viewBox.clientHeight));
      vw = Math.min(vw, vh);
      view.width = vw * dpr; view.height = vw * dpr;
      gw = Math.max(80, Math.round(gridBox.clientWidth));
      grid.width = gw * dpr; grid.height = gw * dpr;
      requestDraw();
    }
    var ro = global.ResizeObserver ? new ResizeObserver(function () { resize(); }) : null;
    if (ro) { ro.observe(viewBox); ro.observe(gridBox); }

    // ---- state
    var act = new Float64Array(d * d);
    var selected = 0;
    var hoverAxis = -1, hoverCell = null, dragAxis = -1;
    var lastPull = null;
    var history = [];
    var anim = null; // { geo, t0, dur, name, ease }
    var touring = false, visible = true;
    var lastTick = 0, raf = 0, drawQueued = false;
    var rand = (function () { var s = opts.seed || 1234567; return function () { s = (s * 16807) % 2147483647; return s / 2147483647; }; })();

    function pushHistory() {
      history.push(copyQ(Q));
      if (history.length > 40) history.shift();
      backBtn.disabled = false;
    }

    function noteMotion(Qo) {
      var a = planeActivity(Qo, Q);
      for (var i = 0; i < d * d; i++) {
        var v = Math.min(1, a[i] * 30);
        if (v > act[i]) act[i] = v;
      }
      wake();
    }

    function emit(source) {
      var st = state();
      listeners.forEach(function (fn) { fn(st, source || 'rotor'); });
    }

    // ---- geometry helpers for the view
    function R() { return vw * 0.42; }
    function cx() { return vw / 2; }
    // Axes shorter than PARK sit evenly spaced on the inner ring (the dock), so hidden
    // dimensions never pile up on each other; the ring grows with how many are parked.
    var PARK = 0.06;
    var dockSlots = [], dockCount = 0;
    function layoutDock() {
      dockSlots = new Array(d).fill(-1);
      dockCount = 0;
      for (var k = 0; k < d; k++) {
        var p = axisShadow(Q, k);
        if (Math.hypot(p[0], p[1]) < PARK) dockSlots[k] = dockCount++;
      }
    }
    function dockRadius() {
      return Math.max(0.14, Math.max(16, dockCount * 10 / (2 * Math.PI)) / R());
    }
    function handlePos(k) {
      var p = axisShadow(Q, k), l = Math.hypot(p[0], p[1]);
      var dr = dockRadius();
      var ang;
      if (dockSlots[k] >= 0) ang = Math.PI / 2 + Math.PI * (2 * dockSlots[k] + 0.5) / dockCount;
      else ang = Math.atan2(p[1], p[0]);
      var rr = Math.max(l, dr);
      return { x: cx() + R() * rr * Math.cos(ang), y: cx() - R() * rr * Math.sin(ang), len: l, ang: ang, rr: rr, docked: dockSlots[k] >= 0 };
    }

    // ---- drawing
    var proj = [0, 0, 0];
    function drawView() {
      layoutDock();
      var ctx = view.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, vw, vw);
      var c0 = cx(), r0 = R();
      ctx.strokeStyle = rgb(col.border, 1);
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 4]);
      ctx.beginPath(); ctx.arc(c0, c0, r0, 0, 2 * Math.PI); ctx.stroke();
      ctx.setLineDash([]);

      var n = centered.length;
      if (opts.render) {
        var rotated = new Array(n);
        for (var ri = 0; ri < n; ri++) {
          var rv = new Array(d);
          for (var rr = 0; rr < d; rr++) rv[rr] = dot(Q[rr], centered[ri]);
          rotated[ri] = rv;
        }
        ctx.save();
        opts.render(ctx, { rotated: rotated, size: vw, center: c0, radius: r0, scale: scale, Q: Q });
        ctx.restore();
        drawStar(ctx, c0, r0);
        return;
      }
      var xs = new Float64Array(n), ys = new Float64Array(n), zs = new Float64Array(n);
      for (var i = 0; i < n; i++) {
        project(Q, centered[i], proj);
        xs[i] = c0 + r0 * scale * proj[0];
        ys[i] = c0 - r0 * scale * proj[1];
        zs[i] = Math.max(-1, Math.min(1, scale * proj[2]));
      }
      if (edges && edges.length) {
        var BUCKETS = 5, paths = [];
        for (var b = 0; b < BUCKETS; b++) paths.push([]);
        for (var e = 0; e < edges.length; e++) {
          var ia = edges[e][0], ib = edges[e][1];
          var z = (zs[ia] + zs[ib]) / 2;
          paths[Math.min(BUCKETS - 1, Math.floor((z + 1) / 2 * BUCKETS))].push(ia, ib);
        }
        ctx.lineWidth = opts.edgeWidth || 1;
        var ea = opts.edgeAlpha == null ? (edges.length > 2000 ? 0.18 : 0.5) : opts.edgeAlpha;
        for (var b2 = 0; b2 < BUCKETS; b2++) {
          var t = (b2 + 0.5) / BUCKETS;
          ctx.strokeStyle = rgb(mix(col.far, col.near, t), ea * (0.35 + 0.65 * t));
          ctx.beginPath();
          var P = paths[b2];
          for (var q = 0; q < P.length; q += 2) { ctx.moveTo(xs[P[q]], ys[P[q]]); ctx.lineTo(xs[P[q + 1]], ys[P[q + 1]]); }
          ctx.stroke();
        }
      }
      var order = Array.from({ length: n }, function (_, i) { return i; });
      order.sort(function (a, b) { return zs[a] - zs[b]; });
      var baseR = opts.pointRadius || (n > 800 ? 1.6 : n > 200 ? 2.6 : 3.6);
      for (var oi = 0; oi < n; oi++) {
        var j = order[oi], tz = (zs[j] + 1) / 2;
        var fill = opts.color ? opts.color(j, tz) : rgb(mix(col.far, col.near, tz), 0.55 + 0.45 * tz);
        ctx.fillStyle = fill;
        ctx.beginPath();
        ctx.arc(xs[j], ys[j], baseR * (0.75 + 0.5 * tz), 0, 2 * Math.PI);
        ctx.fill();
      }
      if (opts.draw) opts.draw(ctx, { x: xs, y: ys, depth: zs, size: vw });
      drawStar(ctx, c0, r0);
    }

    function drawStar(ctx, c0, r0) {
      var hotI = hoverCell ? hoverCell[0] : -1, hotJ = hoverCell ? hoverCell[1] : -1;
      ctx.font = '600 11px ' + (getComputedStyle(root).fontFamily || 'sans-serif');
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (var k = 0; k < d; k++) {
        var h = handlePos(k);
        var active = k === dragAxis || k === hoverAxis || k === hotI || k === hotJ;
        var isSel = k === selected && document.activeElement === view;
        var strength = Math.max(0.35, Math.min(1, h.len * 1.4));
        var cc = active ? col.hot : (k === depthDim ? col.accent : col.text3);
        ctx.strokeStyle = rgb(cc, active ? 0.95 : 0.55 * strength + 0.15);
        ctx.lineWidth = active ? 2 : 1.2;
        ctx.beginPath(); ctx.moveTo(c0, c0); ctx.lineTo(c0 + r0 * h.len * Math.cos(h.ang), c0 - r0 * h.len * Math.sin(h.ang)); ctx.stroke();
        ctx.fillStyle = rgb(active ? col.hot : col.bg, 1);
        ctx.strokeStyle = rgb(cc, active ? 1 : 0.5 + 0.5 * strength);
        ctx.lineWidth = isSel ? 2.5 : 1.5;
        ctx.beginPath(); ctx.arc(h.x, h.y, active ? 6.5 : 5, 0, 2 * Math.PI); ctx.fill(); ctx.stroke();
        var lr = h.rr * r0 + 13;
        var lx = c0 + lr * Math.cos(h.ang), ly = c0 - lr * Math.sin(h.ang);
        lx = Math.max(10, Math.min(vw - 10, lx)); ly = Math.max(8, Math.min(vw - 8, ly));
        ctx.fillStyle = rgb(active ? col.hot : col.text, active ? 1 : 0.45 + 0.55 * strength);
        // Label long axes always; short ones only when few are parked (unless opted out) or on hover/selection.
        var showLabel = active || isSel || h.len > 0.22 || (h.docked ? (opts.labelDocked !== false && dockCount <= 4) : d <= 6);
        if (showLabel) {
          ctx.save();
          ctx.lineWidth = 3;
          ctx.lineJoin = 'round';
          ctx.strokeStyle = rgb(col.bg, 0.92);
          ctx.strokeText(dims[k], lx, ly);
          ctx.restore();
          ctx.fillText(dims[k], lx, ly);
        }
      }
    }

    function cellGeom() {
      var pad = 2, cs = (gw - pad * 2) / d;
      return { pad: pad, cs: cs };
    }

    function drawGrid() {
      var ctx = grid.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, gw, gw);
      var g = cellGeom(), cs = g.cs, pad = g.pad;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      var fs = Math.max(7, Math.min(11, cs * 0.42));
      ctx.font = '600 ' + fs + 'px ' + (getComputedStyle(root).fontFamily || 'sans-serif');
      for (var i = 0; i < d; i++) {
        var pi = axisShadow(Q, i);
        for (var j = 0; j <= i; j++) {
          var x = pad + j * cs, y = pad + i * cs;
          var hov = hoverCell && hoverCell[0] === j && hoverCell[1] === i;
          if (i === j) {
            var vis = pi[0] * pi[0] + pi[1] * pi[1];
            ctx.fillStyle = rgb(col.bg, 1);
            ctx.fillRect(x + 0.5, y + 0.5, cs - 1, cs - 1);
            ctx.fillStyle = rgb(col.accent, 0.12 + 0.6 * vis);
            ctx.fillRect(x + 0.5, y + cs - 1 - (cs - 2) * vis, cs - 1, (cs - 2) * vis + 0.5);
            ctx.strokeStyle = rgb(i === hoverAxis || i === dragAxis || hov ? col.hot : col.border, 1);
            ctx.lineWidth = 1;
            ctx.strokeRect(x + 0.5, y + 0.5, cs - 1, cs - 1);
            var lab = dims[i];
            if (ctx.measureText(lab).width > cs - 3) lab = lab.replace(/^[^0-9]+/, '');
            if (lab && ctx.measureText(lab).width <= cs - 2) { ctx.fillStyle = rgb(col.text, 0.9); ctx.fillText(lab, x + cs / 2, y + cs / 2 + 0.5); }
            continue;
          }
          var pj = axisShadow(Q, j);
          var area = Math.abs(pi[0] * pj[1] - pi[1] * pj[0]);
          ctx.fillStyle = rgb(col.accent, 0.05 + 0.9 * area);
          ctx.fillRect(x + 0.5, y + 0.5, cs - 1, cs - 1);
          var a = act[i * d + j];
          var rel = hoverAxis === i || hoverAxis === j || dragAxis === i || dragAxis === j;
          if (a > 0.04 || hov || rel) {
            ctx.strokeStyle = rgb(col.hot, hov ? 1 : Math.max(rel ? 0.45 : 0, Math.min(1, a * 1.2)));
            ctx.lineWidth = hov ? 2 : 1 + 2 * Math.min(1, a);
            ctx.strokeRect(x + 1.5, y + 1.5, cs - 3, cs - 3);
          }
        }
      }
      // Name the hovered or pressed plane next to its cell.
      var hc = gdrag ? gdrag.cell : hoverCell;
      if (hc && hc[0] !== hc[1]) {
        var label = dims[hc[0]] + '–' + dims[hc[1]];
        ctx.font = '600 11px ' + (getComputedStyle(root).fontFamily || 'sans-serif');
        var tw = ctx.measureText(label).width + 8;
        var lx = Math.min(gw - tw - 1, pad + (hc[0] + 1) * cs + 2), ly = Math.max(1, pad + hc[1] * cs - 16);
        ctx.fillStyle = rgb(col.bg, 0.95);
        ctx.fillRect(lx, ly, tw, 15);
        ctx.strokeStyle = rgb(col.hot, 1);
        ctx.lineWidth = 1;
        ctx.strokeRect(lx + 0.5, ly + 0.5, tw - 1, 14);
        ctx.fillStyle = rgb(col.text, 1);
        ctx.fillText(label, lx + tw / 2, ly + 8);
      }
    }

    var lastReadout = '';
    function updateReadout() {
      var vis = [];
      for (var k = 0; k < d; k++) {
        var p = axisShadow(Q, k);
        vis.push({ k: k, v: p[0] * p[0] + p[1] * p[1] });
      }
      vis.sort(function (a, b) { return b.v - a.v; });
      var visShown = vis.filter(function (o) { return o.v >= 0.005; });
      if (!visShown.length) visShown = vis.slice(0, 1);
      var top = visShown.slice(0, Math.min(3, d)).map(function (o) {
        return dims[o.k] + ' <span class="rotor-num">' + Math.round(o.v * 100) + '%</span>';
      }).join(', ');
      var parts = ['Most visible axes: ' + top];
      var near = nearestView();
      if (near) parts.push(near.angle < 0.02 ? 'on preset ' + near.name : 'closest preset ' + near.name + ' (<span class="rotor-num">' + deg(near.angle) + '°</span> off)');
      var best = -1, bi = 0, bj = 0;
      for (var i = 0; i < d; i++) for (var j = 0; j < i; j++) if (act[i * d + j] > best) { best = act[i * d + j]; bi = i; bj = j; }
      if (best > 0.15) parts.push('turning most in ' + dims[bj] + '–' + dims[bi]);
      else if (dragAxis >= 0 && lastPull) parts.push('pulling ' + dims[dragAxis]);
      if (depthDim != null) parts.push('depth: ' + dims[depthDim]);
      var html = parts.join(' · ');
      if (html !== lastReadout) { readout.innerHTML = html; lastReadout = html; }
    }

    function nearestView() {
      var best = null;
      views.forEach(function (v) {
        var pa = principalAngles(Q, v.frame[0], v.frame[1]);
        var dist = Math.hypot(pa[0], pa[1]);
        if (!best || dist < best.angle) best = { name: v.name, angle: dist, angles: pa };
      });
      return best;
    }

    function drawChips() {
      if (!chips.offsetParent) return;
      for (var k = 0; k < d; k++) {
        var p = axisShadow(Q, k), v = Math.round(100 * (p[0] * p[0] + p[1] * p[1]));
        chipEls[k].style.background = 'linear-gradient(to top, ' + rgb(col.accent, 0.35) + ' ' + v + '%, ' + rgb(col.bg, 1) + ' ' + v + '%)';
        chipEls[k].setAttribute('aria-label', dims[k] + ', ' + v + '% visible; tap to ' + (v > 25 ? 'send it away' : 'bring it into view'));
      }
    }
    function draw() {
      drawQueued = false;
      drawView();
      drawGrid();
      drawChips();
      updateReadout();
    }
    function requestDraw() {
      if (drawQueued) return;
      drawQueued = true;
      global.requestAnimationFrame(function () { if (drawQueued) draw(); });
    }

    // ---- animation loop: glides, tour, and the fading plane outlines
    var inTick = false;
    function wake() {
      // Inside tick the loop reschedules itself; scheduling here too would double the
      // number of pending ticks every frame.
      if (raf || inTick) return;
      lastTick = 0;
      raf = global.requestAnimationFrame(tick);
    }
    function tick(now) {
      raf = 0;
      inTick = true;
      try { step(now); } finally { inTick = false; }
      if (anim || (touring && visible) || actAlive) raf = global.requestAnimationFrame(tick);
    }
    var actAlive = false;
    function step(now) {
      var dt = lastTick ? Math.min(0.05, (now - lastTick) / 1000) : 0.016;
      lastTick = now;
      var Qo = null;
      if (anim) {
        Qo = copyQ(Q);
        var u = Math.min(1, (now - anim.t0) / anim.dur);
        var e = anim.linear ? u : (u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2);
        Q = anim.geo.at(e);
        if (u >= 1) {
          var done = anim;
          anim = null;
          if (done.onDone) done.onDone();
        }
      } else if (touring && visible) {
        startTourLeg(now);
      }
      if (Qo) noteMotion(Qo);
      var alive = false, decay = Math.exp(-dt / 0.45);
      for (var i = 0; i < act.length; i++) {
        if (act[i] > 0.01) { act[i] *= decay; alive = true; } else act[i] = 0;
      }
      actAlive = alive;
      draw();
      if (Qo) emit('rotor');
    }

    function glideTo(frame, name, onDone, opt) {
      var geo = geodesic(Q, frame[0], frame[1]);
      if (geo.length < 1e-6) { if (onDone) onDone(); return; }
      if (reducedMotion() && !(opt && opt.force)) {
        var Qo = copyQ(Q);
        Q = geo.at(1);
        noteMotion(Qo);
        requestDraw();
        emit('rotor');
        if (onDone) onDone();
        return;
      }
      var speed = opt && opt.speed ? opt.speed : 1.6;
      var dur = Math.max(350, Math.min(1800, 1000 * geo.length / speed));
      if (opt && opt.linear) dur = 1000 * geo.length / speed;
      anim = { geo: geo, t0: global.performance.now(), dur: dur, name: name, onDone: onDone, linear: opt && opt.linear };
      wake();
    }

    function startTourLeg() {
      var tgt = randomPlane(d, rand);
      glideTo(tgt, 'tour', null, { speed: opts.tourSpeed || 0.35, linear: true, force: true });
    }

    function setTouring(on) {
      if (on && reducedMotion()) {
        // One step per press instead of continuous motion.
        pushHistory();
        var tgt = randomPlane(d, rand);
        var Qo = copyQ(Q);
        Q = geodesic(Q, tgt[0], tgt[1]).at(1);
        noteMotion(Qo); requestDraw(); emit('rotor');
        return;
      }
      touring = on;
      tourBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
      tourBtn.textContent = on ? 'Stop tour' : 'Tour';
      if (on) { pushHistory(); anim = null; wake(); }
      else if (anim && anim.name === 'tour') anim = null;
    }
    if (reducedMotion()) tourBtn.textContent = 'Random view';

    function stopMotion() {
      if (touring) setTouring(false);
      anim = null;
    }

    function goTo(nameOrFrame) {
      var frame = nameOrFrame;
      var name = 'frame';
      if (typeof nameOrFrame === 'string') {
        var v = views.find(function (x) { return x.name === nameOrFrame; });
        if (!v) return;
        frame = v.frame; name = v.name;
      }
      stopMotion();
      pushHistory();
      glideTo(frame, name);
    }

    function back() {
      if (!history.length) return;
      stopMotion();
      var prev = history.pop();
      backBtn.disabled = !history.length;
      glideTo([prev[0], prev[1]], 'back', function () {
        // Restore the hidden rows too, so depth comes back as it was.
        Q = prev; requestDraw(); emit('rotor');
      });
    }

    // ---- pointer: view
    function localXY(ev, cnv) {
      var r = cnv.getBoundingClientRect();
      return [(ev.clientX - r.left) * (cnv === view ? vw / r.width : gw / r.width),
              (ev.clientY - r.top) * (cnv === view ? vw / r.height : gw / r.height)];
    }
    function pickAxis(x, y, touch) {
      layoutDock();
      var best = -1, bd = touch ? 22 : 14;
      for (var k = 0; k < d; k++) {
        var h = handlePos(k), dd = Math.hypot(h.x - x, h.y - y);
        if (dd < bd) { bd = dd; best = k; }
      }
      return best;
    }
    var drag = null;
    view.addEventListener('pointerdown', function (ev) {
      var p = localXY(ev, view);
      stopMotion();
      pushHistory();
      var k = pickAxis(p[0], p[1], ev.pointerType === 'touch');
      drag = { mode: k >= 0 ? 'pull' : 'tumble', k: k, x: p[0], y: p[1], id: ev.pointerId };
      if (k >= 0) {
        dragAxis = k; selected = k;
        var s0 = axisShadow(Q, k);
        drag.a0 = [s0[0], s0[1], Math.sqrt(Math.max(0, 1 - s0[0] * s0[0] - s0[1] * s0[1]))];
      }
      view.classList.add('rotor-dragging');
      view.setPointerCapture(ev.pointerId);
      requestDraw();
      ev.preventDefault();
    });
    view.addEventListener('pointermove', function (ev) {
      var p = localXY(ev, view);
      if (!drag) {
        var h = pickAxis(p[0], p[1], ev.pointerType === 'touch');
        if (h !== hoverAxis) { hoverAxis = h; view.style.cursor = h >= 0 ? 'pointer' : ''; requestDraw(); }
        return;
      }
      var Qo = copyQ(Q);
      if (drag.mode === 'pull') {
        var t = [(p[0] - cx()) / R(), -(p[1] - cx()) / R()];
        pullAxis(Q, drag.k, t);
        var s1 = axisShadow(Q, drag.k);
        var a1 = [s1[0], s1[1], Math.sqrt(Math.max(0, 1 - s1[0] * s1[0] - s1[1] * s1[1]))];
        // Angle the axis has turned relative to the screen since it was grabbed.
        lastPull = { k: drag.k, angle: Math.acos(Math.max(-1, Math.min(1, dot(drag.a0, a1)))) };
      } else {
        var dx = p[0] - drag.x, dy = p[1] - drag.y;
        var toward = ev.shiftKey && d > 3 ? 3 : 2;
        rotateRows(Q, 0, toward, dx * 0.01);
        rotateRows(Q, 1, toward, -dy * 0.01);
        drag.x = p[0]; drag.y = p[1];
      }
      noteMotion(Qo);
      requestDraw();
      emit('rotor');
    });
    function endDrag() {
      if (!drag) return;
      if (drag.mode === 'pull') followDepth(drag.k);
      drag = null;
      dragAxis = -1;
      lastPull = null;
      view.classList.remove('rotor-dragging');
      requestDraw();
      emit('rotor');
    }
    view.addEventListener('pointerup', endDrag);
    view.addEventListener('pointercancel', endDrag);
    view.addEventListener('pointerleave', function () { if (!drag && hoverAxis >= 0) { hoverAxis = -1; requestDraw(); } });

    // ---- keyboard: view
    view.addEventListener('keydown', function (ev) {
      var step = ev.shiftKey ? 0.25 : 0.08;
      var k = ev.key;
      if (k === '[' || k === ']') {
        // The first press picks the axis last touched (x1 if none); later presses move on.
        if (keySelected) selected = (selected + (k === ']' ? 1 : d - 1)) % d;
        keySelected = true;
        followDepth(selected);
        draw(); emit('rotor');
        hint.innerHTML = 'Steering <b>' + dims[selected] + '</b>. ' + keyHint;
      } else if (k.indexOf('Arrow') === 0) {
        keySelected = true;
        stopMotion();
        var p = axisShadow(Q, selected);
        var t = [p[0] + (k === 'ArrowRight' ? step : k === 'ArrowLeft' ? -step : 0),
                 p[1] + (k === 'ArrowUp' ? step : k === 'ArrowDown' ? -step : 0)];
        var Qo = copyQ(Q);
        pullAxis(Q, selected, t);
        noteMotion(Qo); draw(); emit('rotor');
      } else if (k === ' ') {
        setTouring(!touring);
      } else if (k === 'Backspace') {
        back();
      } else {
        return;
      }
      ev.preventDefault();
    });
    var keySelected = false;
    view.addEventListener('focus', function () { hint.innerHTML = keyHint; requestDraw(); });
    view.addEventListener('blur', function () { hint.textContent = hintText; keySelected = false; requestDraw(); });

    // ---- pointer: grid
    function cellAt(x, y) {
      var g = cellGeom();
      var j = Math.floor((x - g.pad) / g.cs), i = Math.floor((y - g.pad) / g.cs);
      if (i < 0 || j < 0 || i >= d || j > i) return null;
      return [j, i];
    }
    var gdrag = null;
    grid.addEventListener('pointerdown', function (ev) {
      var p = localXY(ev, grid);
      var c = cellAt(p[0], p[1]);
      if (!c) return;
      gdrag = { cell: c, x0: p[0], x: p[0], moved: false };
      hoverCell = c;
      grid.setPointerCapture(ev.pointerId);
      ev.preventDefault();
      requestDraw();
    });
    grid.addEventListener('pointermove', function (ev) {
      var p = localXY(ev, grid);
      if (!gdrag) {
        var c = cellAt(p[0], p[1]);
        var same = (c && hoverCell && c[0] === hoverCell[0] && c[1] === hoverCell[1]) || (!c && !hoverCell);
        if (!same) {
          hoverCell = c;
          requestDraw();
          if (c) {
            readout.innerHTML = c[0] === c[1]
              ? dims[c[0]] + ': tap to ' + (Math.hypot.apply(null, axisShadow(Q, c[0])) > 0.5 ? 'send it out of view' : 'bring it into view')
              : 'Plane ' + dims[c[0]] + '–' + dims[c[1]] + ': drag sideways to turn in it, tap to view it face-on';
            lastReadout = '';
          }
        }
        return;
      }
      var dx = p[0] - gdrag.x;
      if (!gdrag.moved && Math.abs(p[0] - gdrag.x0) < 4) return;
      if (!gdrag.moved) { gdrag.moved = true; stopMotion(); pushHistory(); }
      gdrag.x = p[0];
      if (gdrag.cell[0] === gdrag.cell[1]) return;
      var Qo = copyQ(Q);
      givens(Q, gdrag.cell[0], gdrag.cell[1], dx * 0.015);
      noteMotion(Qo); requestDraw(); emit('rotor');
    });
    function endGrid() {
      if (!gdrag) return;
      var c = gdrag.cell, moved = gdrag.moved;
      gdrag = null;
      if (moved) { requestDraw(); return; }
      if (c[0] === c[1]) toggleAxis(c[0]);
      else {
        var u = new Array(d).fill(0), w = new Array(d).fill(0);
        u[c[0]] = 1; w[c[1]] = 1;
        stopMotion(); pushHistory();
        glideTo([u, w], dims[c[0]] + ' ' + dims[c[1]]);
      }
    }
    grid.addEventListener('pointerup', endGrid);
    grid.addEventListener('pointercancel', function () { gdrag = null; });
    grid.addEventListener('pointerleave', function () { if (!gdrag) { hoverCell = null; lastReadout = ''; requestDraw(); } });

    function toggleAxis(k) {
      stopMotion(); pushHistory();
      var p = axisShadow(Q, k), l = Math.hypot(p[0], p[1]);
      layoutDock();
      var ang = handlePos(k).ang;
      var target = l > 0.5 ? [0, 0] : [0.85 * Math.cos(ang), 0.85 * Math.sin(ang)];
      var Qt = copyQ(Q);
      pullAxis(Qt, k, target);
      glideTo([Qt[0], Qt[1]], 'axis', function () { followDepth(k); requestDraw(); emit('rotor'); });
    }

    tourBtn.addEventListener('click', function () { setTouring(!touring); });
    backBtn.addEventListener('click', back);

    if (global.Motion && global.Motion.onVisible) {
      global.Motion.onVisible(root, function (v) { visible = v; if (v && touring) wake(); });
    }

    function state() {
      var near = nearestView();
      return {
        Q: Q, d: d, dims: dims, depthDim: depthDim, selected: selected,
        nearest: near, pull: lastPull, gliding: anim ? anim.name : null,
        glideAngles: anim ? anim.geo.angles : null, touring: touring,
        visibility: dims.map(function (_, k) { var p = axisShadow(Q, k); return p[0] * p[0] + p[1] * p[1]; }),
        project: function (x, out) {
          var c = new Array(d);
          for (var i = 0; i < d; i++) c[i] = x[i] - mean[i];
          return project(Q, c, out);
        },
        scale: scale
      };
    }

    resize();
    if (opts.autoTour && !reducedMotion()) setTouring(true);

    return {
      root: root,
      state: state,
      goTo: goTo,
      back: back,
      tour: setTouring,
      setPoints: function (pts) { setPoints(pts); requestDraw(); },
      setFrame: function (Qn, source) {
        Q = completeBasis(Qn, [], d);
        requestDraw();
        emit(source || 'external');
      },
      pull: function (k, t) {
        var Qo = copyQ(Q);
        pullAxis(Q, k, t);
        followDepth(k);
        noteMotion(Qo); requestDraw(); emit('api');
      },
      on: function (fn) { listeners.push(fn); },
      redraw: requestDraw,
      views: views
    };
  }

  global.Rotor = { math: math, mount: mount };
})(typeof window !== 'undefined' ? window : globalThis);
