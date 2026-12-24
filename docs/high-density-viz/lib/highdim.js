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

  // Exact 2-plane Grassmann geodesic from frameA to frameB via signed 2x2 SVD of A B^T,
  // turning each principal pair at constant angular rate plus shortest in-plane spin.
  function grassmannGeodesic(frameA, frameB, t) {
    var d = frameA[0].length;
    var A0 = frameA[0], A1 = frameA[1], B0 = frameB[0], B1 = frameB[1];
    var sv = svd2(dotN(A0, B0), dotN(A0, B1), dotN(A1, B0), dotN(A1, B1));
    var cp = Math.cos(sv.phi), sp = Math.sin(sv.phi);
    var ct = Math.cos(sv.theta), st = Math.sin(sv.theta);
    var Ap = [new Array(d), new Array(d)], Bp = [new Array(d), new Array(d)];
    for (var k = 0; k < d; k++) {
      Ap[0][k] = cp * A0[k] + sp * A1[k];
      Ap[1][k] = -sp * A0[k] + cp * A1[k];
      Bp[0][k] = ct * B0[k] - st * B1[k];
      Bp[1][k] = st * B0[k] + ct * B1[k];
    }
    var q = [null, null];
    for (var i = 0; i < 2; i++) {
      var sig = Math.max(-1, Math.min(1, dotN(Ap[i], Bp[i])));
      var w = new Array(d);
      for (var k2 = 0; k2 < d; k2++) w[k2] = Bp[i][k2] - sig * Ap[i][k2];
      var n = Math.sqrt(dotN(w, w));
      if (n > 1e-9) {
        var ang = Math.acos(sig);
        var ca = Math.cos(t * ang), sa = Math.sin(t * ang);
        var res = new Array(d);
        for (var k3 = 0; k3 < d; k3++) res[k3] = ca * Ap[i][k3] + sa * (w[k3] / n);
        q[i] = res;
      } else if (sig < -0.999) {
        // 180-degree opposite principal vector: pick any unit direction orthogonal to Ap[0], Ap[1]
        var orth = new Array(d).fill(0);
        for (var c = 0; c < d; c++) {
          var cand = new Array(d).fill(0);
          cand[c] = 1;
          var d0 = dotN(cand, Ap[0]), d1 = dotN(cand, Ap[1]);
          for (var p = 0; p < d; p++) cand[p] -= d0 * Ap[0][p] + d1 * Ap[1][p];
          var cn = Math.sqrt(dotN(cand, cand));
          if (cn > 1e-6) {
            for (var p = 0; p < d; p++) orth[p] = cand[p] / cn;
            break;
          }
        }
        var ca2 = Math.cos(t * Math.PI), sa2 = Math.sin(t * Math.PI);
        var res2 = new Array(d);
        for (var k4 = 0; k4 < d; k4++) res2[k4] = ca2 * Ap[i][k4] + sa2 * orth[k4];
        q[i] = res2;
      } else {
        q[i] = Ap[i].slice();
      }
    }
    var twist = wrapAngle(sv.theta + sv.phi);
    var alpha = -sv.phi + t * twist;
    var ca3 = Math.cos(alpha), sa3 = Math.sin(alpha);
    var u = new Array(d), v = new Array(d);
    for (var m = 0; m < d; m++) {
      u[m] = ca3 * q[0][m] + sa3 * q[1][m];
      v[m] = -sa3 * q[0][m] + ca3 * q[1][m];
    }
    return [u, v];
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
      var nearLayers = [];
      for (var c = 0; c < 4; c++) {
        var cv = vertMap.get(t.cornerKeys[c]);
        if (cv) {
          if (cv.distToBoundary < minBD) minBD = cv.distToBoundary;
          if (cv.nearBoundary && nearLayers.indexOf(cv.layer) < 0) nearLayers.push(cv.layer);
        }
      }
      t.minBoundaryDist = minBD;
      t.nearBoundary = minBD < nearThr;
      t.nearLayers = nearLayers;
    }
    return {
      tiles: tiles,
      vertices: Array.from(vertMap.values()),
      windows: windows
    };
  }

  // Offsets of the five grids for a phason shift g0 (article 04, Figure 3). They must sum to 0
  // at every g0: only then are the tilings Penrose tilings with windows W_1 to W_4.
  function pentagridOffsets(g0) {
    return [g0, 0.21, -0.33, 0.17, -0.05 - g0];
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

    // 4b. The same on the page's own offsets, at every step of its phason slider (-0.6 to 0.6)
    var sweepOut = 0, sweepN = 0, maxSum = 0;
    for (var gi = -30; gi <= 30; gi++) {
      var offs = pentagridOffsets(gi * 0.02);
      maxSum = Math.max(maxSum, Math.abs(offs.reduce(function (s, x) { return s + x; }, 0)));
      pentagridSample(offs, 2).vertices.forEach(function (v) {
        sweepN++;
        if (v.layer < 1 || v.layer > 4 || v.distToBoundary < -1e-6) sweepOut++;
      });
    }
    checks.push({
      name: 'Pentagrid windows hold on the page offsets across the slider',
      ok: maxSum < 1e-12 && sweepOut === 0,
      detail: '61 slider steps, ' + sweepN + ' vertices, ' + sweepOut + ' outside, max |sum of offsets|=' + maxSum.toExponential(1)
    });

    // 5. Grassmann geodesic halves both principal angles at midpoint and hits endpoints
    var e6f = coxeterEigenplane([2, 3, 4, 5, 6, 7], 12, 1);
    var g0 = grassmannGeodesic(f1, e6f, 0);
    var gHalf = grassmannGeodesic(f1, e6f, 0.5);
    var g1 = grassmannGeodesic(f1, e6f, 1);
    function pAngles(A, B) {
      var sv = svd2(dotN(A[0], B[0]), dotN(A[0], B[1]), dotN(A[1], B[0]), dotN(A[1], B[1]));
      var a = Math.acos(Math.min(1, Math.abs(sv.s1)));
      var b = Math.acos(Math.min(1, Math.abs(sv.s2)));
      return a <= b ? [a, b] : [b, a];
    }
    var fullAng = pAngles(f1, e6f);
    var halfA = pAngles(f1, gHalf);
    var halfB = pAngles(gHalf, e6f);
    var endErr = Math.max(
      Math.hypot.apply(Math, g0[0].map(function (v, idx) { return v - f1[0][idx]; })),
      Math.hypot.apply(Math, g1[0].map(function (v, idx) { return v - e6f[0][idx]; })),
      Math.hypot.apply(Math, g1[1].map(function (v, idx) { return v - e6f[1][idx]; }))
    );
    var midOrth = Math.max(Math.abs(dotN(gHalf[0], gHalf[0]) - 1), Math.abs(dotN(gHalf[0], gHalf[1])));
    var midAngErr = Math.max(
      Math.abs(halfA[0] - fullAng[0] / 2), Math.abs(halfA[1] - fullAng[1] / 2),
      Math.abs(halfB[0] - fullAng[0] / 2), Math.abs(halfB[1] - fullAng[1] / 2)
    );
    checks.push({
      name: 'Grassmann geodesic halves principal angles at midpoint',
      ok: endErr < 1e-12 && midOrth < 1e-12 && midAngErr < 1e-9,
      detail: 'endErr=' + endErr.toExponential(1) + ', midAngErr=' + midAngErr.toExponential(1)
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
    grassmannGeodesic: grassmannGeodesic,
    golayOctads: golayOctads,
    leechStratifiedSample: leechStratifiedSample,
    pentagridLayerWindow: pentagridLayerWindow,
    pentagridSample: pentagridSample,
    pentagridOffsets: pentagridOffsets,
    runChecks: runChecks
  };
})(window);
