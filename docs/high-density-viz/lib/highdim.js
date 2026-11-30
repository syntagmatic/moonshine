(function (global) {
  'use strict';

  var PHI = (1 + Math.sqrt(5)) / 2;

  function e8Roots() {
    var roots = [];
    for (var i = 0; i < 8; i++) {
      for (var j = i + 1; j < 8; j++) {
        for (var si = -1; si <= 1; si += 2) {
          for (var sj = -1; sj <= 1; sj += 2) {
            var r = [0, 0, 0, 0, 0, 0, 0, 0];
            r[i] = si;
            r[j] = sj;
            roots.push(r);
          }
        }
      }
    }
    for (var m = 0; m < 256; m++) {
      var neg = 0;
      var r = new Array(8);
      for (var k = 0; k < 8; k++) {
        var isNeg = (m >> k) & 1;
        if (isNeg) neg++;
        r[k] = isNeg ? -0.5 : 0.5;
      }
      if (neg % 2 === 0) roots.push(r);
    }
    return roots;
  }

  function dotN(a, b) {
    var s = 0;
    for (var i = 0; i < a.length; i++) s += a[i] * b[i];
    return s;
  }

  function e8Edges(roots) {
    var edges = [];
    for (var i = 0; i < roots.length; i++) {
      for (var j = i + 1; j < roots.length; j++) {
        if (Math.abs(dotN(roots[i], roots[j]) - 1) < 1e-6) edges.push([i, j]);
      }
    }
    return edges;
  }

  function secondMoment(vectors, dim) {
    var S = [];
    for (var i = 0; i < dim; i++) S.push(new Array(dim).fill(0));
    for (var k = 0; k < vectors.length; k++) {
      var v = vectors[k];
      for (var i = 0; i < dim; i++) {
        for (var j = 0; j < dim; j++) S[i][j] += v[i] * v[j];
      }
    }
    return S;
  }

  // Bourbaki-equivalent simple root system for E8:
  // a1-a2-a3-a4-a5-a6 with branch a5-a7-a8
  var E8_SIMPLE = [
    [1, -1, 0, 0, 0, 0, 0, 0],
    [0, 1, -1, 0, 0, 0, 0, 0],
    [0, 0, 1, -1, 0, 0, 0, 0],
    [0, 0, 0, 1, -1, 0, 0, 0],
    [0, 0, 0, 0, 1, -1, 0, 0],
    [0, 0, 0, 0, 0, 1, -1, 0],
    [0, 0, 0, 0, 0, 1, 1, 0],
    [-0.5, -0.5, -0.5, -0.5, -0.5, -0.5, -0.5, -0.5]
  ];

  function reflectionMatrix(root) {
    var n2 = dotN(root, root);
    var M = new Float64Array(64);
    for (var i = 0; i < 8; i++) {
      for (var j = 0; j < 8; j++) {
        M[i * 8 + j] = (i === j ? 1 : 0) - (2 * root[i] * root[j]) / n2;
      }
    }
    return M;
  }

  function matMul8(A, B) {
    var C = new Float64Array(64);
    for (var i = 0; i < 8; i++) {
      for (var j = 0; j < 8; j++) {
        var s = 0;
        for (var k = 0; k < 8; k++) s += A[i * 8 + k] * B[k * 8 + j];
        C[i * 8 + j] = s;
      }
    }
    return C;
  }

  function matVec8(M, v) {
    var out = new Array(8);
    for (var i = 0; i < 8; i++) {
      var s = 0;
      for (var j = 0; j < 8; j++) s += M[i * 8 + j] * v[j];
      out[i] = s;
    }
    return out;
  }

  function coxeterElementFromIndices(indices) {
    var C = new Float64Array(64);
    for (var i = 0; i < 8; i++) C[i * 8 + i] = 1;
    for (var k = 0; k < indices.length; k++) {
      C = matMul8(reflectionMatrix(E8_SIMPLE[indices[k]]), C);
    }
    return C;
  }

  function coxeterEigenplane(indices, h, exponent) {
    var C = coxeterElementFromIndices(indices);
    var seed = [1.0, 0.618, -0.414, 0.314, -0.271, 0.173, -0.111, 0.089];
    // Project onto subspace spanned by the chosen simple roots first
    var span = [];
    for (var k = 0; k < indices.length; k++) span.push(E8_SIMPLE[indices[k]].slice());
    // Orthonormalize span
    var basis = [];
    for (var i = 0; i < span.length; i++) {
      var v = span[i].slice();
      for (var j = 0; j < basis.length; j++) {
        var d = dotN(v, basis[j]);
        for (var p = 0; p < 8; p++) v[p] -= d * basis[j][p];
      }
      var n = Math.sqrt(dotN(v, v));
      if (n > 1e-8) {
        for (var p = 0; p < 8; p++) v[p] /= n;
        basis.push(v);
      }
    }
    var subSeed = new Array(8).fill(0);
    for (var j = 0; j < basis.length; j++) {
      var d = dotN(seed, basis[j]);
      for (var p = 0; p < 8; p++) subSeed[p] += d * basis[j][p];
    }

    var u = new Array(8).fill(0);
    var w = new Array(8).fill(0);
    var cur = subSeed.slice();
    for (var k = 0; k < h; k++) {
      var ang = (-2 * Math.PI * k * exponent) / h;
      var ca = Math.cos(ang), sa = Math.sin(ang);
      for (var p = 0; p < 8; p++) {
        u[p] += ca * cur[p];
        w[p] += sa * cur[p];
      }
      cur = matVec8(C, cur);
    }
    // Orthonormalize (u, w)
    var nu = Math.sqrt(dotN(u, u)) || 1;
    for (var p = 0; p < 8; p++) u[p] /= nu;
    var duw = dotN(u, w);
    for (var p = 0; p < 8; p++) w[p] -= duw * u[p];
    var nw = Math.sqrt(dotN(w, w)) || 1;
    for (var p = 0; p < 8; p++) w[p] /= nw;
    return [u, w];
  }

  function stiefelGeodesic(frameA, frameB, t) {
    var dim = frameA[0].length;
    function interpVec(a, b, s) {
      var d = Math.max(-1, Math.min(1, dotN(a, b)));
      if (d > 0.9999) {
        var v = new Array(dim);
        for (var i = 0; i < dim; i++) v[i] = a[i] + s * (b[i] - a[i]);
        var n = Math.sqrt(dotN(v, v)) || 1;
        for (var i = 0; i < dim; i++) v[i] /= n;
        return v;
      }
      var th = Math.acos(d);
      var sinT = Math.sin(th);
      var w1 = Math.sin((1 - s) * th) / sinT;
      var w2 = Math.sin(s * th) / sinT;
      var out = new Array(dim);
      for (var i = 0; i < dim; i++) out[i] = w1 * a[i] + w2 * b[i];
      return out;
    }
    var u = interpVec(frameA[0], frameB[0], t);
    var vRaw = interpVec(frameA[1], frameB[1], t);
    var d = dotN(u, vRaw);
    for (var i = 0; i < dim; i++) vRaw[i] -= d * u[i];
    var n = Math.sqrt(dotN(vRaw, vRaw)) || 1;
    for (var i = 0; i < dim; i++) vRaw[i] /= n;
    return [u, vRaw];
  }

  // Extended binary Golay code G_24 from [I_12 | B] using QR non-residues mod 11 + 0
  function golayCodewords() {
    // Non-zero quadratic residues mod 11: 1, 3, 4, 5, 9
    // Complement in {0..10}: 0, 2, 6, 7, 8, 10 (size 6) + border bit = weight 7 in B, 8 in G
    var nonResPlusZero = new Set([0, 2, 6, 7, 8, 10]);
    var gen = [];
    for (var r = 0; r < 12; r++) {
      var mask = 1 << r; // I_12 bit
      if (r < 11) {
        for (var c = 0; c < 11; c++) {
          var diff = (c - r + 11) % 11;
          if (nonResPlusZero.has(diff)) mask |= 1 << (12 + c);
        }
        mask |= 1 << 23; // border col 11
      } else {
        for (var c = 0; c < 11; c++) mask |= 1 << (12 + c);
      }
      gen.push(mask);
    }
    var codewords = new Int32Array(4096);
    for (var m = 0; m < 4096; m++) {
      var cw = 0;
      for (var b = 0; b < 12; b++) {
        if ((m >> b) & 1) cw ^= gen[b];
      }
      codewords[m] = cw;
    }
    return codewords;
  }

  function popcount24(x) {
    var c = 0;
    for (var i = 0; i < 24; i++) if ((x >> i) & 1) c++;
    return c;
  }

  function golayOctads() {
    var all = golayCodewords();
    var octads = [];
    for (var i = 0; i < all.length; i++) {
      if (popcount24(all[i]) === 8) octads.push(all[i]);
    }
    return { all: all, octads: octads };
  }

  // Genuine symmetric stratified sample of norm-4 (norm^2 = 32 unscaled, norm^2 = 4 in unit-kissing scale)
  // Leech lattice vectors: all 1,104 shape-(4^2, 0^22) vectors plus 1,560 shape-(2^8, 0^16) octad vectors
  // (260 octads x 3 sign patterns x {+v, -v} = 1,560), totaling 2,664 of 196,560 minimal vectors.
  function leechStratifiedSample() {
    var g = golayOctads();
    var octads = g.octads;
    var ref = new Array(24).fill(0);
    ref[0] = 4 / Math.sqrt(8);
    ref[1] = 4 / Math.sqrt(8);

    var vectors = [];
    // 1. All 1,104 shape-(4^2, 0^22) vectors: (+/-4, +/-4, 0^22)/sqrt(8)
    var s = 4 / Math.sqrt(8);
    for (var i = 0; i < 24; i++) {
      for (var j = i + 1; j < 24; j++) {
        for (var si = -1; si <= 1; si += 2) {
          for (var sj = -1; sj <= 1; sj += 2) {
            var v = new Array(24).fill(0);
            v[i] = si * s;
            v[j] = sj * s;
            var rawIp = dotN(v, ref);
            vectors.push({
              coords: v,
              intCoords: v.map(function (x) { return Math.round(x * Math.sqrt(8)); }),
              rawIp: rawIp,
              ip: Math.round(rawIp),
              shape: '4^2'
            });
          }
        }
      }
    }

    // 2. Symmetric sample of shape-(2^8, 0^16) octad vectors: 260 octads x 3 patterns x {+v, -v} = 1,560 vectors
    var s2 = 2 / Math.sqrt(8);
    var signMasks = [0, 3, 5, 15, 51, 85]; // even parity 8-bit sign masks
    for (var oi = 0; oi < 260; oi++) {
      var mask = octads[oi];
      var support = [];
      for (var b = 0; b < 24; b++) if ((mask >> b) & 1) support.push(b);
      for (var sm = 0; sm < 3; sm++) {
        var pat = signMasks[(oi + sm) % signMasks.length];
        for (var flip = 1; flip >= -1; flip -= 2) {
          var v = new Array(24).fill(0);
          for (var k = 0; k < 8; k++) {
            v[support[k]] = flip * (((pat >> k) & 1) ? -s2 : s2);
          }
          var rawIp = dotN(v, ref);
          vectors.push({
            coords: v,
            intCoords: v.map(function (x) { return Math.round(x * Math.sqrt(8)); }),
            rawIp: rawIp,
            ip: Math.round(rawIp),
            shape: '2^8'
          });
        }
      }
    }
    return { ref: ref, vectors: vectors };
  }

  function convexHull2D(pts) {
    var arr = pts.slice().sort(function (a, b) {
      return a[0] !== b[0] ? a[0] - b[0] : a[1] - b[1];
    });
    function cross(o, a, b) {
      return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    }
    var lower = [];
    for (var i = 0; i < arr.length; i++) {
      while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], arr[i]) <= 1e-9) {
        lower.pop();
      }
      lower.push(arr[i]);
    }
    var upper = [];
    for (var i = arr.length - 1; i >= 0; i--) {
      while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], arr[i]) <= 1e-9) {
        upper.pop();
      }
      upper.push(arr[i]);
    }
    upper.pop();
    lower.pop();
    return lower.concat(upper);
  }

  // Exact internal-space window polygon W_k (k in 1..4) as the convex hull of projected
  // hypersimplex vertices { sum_{j in S} e_j* : |S| = k }.
  function pentagridLayerWindow(k) {
    var eStar = [];
    for (var j = 0; j < 5; j++) {
      var a = (4 * Math.PI * j) / 5;
      eStar.push([Math.cos(a), Math.sin(a)]);
    }
    var pts = [];
    for (var mask = 0; mask < 32; mask++) {
      var cnt = 0;
      for (var j = 0; j < 5; j++) if ((mask >> j) & 1) cnt++;
      if (cnt !== k) continue;
      var sx = 0, sy = 0;
      for (var j = 0; j < 5; j++) {
        if ((mask >> j) & 1) { sx += eStar[j][0]; sy += eStar[j][1]; }
      }
      pts.push([sx, sy]);
    }
    return convexHull2D(pts);
  }

  // Signed inward distance from point p to convex CCW polygon poly (positive inside, 0 on edge)
  function distToPolygonBoundary(p, poly) {
    var minDist = Infinity;
    for (var i = 0; i < poly.length; i++) {
      var a = poly[i], b = poly[(i + 1) % poly.length];
      var ex = b[0] - a[0], ey = b[1] - a[1];
      var len = Math.hypot(ex, ey) || 1;
      // Inward normal for CCW polygon is (-ey, ex) / len
      var signed = ((p[0] - a[0]) * (-ey) + (p[1] - a[1]) * ex) / len;
      if (signed < minDist) minDist = signed;
    }
    return minDist;
  }

  // 5D de Bruijn pentagrid cut-and-project generating physical 2D Penrose rhombs plus
  // deduplicated Z^5 vertices stratified by exact integer layer k = sum(n_j) in {1,2,3,4}
  // and exact computed convex-hull acceptance windows W_k.
  function pentagridSample(gammas, gridRange) {
    var rngMax = gridRange == null ? 3 : gridRange;
    var dirs = [];
    var eStar = [];
    for (var k = 0; k < 5; k++) {
      var a1 = (2 * Math.PI * k) / 5;
      var a2 = (4 * Math.PI * k) / 5;
      dirs.push([Math.cos(a1), Math.sin(a1)]);
      eStar.push([Math.cos(a2), Math.sin(a2)]);
    }
    var windows = {
      1: pentagridLayerWindow(1),
      2: pentagridLayerWindow(2),
      3: pentagridLayerWindow(3),
      4: pentagridLayerWindow(4)
    };

    var vertMap = new Map();
    function addVertex(nVec, slack) {
      var key = nVec.join(',');
      var layer = nVec[0] + nVec[1] + nVec[2] + nVec[3] + nVec[4];
      var physX = 0, physY = 0, intX = 0, intY = 0;
      for (var j = 0; j < 5; j++) {
        physX += nVec[j] * dirs[j][0];
        physY += nVec[j] * dirs[j][1];
        intX += (nVec[j] - gammas[j]) * eStar[j][0];
        intY += (nVec[j] - gammas[j]) * eStar[j][1];
      }
      var poly = windows[layer];
      var distEdge = poly ? distToPolygonBoundary([intX, intY], poly) : -1;
      var existing = vertMap.get(key);
      if (!existing || slack < existing.slack) {
        vertMap.set(key, {
          key: key,
          nVec: nVec.slice(),
          layer: layer,
          x: physX,
          y: physY,
          intX: intX,
          intY: intY,
          slack: slack,
          distToBoundary: distEdge
        });
      }
    }

    var tiles = [];
    for (var r = 0; r < 5; r++) {
      for (var s = r + 1; s < 5; s++) {
        var er = dirs[r], es = dirs[s];
        var det = er[0] * es[1] - er[1] * es[0];
        if (Math.abs(det) < 1e-8) continue;
        for (var kr = -rngMax; kr <= rngMax; kr++) {
          for (var ks = -rngMax; ks <= rngMax; ks++) {
            var rhsR = kr - gammas[r];
            var rhsS = ks - gammas[s];
            var x = (rhsR * es[1] - er[1] * rhsS) / det;
            var y = (er[0] * rhsS - rhsR * es[0]) / det;
            if (x * x + y * y > 10) continue;
            var nVec = new Array(5);
            for (var j = 0; j < 5; j++) {
              if (j === r) nVec[j] = kr;
              else if (j === s) nVec[j] = ks;
              else nVec[j] = Math.ceil(x * dirs[j][0] + y * dirs[j][1] + gammas[j]);
            }
            var minSlack = 1;
            for (var j = 0; j < 5; j++) {
              if (j === r || j === s) continue;
              var val = x * dirs[j][0] + y * dirs[j][1] + gammas[j];
              var distInt = Math.abs(val - Math.round(val));
              if (distInt < minSlack) minSlack = distInt;
            }
            var c0 = nVec.slice();
            var c1 = nVec.slice(); c1[r] += 1;
            var c2 = nVec.slice(); c2[r] += 1; c2[s] += 1;
            var c3 = nVec.slice(); c3[s] += 1;
            addVertex(c0, minSlack);
            addVertex(c1, minSlack);
            addVertex(c2, minSlack);
            addVertex(c3, minSlack);

            var physX = 0, physY = 0;
            for (var j = 0; j < 5; j++) {
              physX += nVec[j] * dirs[j][0];
              physY += nVec[j] * dirs[j][1];
            }
            var kind = (s - r === 1 || s - r === 4) ? 'fat' : 'thin';
            tiles.push({
              x: physX,
              y: physY,
              slack: minSlack,
              kind: kind,
              cornerKeys: [c0.join(','), c1.join(','), c2.join(','), c3.join(',')],
              corners: [
                [physX, physY],
                [physX + er[0], physY + er[1]],
                [physX + er[0] + es[0], physY + er[1] + es[1]],
                [physX + es[0], physY + es[1]]
              ]
            });
          }
        }
      }
    }
    var nearThr = 0.14;
    vertMap.forEach(function (v) {
      v.nearBoundary = v.distToBoundary < nearThr;
    });
    for (var i = 0; i < tiles.length; i++) {
      var t = tiles[i];
      var minBD = Infinity;
      for (var c = 0; c < 4; c++) {
        var cv = vertMap.get(t.cornerKeys[c]);
        if (cv && cv.distToBoundary < minBD) minBD = cv.distToBoundary;
      }
      t.minBoundaryDist = minBD;
      t.nearBoundary = minBD < nearThr;
    }
    return {
      tiles: tiles,
      vertices: Array.from(vertMap.values()),
      windows: windows
    };
  }

  function runChecks() {
    var checks = [];

    // 1. E8 root count, edge count, and isotropy S = 60 I_8
    var roots = e8Roots();
    var edges = e8Edges(roots);
    var S = secondMoment(roots, 8);
    var maxIsoErr = 0;
    for (var i = 0; i < 8; i++) {
      for (var j = 0; j < 8; j++) {
        var e = Math.abs(S[i][j] - (i === j ? 60 : 0));
        if (e > maxIsoErr) maxIsoErr = e;
      }
    }
    checks.push({
      name: 'E8 roots (240), edges (6,720), isotropy (60 I_8)',
      ok: roots.length === 240 && edges.length === 6720 && maxIsoErr < 1e-9,
      detail: roots.length + ' roots, ' + edges.length + ' edges, max|S-60I|=' + maxIsoErr.toExponential(1)
    });

    // 2. E8 Coxeter element order 30 and orthogonal eigenplanes m=1, m=7
    var C = coxeterElementFromIndices([0, 1, 2, 3, 4, 5, 6, 7]);
    var P = C;
    for (var k = 1; k < 30; k++) P = matMul8(P, C);
    var maxOrdErr = 0;
    for (var i = 0; i < 8; i++) {
      for (var j = 0; j < 8; j++) {
        var e = Math.abs(P[i * 8 + j] - (i === j ? 1 : 0));
        if (e > maxOrdErr) maxOrdErr = e;
      }
    }
    var f1 = coxeterEigenplane([0, 1, 2, 3, 4, 5, 6, 7], 30, 1);
    var f7 = coxeterEigenplane([0, 1, 2, 3, 4, 5, 6, 7], 30, 7);
    var crossDot = Math.abs(dotN(f1[0], f7[0])) + Math.abs(dotN(f1[0], f7[1])) +
                   Math.abs(dotN(f1[1], f7[0])) + Math.abs(dotN(f1[1], f7[1]));
    checks.push({
      name: 'E8 Coxeter c^30=I & orthogonal m=1,7 eigenplanes',
      ok: maxOrdErr < 1e-9 && crossDot < 1e-9,
      detail: 'c^30 err=' + maxOrdErr.toExponential(1) + ', plane dot=' + crossDot.toExponential(1)
    });

    // 3. Golay code (4096 codewords, 759 octads) & symmetric unrounded Leech checks
    var g = golayOctads();
    var leech = leechStratifiedSample();
    var allowedIp = new Set([-4, -2, -1, 0, 1, 2, 4]);
    var ipOk = true;
    var normOk = true;
    var counts = new Map();
    for (var i = 0; i < leech.vectors.length; i++) {
      var v = leech.vectors[i];
      var rounded = Math.round(v.rawIp);
      if (Math.abs(v.rawIp - rounded) > 1e-9 || !allowedIp.has(rounded)) ipOk = false;
      if (Math.abs(dotN(v.coords, v.coords) - 4) > 1e-9) normOk = false;
      counts.set(rounded, (counts.get(rounded) || 0) + 1);
    }
    var symOk = (counts.get(1) === counts.get(-1)) && (counts.get(2) === counts.get(-2)) && (counts.get(4) === counts.get(-4));
    // Verify pairwise inner products (sample across both 4^2 and 2^8 shapes) are integers never equal to +-3
    var pairOk = true;
    for (var i = 0; i < leech.vectors.length; i += 11) {
      for (var j = i + 1; j < leech.vectors.length; j += 17) {
        var pij = dotN(leech.vectors[i].coords, leech.vectors[j].coords);
        var rp = Math.round(pij);
        if (Math.abs(pij - rp) > 1e-9 || !allowedIp.has(rp)) pairOk = false;
      }
    }
    checks.push({
      name: 'Golay G_24 (759 octads) & symmetric Leech norm-4 vectors',
      ok: g.all.length === 4096 && g.octads.length === 759 && ipOk && normOk && symOk && pairOk,
      detail: g.octads.length + ' octads, ' + leech.vectors.length + ' symmetric Leech vectors (+-1:' + counts.get(1) + ', +-2:' + counts.get(2) + ')'
    });

    // 4. 5D pentagrid exact layer windows W_k: vertices inside W_k, boundary flags strictly near perimeter
    var pg = pentagridSample([0.12, 0.21, -0.33, 0.17, -0.17], 2);
    var insideOk = true;
    var nearMean = 0, nearCnt = 0, farMean = 0, farCnt = 0;
    for (var i = 0; i < pg.vertices.length; i++) {
      var pv = pg.vertices[i];
      if (pv.layer < 1 || pv.layer > 4 || pv.distToBoundary < -1e-6) insideOk = false;
      if (pv.nearBoundary) { nearMean += pv.distToBoundary; nearCnt++; }
      else { farMean += pv.distToBoundary; farCnt++; }
    }
    nearMean = nearCnt ? nearMean / nearCnt : 0;
    farMean = farCnt ? farMean / farCnt : 0;
    checks.push({
      name: 'Pentagrid exact W_k windows & boundary proximity',
      ok: insideOk && nearCnt > 0 && nearMean < farMean * 0.25,
      detail: pg.vertices.length + ' vertices inside W_1..W_4, mean edge dist near-edge=' + nearMean.toFixed(3) + ' vs interior=' + farMean.toFixed(3)
    });

    return checks;
  }

  global.HighDim = {
    PHI: PHI,
    E8_SIMPLE: E8_SIMPLE,
    e8Roots: e8Roots,
    e8Edges: e8Edges,
    secondMoment: secondMoment,
    coxeterEigenplane: coxeterEigenplane,
    stiefelGeodesic: stiefelGeodesic,
    golayOctads: golayOctads,
    leechStratifiedSample: leechStratifiedSample,
    pentagridLayerWindow: pentagridLayerWindow,
    pentagridSample: pentagridSample,
    runChecks: runChecks
  };
})(window);
