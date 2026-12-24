(function (global) {
  'use strict';

  function mulberry32(a) {
    return function () {
      a |= 0;
      a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function dot(a, b) {
    var s = 0;
    for (var i = 0; i < a.length; i++) s += a[i] * b[i];
    return s;
  }

  function norm(a) {
    return Math.sqrt(dot(a, a));
  }

  function normalize(a) {
    var n = norm(a) || 1;
    var out = new Array(a.length);
    for (var i = 0; i < a.length; i++) out[i] = a[i] / n;
    return out;
  }

  function sub(a, b) {
    var out = new Array(a.length);
    for (var i = 0; i < a.length; i++) out[i] = a[i] - b[i];
    return out;
  }

  function add(a, b) {
    var out = new Array(a.length);
    for (var i = 0; i < a.length; i++) out[i] = a[i] + b[i];
    return out;
  }

  function scale(a, s) {
    var out = new Array(a.length);
    for (var i = 0; i < a.length; i++) out[i] = a[i] * s;
    return out;
  }

  function gramSchmidt(vecs) {
    var basis = [];
    for (var i = 0; i < vecs.length; i++) {
      var v = vecs[i].slice();
      for (var j = 0; j < basis.length; j++) {
        var d = dot(v, basis[j]);
        for (var k = 0; k < v.length; k++) v[k] -= d * basis[j][k];
      }
      var n = norm(v);
      if (n > 1e-10) {
        for (var k = 0; k < v.length; k++) v[k] /= n;
        basis.push(v);
      }
    }
    return basis;
  }

  function identityMatrix(d) {
    var M = new Float64Array(d * d);
    for (var i = 0; i < d; i++) M[i * d + i] = 1;
    return M;
  }

  function applyGivensLeft(M, d, i, j, theta) {
    var c = Math.cos(theta);
    var s = Math.sin(theta);
    for (var col = 0; col < d; col++) {
      var a = M[i * d + col];
      var b = M[j * d + col];
      M[i * d + col] = c * a - s * b;
      M[j * d + col] = s * a + c * b;
    }
    return M;
  }

  function matVec(M, d, v) {
    var out = new Array(d);
    for (var r = 0; r < d; r++) {
      var s = 0;
      var rowOff = r * d;
      for (var c = 0; c < d; c++) s += M[rowOff + c] * v[c];
      out[r] = s;
    }
    return out;
  }

  function scalingRow(d, totalCells) {
    var tot = totalCells == null ? 1e6 : totalCells;
    return {
      d: d,
      side: Math.pow(tot, 1 / d),
      neighbors: Math.pow(3, d) - 1,
      planes: (d * (d - 1)) / 2
    };
  }

  // Side of the 3D cube whose cell count is closest to that of an n^4 box
  function equalCountSide(n) {
    var target = Math.pow(n, 4), lo = Math.floor(Math.pow(n, 4 / 3));
    return target - Math.pow(lo, 3) <= Math.pow(lo + 1, 3) - target ? lo : lo + 1;
  }

  function latticePoints(d, n, occupancy, mode, seed) {
    var occ = occupancy == null ? 1 : occupancy;
    var kind = mode || 'random';
    var rGen = mulberry32(seed == null ? 42 : seed);
    var total = Math.pow(n, d);
    var points = [];
    var coords = new Array(d);
    var halfSpan = (n - 1) / 2 || 1;
    var ballR = 0.42;

    for (var idx = 0; idx < total; idx++) {
      var rem = idx;
      var r2 = 0;
      var onBoundary = false;
      for (var k = d - 1; k >= 0; k--) {
        var gi = rem % n;
        rem = Math.floor(rem / n);
        var val = n === 1 ? 0 : (gi - halfSpan) / halfSpan;
        coords[k] = val;
        r2 += val * val;
        if (gi === 0 || gi === n - 1) onBoundary = true;
      }
      var inBall = r2 <= ballR * ballR;
      var keep = true;
      if (occ < 0.999) {
        if (kind === 'shell') {
          keep = onBoundary || rGen() < occ * 0.25;
        } else if (kind === 'clusters') {
          var d1 = 0, d2 = 0;
          for (var k = 0; k < d; k++) {
            d1 += (coords[k] - 0.45) * (coords[k] - 0.45);
            d2 += (coords[k] + 0.45) * (coords[k] + 0.45);
          }
          var nearCluster = Math.sqrt(Math.min(d1, d2)) < 0.68;
          keep = nearCluster ? rGen() < Math.min(1, occ * 2.4) : rGen() < occ * 0.15;
        } else {
          keep = rGen() < occ;
        }
      }
      if (keep) {
        points.push({
          id: points.length,
          gridIndex: idx,
          coords: coords.slice(),
          inBall: inBall,
          layer: Math.round(((coords[d - 1] + 1) / 2) * (n - 1))
        });
      }
    }
    return points;
  }

  // Pure CPU painter-buffer visibility counter matching a 320px reference square.
  // Each item in projectedCells has { id, x, y, z, halfWidth, inBall }.
  // x, y are in [-bound, bound]; markSizePx is in 320px-reference pixels (default derived from halfWidth).
  function measureVisibilityGrid(projectedCells, opts) {
    var o = opts || {};
    var refSize = o.refSize || 160;
    var bound = o.bound || 1.8;
    var minRefPx = o.minRefPx == null ? 16 : o.minRefPx;
    var pxScale = refSize / 320;
    var minBufPx = minRefPx * pxScale * pxScale;
    var buf = new Int32Array(refSize * refSize);
    buf.fill(-1);

    var sorted = projectedCells.slice().sort(function (a, b) {
      return a.z - b.z;
    });

    var halfSpan = refSize / (2 * bound);
    var cx = refSize / 2;
    var cy = refSize / 2;

    for (var i = 0; i < sorted.length; i++) {
      var cell = sorted[i];
      var px = cx + cell.x * halfSpan;
      var py = cy - cell.y * halfSpan;
      var r = (cell.halfRefPx != null ? cell.halfRefPx : 14) * pxScale;
      var x0 = Math.max(0, Math.floor(px - r));
      var x1 = Math.min(refSize - 1, Math.floor(px + r));
      var y0 = Math.max(0, Math.floor(py - r));
      var y1 = Math.min(refSize - 1, Math.floor(py + r));
      var id = cell.id;
      for (var yy = y0; yy <= y1; yy++) {
        var row = yy * refSize;
        for (var xx = x0; xx <= x1; xx++) {
          buf[row + xx] = id;
        }
      }
    }

    var counts = new Int32Array(projectedCells.length);
    var idMap = new Map();
    for (var i = 0; i < projectedCells.length; i++) idMap.set(projectedCells[i].id, i);
    for (var p = 0; p < buf.length; p++) {
      var cid = buf[p];
      if (cid >= 0) {
        var slot = idMap.get(cid);
        if (slot !== undefined) counts[slot]++;
      }
    }

    var visibleIds = new Set();
    var ballVisible = 0;
    var ballTotal = 0;
    var occupiedPixels = 0;
    for (var p = 0; p < buf.length; p++) {
      if (buf[p] >= 0) occupiedPixels++;
    }
    for (var i = 0; i < projectedCells.length; i++) {
      var isBall = !!projectedCells[i].inBall;
      if (isBall) ballTotal++;
      if (counts[i] >= minBufPx) {
        visibleIds.add(projectedCells[i].id);
        if (isBall) ballVisible++;
      }
    }

    return {
      visibleCount: visibleIds.size,
      totalCells: projectedCells.length,
      visibleIds: visibleIds,
      ballVisible: ballVisible,
      ballTotal: ballTotal,
      areaRatio: occupiedPixels / (refSize * refSize)
    };
  }

  function runChecks() {
    var checks = [];

    // 1. Givens rotation preserves orthogonality in 8D
    var M = identityMatrix(8);
    applyGivensLeft(M, 8, 1, 5, 0.73);
    applyGivensLeft(M, 8, 2, 7, -0.41);
    var maxErr = 0;
    for (var i = 0; i < 8; i++) {
      for (var j = 0; j < 8; j++) {
        var s = 0;
        for (var k = 0; k < 8; k++) s += M[k * 8 + i] * M[k * 8 + j];
        var err = Math.abs(s - (i === j ? 1 : 0));
        if (err > maxErr) maxErr = err;
      }
    }
    checks.push({
      name: 'Givens 8D orthogonality',
      ok: maxErr < 1e-12,
      detail: 'max |M^T M - I| = ' + maxErr.toExponential(2)
    });

    // 2. Scaling rows for 10^6 cells
    var r3 = scalingRow(3, 1e6);
    var r4 = scalingRow(4, 1e6);
    checks.push({
      name: 'Scaling row d=3 and d=4',
      ok: Math.abs(r3.side - 100) < 1e-9 && r3.neighbors === 26 && r3.planes === 3 &&
          Math.abs(r4.side - Math.pow(1e6, 0.25)) < 1e-9 && r4.neighbors === 80 && r4.planes === 6,
      detail: 'd=3 side=' + r3.side.toFixed(1) + ', d=4 side=' + r4.side.toFixed(2)
    });

    // 3. Face-on 5x5x5 cube visibility equals front face (25 of 125)
    var pts = latticePoints(3, 5, 1, 'dense', 42);
    var proj = pts.map(function (pt) {
      return {
        id: pt.id,
        x: pt.coords[0],
        y: pt.coords[1],
        z: pt.coords[2],
        halfRefPx: 14,
        inBall: pt.inBall
      };
    });
    var vis = measureVisibilityGrid(proj, { refSize: 160, bound: 1.5, minRefPx: 16 });
    checks.push({
      name: 'Face-on 5x5x5 cube visibility',
      ok: vis.totalCells === 125 && vis.visibleCount === 25,
      detail: vis.visibleCount + ' / ' + vis.totalCells + ' visible face-on'
    });

    // 4. Equal-count cubes for the article 01 comparison
    var sides = [3, 4, 5, 6, 7].map(equalCountSide);
    checks.push({
      name: 'Side of the 3D cube nearest n^4 cells',
      ok: sides.join(',') === '4,6,9,11,13',
      detail: 'n = 3..7 gives ' + sides.join(', ')
    });

    return checks;
  }

  global.HDMath = {
    mulberry32: mulberry32,
    dot: dot,
    norm: norm,
    normalize: normalize,
    sub: sub,
    add: add,
    scale: scale,
    gramSchmidt: gramSchmidt,
    identityMatrix: identityMatrix,
    applyGivensLeft: applyGivensLeft,
    matVec: matVec,
    scalingRow: scalingRow,
    equalCountSide: equalCountSide,
    latticePoints: latticePoints,
    measureVisibilityGrid: measureVisibilityGrid,
    runChecks: runChecks
  };
})(window);
