// 01-hyperbolic.js: hyperbolic measurements for Part 1 (MF01).
//   MF01.geodesicCircle(p, q)        the geodesic through p and q: {vert, x} or {c, r}
//   MF01.angleAt(v, a, b)            interior angle at v between the geodesics to a and b
//                                    (0 when v is on the real axis, an ideal vertex)
//   MF01.triangle(P)                 angles and Gauss-Bonnet area pi - (sum of angles)
//   MF01.areaColumns(P, n)           area of the geodesic triangle P by vertical columns:
//                                    dy/y^2 integrated exactly in each column, dx by the
//                                    midpoint rule after x = a + (b - a)(1 - cos(pi t))/2,
//                                    which spaces columns densely near the vertices
//   MF01.arcThrough(z1, z2, h)       circular arc from z1 to z2 whose midpoint sits h above
//                                    the chord (h = 0 is the straight segment), as points
//   MF01.hypLength(pts)              hyperbolic length of a polyline, the sum of |dz|/y
//                                    at each segment's midpoint
//   MF01.geodesicBulge(z1, z2)       the h for which arcThrough is the geodesic
//   MF01.flow(t)                     the one-parameter group exp(sX), X = [[0, 1], [-c, 0]],
//                                    whose time-1 map g has trace t: kind, fixed points,
//                                    g, rotation angle or translation length, at(s)
//   MF01.mobius(M, z), MF01.hypDist(z1, z2)
// Plain browser script; also sets module.exports. runChecks() returns [{name, ok, detail}].
(function (global) {
  'use strict';

  function mobius(M, z) {
    var a = M[0][0], b = M[0][1], c = M[1][0], d = M[1][1];
    var nr = a * z.re + b, ni = a * z.im, dr = c * z.re + d, di = c * z.im;
    var den = dr * dr + di * di;
    return { re: (nr * dr + ni * di) / den, im: (ni * dr - nr * di) / den };
  }

  function hypDist(z1, z2) {
    var dx = z1.re - z2.re, dy = z1.im - z2.im;
    return Math.acosh(1 + (dx * dx + dy * dy) / (2 * z1.im * z2.im));
  }

  // ───────────────────────────────────────── geodesic triangles ──

  function geodesicCircle(p, q) {
    if (Math.abs(p.re - q.re) < 1e-12) return { vert: true, x: p.re };
    var c = ((q.re * q.re + q.im * q.im) - (p.re * p.re + p.im * p.im)) / (2 * (q.re - p.re));
    return { vert: false, c: c, r: Math.hypot(p.re - c, p.im),
             lo: Math.min(p.re, q.re), hi: Math.max(p.re, q.re) };
  }

  // Unit tangent at z0 of the geodesic from z0 toward w (z0 in H).
  function tangent(z0, w) {
    var tx, ty;
    if (Math.abs(z0.re - w.re) < 1e-12) { tx = 0; ty = w.im > z0.im ? 1 : -1; }
    else {
      var cx = ((w.re * w.re + w.im * w.im) - (z0.re * z0.re + z0.im * z0.im)) / (2 * (w.re - z0.re));
      tx = -z0.im; ty = z0.re - cx;
      if (tx * (w.re - z0.re) + ty * (w.im - z0.im) < 0) { tx = -tx; ty = -ty; }
    }
    var n = Math.hypot(tx, ty);
    return [tx / n, ty / n];
  }

  function angleAt(v, a, b) {
    if (v.im <= 0) return 0;
    var u = tangent(v, a), w = tangent(v, b);
    return Math.acos(Math.max(-1, Math.min(1, u[0] * w[0] + u[1] * w[1])));
  }

  function triangle(P) {
    var ang = [angleAt(P[0], P[1], P[2]), angleAt(P[1], P[2], P[0]), angleAt(P[2], P[0], P[1])];
    return { angles: ang, sum: ang[0] + ang[1] + ang[2], area: Math.PI - (ang[0] + ang[1] + ang[2]) };
  }

  // Heights where the vertical line at x meets the triangle's sides. A geodesic triangle is
  // geodesically convex and vertical lines are geodesics, so the cut is one segment.
  function cut(sides, x) {
    var lo = Infinity, hi = -Infinity, k = 0;
    for (var i = 0; i < 3; i++) {
      var s = sides[i];
      if (s.vert || x < s.lo || x > s.hi) continue;
      var y = Math.sqrt(Math.max(0, s.r * s.r - (x - s.c) * (x - s.c)));
      if (y < lo) lo = y;
      if (y > hi) hi = y;
      k++;
    }
    return k < 2 ? null : { lo: lo, hi: hi };
  }

  function areaColumns(P, n) {
    var sides = [geodesicCircle(P[0], P[1]), geodesicCircle(P[1], P[2]), geodesicCircle(P[2], P[0])];
    var xs = P.map(function (p) { return p.re; }).sort(function (a, b) { return a - b; });
    var spans = [[xs[0], xs[1]], [xs[1], xs[2]]].filter(function (s) { return s[1] - s[0] > 1e-12; });
    var total = 0, cols = [];
    if (!spans.length) return { area: 0, cols: cols };
    var width = xs[2] - xs[0];
    spans.forEach(function (sp, k) {
      // Columns shared between the two spans in proportion to their widths.
      var m = spans.length === 1 ? n : Math.max(1, Math.round(n * (sp[1] - sp[0]) / width));
      if (spans.length === 2 && k === 1) m = Math.max(1, n - cols.length);
      var a = sp[0], b = sp[1];
      for (var j = 0; j < m; j++) {
        var t = (j + 0.5) / m;
        var x = a + (b - a) * (1 - Math.cos(Math.PI * t)) / 2;
        var dx = (b - a) * Math.PI / 2 * Math.sin(Math.PI * t) / m;
        var c = cut(sides, x);
        if (!c || c.lo <= 0) continue;
        var v = (1 / c.lo - 1 / c.hi) * dx;
        total += v;
        cols.push({ x: x, w: dx, lo: c.lo, hi: c.hi, area: v });
      }
    });
    return { area: total, cols: cols };
  }

  // ───────────────────────────────────────── curves between two points ──

  // Circle arc from z1 to z2 bulging h (Euclidean) off the chord, to the left of z1 -> z2.
  function arcThrough(z1, z2, h, nPts) {
    nPts = nPts || 400;
    var mx = (z1.re + z2.re) / 2, my = (z1.im + z2.im) / 2;
    var dx = z2.re - z1.re, dy = z2.im - z1.im, L = Math.hypot(dx, dy);
    var nx = -dy / L, ny = dx / L;           // unit normal, left of the chord
    var pts = [], i, t;
    if (Math.abs(h) < 1e-9) {
      for (i = 0; i <= nPts; i++) { t = i / nPts; pts.push({ re: z1.re + t * dx, im: z1.im + t * dy }); }
      return pts;
    }
    var half = L / 2;
    var R = (half * half + h * h) / (2 * h); // signed: centre sits at mid + (h - R) n
    var cx = mx + (h - R) * nx, cy = my + (h - R) * ny;
    var a1 = Math.atan2(z1.im - cy, z1.re - cx), a2 = Math.atan2(z2.im - cy, z2.re - cx);
    var am = Math.atan2(my + h * ny - cy, mx + h * nx - cx);
    // Go from a1 to a2 the way that passes through the arc's midpoint.
    var d = a2 - a1;
    while (d <= -Math.PI) d += 2 * Math.PI;
    while (d > Math.PI) d -= 2 * Math.PI;
    var dm = am - a1;
    while (dm <= -Math.PI) dm += 2 * Math.PI;
    while (dm > Math.PI) dm -= 2 * Math.PI;
    if ((d > 0) !== (dm > 0) || Math.abs(dm) > Math.abs(d)) d = d > 0 ? d - 2 * Math.PI : d + 2 * Math.PI;
    var Ra = Math.abs(R);
    for (i = 0; i <= nPts; i++) {
      var a = a1 + d * i / nPts;
      pts.push({ re: cx + Ra * Math.cos(a), im: cy + Ra * Math.sin(a) });
    }
    return pts;
  }

  function hypLength(pts) {
    var s = 0;
    for (var i = 1; i < pts.length; i++) {
      var p = pts[i - 1], q = pts[i];
      var ym = (p.im + q.im) / 2;
      if (ym <= 0) return Infinity;
      s += Math.hypot(q.re - p.re, q.im - p.im) / ym;
    }
    return s;
  }

  // The geodesic is the arc whose circle is centred on the real axis; its midpoint offset
  // from the chord, measured along the left normal, is the bulge h.
  function geodesicBulge(z1, z2) {
    var g = geodesicCircle(z1, z2);
    if (g.vert) return 0;
    var mx = (z1.re + z2.re) / 2, my = (z1.im + z2.im) / 2;
    var dx = z2.re - z1.re, dy = z2.im - z1.im, L = Math.hypot(dx, dy);
    var nx = -dy / L, ny = dx / L;
    // Point of the circle along the normal through the chord midpoint, on the upper arc.
    // Solve |mid + h n - (c, 0)| = r for h.
    var px = mx - g.c, py = my;
    var b = px * nx + py * ny, cc = px * px + py * py - g.r * g.r;
    var disc = Math.sqrt(Math.max(0, b * b - cc));
    var h1 = -b + disc, h2 = -b - disc;
    // The geodesic arc between z1 and z2 is the one whose midpoint lies in H and between them.
    var y1 = my + h1 * ny, y2 = my + h2 * ny;
    if (y1 > 0 && y2 > 0) return Math.abs(h1) < Math.abs(h2) ? h1 : h2;
    return y1 > 0 ? h1 : h2;
  }

  // ───────────────────────────────────────── one-parameter groups ──

  // X = [[0, 1], [-c, 0]] has X^2 = -c I, so exp(sX) = cos(s w) I + sin(s w)/w X for
  // c = w^2 > 0, I + sX for c = 0, cosh(s w) I + sinh(s w)/w X for c = -w^2 < 0.
  // The time-1 map has trace 2 cos w, 2 or 2 cosh w; c is chosen to give trace t.
  function flow(t) {
    var kind, w, c;
    if (Math.abs(t - 2) < 1e-12) { kind = 'parabolic'; w = 0; c = 0; }
    else if (t < 2) { kind = 'elliptic'; w = Math.acos(t / 2); c = w * w; }
    else { kind = 'hyperbolic'; w = Math.acosh(t / 2); c = -w * w; }
    function at(s) {
      var p, q;
      if (kind === 'parabolic') { p = 1; q = s; }
      else if (kind === 'elliptic') { p = Math.cos(s * w); q = Math.sin(s * w) / w; }
      else { p = Math.cosh(s * w); q = Math.sinh(s * w) / w; }
      return [[p, q], [-c * q, p]];
    }
    var out = { t: t, kind: kind, w: w, c: c, at: at, g: at(1) };
    if (kind === 'elliptic') {
      out.fixed = [{ re: 0, im: 1 / w }];
      out.rotation = 2 * w;          // g'(z0) = 1/(c z0 + d)^2 = e^{2iw}: a counterclockwise turn
      out.period = Math.PI / w;      // exp((pi/w) X) = -I acts as the identity
      out.minDisplacement = 0;
    } else if (kind === 'parabolic') {
      out.fixed = [];                // the fixed point is infinity
      out.minDisplacement = 0;       // an infimum, approached as Im z grows, never reached
    } else {
      out.fixed = [{ re: -1 / w, im: 0 }, { re: 1 / w, im: 0 }];
      out.axisRadius = 1 / w;
      out.translation = 2 * w;       // 2 arcosh(t / 2)
      out.minDisplacement = 2 * w;
    }
    return out;
  }

  // ───────────────────────────────────────── checks ──

  function runChecks() {
    var out = [];
    function check(name, ok, detail) { out.push({ name: name, ok: !!ok, detail: detail || '' }); }
    var r3 = Math.sqrt(3) / 2;
    var tris = {
      'finite triangle': [{ re: -1, im: 0.5 }, { re: 0.8, im: 0.4 }, { re: 0.1, im: 1.6 }],
      'one ideal vertex': [{ re: -1, im: 0 }, { re: 0.8, im: 0.4 }, { re: 0.1, im: 1.6 }],
      'ideal triangle': [{ re: -1.4, im: 0 }, { re: 0.2, im: 0 }, { re: 1.6, im: 0 }],
      'S.F': [{ re: -0.5, im: r3 }, { re: 0.5, im: r3 }, { re: 0, im: 0 }]
    };
    Object.keys(tris).forEach(function (k) {
      var P = tris[k], gb = triangle(P).area, c = areaColumns(P, 512).area;
      check('01 area by columns matches Gauss-Bonnet, ' + k, Math.abs(c - gb) < 2e-4,
        'columns(512) ' + c.toFixed(6) + ', pi - sum ' + gb.toFixed(6));
    });
    check('01 ideal triangle has area pi', Math.abs(triangle(tris['ideal triangle']).area - Math.PI) < 1e-12);
    check('01 S.F has angles pi/3, pi/3, 0 and area pi/3',
      Math.abs(triangle(tris['S.F']).area - Math.PI / 3) < 1e-9, triangle(tris['S.F']).area.toFixed(9));
    var small = [{ re: 0, im: 1 }, { re: 0.02, im: 1 }, { re: 0.01, im: 1.017 }];
    check('01 a tiny triangle has angle sum near 180 degrees',
      Math.abs(triangle(small).sum * 180 / Math.PI - 180) < 0.05, (triangle(small).sum * 180 / Math.PI).toFixed(4));

    // Curves between two points: the default endpoints of Figure 2.
    var z1 = { re: -1.5, im: 0.5 }, z2 = { re: 1.5, im: 0.5 };
    var hg = geodesicBulge(z1, z2), d = hypDist(z1, z2);
    var Lg = hypLength(arcThrough(z1, z2, hg, 4000)), L0 = hypLength(arcThrough(z1, z2, 0, 4000));
    check('01 geodesic bulge gives the arcosh distance', Math.abs(Lg - d) < 1e-5,
      'arc ' + Lg.toFixed(6) + ', arcosh ' + d.toFixed(6) + ', h ' + hg.toFixed(4));
    check('01 straight segment at height 0.5 has length 6', Math.abs(L0 - 6) < 1e-9, L0.toFixed(6));
    var best = Infinity;
    for (var h = -0.3; h <= 3; h += 0.01) best = Math.min(best, hypLength(arcThrough(z1, z2, h, 1500)));
    check('01 no arc of the family is shorter than the geodesic', best >= d - 1e-4, best.toFixed(6));
    var za = { re: -1.5, im: 0.3 }, zb = { re: 0.8, im: 2.5 };
    check('01 asymmetric pair: geodesic bulge length equals arcosh',
      Math.abs(hypLength(arcThrough(za, zb, geodesicBulge(za, zb), 4000)) - hypDist(za, zb)) < 1e-5);

    // One-parameter groups.
    [0.5, 1, 1.9, 2, 2.4, 3.5].forEach(function (t) {
      var f = flow(t), g = f.g;
      var tr = g[0][0] + g[1][1], det = g[0][0] * g[1][1] - g[0][1] * g[1][0];
      check('01 flow t = ' + t + ': det 1 and trace t', Math.abs(det - 1) < 1e-12 && Math.abs(tr - t) < 1e-12,
        'trace ' + tr.toFixed(12));
      if (f.kind === 'elliptic') {
        var z = f.fixed[0], gz = mobius(g, z);
        check('01 elliptic t = ' + t + ': fixes ' + z.im.toFixed(4) + 'i', Math.hypot(gz.re - z.re, gz.im - z.im) < 1e-12);
        // Angle of rotation from the derivative 1/(cz + d)^2 at the fixed point.
        var dr = g[1][0] * z.re + g[1][1], di = g[1][0] * z.im;
        var arg = -2 * Math.atan2(di, dr);
        var rot = ((arg % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
        check('01 elliptic t = ' + t + ': rotation 2 arccos(t/2)', Math.abs(rot - f.rotation) < 1e-9,
          (rot * 180 / Math.PI).toFixed(3) + ' deg');
      }
      if (f.kind === 'hyperbolic') {
        var ok = f.fixed.every(function (p) { var q = mobius(g, { re: p.re, im: 1e-13 }); return Math.abs(q.re - p.re) < 1e-9; });
        check('01 hyperbolic t = ' + t + ': fixes +-1/w on the real axis', ok);
        // Displacement is smallest on the axis |z| = 1/w and equals 2 arcosh(t/2).
        var mn = Infinity;
        for (var x = -2; x <= 2; x += 0.02) for (var y = 0.05; y <= 3; y += 0.02) {
          var p = { re: x, im: y }; mn = Math.min(mn, hypDist(p, mobius(g, p)));
        }
        var onAxis = hypDist({ re: 0, im: 1 / f.w }, mobius(g, { re: 0, im: 1 / f.w }));
        check('01 hyperbolic t = ' + t + ': least displacement is 2 arcosh(t/2) on the axis',
          Math.abs(onAxis - 2 * Math.acosh(t / 2)) < 1e-9 && mn >= onAxis - 1e-9,
          'axis ' + onAxis.toFixed(6) + ', grid min ' + mn.toFixed(6));
      }
      if (f.kind === 'parabolic') {
        var y5 = { re: 0.3, im: 5 };
        check('01 parabolic: d(z, z + 1) = 2 arsinh(1/(2y))',
          Math.abs(hypDist(y5, mobius(g, y5)) - 2 * Math.asinh(1 / 10)) < 1e-12);
      }
    });
    return out;
  }

  var api = {
    mobius: mobius, hypDist: hypDist,
    geodesicCircle: geodesicCircle, angleAt: angleAt, triangle: triangle, areaColumns: areaColumns,
    arcThrough: arcThrough, hypLength: hypLength, geodesicBulge: geodesicBulge,
    flow: flow, runChecks: runChecks
  };
  global.MF01 = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
