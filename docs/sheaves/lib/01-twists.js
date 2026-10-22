// 01-twists.js: helpers for essay 01's twist figures (window.SH01, or module.exports in node).
// Uses the shared library's global Sheaf (sheaf-math.js), resolved when a function runs.
//
//   SH01.PLANE_MAPS                  maps the plane figure can put on edge DE: [key, label, 2x2]
//   SH01.planeMaps(deg, M)           the six maps round the hexagon: rotation by deg on AB,
//                                    M on DE, identity elsewhere; rule x_{k+1} = maps[k] x_k
//   SH01.cycleSheaf(maps)            the sheaf with R^2 stalks on the n-cycle for those maps
//   SH01.holonomy(maps)              maps[n-1] ... maps[0], the map once round from A back to A
//   SH01.detHI(H)                    det(H - I) for a 2x2 matrix
//   SH01.sectionAngles(M)            twist angles (degrees, in (-180, 180]) where det(M R - I) = 0;
//                                    { all: true } when it vanishes for every angle
//   SH01.planeH0(deg, M)             dim H^0 of the plane hexagon, by numerical rank of delta
//                                    (Sheaf.cohomology: eigenvalues of delta^T delta below
//                                    1e-10 of the largest count as zero)
//   SH01.triangleRows(k)             delta of the triangle of lines with scalars 1, 1, k/20 on
//                                    AB, BC, CA, each row times 20 so every entry is an integer
//   SH01.rankZ(rows)                 exact rank of an integer matrix (BigInt elimination)
//   SH01.arcLines(s)                 for the triangle of lines with scalar s on CA: the section
//                                    line of each arc (one edge removed), as unit vectors in
//                                    (x_A, x_B, x_C), keyed by the removed edge
//   SH01.lineAngle(u, v)             angle in degrees between the lines spanned by u and v
//   SH01.runChecks()                 [{ name, ok, detail }]
(function (global) {
  'use strict';

  var I2 = [[1, 0], [0, 1]];
  function Sh() { return global.Sheaf || (typeof require === 'function' ? require('./sheaf-math.js') : null); }

  var PLANE_MAPS = [
    ['stretch', 'a stretch by 2 and ½', [[2, 0], [0, 0.5]]],
    ['shear', 'a shear', [[1, 1], [0, 1]]],
    ['reflect', 'a reflection', [[1, 0], [0, -1]]],
    ['identity', 'the identity', [[1, 0], [0, 1]]],
    ['scale', 'scaling by 2', [[2, 0], [0, 2]]]
  ];

  function rotDeg(deg) {
    var t = deg * Math.PI / 180, c = Math.cos(t), s = Math.sin(t);
    return [[c, -s], [s, c]];
  }
  function mul2(A, B) {
    return [[A[0][0] * B[0][0] + A[0][1] * B[1][0], A[0][0] * B[0][1] + A[0][1] * B[1][1]],
      [A[1][0] * B[0][0] + A[1][1] * B[1][0], A[1][0] * B[0][1] + A[1][1] * B[1][1]]];
  }
  function planeMaps(deg, M) { return [rotDeg(deg), I2, I2, M, I2, I2]; }
  function cycleSheaf(maps) {
    var n = maps.length;
    return Sh().create({ dims: maps.map(function () { return 2; }),
      edges: maps.map(function (M, k) { return { u: k, v: (k + 1) % n, Fu: M, Fv: I2 }; }) });
  }
  function holonomy(maps) {
    return maps.reduce(function (H, M) { return mul2(M, H); }, I2);
  }
  function detHI(H) { return (H[0][0] - 1) * (H[1][1] - 1) - H[0][1] * H[1][0]; }

  // tr(M R_t) = a cos t + b sin t with a = m00 + m11, b = m01 - m10, and det(M R_t) = det M,
  // so det(M R_t - I) = det M + 1 - (a cos t + b sin t).
  function sectionAngles(M) {
    var a = M[0][0] + M[1][1], b = M[0][1] - M[1][0], D = M[0][0] * M[1][1] - M[0][1] * M[1][0];
    var r = Math.hypot(a, b), c = D + 1;
    if (r < 1e-12) return Math.abs(c) < 1e-12 ? { all: true, angles: [] } : { all: false, angles: [] };
    if (Math.abs(c) > r * (1 + 1e-12)) return { all: false, angles: [] };
    var phi = Math.atan2(b, a), w = Math.acos(Math.max(-1, Math.min(1, c / r)));
    var out = [phi - w, phi + w].map(function (t) {
      var d = t * 180 / Math.PI;
      while (d <= -180) d += 360;
      while (d > 180) d -= 360;
      return Math.abs(d) < 1e-9 ? 0 : d;
    });
    if (Math.abs(out[0] - out[1]) < 1e-9) out = [out[0]];
    return { all: false, angles: out.sort(function (x, y) { return x - y; }) };
  }
  function planeH0(deg, M) { return Sh().cohomology(cycleSheaf(planeMaps(deg, M))).h0; }

  // Rule x_{k+1} = s_k x_k on edge k = (k, k+1) of the triangle A, B, C; (delta x)_k = x_{k+1} - s_k x_k.
  function triangleRows(k) {
    return [[-20, 20, 0], [0, -20, 20], [20, 0, -k]];
  }
  function rankZ(rows) {
    var A = rows.map(function (r) { return r.map(function (v) { return BigInt(v); }); });
    var m = A.length, n = m ? A[0].length : 0, rank = 0;
    // Cross-multiplied elimination: no division, so every step is exact.
    for (var c = 0; c < n && rank < m; c++) {
      var p = rank;
      while (p < m && A[p][c] === 0n) p++;
      if (p === m) continue;
      var t = A[p]; A[p] = A[rank]; A[rank] = t;
      for (var i = rank + 1; i < m; i++) {
        for (var j = c + 1; j < n; j++) A[i][j] = A[rank][c] * A[i][j] - A[i][c] * A[rank][j];
        A[i][c] = 0n;
      }
      rank++;
    }
    return rank;
  }
  function unit(v) { var l = Math.hypot(v[0], v[1], v[2]); return v.map(function (x) { return x / l; }); }
  // Scalars 1 on AB and BC, s on CA (x_A = s x_C). Removing one edge leaves a path, whose
  // sections are fixed by the value at its first vertex.
  function arcLines(s) {
    return { CA: unit([1, 1, 1]), AB: unit([s, 1, 1]), BC: unit([s, s, 1]) };
  }
  function lineAngle(u, v) {
    var c = Math.abs(u[0] * v[0] + u[1] * v[1] + u[2] * v[2]) / (Math.hypot(u[0], u[1], u[2]) * Math.hypot(v[0], v[1], v[2]));
    return Math.acos(Math.min(1, c)) * 180 / Math.PI;
  }

  function runChecks() {
    var out = [], S = Sh();
    function check(name, ok, detail) { out.push({ name: 'SH01: ' + name, ok: !!ok, detail: detail || '' }); }
    function mapOf(key) { return PLANE_MAPS.filter(function (p) { return p[0] === key; })[0][2]; }
    function detOf(A0) {
      var A = A0.map(function (r) { return Array.from(r); }), m = A.length, d = 1;
      for (var c = 0; c < m; c++) {
        var p = c;
        for (var r = c + 1; r < m; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
        if (A[p][c] === 0) return 0;
        if (p !== c) { var t = A[p]; A[p] = A[c]; A[c] = t; d = -d; }
        d *= A[c][c];
        for (r = c + 1; r < m; r++) { var f = A[r][c] / A[c][c]; for (var k = c; k < m; k++) A[r][k] -= f * A[c][k]; }
      }
      return d;
    }

    var rnd = S.mulberry32(5), worst = 0;
    for (var t = 0; t < 300; t++) {
      var maps = [0, 1, 2, 3, 4, 5].map(function () { return [[4 * rnd() - 2, 4 * rnd() - 2], [4 * rnd() - 2, 4 * rnd() - 2]]; });
      var dh = detHI(holonomy(maps)), dd = detOf(S.coboundary(cycleSheaf(maps)));
      worst = Math.max(worst, Math.abs(dd - dh) / Math.max(1, Math.abs(dh)));
    }
    check('plane hexagon: det delta = det(H - I) for 300 random GL2 sheaves', worst < 1e-9, 'max relative residual ' + worst.toExponential(1));

    var refl = mapOf('reflect'), ra = sectionAngles(refl);
    var reflH0 = [-180, -90, 0, 17, 90, 133, 180].map(function (d) { return planeH0(d, refl); });
    check('reflection on DE: det(H - I) vanishes and dim H^0 = 1 at every twist', ra.all && reflH0.every(function (h) { return h === 1; }), reflH0.join(','));

    var sh = sectionAngles(mapOf('shear')), want = 2 * Math.atan(0.5) * 180 / Math.PI;
    check('shear: sections at 0 and 2 atan(1/2) = 53.13 deg only',
      sh.angles.length === 2 && Math.abs(sh.angles[0]) < 1e-9 && Math.abs(sh.angles[1] - want) < 1e-9 &&
      planeH0(0, mapOf('shear')) === 1 && planeH0(sh.angles[1], mapOf('shear')) === 1 && planeH0(30, mapOf('shear')) === 0,
      sh.angles.map(function (a) { return a.toFixed(2); }).join(', '));

    var st = sectionAngles(mapOf('stretch')), w = Math.acos(0.8) * 180 / Math.PI;
    check('stretch by 2 and 1/2: sections at +-acos(0.8) = +-36.87 deg, none at 0',
      st.angles.length === 2 && Math.abs(st.angles[0] + w) < 1e-9 && Math.abs(st.angles[1] - w) < 1e-9 &&
      planeH0(st.angles[0], mapOf('stretch')) === 1 && planeH0(st.angles[1], mapOf('stretch')) === 1 && planeH0(0, mapOf('stretch')) === 0,
      st.angles.map(function (a) { return a.toFixed(2); }).join(', '));

    var id = sectionAngles(I2);
    check('identity: the only section angle is 0, where dim H^0 = 2',
      id.angles.length === 1 && id.angles[0] === 0 && planeH0(0, I2) === 2 && planeH0(1, I2) === 0);

    var sc = sectionAngles(mapOf('scale')), scMin = Infinity;
    for (var d = -180; d <= 180; d += 0.5) scMin = Math.min(scMin, detHI(holonomy(planeMaps(d, mapOf('scale')))));
    check('scaling by 2: no section angle; det(H - I) = 5 - 4 cos t is at least 1', !sc.all && sc.angles.length === 0 && Math.abs(scMin - 1) < 1e-9, 'min ' + scMin.toFixed(6));

    // Root finder against sign changes of the sampled curve, for maps without a tangent root.
    var agree = ['stretch', 'shear'].every(function (key) {
      var M = mapOf(key), f = function (dg) { return detHI(holonomy(planeMaps(dg, M))); }, n = 0;
      for (var g = -179.95; g < 180; g += 0.1) if (f(g) * f(g + 0.1) < 0) n++;
      return n === sectionAngles(M).angles.length;
    });
    check('root finder matches the sign changes of det(H - I) on a 0.1 deg grid', agree);

    var ranks = [];
    for (var k = -40; k <= 40; k++) ranks.push(rankZ(triangleRows(k)));
    check('triangle of lines: exact rank of delta is 3 except at s = 1, where it is 2',
      ranks.every(function (r, i) { return (i - 40 === 20) ? r === 2 : r === 3; }), 's = k/20, k = -40..40');

    var L = arcLines(-1);
    var angs = [lineAngle(L.CA, L.AB), lineAngle(L.AB, L.BC), lineAngle(L.CA, L.BC)];
    check('s = -1: the three arc lines are pairwise acos(1/3) = 70.53 deg apart',
      angs.every(function (a) { return Math.abs(a - Math.acos(1 / 3) * 180 / Math.PI) < 1e-9; }), angs.map(function (a) { return a.toFixed(2); }).join(', '));

    // Each arc line is the kernel of delta with that edge's row removed.
    var arcOk = [-1, 0.5, 2, 1].every(function (s) {
      var Ls = arcLines(s), rows = [[-1, 1, 0], [0, -1, 1], [1, 0, -s]];
      return ['AB', 'BC', 'CA'].every(function (e, i) {
        var keep = rows.filter(function (r, j) { return j !== i; }), v = Ls[e];
        return keep.every(function (r) { return Math.abs(r[0] * v[0] + r[1] * v[1] + r[2] * v[2]) < 1e-12; });
      });
    });
    var same = lineAngle(arcLines(1).AB, arcLines(1).CA) < 1e-9 && lineAngle(arcLines(1).BC, arcLines(1).CA) < 1e-9;
    check('arc lines solve the two remaining edges, and coincide at s = 1', arcOk && same);
    return out;
  }

  var api = { PLANE_MAPS: PLANE_MAPS, rotDeg: rotDeg, planeMaps: planeMaps, cycleSheaf: cycleSheaf, holonomy: holonomy,
    detHI: detHI, sectionAngles: sectionAngles, planeH0: planeH0, triangleRows: triangleRows, rankZ: rankZ,
    arcLines: arcLines, lineAngle: lineAngle, runChecks: runChecks };
  if (typeof module === 'object' && module.exports) module.exports = api;
  global.SH01 = api;
})(this);
