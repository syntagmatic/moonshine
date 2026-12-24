// 02-windows.js: vertex neighborhoods of pentagrid tilings and the pieces of
// internal space they come from, for article 02. Pure math, no DOM. Uses the
// global QC (qc.js); a global QC02 in the browser and module.exports in node.
//
//   classify     every vertex with a full ring of tiles, keyed by the tile
//                angles around it (canonical under rotation and reflection)
//   slice        the projected unit 5-cube cut at index level t (any real t)
//   windowsFor   the windows for each index when the shifts sum to c
//   typeAreas    exact area of internal space giving each neighborhood: each
//                window cut by the translated windows of its neighbors
//   findCopy     nearest vertex whose patch of radius r (the vertices within
//                r, as exact offsets in Z^5) equals a given patch

(function (root) {
  'use strict';

  var Q = root.QC;
  var PHI = Q.PHI;

  function sum(a) { var s = 0; for (var i = 0; i < a.length; i++) s += a[i]; return s; }

  // Lexicographically least string of the cyclic angle sequence over its
  // rotations and reversals, so a neighborhood and its mirror image share a key.
  function canon(seq) {
    var best = null;
    for (var r = 0; r < seq.length; r++) {
      for (var rev = 0; rev < 2; rev++) {
        var arr = seq.slice(r).concat(seq.slice(0, r));
        if (rev) arr.reverse();
        var s = arr.join('-');
        if (best === null || s < best) best = s;
      }
    }
    return best;
  }

  // Vertices with a full ring of tiles (angles summing to 360) within SHOW of
  // the origin. Each gets K, p, q (internal image), index, star (the tiles
  // meeting there, with the tile's angle and direction) and type.
  function classify(tiles, SHOW) {
    var byK = {};
    tiles.forEach(function (t) {
      var ang = t.thick ? [72, 108, 72, 108] : [144, 36, 144, 36];
      t.K.forEach(function (K, i) {
        var k = K.join(',');
        var v = byK[k] || (byK[k] = { K: K, p: t.pts[i], q: Q.internal(K), index: sum(K), star: [] });
        var m = [(t.pts[(i + 1) % 4][0] + t.pts[(i + 3) % 4][0]) / 2 - t.pts[i][0],
          (t.pts[(i + 1) % 4][1] + t.pts[(i + 3) % 4][1]) / 2 - t.pts[i][1]];
        v.star.push({ a: ang[i], dir: Math.atan2(m[1], m[0]), tile: t });
      });
    });
    var verts = [];
    Object.keys(byK).forEach(function (k) {
      var v = byK[k];
      if (sum(v.star.map(function (x) { return x.a; })) !== 360) return;
      if (Math.hypot(v.p[0], v.p[1]) > SHOW) return;
      v.type = canon(v.star.slice().sort(function (a, b) { return a.dir - b.dir; }).map(function (x) { return x.a; }));
      verts.push(v);
    });
    return verts;
  }

  // ---------------------------------------------------------------- windows
  // Cube vertices cut by the hyperplane sum = t: points on cube edges with
  // floor(t) ones, one coordinate frac(t), the rest zero. Their internal
  // images have the slice as convex hull (empty outside 0 < t < 5).
  function slice(t) {
    if (t <= 1e-12 || t >= 5 - 1e-12) return [];
    var n = Math.floor(t), f = t - n, pts = [];
    for (var m = 0; m < 32; m++) {
      var c = 0, bits = [];
      for (var j = 0; j < 5; j++) { bits.push((m >> j) & 1); c += bits[j]; }
      if (f < 1e-12) { if (c === n) pts.push(Q.internal(bits)); continue; }
      if (c !== n) continue;
      for (var z = 0; z < 5; z++) {
        if (bits[z]) continue;
        var b = bits.slice(); b[z] = f; pts.push(Q.internal(b));
      }
    }
    return Q.hull(pts);
  }

  // Shifts with sum c: base (sum zero) plus c/5 on each line family. That adds
  // nothing to the physical or the two internal coordinates, only to the third.
  function shiftsWithSum(base, c) { return base.map(function (g) { return g + c / 5; }); }

  // Window for index k: the slice at level k - sum(gamma), moved by internal(gamma).
  function windowsFor(gamma) {
    var c = sum(gamma), g = Q.internal(gamma), out = {};
    for (var k = Math.floor(c) - 1; k <= Math.ceil(c) + 6; k++) {
      var w = slice(k - c);
      if (w.length >= 3) out[k] = w.map(function (p) { return [p[0] + g[0], p[1] + g[1]]; });
    }
    return out;
  }

  function area(poly) {
    var a = 0;
    for (var i = 0; i < poly.length; i++) {
      var p = poly[i], q = poly[(i + 1) % poly.length];
      a += p[0] * q[1] - q[0] * p[1];
    }
    return a / 2;
  }
  function centroid(poly) {
    var x = 0, y = 0;
    poly.forEach(function (p) { x += p[0]; y += p[1]; });
    return [x / poly.length, y / poly.length];
  }
  // Part of a convex polygon on the side of line a->b where side * cross >= 0.
  function clip(poly, a, b, side) {
    var out = [];
    function f(p) { return side * ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])); }
    for (var i = 0; i < poly.length; i++) {
      var p = poly[i], q = poly[(i + 1) % poly.length], fp = f(p), fq = f(q);
      if (fp >= 0) out.push(p);
      if ((fp > 0 && fq < 0) || (fp < 0 && fq > 0)) {
        var t = fp / (fp - fq);
        out.push([p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])]);
      }
    }
    return out;
  }

  // Signed edges at a vertex of index k with internal image q: +e_j when
  // q + e'_j lies in window k+1, -e_j when q - e'_j lies in window k-1.
  // (In every pentagrid tiling checked, two vertices whose K differ by a unit
  // vector are joined by an edge, so this is the vertex's edge star.)
  function edgeStar(q, k, wins) {
    var out = [], EI = Q.EI;
    for (var j = 0; j < 5; j++) {
      if (wins[k + 1] && Q.pointInPolygon([q[0] + EI[j][0], q[1] + EI[j][1]], wins[k + 1], -1e-9)) out.push(72 * j);
      if (wins[k - 1] && Q.pointInPolygon([q[0] - EI[j][0], q[1] - EI[j][1]], wins[k - 1], -1e-9)) out.push(72 * j + 180);
    }
    return out;
  }
  function starType(dirs) {
    var d = dirs.map(function (x) { return x % 360; }).sort(function (a, b) { return a - b; });
    var gaps = d.map(function (x, i) { return i + 1 < d.length ? d[i + 1] - x : d[0] + 360 - x; });
    return canon(gaps);
  }

  // Cut window k by every edge line of the neighbor windows moved by -/+ e'_j;
  // each resulting convex cell gives one neighborhood. Returns
  // { cells: [{k, poly, area, type}], areas: {type: area}, total }.
  function typeAreas(gamma) {
    var wins = windowsFor(gamma), cells = [], areas = {}, total = 0, EI = Q.EI;
    Object.keys(wins).forEach(function (ks) {
      var k = +ks, pieces = [wins[k]], lines = [];
      for (var j = 0; j < 5; j++) {
        [[k + 1, -1], [k - 1, 1]].forEach(function (nb) {
          var w = wins[nb[0]]; if (!w) return;
          var dx = nb[1] * EI[j][0], dy = nb[1] * EI[j][1];
          for (var i = 0; i < w.length; i++) {
            var a = w[i], b = w[(i + 1) % w.length];
            lines.push([[a[0] + dx, a[1] + dy], [b[0] + dx, b[1] + dy]]);
          }
        });
      }
      lines.forEach(function (ln) {
        var next = [];
        pieces.forEach(function (pc) {
          [1, -1].forEach(function (side) {
            var h = clip(pc, ln[0], ln[1], side);
            if (h.length >= 3 && Math.abs(area(h)) > 1e-13) next.push(h);
          });
        });
        pieces = next;
      });
      pieces.forEach(function (pc) {
        var A = Math.abs(area(pc)), type = starType(edgeStar(centroid(pc), k, wins));
        cells.push({ k: k, poly: pc, area: A, type: type });
        areas[type] = (areas[type] || 0) + A;
        total += A;
      });
    });
    return { cells: cells, areas: areas, total: total, windows: wins };
  }

  // The outlines of the pieces: cell edges with a different neighborhood, or
  // nothing, on the other side. Every cutting line runs through every cell it
  // meets, so neighboring cells share whole edges. An edge between two pieces
  // appears once for each. Returns [{k, type, a, b}], counterclockwise.
  function pieceEdges(cells) {
    var byMid = new Map(), out = [];
    function each(fn) {
      cells.forEach(function (c) {
        c.poly.forEach(function (a, i) {
          var b = c.poly[(i + 1) % c.poly.length];
          if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 1e-7) return;
          fn(c, a, b, c.k + ':' + Math.round((a[0] + b[0]) * 1e5) + ',' + Math.round((a[1] + b[1]) * 1e5));
        });
      });
    }
    each(function (c, a, b, key) { byMid.set(key, (byMid.get(key) || []).concat(c.type)); });
    each(function (c, a, b, key) {
      var t = byMid.get(key);
      if (t.length === 2 && t[0] === t[1]) return;
      out.push({ k: c.k, type: c.type, a: a, b: b });
    });
    return out;
  }

  // ------------------------------------------------------------- next copy
  // verts: [{K, p}] from Q.vertices. The patch of radius r around v is the
  // set of K - K_v for vertices within r of v: exact integer offsets, so a
  // translated copy is found by lookup, with no tolerance.
  function vertexIndex(verts) {
    var map = new Map();
    verts.forEach(function (v) { map.set(v.K.join(','), v); });
    return map;
  }
  // Distances come from the offset itself, so the same offset is in or out
  // of the patch in both tilings even when it lies exactly at distance r.
  function patchOf(v, verts, r) {
    var out = [];
    for (var i = 0; i < verts.length; i++) {
      var d = verts[i].K.map(function (x, j) { return x - v.K[j]; }), p = Q.phys(d);
      if (Math.hypot(p[0], p[1]) < r - 1e-9) out.push(d);
    }
    return out;
  }
  // First vertex of `verts` (sorted by distance from `from`) whose patch of
  // radius r equals `patch`, skipping any whose patch could leave the computed
  // region (|w| + r >= reach). Returns {d, w} or null.
  function findCopy(patch, verts, map, r, reach, from) {
    from = from || [0, 0];
    var cands = verts.filter(function (w) { return Math.hypot(w.p[0], w.p[1]) + r < reach; })
      .sort(function (a, b) {
        return Math.hypot(a.p[0] - from[0], a.p[1] - from[1]) - Math.hypot(b.p[0] - from[0], b.p[1] - from[1]);
      });
    for (var i = 0; i < cands.length; i++) {
      var w = cands[i], ok = true;
      for (var m = 0; m < patch.length && ok; m++) {
        var K = patch[m].map(function (x, j) { return x + w.K[j]; });
        if (!map.has(K.join(','))) ok = false;
      }
      // the same offsets are present; a copy also has nothing extra within r
      if (ok && patchOf(w, verts, r).length === patch.length) {
        return { d: Math.hypot(w.p[0] - from[0], w.p[1] - from[1]), w: w };
      }
    }
    return null;
  }

  // ----------------------------------------------------------------- checks
  function runChecks() {
    var out = [];
    function check(name, ok, detail) { out.push({ name: name, ok: !!ok, detail: detail || '' }); }
    var G0 = [0.2, 0.3, -0.1, -0.15, -0.25];

    // slices at integer levels match qc.js's windowPolygon (sum-zero shifts)
    var w0 = windowsFor(G0), same = true;
    for (var k = 1; k <= 4; k++) {
      var a = Q.windowPolygon(k, G0);
      if (!w0[k] || Math.abs(area(a) - area(w0[k])) > 1e-9) same = false;
    }
    check('integer-level slices equal windowPolygon', same, Object.keys(w0).join(','));
    var r21 = area(w0[2]) / area(w0[1]);
    check('index-2 window is phi^2 times index-1', Math.abs(r21 - PHI * PHI) < 1e-9, r21.toFixed(9));

    // cells tile the windows, and give the seven neighborhoods
    var ta = typeAreas(G0), win = 0;
    Object.keys(w0).forEach(function (k) { win += area(w0[k]); });
    check('cells cover the windows', Math.abs(ta.total - win) < 1e-9, ta.total.toFixed(9) + ' vs ' + win.toFixed(9));
    var types = Object.keys(ta.areas);
    check('seven neighborhoods at sum zero', types.length === 7, types.join(' '));

    // the outlines drawn in Figure 3 close up: the area inside each type's
    // outlines (shoelace over its edges) is that type's area
    var ring = {}, off = 0;
    pieceEdges(ta.cells).forEach(function (e) { ring[e.type] = (ring[e.type] || 0) + (e.a[0] * e.b[1] - e.b[0] * e.a[1]) / 2; });
    types.forEach(function (t) { off = Math.max(off, Math.abs((ring[t] || 0) - ta.areas[t])); });
    check('piece outlines enclose each type\'s area', off < 1e-6, 'max difference ' + off.toExponential(1));

    // Figure 2 opens with the shifts moved by (0, 0.06): the new tiles are
    // hexagons of three around each new vertex away from the rim
    var F0 = Q.pentagrid(G0, 6.2), had = new Set(F0.map(function (t) { return t.key; }));
    var hadV = new Set(Q.vertices(F0).map(function (v) { return v.K.join(','); }));
    var F1 = Q.pentagrid(Q.gammaFor(G0, 0, 0.06), 6.2), hex = true, fresh = Q.vertices(F1).filter(function (v) {
      return !hadV.has(v.K.join(',')) && Math.hypot(v.p[0], v.p[1]) < 12; });
    fresh.forEach(function (v) {
      var k = v.K.join(','), around = F1.filter(function (t) { return t.K.some(function (K) { return K.join(',') === k; }); });
      if (around.length !== 3 || around.some(function (t) { return had.has(t.key); })) hex = false;
    });
    check('Fig 2 opening: every new vertex sits in a hexagon of 3 new tiles', hex && fresh.length > 0, fresh.length + ' new vertices');

    // measured counts in a disc agree with the areas
    var tiles = Q.pentagrid(G0, 20), verts = classify(tiles, 40), cnt = {}, worst = 0;
    verts.forEach(function (v) { cnt[v.type] = (cnt[v.type] || 0) + 1; });
    types.forEach(function (t) { worst = Math.max(worst, Math.abs((cnt[t] || 0) / verts.length - ta.areas[t] / ta.total)); });
    check('every measured type is predicted', Object.keys(cnt).every(function (t) { return ta.areas[t] > 0; }), Object.keys(cnt).length + ' types');
    check('disc of radius 40: frequencies within 0.005 of areas', worst < 0.005, worst.toFixed(4) + ' over ' + verts.length + ' vertices');

    // per-vertex: the window cell predicts each vertex's own neighborhood
    var wrong = 0;
    verts.forEach(function (v) { if (starType(edgeStar(v.q, v.index, w0)) !== v.type) wrong++; });
    check('window predicts every vertex type (radius 40)', wrong === 0, wrong + ' of ' + verts.length + ' wrong');

    // thick : thin from areas is phi (thick fraction from the tile counts)
    var th = 0; tiles.forEach(function (t) { if (t.thick) th++; });
    check('thick to thin near phi in a big patch', Math.abs(th / (tiles.length - th) - PHI) < 0.02, (th / (tiles.length - th)).toFixed(4));

    // sum c: shifting all five lines by c/5 leaves the 2D internal image alone
    var g5 = shiftsWithSum(G0, 0.5), gi = Q.internal(g5), g0i = Q.internal(G0);
    check('sum shift does not move internal image', Math.hypot(gi[0] - g0i[0], gi[1] - g0i[1]) < 1e-12, '');
    var tc = typeAreas(g5), tcw = windowsFor(g5);
    check('sum 1/2: five windows', Object.keys(tcw).length === 5, Object.keys(tcw).join(','));
    var newShare = 0;
    Object.keys(tc.areas).forEach(function (t) { if (!ta.areas[t]) newShare += tc.areas[t]; });
    newShare /= tc.total;
    check('sum 1/2: some neighborhoods are not Penrose ones', newShare > 0.1, newShare.toFixed(4));
    var t1 = typeAreas(shiftsWithSum(G0, 1)), back = Object.keys(t1.areas).length === 7 &&
      Object.keys(t1.areas).every(function (t) { return Math.abs(t1.areas[t] / t1.total - ta.areas[t] / ta.total) < 1e-9; });
    check('sum 1 gives the Penrose frequencies again', back, '');

    // the numbers the prose quotes
    var pw = { '108-108-144': 2, '108-108-36-72-36': 3, '144-144-72': 4, '144-72-72-72': 5,
      '72-72-72-72-72': 6, '36-36-72-36-36-72-72': 6, '36-36-72-72-72-72': 7 }, powOk = true;
    types.forEach(function (t) { if (!pw[t] || Math.abs(ta.areas[t] / ta.total - Math.pow(PHI, -pw[t])) > 1e-9) powOk = false; });
    check('the seven shares are phi^-2 ... phi^-7', powOk, '');
    check('sum 1/2: new share is (9 phi - 13)/4', Math.abs(newShare - (9 * PHI - 13) / 4) < 1e-9, newShare.toFixed(9));
    var lo = 99, hi = 0, ten = [], TEN = '36-36-36-36-36-36-36-36-36-36';
    for (var i = 1; i < 200; i++) {
      var Tc = typeAreas(shiftsWithSum(G0, i / 200)), nn = 0;
      Object.keys(Tc.areas).forEach(function (t) { if (!ta.areas[t]) nn++; });
      lo = Math.min(lo, nn); hi = Math.max(hi, nn);
      if (Tc.areas[TEN]) ten.push(i / 200);
    }
    check('six to nine new neighborhoods for 0 < c < 1', lo === 6 && hi === 9, lo + ' to ' + hi);
    check('ten-thin-rhomb star from about 0.24 to 0.76', Math.abs(ten[0] - 0.24) < 0.01 && Math.abs(ten[ten.length - 1] - 0.76) < 0.01,
      ten[0] + ' to ' + ten[ten.length - 1]);
    var th72 = Math.sin(72 * Math.PI / 180) / Math.sin(36 * Math.PI / 180);
    check('sin 72 / sin 36 = phi', Math.abs(th72 - PHI) < 1e-12, '');
    var sxx = 0, sxy = 0;
    Q.E.forEach(function (e) { sxx += e[0] * e[0]; sxy += e[0] * e[1]; });
    check('sum of e_j e_j^T is 5/2 times the identity (grid to tiling scale)', Math.abs(sxx - 2.5) < 1e-12 && Math.abs(sxy) < 1e-12, '');
    var idxOk = verts.every(function (v) { return v.index >= 1 && v.index <= 4; });
    check('index is 1 to 4 at every vertex at sum zero', idxOk, '');

    // Figure 5: a patch of A turns up in each tiling B, further off as r grows
    var A = Q.vertices(Q.pentagrid(G0, 8)), v0 = A.reduce(function (b, v) { return Math.hypot(v.p[0], v.p[1]) < Math.hypot(b.p[0], b.p[1]) ? v : b; });
    var copyOk = true, mono = true, last = [];
    [[0.37, -0.21], [-0.45, -0.1], [0.1, 0.45], [-0.3, 0.25]].forEach(function (off) {
      var g = G0.map(function (x, j) { return x + 0.4 * (off[0] * Q.EI[j][0] + off[1] * Q.EI[j][1]); });
      var Bv = Q.vertices(Q.pentagrid(g, 48 / 2.5 + 1.5)).filter(function (v) { return Math.hypot(v.p[0], v.p[1]) < 48; });
      var map = vertexIndex(Bv), prev = 0;
      for (var r = 1; r <= 6.001; r += 0.25) {
        var f = findCopy(patchOf(v0, A, r), Bv, map, r, 48, v0.p);
        if (!f) { copyOk = false; break; }
        if (f.d < prev - 1e-9) mono = false;
        prev = f.d;
      }
      last.push(prev.toFixed(2));
    });
    check('Figure 5: copy found in each tiling B for r up to 6', copyOk, 'at r = 6: ' + last.join(', '));
    check('Figure 5: copy distance never falls as r grows', mono, '');

    return out;
  }

  var api = { canon: canon, classify: classify, slice: slice, shiftsWithSum: shiftsWithSum,
    windowsFor: windowsFor, area: area, clip: clip, edgeStar: edgeStar, starType: starType,
    typeAreas: typeAreas, pieceEdges: pieceEdges, vertexIndex: vertexIndex, patchOf: patchOf, findCopy: findCopy,
    runChecks: runChecks };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.QC02 = api;
})(typeof window !== 'undefined' ? window : this);
