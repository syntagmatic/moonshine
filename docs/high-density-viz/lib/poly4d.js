(function (global) {
  'use strict';

  var PHI = (1 + Math.sqrt(5)) / 2;

  function norm4(v) {
    return Math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2] + v[3] * v[3]);
  }

  function unit4(v) {
    var n = norm4(v) || 1;
    return [v[0] / n, v[1] / n, v[2] / n, v[3] / n];
  }

  function dot4(a, b) {
    return a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3];
  }

  function slerp4(a, b, t) {
    var d = Math.max(-1, Math.min(1, dot4(a, b)));
    if (d > 0.99995) {
      return unit4([
        a[0] + t * (b[0] - a[0]),
        a[1] + t * (b[1] - a[1]),
        a[2] + t * (b[2] - a[2]),
        a[3] + t * (b[3] - a[3])
      ]);
    }
    var theta = Math.acos(d);
    var s = Math.sin(theta);
    var w1 = Math.sin((1 - t) * theta) / s;
    var w2 = Math.sin(t * theta) / s;
    return [
      w1 * a[0] + w2 * b[0],
      w1 * a[1] + w2 * b[1],
      w1 * a[2] + w2 * b[2],
      w1 * a[3] + w2 * b[3]
    ];
  }

  function edgesByDist2(verts, targetD2, tol) {
    var t = tol == null ? 1e-4 : tol;
    var edges = [];
    for (var i = 0; i < verts.length; i++) {
      var a = verts[i];
      for (var j = i + 1; j < verts.length; j++) {
        var b = verts[j];
        var dx = a[0] - b[0], dy = a[1] - b[1], dz = a[2] - b[2], dw = a[3] - b[3];
        var d2 = dx * dx + dy * dy + dz * dz + dw * dw;
        if (Math.abs(d2 - targetD2) < t) edges.push([i, j]);
      }
    }
    return edges;
  }

  function sixteenCell() {
    var verts = [];
    for (var i = 0; i < 4; i++) {
      for (var s = -1; s <= 1; s += 2) {
        var v = [0, 0, 0, 0];
        v[i] = s;
        verts.push(v);
      }
    }
    return { name: '16-cell', vertices: verts, edges: edgesByDist2(verts, 2) };
  }

  function tesseract() {
    var verts = [];
    for (var mask = 0; mask < 16; mask++) {
      verts.push([
        mask & 1 ? 0.5 : -0.5,
        mask & 2 ? 0.5 : -0.5,
        mask & 4 ? 0.5 : -0.5,
        mask & 8 ? 0.5 : -0.5
      ]);
    }
    return {
      name: 'Tesseract',
      vertices: verts,
      edges: edgesByDist2(verts, 1),
      cellCentroid: [0, 0, 0, 0.5],
      facetRadius: 0.5,
      dihedral: Math.PI / 2,
      schlegelDist: 1.2
    };
  }

  function cell24() {
    var verts = [];
    var s2 = 1 / Math.SQRT2;
    for (var i = 0; i < 4; i++) {
      for (var j = i + 1; j < 4; j++) {
        for (var si = -1; si <= 1; si += 2) {
          for (var sj = -1; sj <= 1; sj += 2) {
            var v = [0, 0, 0, 0];
            v[i] = si * s2;
            v[j] = sj * s2;
            verts.push(v);
          }
        }
      }
    }
    return {
      name: '24-cell',
      vertices: verts,
      edges: edgesByDist2(verts, 1),
      cellCentroid: unit4([0, 0, 0, 1]),
      facetDist: 1 / Math.SQRT2,
      dihedral: (2 * Math.PI) / 3,
      schlegelDist: 1.2
    };
  }

  function evenPermutations(arr) {
    // 12 even permutations of 4 indices
    var perms = [
      [0, 1, 2, 3], [0, 2, 3, 1], [0, 3, 1, 2],
      [1, 0, 3, 2], [1, 2, 0, 3], [1, 3, 2, 0],
      [2, 0, 1, 3], [2, 1, 3, 0], [2, 3, 0, 1],
      [3, 0, 2, 1], [3, 1, 0, 2], [3, 2, 1, 0]
    ];
    return perms.map(function (p) {
      return [arr[p[0]], arr[p[1]], arr[p[2]], arr[p[3]]];
    });
  }

  function cell600() {
    var verts = [];
    var seen = new Set();
    function pushUnique(v) {
      var key = v.map(function (c) { return Math.round(c * 1e6); }).join(',');
      if (!seen.has(key)) {
        seen.add(key);
        verts.push(v);
      }
    }
    for (var i = 0; i < 4; i++) {
      for (var s = -1; s <= 1; s += 2) {
        var v = [0, 0, 0, 0];
        v[i] = s;
        pushUnique(v);
      }
    }
    for (var m = 0; m < 16; m++) {
      pushUnique([
        m & 1 ? 0.5 : -0.5,
        m & 2 ? 0.5 : -0.5,
        m & 4 ? 0.5 : -0.5,
        m & 8 ? 0.5 : -0.5
      ]);
    }
    var a = PHI / 2, b = 0.5, c = 1 / (2 * PHI);
    for (var s0 = -1; s0 <= 1; s0 += 2) {
      for (var s1 = -1; s1 <= 1; s1 += 2) {
        for (var s2 = -1; s2 <= 1; s2 += 2) {
          var ep = evenPermutations([s0 * a, s1 * b, s2 * c, 0]);
          for (var k = 0; k < ep.length; k++) pushUnique(ep[k]);
        }
      }
    }
    // Edge length on unit S^3 is 1/phi, so d^2 = 1/phi^2 = 2 - phi
    var edges = edgesByDist2(verts, 2 - PHI, 1e-3);
    // Pole at the center of the tetrahedral cell nearest to this direction
    var near = [0.3, 0.18, 0.12, 0.92];
    var normals = tetraCellNormals(verts, edges);
    var best = normals[0];
    for (var n = 1; n < normals.length; n++) {
      if (dot4(normals[n], near) > dot4(best, near)) best = normals[n];
    }
    return {
      name: '600-cell',
      vertices: verts,
      edges: edges,
      cellCentroid: best,
      schlegelDist: 0.955
    };
  }

  // Unit outward normals of all tetrahedral cells (sets of 4 mutually adjacent vertices)
  function tetraCellNormals(verts, edges) {
    var adj = verts.map(function () { return new Set(); });
    edges.forEach(function (e) { adj[e[0]].add(e[1]); adj[e[1]].add(e[0]); });
    var out = [];
    for (var i = 0; i < verts.length; i++) {
      var ni = Array.from(adj[i]).filter(function (j) { return j > i; });
      for (var a = 0; a < ni.length; a++) {
        for (var b = a + 1; b < ni.length; b++) {
          if (!adj[ni[a]].has(ni[b])) continue;
          for (var c = b + 1; c < ni.length; c++) {
            if (!adj[ni[a]].has(ni[c]) || !adj[ni[b]].has(ni[c])) continue;
            var s = [0, 0, 0, 0];
            [i, ni[a], ni[b], ni[c]].forEach(function (v) {
              for (var k = 0; k < 4; k++) s[k] += verts[v][k];
            });
            out.push(unit4(s));
          }
        }
      }
    }
    return out;
  }

  // Unit outward cell normals of the three polytopes used in the series
  function cellNormals(poly) {
    if (poly.name === '600-cell') return tetraCellNormals(poly.vertices, poly.edges);
    var out = sixteenCell().vertices;
    if (poly.name === '24-cell') out = out.concat(tesseract().vertices);
    return out;
  }

  // Orthonormal 4x4 matrix rotating unit pole p to e4 = [0, 0, 0, 1]
  function basisForPole(pole) {
    var p = unit4(pole);
    var seeds = [
      [1, 0, 0, 0],
      [0, 1, 0, 0],
      [0, 0, 1, 0],
      [0, 0, 0, 1]
    ];
    var basis = [p];
    for (var i = 0; i < 4 && basis.length < 4; i++) {
      var cand = seeds[i].slice();
      for (var j = 0; j < basis.length; j++) {
        var d = dot4(cand, basis[j]);
        for (var k = 0; k < 4; k++) cand[k] -= d * basis[j][k];
      }
      var n = norm4(cand);
      if (n > 1e-6) {
        for (var k = 0; k < 4; k++) cand[k] /= n;
        basis.push(cand);
      }
    }
    // Return [e1, e2, e3, pole]
    return [basis[1], basis[2], basis[3], basis[0]];
  }

  // clampDist pulls far points in to that radius; pass Infinity for the exact projection
  function stereographicProject(v4, basis, clampDist) {
    var lim = clampDist == null ? 6.0 : clampDist;
    var x = dot4(v4, basis[0]);
    var y = dot4(v4, basis[1]);
    var z = dot4(v4, basis[2]);
    var w = dot4(v4, basis[3]);
    var den = 1 - w;
    var floor = lim === Infinity ? 1e-9 : 0.04;
    if (den < floor) den = floor;
    var px = x / den, py = y / den, pz = z / den;
    var r = Math.sqrt(px * px + py * py + pz * pz);
    if (r > lim) {
      var s = lim / r;
      px *= s; py *= s; pz *= s;
    }
    return [px, py, pz, w];
  }

  function stereographicArcSamples(vA, vB, basis, tol, maxDepth, clampDist) {
    var t = tol == null ? 0.025 : tol;
    var md = maxDepth == null ? 5 : maxDepth;
    var pA = stereographicProject(vA, basis, clampDist);
    var pB = stereographicProject(vB, basis, clampDist);
    var out = [pA];
    function subdivide(a, b, pa, pb, depth) {
      if (depth >= md) { out.push(pb); return; }
      var mid4 = slerp4(a, b, 0.5);
      var pm = stereographicProject(mid4, basis, clampDist);
      var mx = 0.5 * (pa[0] + pb[0]);
      var my = 0.5 * (pa[1] + pb[1]);
      var mz = 0.5 * (pa[2] + pb[2]);
      var err = Math.hypot(pm[0] - mx, pm[1] - my, pm[2] - mz);
      if (err > t) {
        subdivide(a, mid4, pa, pm, depth + 1);
        subdivide(mid4, b, pm, pb, depth + 1);
      } else {
        out.push(pm);
        out.push(pb);
      }
    }
    subdivide(vA, vB, pA, pB, 0);
    return out;
  }

  // Central projection from a camera on the pole axis at distance camDist from the center.
  // It is a Schlegel diagram only when the pole is a cell center and the camera lies beyond
  // that one cell: use poly.cellCentroid with poly.schlegelDist (unit-radius vertices).
  function schlegelProject(v4, basis, camDist) {
    var x = dot4(v4, basis[0]);
    var y = dot4(v4, basis[1]);
    var z = dot4(v4, basis[2]);
    var w = dot4(v4, basis[3]);
    var d = camDist;
    var denom = Math.max(1e-6, d - w);
    var s = d / denom;
    return [x * s, y * s, z * s, w];
  }

  function quatMul(a, b) {
    return [
      a[0] * b[0] - a[1] * b[1] - a[2] * b[2] - a[3] * b[3],
      a[0] * b[1] + a[1] * b[0] + a[2] * b[3] - a[3] * b[2],
      a[0] * b[2] - a[1] * b[3] + a[2] * b[0] + a[3] * b[1],
      a[0] * b[3] + a[1] * b[2] - a[2] * b[1] + a[3] * b[0]
    ];
  }

  function quatConj(q) {
    return [q[0], -q[1], -q[2], -q[3]];
  }

  function quatFromAxisAngle(axis, angle) {
    var n = Math.hypot(axis[0], axis[1], axis[2]) || 1;
    var h = angle / 2;
    var s = Math.sin(h) / n;
    return [Math.cos(h), axis[0] * s, axis[1] * s, axis[2] * s];
  }

  function rotateSpin4(v4, qL, qR) {
    return quatMul(quatMul(qL, v4), quatConj(qR));
  }

  // Half-angles come from the signed scalar parts, so alphaL and alphaR run over [0, 2 pi]:
  // q and -q act differently unless both sides flip together. theta1 is folded into [0, pi].
  function spin4PlaneAngles(qL, qR) {
    var aL = 2 * Math.acos(Math.max(-1, Math.min(1, qL[0])));
    var aR = 2 * Math.acos(Math.max(-1, Math.min(1, qR[0])));
    var half = (aL + aR) / 2;
    var folded = half > Math.PI;
    return {
      alphaL: aL,
      alphaR: aR,
      theta1: folded ? 2 * Math.PI - half : half,
      theta2: Math.abs(aL - aR) / 2,
      folded: folded
    };
  }

  var G_AXIS = (function () {
    var ax = 0.5, ay = 1 / (2 * PHI), az = 0;
    var n = Math.hypot(ax, ay, az);
    return [ax / n, ay / n, az / n];
  })();

  function hopfMap(v4) {
    var w = v4[0], x = v4[1], y = v4[2], z = v4[3];
    return [
      2 * (w * y + x * z),
      2 * (w * z - x * y),
      w * w + x * x - y * y - z * z
    ];
  }

  // Conjugate an arbitrary unit imaginary quaternion axis u by v: v * [0, u] * v_conj.
  // Right-cosets v <g> with g along axis u map identically to one point on S^2.
  function hopfMapAxis(v4, unitAxis) {
    var u = unitAxis || G_AXIS;
    var res = quatMul(quatMul(v4, [0, u[0], u[1], u[2]]), quatConj(v4));
    return [res[1], res[2], res[3]];
  }

  // Exact 12 disjoint rings of 10 vertices on the 600-cell via cosets of a C_10 subgroup of 2I.
  // g = (phi/2, 1/2, 1/(2*phi), 0) has real part phi/2 = cos(pi/5), so g has order 10 (g^5 = -1).
  function cell600HopfRings() {
    var c = cell600();
    var verts = c.vertices;
    var g = [PHI / 2, 0.5, 1 / (2 * PHI), 0];
    var keyMap = new Map();
    for (var i = 0; i < verts.length; i++) {
      var k = verts[i].map(function (x) { return Math.round(x * 1e4); }).join(',');
      keyMap.set(k, i);
    }
    var visited = new Uint8Array(verts.length);
    var rings = [];
    for (var i = 0; i < verts.length; i++) {
      if (visited[i]) continue;
      var ring = [];
      var cur = verts[i];
      for (var step = 0; step < 10; step++) {
        var k = cur.map(function (x) { return Math.round(x * 1e4); }).join(',');
        var idx = keyMap.get(k);
        if (idx === undefined) break;
        visited[idx] = 1;
        ring.push(idx);
        cur = quatMul(cur, g);
      }
      var base = hopfMapAxis(verts[ring[0]], G_AXIS);
      rings.push({ id: rings.length, vertices: ring, base: base });
    }
    return { polytope: c, rings: rings };
  }

  function slicePolytope4D(vertices, edges, wVal) {
    var sliceVerts = [];
    function addUnique(pt) {
      for (var u = 0; u < sliceVerts.length; u++) {
        var sv = sliceVerts[u];
        if (Math.hypot(sv[0] - pt[0], sv[1] - pt[1], sv[2] - pt[2]) < 1e-4) return u;
      }
      sliceVerts.push(pt);
      return sliceVerts.length - 1;
    }

    // Enumerate triangular 2-faces (mutually adjacent triples in edges)
    var adj = [];
    for (var i = 0; i < vertices.length; i++) adj.push(new Set());
    for (var e = 0; e < edges.length; e++) {
      adj[edges[e][0]].add(edges[e][1]);
      adj[edges[e][1]].add(edges[e][0]);
    }
    var faces = [];
    for (var i = 0; i < vertices.length; i++) {
      for (var j = i + 1; j < vertices.length; j++) {
        if (!adj[i].has(j)) continue;
        for (var k = j + 1; k < vertices.length; k++) {
          if (adj[i].has(k) && adj[j].has(k)) faces.push([i, j, k]);
        }
      }
    }

    var sliceEdges = [];
    var edgeSet = new Set();
    function addEdge(a, b) {
      if (a === b) return;
      var lo = a < b ? a : b;
      var hi = a < b ? b : a;
      var key = lo + ',' + hi;
      if (!edgeSet.has(key)) {
        edgeSet.add(key);
        sliceEdges.push([lo, hi]);
      }
    }

    if (faces.length > 0) {
      // Exact 2-face slicing: each triangular 2-face cut by w = wVal yields a slice segment
      for (var f = 0; f < faces.length; f++) {
        var tri = faces[f];
        var v = [vertices[tri[0]], vertices[tri[1]], vertices[tri[2]]];
        var d = [v[0][3] - wVal, v[1][3] - wVal, v[2][3] - wVal];
        var hits = [];
        for (var a = 0; a < 3; a++) {
          if (Math.abs(d[a]) < 1e-5) hits.push(addUnique([v[a][0], v[a][1], v[a][2]]));
        }
        for (var a = 0; a < 3; a++) {
          var b = (a + 1) % 3;
          if ((d[a] < -1e-5 && d[b] > 1e-5) || (d[a] > 1e-5 && d[b] < -1e-5)) {
            var t = (wVal - v[a][3]) / (v[b][3] - v[a][3]);
            hits.push(addUnique([
              v[a][0] + t * (v[b][0] - v[a][0]),
              v[a][1] + t * (v[b][1] - v[a][1]),
              v[a][2] + t * (v[b][2] - v[a][2])
            ]));
          }
        }
        var uniq = [];
        for (var h = 0; h < hits.length; h++) {
          if (uniq.indexOf(hits[h]) < 0) uniq.push(hits[h]);
        }
        if (uniq.length === 2) {
          addEdge(uniq[0], uniq[1]);
        } else if (uniq.length === 3) {
          addEdge(uniq[0], uniq[1]);
          addEdge(uniq[1], uniq[2]);
          addEdge(uniq[2], uniq[0]);
        }
      }
      return { vertices: sliceVerts, edges: sliceEdges };
    }

    // Fallback for non-triangulated inputs
    for (var i = 0; i < vertices.length; i++) {
      if (Math.abs(vertices[i][3] - wVal) < 1e-4) {
        addUnique([vertices[i][0], vertices[i][1], vertices[i][2]]);
      }
    }
    for (var e = 0; e < edges.length; e++) {
      var i = edges[e][0], j = edges[e][1];
      var a = vertices[i], b = vertices[j];
      var da = a[3] - wVal, db = b[3] - wVal;
      if ((da < -1e-6 && db < -1e-6) || (da > 1e-6 && db > 1e-6)) continue;
      if (Math.abs(da - db) < 1e-9) continue;
      var t = (wVal - a[3]) / (b[3] - a[3]);
      if (t >= -1e-5 && t <= 1 + 1e-5) {
        var tc = Math.max(0, Math.min(1, t));
        addUnique([
          a[0] + tc * (b[0] - a[0]),
          a[1] + tc * (b[1] - a[1]),
          a[2] + tc * (b[2] - a[2])
        ]);
      }
    }
    if (sliceVerts.length >= 2) {
      var minD2 = Infinity;
      var pairD2 = [];
      for (var i = 0; i < sliceVerts.length; i++) {
        for (var j = i + 1; j < sliceVerts.length; j++) {
          var dx = sliceVerts[i][0] - sliceVerts[j][0];
          var dy = sliceVerts[i][1] - sliceVerts[j][1];
          var dz = sliceVerts[i][2] - sliceVerts[j][2];
          var d2 = dx * dx + dy * dy + dz * dz;
          if (d2 > 1e-6) {
            if (d2 < minD2) minD2 = d2;
            pairD2.push([i, j, d2]);
          }
        }
      }
      for (var k = 0; k < pairD2.length; k++) {
        if (pairD2[k][2] <= minD2 * 1.15) sliceEdges.push([pairD2[k][0], pairD2[k][1]]);
      }
    }
    return { vertices: sliceVerts, edges: sliceEdges };
  }

  function runChecks() {
    var checks = [];

    var t = tesseract();
    var c24 = cell24();
    var c600 = cell600();
    checks.push({
      name: '4D polytope vertex/edge counts',
      ok: t.vertices.length === 16 && t.edges.length === 32 &&
          c24.vertices.length === 24 && c24.edges.length === 96 &&
          c600.vertices.length === 120 && c600.edges.length === 720,
      detail: 'Tesseract ' + t.vertices.length + '/' + t.edges.length +
              ', 24-cell ' + c24.vertices.length + '/' + c24.edges.length +
              ', 600-cell ' + c600.vertices.length + '/' + c600.edges.length
    });

    // Spin(4) preserves unit S^3 norm and eigenplane angles match exact SO(4) matrix trace
    function actualSO4Angles(lQ, rQ) {
      var cols = [[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1]].map(function (e) {
        return rotateSpin4(e, lQ, rQ);
      });
      var tr1 = cols[0][0] + cols[1][1] + cols[2][2] + cols[3][3];
      var tr2 = 0;
      for (var r = 0; r < 4; r++) for (var c = 0; c < 4; c++) tr2 += cols[c][r] * cols[r][c];
      var S = tr1 / 2;
      var Q = (tr2 / 2 + 2) / 2;
      var P = (S * S - Q) / 2;
      var disc = Math.max(0, S * S - 4 * P);
      var t1 = Math.acos(Math.max(-1, Math.min(1, (S - Math.sqrt(disc)) / 2)));
      var t2 = Math.acos(Math.max(-1, Math.min(1, (S + Math.sqrt(disc)) / 2)));
      return t1 >= t2 ? [t1, t2] : [t2, t1];
    }
    var qL = quatFromAxisAngle([1, 2, -1], 0.8);
    var qR = quatFromAxisAngle([0, 1, 2], -0.5);
    var rotV = rotateSpin4(c24.vertices[0], qL, qR);
    var angRigid = spin4PlaneAngles(qL, quatFromAxisAngle([1, 2, -1], 0.8));
    var qIso = quatFromAxisAngle([0.4, 0.9, 0.2], 0.55);
    var angIso = spin4PlaneAngles(qIso, [1, 0, 0, 0]);
    var actIso = actualSO4Angles(qIso, [1, 0, 0, 0]);
    var qDblL = quatFromAxisAngle([0, 1, 0], 0.95);
    var qDblR = quatFromAxisAngle([0, 1, 0], -0.45);
    var angDbl = spin4PlaneAngles(qDblL, qDblR);
    var actDbl = actualSO4Angles(qDblL, qDblR);
    var spinTraceOk = Math.abs(angRigid.theta1 - 0.8) < 1e-9 && Math.abs(angRigid.theta2) < 1e-12 &&
      Math.abs(angIso.theta1 - actIso[0]) < 1e-9 && Math.abs(angIso.theta2 - actIso[1]) < 1e-9 &&
      Math.abs(angDbl.theta1 - actDbl[0]) < 1e-9 && Math.abs(angDbl.theta2 - actDbl[1]) < 1e-9;
    checks.push({
      name: 'Spin(4) isometry & SO(4) trace angle check',
      ok: Math.abs(norm4(rotV) - 1) < 1e-12 && spinTraceOk,
      detail: '|v|=' + norm4(rotV).toFixed(6) + ', rigid=(' + (angRigid.theta1 * 180 / Math.PI).toFixed(1) + ', ' + (angRigid.theta2 * 180 / Math.PI).toFixed(1) + '), dbl err=' + Math.max(Math.abs(angDbl.theta1 - actDbl[0]), Math.abs(angDbl.theta2 - actDbl[1])).toExponential(1)
    });

    // Same comparison over scalar parts of both signs, which trackball drags and Play reach
    var signErr = 0, signCases = 0, negCases = 0;
    for (var ia = 0; ia <= 12; ia++) {
      for (var ib = 0; ib <= 12; ib++) {
        var ql = quatFromAxisAngle([1, 2, -1], (ia / 12) * 2 * Math.PI);
        var qr = quatFromAxisAngle([0.2, -0.7, 0.6], (ib / 12) * 2 * Math.PI);
        var got = spin4PlaneAngles(ql, qr);
        var want = actualSO4Angles(ql, qr);
        // Compare cosines: acos is ill-conditioned at 0 and pi
        signErr = Math.max(signErr,
          Math.abs(Math.cos(got.theta1) - Math.cos(want[0])),
          Math.abs(Math.cos(got.theta2) - Math.cos(want[1])));
        signCases++;
        if (ql[0] < 0 || qr[0] < 0) negCases++;
      }
    }
    var past = spin4PlaneAngles(quatFromAxisAngle([0, 1, 0], 4.0), [1, 0, 0, 0]);
    checks.push({
      name: 'Spin(4) plane angles with negative scalar parts',
      ok: signErr < 1e-6 && negCases > 0 && Math.abs(past.theta1 - 2) < 1e-9 && Math.abs(past.theta2 - 2) < 1e-9,
      detail: signCases + ' pairs, ' + negCases + ' with a negative scalar part, max cos err=' + signErr.toExponential(1) +
              ', alpha_L=4 rad: ' + (past.theta1 * 180 / Math.PI).toFixed(1) + ' deg'
    });

    // Schlegel cameras: beyond exactly one cell of each polytope, the one at the pole
    var beyond = [t, c24, c600].map(function (poly) {
      var normals = cellNormals(poly);
      var vs = poly.vertices.map(unit4);
      var pole = unit4(poly.cellCentroid);
      var h = Math.max.apply(null, vs.map(function (v) { return dot4(v, normals[0]); }));
      var hPole = Math.max.apply(null, vs.map(function (v) { return dot4(v, pole); }));
      var out = normals.filter(function (nv) { return poly.schlegelDist * dot4(nv, pole) > h + 1e-9; });
      return { cells: normals.length, beyond: out.length, atPole: out.length === 1 && dot4(out[0], pole) > 1 - 1e-9, dh: Math.abs(h - hPole) };
    });
    checks.push({
      name: 'Schlegel cameras see past exactly one cell',
      ok: beyond[0].cells === 8 && beyond[1].cells === 24 && beyond[2].cells === 600 &&
          beyond.every(function (b) { return b.atPole && b.dh < 1e-9; }),
      detail: beyond.map(function (b) { return b.beyond + ' of ' + b.cells; }).join(', ')
    });

    // 600-cell Hopf 12x10 decomposition: generator-aligned S^2 projection forms an icosahedron
    var hr = cell600HopfRings();
    var allCovered = new Set();
    var ringSizesOk = hr.rings.length === 12;
    var maxRingSpread = 0;
    for (var i = 0; i < hr.rings.length; i++) {
      var rg = hr.rings[i];
      if (rg.vertices.length !== 10) ringSizesOk = false;
      for (var j = 0; j < rg.vertices.length; j++) {
        allCovered.add(rg.vertices[j]);
        var bp = hopfMapAxis(hr.polytope.vertices[rg.vertices[j]], G_AXIS);
        var ch = Math.hypot(bp[0] - rg.base[0], bp[1] - rg.base[1], bp[2] - rg.base[2]);
        if (ch > maxRingSpread) maxRingSpread = ch;
      }
    }
    // Check icosahedral angles among the 12 base points (dot products in {-1, -1/sqrt(5), +1/sqrt(5)})
    var icoTarget = 1 / Math.sqrt(5);
    var icoOk = true;
    for (var i = 0; i < hr.rings.length; i++) {
      for (var j = i + 1; j < hr.rings.length; j++) {
        var b1 = hr.rings[i].base, b2 = hr.rings[j].base;
        var bd = b1[0] * b2[0] + b1[1] * b2[1] + b1[2] * b2[2];
        var okDot = Math.abs(bd + 1) < 1e-9 || Math.abs(bd - icoTarget) < 1e-9 || Math.abs(bd + icoTarget) < 1e-9;
        if (!okDot) icoOk = false;
      }
    }
    checks.push({
      name: '600-cell 12x10 Hopf rings & icosahedral S^2 bases',
      ok: ringSizesOk && allCovered.size === 120 && maxRingSpread < 1e-9 && icoOk,
      detail: '12 rings, max base spread=' + maxRingSpread.toExponential(1) + ', icosahedral=' + icoOk
    });

    // 24-cell slices: w=0 -> cuboctahedron (12v, 24e); w=1/sqrt(2) -> octahedron (6v, 12e);
    // intermediate w=0.15, 0.35, 0.50 -> 24v, 36e (every vertex degree 3)
    var slice0 = slicePolytope4D(c24.vertices, c24.edges, 0);
    var sliceOct = slicePolytope4D(c24.vertices, c24.edges, Math.SQRT1_2);
    var slice15 = slicePolytope4D(c24.vertices, c24.edges, 0.15);
    var slice35 = slicePolytope4D(c24.vertices, c24.edges, 0.35);
    var slice50 = slicePolytope4D(c24.vertices, c24.edges, 0.50);
    function isDeg3(sl) {
      var deg = new Array(sl.vertices.length).fill(0);
      for (var k = 0; k < sl.edges.length; k++) { deg[sl.edges[k][0]]++; deg[sl.edges[k][1]]++; }
      for (var k = 0; k < deg.length; k++) if (deg[k] !== 3) return false;
      return true;
    }
    checks.push({
      name: '24-cell hyperplane slices (octahedron / 24v-36e / cuboctahedron)',
      ok: slice0.vertices.length === 12 && slice0.edges.length === 24 &&
          sliceOct.vertices.length === 6 && sliceOct.edges.length === 12 &&
          slice15.vertices.length === 24 && slice15.edges.length === 36 && isDeg3(slice15) &&
          slice35.vertices.length === 24 && slice35.edges.length === 36 && isDeg3(slice35) &&
          slice50.vertices.length === 24 && slice50.edges.length === 36 && isDeg3(slice50),
      detail: 'w=0: ' + slice0.vertices.length + 'v/' + slice0.edges.length + 'e, w=1/sqrt(2): ' +
              sliceOct.vertices.length + 'v/' + sliceOct.edges.length + 'e, w=0.15/0.35/0.50: 24v/' +
              slice15.edges.length + '/' + slice35.edges.length + '/' + slice50.edges.length + 'e'
    });

    return checks;
  }

  function collisions3D(pts3d, tol) {
    var thr = tol == null ? 1e-3 : tol;
    var count = 0;
    for (var i = 0; i < pts3d.length; i++) {
      for (var j = i + 1; j < pts3d.length; j++) {
        var d = Math.hypot(pts3d[i][0] - pts3d[j][0], pts3d[i][1] - pts3d[j][1], pts3d[i][2] - pts3d[j][2]);
        if (d < thr) count++;
      }
    }
    return count;
  }

  global.Poly4D = {
    PHI: PHI,
    G_AXIS: G_AXIS,
    norm4: norm4,
    unit4: unit4,
    dot4: dot4,
    slerp4: slerp4,
    sixteenCell: sixteenCell,
    tesseract: tesseract,
    cell24: cell24,
    cell600: cell600,
    basisForPole: basisForPole,
    stereographicProject: stereographicProject,
    stereographicArcSamples: stereographicArcSamples,
    schlegelProject: schlegelProject,
    cellNormals: cellNormals,
    quatMul: quatMul,
    quatConj: quatConj,
    quatFromAxisAngle: quatFromAxisAngle,
    rotateSpin4: rotateSpin4,
    spin4PlaneAngles: spin4PlaneAngles,
    hopfMap: hopfMap,
    hopfMapAxis: hopfMapAxis,
    cell600HopfRings: cell600HopfRings,
    slicePolytope4D: slicePolytope4D,
    collisions3D: collisions3D,
    runChecks: runChecks
  };
})(window);
