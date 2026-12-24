(function (global) {
  'use strict';

  function distN(a, b) {
    var s = 0;
    for (var i = 0; i < a.length; i++) {
      var d = a[i] - b[i];
      s += d * d;
    }
    return Math.sqrt(s);
  }

  function vertexCollisions(pts2d, relEps) {
    var eps = relEps == null ? 0.025 : relEps;
    var minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (var i = 0; i < pts2d.length; i++) {
      if (pts2d[i][0] < minX) minX = pts2d[i][0];
      if (pts2d[i][0] > maxX) maxX = pts2d[i][0];
      if (pts2d[i][1] < minY) minY = pts2d[i][1];
      if (pts2d[i][1] > maxY) maxY = pts2d[i][1];
    }
    var span = Math.max(1e-6, Math.hypot(maxX - minX, maxY - minY));
    var thr = eps * span;
    var count = 0;
    for (var i = 0; i < pts2d.length; i++) {
      for (var j = i + 1; j < pts2d.length; j++) {
        if (Math.hypot(pts2d[i][0] - pts2d[j][0], pts2d[i][1] - pts2d[j][1]) < thr) {
          count++;
        }
      }
    }
    return count;
  }

  function shannonEntropy2D(pts2d, bins) {
    var b = bins || 16;
    var minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (var i = 0; i < pts2d.length; i++) {
      if (pts2d[i][0] < minX) minX = pts2d[i][0];
      if (pts2d[i][0] > maxX) maxX = pts2d[i][0];
      if (pts2d[i][1] < minY) minY = pts2d[i][1];
      if (pts2d[i][1] > maxY) maxY = pts2d[i][1];
    }
    var dx = Math.max(1e-6, maxX - minX);
    var dy = Math.max(1e-6, maxY - minY);
    var grid = new Int32Array(b * b);
    for (var i = 0; i < pts2d.length; i++) {
      var ix = Math.min(b - 1, Math.max(0, Math.floor(((pts2d[i][0] - minX) / dx) * b)));
      var iy = Math.min(b - 1, Math.max(0, Math.floor(((pts2d[i][1] - minY) / dy) * b)));
      grid[iy * b + ix]++;
    }
    var n = pts2d.length || 1;
    var H = 0;
    for (var k = 0; k < grid.length; k++) {
      if (grid[k] > 0) {
        var p = grid[k] / n;
        H -= p * Math.log2(p);
      }
    }
    return H / Math.log2(b * b);
  }

  // Scale a that best fits dHigh ~ a * dLow by least squares, the one Stress-1 below uses
  function stressScale(ptsHigh, pts2d) {
    var num = 0, den = 0;
    for (var i = 0; i < ptsHigh.length; i++) {
      for (var j = i + 1; j < ptsHigh.length; j++) {
        var dl = Math.hypot(pts2d[i][0] - pts2d[j][0], pts2d[i][1] - pts2d[j][1]);
        num += distN(ptsHigh[i], ptsHigh[j]) * dl;
        den += dl * dl;
      }
    }
    return den > 1e-12 ? num / den : 1;
  }

  function kruskalStress1(ptsHigh, pts2d) {
    var n = ptsHigh.length;
    var dH = [];
    var dL = [];
    for (var i = 0; i < n; i++) {
      for (var j = i + 1; j < n; j++) {
        var dh = distN(ptsHigh[i], ptsHigh[j]);
        var dl = Math.hypot(pts2d[i][0] - pts2d[j][0], pts2d[i][1] - pts2d[j][1]);
        dH.push(dh);
        dL.push(dl);
      }
    }
    var alpha = stressScale(ptsHigh, pts2d);
    var num = 0, den = 0;
    for (var k = 0; k < dH.length; k++) {
      var diff = dH[k] - alpha * dL[k];
      num += diff * diff;
      den += dH[k] * dH[k];
    }
    return den > 1e-12 ? Math.sqrt(num / den) : 0;
  }

  function segsIntersect(a, b, c, d) {
    function ccw(p, q, r) {
      return (r[1] - p[1]) * (q[0] - p[0]) > (q[1] - p[1]) * (r[0] - p[0]);
    }
    return ccw(a, c, d) !== ccw(b, c, d) && ccw(a, b, c) !== ccw(a, b, d);
  }

  function edgeCrossingRate(pts2d, edges, maxPairs) {
    var cap = maxPairs || 2500;
    var m = edges.length;
    if (m < 2) return 0;
    var hits = 0, tested = 0;
    var step = Math.max(1, Math.floor((m * (m - 1)) / (2 * cap)));
    var idx = 0;
    for (var i = 0; i < m; i++) {
      var e1 = edges[i];
      for (var j = i + 1; j < m; j++) {
        idx++;
        if (idx % step !== 0) continue;
        var e2 = edges[j];
        if (e1[0] === e2[0] || e1[0] === e2[1] || e1[1] === e2[0] || e1[1] === e2[1]) continue;
        tested++;
        if (segsIntersect(pts2d[e1[0]], pts2d[e1[1]], pts2d[e2[0]], pts2d[e2[1]])) hits++;
      }
    }
    return tested ? hits / tested : 0;
  }

  function knnIndices(pts, i, k) {
    var pairs = [];
    for (var j = 0; j < pts.length; j++) {
      if (j === i) continue;
      pairs.push([j, distN(pts[i], pts[j])]);
    }
    pairs.sort(function (a, b) { return a[1] - b[1]; });
    var out = new Array(Math.min(k, pairs.length));
    for (var t = 0; t < out.length; t++) out[t] = pairs[t][0];
    return out;
  }

  function neighborRecall(ptsHigh, pts2d, k) {
    var kk = k || 10;
    var total = 0;
    for (var i = 0; i < ptsHigh.length; i++) {
      var nh = new Set(knnIndices(ptsHigh, i, kk));
      var nl = knnIndices(pts2d, i, kk);
      var hit = 0;
      for (var t = 0; t < nl.length; t++) if (nh.has(nl[t])) hit++;
      total += hit / Math.min(kk, ptsHigh.length - 1);
    }
    return total / ptsHigh.length;
  }

  function shepardPairs(ptsHigh, pts2d, maxPairs) {
    var n = ptsHigh.length;
    var cap = maxPairs || 4000;
    var totalPairs = (n * (n - 1)) / 2;
    var step = Math.max(1, Math.floor(totalPairs / cap));
    var out = [];
    var idx = 0;
    for (var i = 0; i < n; i++) {
      for (var j = i + 1; j < n; j++) {
        idx++;
        if (idx % step !== 0) continue;
        out.push({
          i: i,
          j: j,
          dHigh: distN(ptsHigh[i], ptsHigh[j]),
          dLow: Math.hypot(pts2d[i][0] - pts2d[j][0], pts2d[i][1] - pts2d[j][1])
        });
      }
    }
    return out;
  }

  // Jacobi symmetric eigensolver for small matrices (d <= 20)
  function jacobiEigen(mat, d) {
    var A = mat.map(function (r) { return r.slice(); });
    var V = [];
    for (var i = 0; i < d; i++) {
      V.push(new Array(d).fill(0));
      V[i][i] = 1;
    }
    for (var iter = 0; iter < 80; iter++) {
      var p = 0, q = 1, maxOff = 0;
      for (var i = 0; i < d; i++) {
        for (var j = i + 1; j < d; j++) {
          if (Math.abs(A[i][j]) > maxOff) {
            maxOff = Math.abs(A[i][j]);
            p = i; q = j;
          }
        }
      }
      if (maxOff < 1e-11) break;
      var app = A[p][p], aqq = A[q][q], apq = A[p][q];
      var phi = 0.5 * Math.atan2(2 * apq, aqq - app);
      var c = Math.cos(phi), s = Math.sin(phi);
      for (var i = 0; i < d; i++) {
        if (i !== p && i !== q) {
          var aip = A[i][p], aiq = A[i][q];
          A[i][p] = A[p][i] = c * aip - s * aiq;
          A[i][q] = A[q][i] = s * aip + c * aiq;
        }
      }
      A[p][p] = c * c * app - 2 * s * c * apq + s * s * aqq;
      A[q][q] = s * s * app + 2 * s * c * apq + c * c * aqq;
      A[p][q] = A[q][p] = 0;
      for (var i = 0; i < d; i++) {
        var vip = V[i][p], viq = V[i][q];
        V[i][p] = c * vip - s * viq;
        V[i][q] = s * vip + c * viq;
      }
    }
    var pairs = [];
    for (var i = 0; i < d; i++) {
      var vec = new Array(d);
      for (var r = 0; r < d; r++) vec[r] = V[r][i];
      pairs.push({ val: A[i][i], vec: vec });
    }
    pairs.sort(function (a, b) { return b.val - a.val; });
    return pairs;
  }

  function computePCA(X) {
    var n = X.length;
    var d = X[0].length;
    var mean = new Array(d).fill(0);
    for (var i = 0; i < n; i++) for (var j = 0; j < d; j++) mean[j] += X[i][j] / n;
    var cov = [];
    for (var i = 0; i < d; i++) cov.push(new Array(d).fill(0));
    for (var k = 0; k < n; k++) {
      for (var i = 0; i < d; i++) {
        var di = X[k][i] - mean[i];
        for (var j = i; j < d; j++) {
          cov[i][j] += (di * (X[k][j] - mean[j])) / n;
        }
      }
    }
    for (var i = 0; i < d; i++) for (var j = 0; j < i; j++) cov[i][j] = cov[j][i];
    var eig = jacobiEigen(cov, d);
    var u = eig[0].vec, v = eig[1].vec;
    var coords = X.map(function (row) {
      var sx = 0, sy = 0;
      for (var j = 0; j < d; j++) {
        var dj = row[j] - mean[j];
        sx += dj * u[j];
        sy += dj * v[j];
      }
      return [sx, sy];
    });
    return {
      mean: mean,
      eigenvalues: eig.map(function (p) { return p.val; }),
      basis: [u, v],
      coords: coords
    };
  }

  // Deterministic 12D benchmark: 4 tight clusters embedded along a curved 3D helix + broad
  // orthogonal variance in dims 3..4 so PCA merges two clusters while local k-NN preserves all 4.
  function benchmark12D(seed) {
    var rGen = (global.HDMath && global.HDMath.mulberry32)
      ? global.HDMath.mulberry32(seed || 77)
      : function () { return 0.5; };
    function gauss() {
      var u1 = Math.max(1e-7, rGen()), u2 = rGen();
      return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
    }
    var nPer = 40;
    var X = [];
    var labels = [];
    for (var c = 0; c < 4; c++) {
      var t0 = (c / 4) * Math.PI * 1.65;
      for (var i = 0; i < nPer; i++) {
        var t = t0 + gauss() * 0.14;
        var row = new Array(12);
        // Folded 3D Swiss-arc in dims 0..2, plus large linear nuisance variance in dims 3..4
        row[0] = 1.6 * Math.cos(t);
        row[1] = 1.6 * Math.sin(t);
        row[2] = (c % 2 === 0 ? 1.8 : -1.8) + gauss() * 0.15;
        row[3] = 2.6 * gauss();
        row[4] = 2.3 * gauss();
        for (var j = 5; j < 12; j++) row[j] = 0.22 * gauss();
        X.push(row);
        labels.push(c);
      }
    }
    var pca = computePCA(X);
    // Normalize PCA coords
    var maxP = 1e-6;
    for (var i = 0; i < pca.coords.length; i++) {
      maxP = Math.max(maxP, Math.abs(pca.coords[i][0]), Math.abs(pca.coords[i][1]));
    }
    var pcaNorm = pca.coords.map(function (p) { return [p[0] / maxP, p[1] / maxP]; });

    // Local k-NN attraction + global repulsion layout initialized purely at random (no label leak)
    var n = X.length;
    var knn = [];
    for (var i = 0; i < n; i++) knn.push(knnIndices(X, i, 10));
    var Y = X.map(function () {
      return [0.6 * gauss(), 0.6 * gauss()];
    });
    for (var iter = 0; iter < 140; iter++) {
      var step = 0.055 * (1 - iter / 160);
      var grad = [];
      for (var i = 0; i < n; i++) grad.push([0, 0]);
      // Attractive k-NN springs
      for (var i = 0; i < n; i++) {
        for (var m = 0; m < knn[i].length; m++) {
          var j = knn[i][m];
          var dx = Y[j][0] - Y[i][0];
          var dy = Y[j][1] - Y[i][1];
          grad[i][0] += 0.38 * dx;
          grad[i][1] += 0.38 * dy;
        }
      }
      // Repulsive pairwise forces (t-distribution kernel)
      for (var i = 0; i < n; i++) {
        for (var j = i + 1; j < n; j++) {
          var dx = Y[i][0] - Y[j][0];
          var dy = Y[i][1] - Y[j][1];
          var d2 = dx * dx + dy * dy + 0.035;
          var f = 0.032 / (d2 * (1 + d2));
          grad[i][0] += f * dx;
          grad[i][1] += f * dy;
          grad[j][0] -= f * dx;
          grad[j][1] -= f * dy;
        }
      }
      for (var i = 0; i < n; i++) {
        Y[i][0] += step * grad[i][0];
        Y[i][1] += step * grad[i][1];
      }
    }
    var maxY = 1e-6;
    for (var i = 0; i < n; i++) maxY = Math.max(maxY, Math.abs(Y[i][0]), Math.abs(Y[i][1]));
    var localNorm = Y.map(function (p) { return [p[0] / maxY, p[1] / maxY]; });

    return { X: X, labels: labels, pca: pcaNorm, local: localNorm, eigenvalues: pca.eigenvalues };
  }

  function labelPurity(pts2d, labels, k) {
    var kk = k || 10;
    var sum = 0;
    for (var i = 0; i < pts2d.length; i++) {
      var nn = knnIndices(pts2d, i, kk);
      var same = 0;
      for (var t = 0; t < nn.length; t++) {
        if (labels[nn[t]] === labels[i]) same++;
      }
      sum += same / nn.length;
    }
    return sum / pts2d.length;
  }

  function orderRCM(adj) {
    var n = adj.length;
    var deg = adj.map(function (row) {
      var c = 0;
      for (var j = 0; j < row.length; j++) if (row[j]) c++;
      return c;
    });
    var visited = new Uint8Array(n);
    var order = [];
    while (order.length < n) {
      var start = -1, minD = Infinity;
      for (var i = 0; i < n; i++) {
        if (!visited[i] && deg[i] < minD) { minD = deg[i]; start = i; }
      }
      var queue = [start];
      visited[start] = 1;
      while (queue.length) {
        var u = queue.shift();
        order.push(u);
        var nbrs = [];
        for (var v = 0; v < n; v++) if (adj[u][v] && !visited[v]) nbrs.push(v);
        nbrs.sort(function (a, b) { return deg[a] - deg[b]; });
        for (var k = 0; k < nbrs.length; k++) {
          visited[nbrs[k]] = 1;
          queue.push(nbrs[k]);
        }
      }
    }
    return order.reverse();
  }

  function orderFiedler(adj) {
    var n = adj.length;
    var L = [];
    var maxDeg = 0;
    for (var i = 0; i < n; i++) {
      var row = new Array(n).fill(0);
      var d = 0;
      for (var j = 0; j < n; j++) {
        if (i !== j && adj[i][j]) { row[j] = -1; d++; }
      }
      row[i] = d;
      if (d > maxDeg) maxDeg = d;
      L.push(row);
    }
    var shift = 2 * maxDeg + 1;
    // Power iteration on (shift*I - L) orthogonal to all-ones vector
    var x = new Array(n);
    for (var i = 0; i < n; i++) x[i] = Math.cos(i * 1.732) + 0.1 * Math.sin(i * 2.31);
    for (var it = 0; it < 120; it++) {
      var mean = 0;
      for (var i = 0; i < n; i++) mean += x[i] / n;
      for (var i = 0; i < n; i++) x[i] -= mean;
      var nx = new Array(n);
      for (var i = 0; i < n; i++) {
        var lx = 0;
        for (var j = 0; j < n; j++) lx += L[i][j] * x[j];
        nx[i] = shift * x[i] - lx;
      }
      var norm = 0;
      for (var i = 0; i < n; i++) norm += nx[i] * nx[i];
      norm = Math.sqrt(norm) || 1;
      for (var i = 0; i < n; i++) x[i] = nx[i] / norm;
    }
    var idx = [];
    for (var i = 0; i < n; i++) idx.push(i);
    idx.sort(function (a, b) { return x[a] - x[b]; });
    return idx;
  }

  function runChecks() {
    var checks = [];

    // 1. Isometric copy yields 0 stress and 1.0 recall
    var pts = [];
    for (var i = 0; i < 30; i++) pts.push([Math.cos(i * 0.4), Math.sin(i * 0.7)]);
    var stress0 = kruskalStress1(pts, pts);
    var rec1 = neighborRecall(pts, pts, 5);
    checks.push({
      name: 'Zero stress & full recall on isometric copy',
      ok: stress0 < 1e-12 && Math.abs(rec1 - 1) < 1e-12,
      detail: 'stress=' + stress0.toExponential(1) + ', recall@5=' + rec1.toFixed(3)
    });

    // 2. Benchmark 12D separates PCA vs local k-NN layout cleanly
    var b = benchmark12D(77);
    var eigSorted = true;
    for (var i = 1; i < b.eigenvalues.length; i++) {
      if (b.eigenvalues[i] > b.eigenvalues[i - 1] + 1e-9) eigSorted = false;
    }
    var recPca = neighborRecall(b.X, b.pca, 10);
    var recLoc = neighborRecall(b.X, b.local, 10);
    var purPca = labelPurity(b.pca, b.labels, 10);
    var purLoc = labelPurity(b.local, b.labels, 10);
    checks.push({
      name: '12D benchmark PCA vs random-init local k-NN recall & purity',
      ok: eigSorted && recLoc > recPca && purLoc > 0.85 && purPca < 0.35,
      detail: 'PCA recall=' + recPca.toFixed(3) + '/purity=' + purPca.toFixed(3) +
              ', local recall=' + recLoc.toFixed(3) + '/purity=' + purLoc.toFixed(3)
    });

    // 3. Fiedler ordering lowers bandwidth vs reversed/shuffled ring-block graph
    var n = 20;
    var adj = [];
    for (var i = 0; i < n; i++) adj.push(new Array(n).fill(0));
    var perm = [0, 10, 2, 14, 5, 18, 3, 12, 7, 19, 1, 11, 4, 15, 8, 17, 6, 13, 9, 16];
    for (var i = 0; i < n; i++) {
      var u = perm[i], v = perm[(i + 1) % n];
      adj[u][v] = adj[v][u] = 1;
    }
    function bandwidth(order) {
      var pos = new Array(n);
      for (var i = 0; i < n; i++) pos[order[i]] = i;
      var sum = 0;
      for (var i = 0; i < n; i++) for (var j = i + 1; j < n; j++) if (adj[i][j]) sum += Math.abs(pos[i] - pos[j]);
      return sum;
    }
    var bwId = bandwidth(Array.from({ length: n }, function (_, i) { return i; }));
    var bwFied = bandwidth(orderFiedler(adj));
    checks.push({
      name: 'Fiedler spectral ordering reduces total edge span',
      ok: bwFied < bwId,
      detail: 'unorder span=' + bwId + ', Fiedler span=' + bwFied
    });

    return checks;
  }

  global.HDMetrics = {
    vertexCollisions: vertexCollisions,
    shannonEntropy2D: shannonEntropy2D,
    kruskalStress1: kruskalStress1,
    stressScale: stressScale,
    edgeCrossingRate: edgeCrossingRate,
    knnIndices: knnIndices,
    neighborRecall: neighborRecall,
    labelPurity: labelPurity,
    shepardPairs: shepardPairs,
    computePCA: computePCA,
    benchmark12D: benchmark12D,
    orderRCM: orderRCM,
    orderFiedler: orderFiedler,
    runChecks: runChecks
  };
})(window);
