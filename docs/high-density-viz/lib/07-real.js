// 07-real.js: pure helpers for article 07 (three real 8D datasets).
// CSV parsing, PCA by Jacobi, correlation, a log-binned histogram, the hillshade
// "compass" frame, and a binned field that compares a selection with the rest of the
// rows cell by cell. No DOM. Checks run in node via scripts/series-test.mjs.
(function (global) {
  'use strict';

  function parseCSV(text) {
    var lines = text.replace(/\r/g, '').trim().split('\n');
    var header = lines[0].split(',').map(function (h) { return h.trim(); });
    var rows = new Array(lines.length - 1);
    for (var i = 1; i < lines.length; i++) {
      var v = lines[i].split(','), o = {};
      for (var k = 0; k < header.length; k++) {
        var s = v[k], n = +s;
        o[header[k]] = (s === '' || isNaN(n)) ? s : n;
      }
      rows[i - 1] = o;
    }
    return { header: header, rows: rows };
  }

  function matrix(rows, keys) {
    return rows.map(function (r) { return keys.map(function (k) { return r[k]; }); });
  }

  function meanStd(X) {
    var n = X.length, d = X[0].length, mu = new Array(d).fill(0), sd = new Array(d).fill(0);
    var i, j;
    for (i = 0; i < n; i++) for (j = 0; j < d; j++) mu[j] += X[i][j] / n;
    for (i = 0; i < n; i++) for (j = 0; j < d; j++) sd[j] += (X[i][j] - mu[j]) * (X[i][j] - mu[j]) / n;
    return { mean: mu, sd: sd.map(Math.sqrt) };
  }

  function standardize(X) {
    var ms = meanStd(X);
    return {
      Z: X.map(function (x) { return x.map(function (v, j) { return (v - ms.mean[j]) / (ms.sd[j] || 1); }); }),
      mean: ms.mean, sd: ms.sd
    };
  }

  function covariance(X) {
    var n = X.length, d = X[0].length, mu = meanStd(X).mean, C = [];
    for (var a = 0; a < d; a++) C.push(new Array(d).fill(0));
    for (var i = 0; i < n; i++) {
      for (a = 0; a < d; a++) {
        var da = X[i][a] - mu[a];
        for (var b = a; b < d; b++) C[a][b] += da * (X[i][b] - mu[b]) / n;
      }
    }
    for (a = 0; a < d; a++) for (b = 0; b < a; b++) C[a][b] = C[b][a];
    return C;
  }

  // Symmetric eigen-decomposition by cyclic Jacobi, sorted by eigenvalue, largest first.
  function eigSym(A0) {
    var d = A0.length, A = A0.map(function (r) { return r.slice(); }), V = [];
    var p, q, k;
    for (p = 0; p < d; p++) { V.push(new Array(d).fill(0)); V[p][p] = 1; }
    for (var sweep = 0; sweep < 100; sweep++) {
      var off = 0;
      for (p = 0; p < d; p++) for (q = p + 1; q < d; q++) off += A[p][q] * A[p][q];
      if (off < 1e-22) break;
      for (p = 0; p < d; p++) {
        for (q = p + 1; q < d; q++) {
          if (Math.abs(A[p][q]) < 1e-300) continue;
          var th = (A[q][q] - A[p][p]) / (2 * A[p][q]);
          var t = (th >= 0 ? 1 : -1) / (Math.abs(th) + Math.sqrt(th * th + 1));
          var c = 1 / Math.sqrt(t * t + 1), s = t * c;
          for (k = 0; k < d; k++) {
            var akp = A[k][p], akq = A[k][q];
            A[k][p] = c * akp - s * akq; A[k][q] = s * akp + c * akq;
          }
          for (k = 0; k < d; k++) {
            var apk = A[p][k], aqk = A[q][k];
            A[p][k] = c * apk - s * aqk; A[q][k] = s * apk + c * aqk;
          }
          for (k = 0; k < d; k++) {
            var vkp = V[k][p], vkq = V[k][q];
            V[k][p] = c * vkp - s * vkq; V[k][q] = s * vkp + c * vkq;
          }
        }
      }
    }
    var out = [];
    for (p = 0; p < d; p++) out.push({ val: A[p][p], vec: V.map(function (r) { return r[p]; }) });
    out.sort(function (a, b) { return b.val - a.val; });
    return out;
  }

  function pca(X) {
    var e = eigSym(covariance(X)), tot = 0;
    e.forEach(function (p) { tot += p.val; });
    return { mean: meanStd(X).mean, eig: e, shares: e.map(function (p) { return p.val / tot; }) };
  }

  function dot(a, b) { var s = 0; for (var i = 0; i < a.length; i++) s += a[i] * b[i]; return s; }

  function corr(a, b) {
    var n = a.length, ma = 0, mb = 0, i;
    if (n < 2) return NaN;
    for (i = 0; i < n; i++) { ma += a[i] / n; mb += b[i] / n; }
    var c = 0, va = 0, vb = 0;
    for (i = 0; i < n; i++) { c += (a[i] - ma) * (b[i] - mb); va += (a[i] - ma) * (a[i] - ma); vb += (b[i] - mb) * (b[i] - mb); }
    return c / Math.sqrt(va * vb);
  }

  // Histogram with log-spaced bins on [lo, hi]; returns { edges, counts, bin(v) }.
  function logHistogram(values, lo, hi, nb) {
    var l0 = Math.log(lo), l1 = Math.log(hi), edges = [], counts = new Array(nb).fill(0);
    for (var i = 0; i <= nb; i++) edges.push(Math.exp(l0 + (l1 - l0) * i / nb));
    function bin(v) {
      if (!(v >= lo && v <= hi)) return -1;
      return Math.min(nb - 1, Math.floor((Math.log(v) - l0) / (l1 - l0) * nb));
    }
    values.forEach(function (v) { var b = bin(v); if (b >= 0) counts[b]++; });
    return { edges: edges, counts: counts, bin: bin };
  }

  function wrapDeg(a) { return ((a % 360) + 540) % 360 - 180; }

  // Hillshade compass. H is n x 3 (9am, noon, 3pm), aspect in degrees, slope in degrees.
  // Finds the face-on plane of the hillshade cloud (PC1, PC2) and the orientation of it
  // under which a point's bearing from screen-up, clockwise, best matches its aspect.
  // Bearings are measured from `origin`, the hillshade of flat ground (default: the mean of
  // cells with slope <= 1 degree; the overall mean sits lower, pulled down the dome).
  // Returns orthonormal screen rows ex, ey in hillshade space, the thin direction ez, the
  // origin, and the mean absolute aspect error over cells steeper than minSlope.
  function flatOrigin(H, slope) {
    var flat = H.filter(function (_, i) { return slope[i] <= 1; });
    return flat.length ? meanStd(flat).mean : meanStd(H).mean;
  }
  function compassFrame(H, aspect, slope, minSlope, origin) {
    var P = pca(H), u = P.eig[0].vec, v = P.eig[1].vec, w = P.eig[2].vec, mu = origin || flatOrigin(H, slope);
    var th = H.map(function (h) {
      var c = h.map(function (x, j) { return x - mu[j]; });
      return Math.atan2(dot(c, v), dot(c, u)) * 180 / Math.PI;
    });
    var best = null;
    [1, -1].forEach(function (s) {
      var sx = 0, sy = 0;
      for (var i = 0; i < H.length; i++) {
        if (slope[i] < minSlope) continue;
        var r = (aspect[i] - s * th[i]) * Math.PI / 180;
        sx += Math.cos(r); sy += Math.sin(r);
      }
      var off = Math.atan2(sy, sx) * 180 / Math.PI, err = 0, m = 0;
      for (var k = 0; k < H.length; k++) {
        if (slope[k] < minSlope) continue;
        err += Math.abs(wrapDeg(s * th[k] + off - aspect[k])); m++;
      }
      err /= Math.max(1, m);
      if (!best || err < best.err) best = { s: s, off: off, err: err };
    });
    var o = best.off * Math.PI / 180, so = Math.sin(o), co = Math.cos(o), s = best.s;
    // bearing = s*theta + off; screen x = r sin(bearing), y = r cos(bearing)
    var ex = u.map(function (ui, j) { return so * ui + s * co * v[j]; });
    var ey = u.map(function (ui, j) { return co * ui - s * so * v[j]; });
    return { ex: ex, ey: ey, ez: w, mean: mu, origin: mu, err: best.err, shares: P.shares, sign: s, offset: best.off };
  }

  // Bin 2D points into an nb x nb grid over extent [x0, x1, y0, y1] and accumulate the
  // value for selected and unselected rows separately.
  function binField(xy, values, selected, extent, nb) {
    var N = nb * nb, f = {
      nb: nb, extent: extent,
      nSel: new Float64Array(N), sSel: new Float64Array(N),
      nRest: new Float64Array(N), sRest: new Float64Array(N)
    };
    var x0 = extent[0], x1 = extent[1], y0 = extent[2], y1 = extent[3];
    for (var i = 0; i < xy.length; i++) {
      var bx = Math.floor((xy[i][0] - x0) / (x1 - x0) * nb), by = Math.floor((xy[i][1] - y0) / (y1 - y0) * nb);
      if (bx < 0 || by < 0 || bx >= nb || by >= nb) continue;
      var c = by * nb + bx;
      if (selected[i]) { f.nSel[c]++; f.sSel[c] += values[i]; }
      else { f.nRest[c]++; f.sRest[c] += values[i]; }
    }
    return f;
  }

  // Mean of (selection - rest) over cells where both have at least minCount rows,
  // weighted by the selection's count, so it compares like with like.
  function matchedDiff(f, minCount) {
    var num = 0, den = 0, cells = 0, covered = 0, total = 0;
    for (var c = 0; c < f.nSel.length; c++) {
      total += f.nSel[c];
      if (f.nSel[c] >= minCount && f.nRest[c] >= minCount) {
        var d = f.sSel[c] / f.nSel[c] - f.sRest[c] / f.nRest[c];
        num += d * f.nSel[c]; den += f.nSel[c]; cells++; covered += f.nSel[c];
      }
    }
    return { diff: den ? num / den : NaN, cells: cells, coverage: total ? covered / total : 0 };
  }

  // Means of consecutive chunks of `size` within each group, in order.
  function chunkMeans(values, groups, size) {
    var out = [], i = 0;
    while (i < values.length) {
      var g = groups[i], s = 0, n = 0, start = i;
      while (i < values.length && groups[i] === g && n < size) { s += values[i]; n++; i++; }
      out.push({ group: g, start: start, end: i, mean: s / n });
    }
    return out;
  }

  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function runChecks() {
    var out = [];
    function check(name, ok, detail) { out.push({ name: name, ok: !!ok, detail: detail }); }
    var rnd = mulberry32(7), i;

    // Jacobi recovers a known spectrum after a random rotation.
    var c = Math.cos(0.7), s = Math.sin(0.7);
    var R = [[c, -s, 0], [s, c, 0], [0, 0, 1]], L = [5, 2, 0.5];
    var A = [0, 1, 2].map(function (a) { return [0, 1, 2].map(function (b) {
      return R[a][0] * L[0] * R[b][0] + R[a][1] * L[1] * R[b][1] + R[a][2] * L[2] * R[b][2]; }); });
    var e = eigSym(A);
    check('07 Jacobi recovers eigenvalues 5, 2, 0.5', Math.abs(e[0].val - 5) < 1e-9 && Math.abs(e[1].val - 2) < 1e-9 && Math.abs(e[2].val - 0.5) < 1e-9,
      e.map(function (p) { return p.val.toFixed(6); }).join(', '));

    // Back-to-back pairs give r = -1 in (px1, px2); collinear pairs give r = +1.
    var a1 = [], a2 = [], b2 = [];
    for (i = 0; i < 200; i++) { var x = rnd() * 2 - 1; a1.push(x); a2.push(-x); b2.push(0.5 * x); }
    check('07 correlation of back-to-back and collinear pairs', Math.abs(corr(a1, a2) + 1) < 1e-12 && Math.abs(corr(a1, b2) - 1) < 1e-12,
      'r = ' + corr(a1, a2).toFixed(3) + ', ' + corr(a1, b2).toFixed(3));

    // Log histogram puts every in-range value in a bin.
    var vals = [2, 3, 3.1, 10, 91, 109.9, 1, 200], h = logHistogram(vals, 2, 110, 30);
    var tot = h.counts.reduce(function (p, q) { return p + q; }, 0);
    check('07 log histogram keeps in-range values only', tot === 6, tot + ' of 8 binned');

    // Compass: synthetic hillshades from the standard illumination model recover aspect.
    var sun = [[60, 110], [25, 160], [55, 250]], H = [], asp = [], slp = [];
    for (i = 0; i < 3000; i++) {
      var sl = rnd() * 35, as = rnd() * 360;
      asp.push(as); slp.push(sl);
      H.push(sun.map(function (zs) {
        var z = zs[0] * Math.PI / 180, az = zs[1] * Math.PI / 180, sr = sl * Math.PI / 180, ar = as * Math.PI / 180;
        return 255 * (Math.cos(z) * Math.cos(sr) + Math.sin(z) * Math.sin(sr) * Math.cos(az - ar));
      }));
    }
    var cf = compassFrame(H, asp, slp, 10);
    check('07 compass frame recovers synthetic aspect', cf.err < 20 && Math.abs(dot(cf.ex, cf.ey)) < 1e-9,
      'mean error ' + cf.err.toFixed(2) + ' deg on slopes > 10, ex.ey = ' + dot(cf.ex, cf.ey).toExponential(1));
    // A shuffled aspect must not fit.
    var shuffled = asp.map(function () { return rnd() * 360; });
    var cf2 = compassFrame(H, shuffled, slp, 10);
    check('07 compass frame fails on shuffled aspect', cf2.err > 60, 'mean error ' + cf2.err.toFixed(1) + ' deg');

    // Matched difference: a uniform offset is found; a shift in position alone is not.
    var xy = [], v1 = [], sel = [], v2 = [];
    for (i = 0; i < 20000; i++) {
      var p = [rnd(), rnd()], chosen = rnd() < 0.4;
      var base = 50 + 30 * p[0];
      xy.push(p); sel.push(chosen);
      v1.push(base - (chosen ? 5 : 0));
      v2.push(base);
    }
    var md1 = matchedDiff(binField(xy, v1, sel, [0, 1, 0, 1], 20), 5);
    check('07 matched difference finds a uniform -5 offset', Math.abs(md1.diff + 5) < 0.05, md1.diff.toFixed(3) + ' over ' + md1.cells + ' cells');
    var xy2 = xy.map(function (q, k) { return sel[k] ? [q[0] * 0.5 + 0.5, q[1]] : [q[0] * 0.6, q[1]]; });
    var v3 = xy2.map(function (q) { return 50 + 30 * q[0]; });
    var raw = 0, nr = 0, rest = 0, nn = 0;
    v3.forEach(function (v, k) { if (sel[k]) { raw += v; nr++; } else { rest += v; nn++; } });
    var md2 = matchedDiff(binField(xy2, v3, sel, [0, 1, 0, 1], 40), 5);
    check('07 matched difference ignores a pure shift in position', Math.abs(md2.diff) < 0.5 && Math.abs(raw / nr - rest / nn) > 10,
      'raw gap ' + (raw / nr - rest / nn).toFixed(1) + ', matched ' + md2.diff.toFixed(2));

    var cm = chunkMeans([1, 2, 3, 4, 5, 6, 7], [0, 0, 0, 1, 1, 1, 1], 2);
    check('07 chunk means stay inside groups', cm.length === 4 && cm[1].mean === 3 && cm[2].mean === 4.5 && cm[3].mean === 6.5,
      cm.map(function (q) { return q.mean; }).join(', '));
    return out;
  }

  global.Real8D = {
    parseCSV: parseCSV, matrix: matrix, meanStd: meanStd, standardize: standardize,
    covariance: covariance, eigSym: eigSym, pca: pca, dot: dot, corr: corr,
    logHistogram: logHistogram, compassFrame: compassFrame, flatOrigin: flatOrigin, binField: binField,
    matchedDiff: matchedDiff, chunkMeans: chunkMeans, wrapDeg: wrapDeg, mulberry32: mulberry32,
    runChecks: runChecks
  };
})(typeof window !== 'undefined' ? window : globalThis);
