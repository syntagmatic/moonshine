(function (global) {
  'use strict';

  function cAdd(a, b) { return [a[0] + b[0], a[1] + b[1]]; }
  function cSub(a, b) { return [a[0] - b[0], a[1] - b[1]]; }
  function cMul(a, b) { return [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]]; }
  function cConj(a) { return [a[0], -a[1]]; }
  function cAbs2(a) { return a[0] * a[0] + a[1] * a[1]; }
  function cAbs(a) { return Math.sqrt(cAbs2(a)); }
  function cDiv(a, b) {
    var d = cAbs2(b) || 1e-18;
    return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d];
  }

  function clampDisk(z, maxR) {
    var lim = maxR == null ? 0.992 : maxR;
    var r = cAbs(z);
    if (r <= lim) return [z[0], z[1]];
    var s = lim / r;
    return [z[0] * s, z[1] * s];
  }

  function mobiusTranslate(z, a) {
    var aa = clampDisk(a, 0.992);
    var num = cSub(z, aa);
    var den = cSub([1, 0], cMul(cConj(aa), z));
    return cDiv(num, den);
  }

  function hyperbolicDist(z, w) {
    var num = 2 * cAbs2(cSub(z, w));
    var den = (1 - cAbs2(z)) * (1 - cAbs2(w));
    return Math.acosh(Math.max(1, 1 + num / Math.max(1e-14, den)));
  }

  function poincareToKlein(z) {
    var d = 1 + cAbs2(z);
    return [(2 * z[0]) / d, (2 * z[1]) / d];
  }

  function kleinToPoincare(k) {
    var r2 = Math.min(0.999999999, cAbs2(k));
    var d = 1 + Math.sqrt(Math.max(0, 1 - r2));
    return [k[0] / d, k[1] / d];
  }

  // Exact Poincaré geodesic arc via Beltrami-Klein straight chord isomorphism
  function hyperbolicGeodesicArc(p, q, steps) {
    var n = steps || 24;
    var kp = poincareToKlein(p);
    var kq = poincareToKlein(q);
    var pts = new Array(n + 1);
    for (var i = 0; i <= n; i++) {
      var t = i / n;
      pts[i] = kleinToPoincare([
        kp[0] + t * (kq[0] - kp[0]),
        kp[1] + t * (kq[1] - kp[1])
      ]);
    }
    return pts;
  }

  // Exact projective intersection of two geodesic segments (extended as infinite lines in Klein plane)
  function geodesicIntersect(p1, q1, p2, q2) {
    var a = poincareToKlein(p1);
    var b = poincareToKlein(q1);
    var c = poincareToKlein(p2);
    var d = poincareToKlein(q2);
    var dx1 = b[0] - a[0], dy1 = b[1] - a[1];
    var dx2 = d[0] - c[0], dy2 = d[1] - c[1];
    var det = dx1 * dy2 - dy1 * dx2;
    if (Math.abs(det) < 1e-10) return null;
    var t = ((c[0] - a[0]) * dy2 - (c[1] - a[1]) * dx2) / det;
    var kx = a[0] + t * dx1;
    var ky = a[1] + t * dy1;
    var r2 = kx * kx + ky * ky;
    return {
      klein: [kx, ky],
      insideDisk: r2 < 1 - 1e-9,
      poincare: r2 < 1 - 1e-9 ? kleinToPoincare([kx, ky]) : null
    };
  }

  // Generates k parallel-coordinate axes of equal hyperbolic length, equally spaced along a
  // diameter from -halfSpan to +halfSpan (hyperbolic distance), so the ones near the disk's
  // center are drawn largest and farthest apart wherever the pan puts them. In unpanned Klein
  // coordinates they are parallel chords, so linear relations y_{i+1} = m y_i + b keep exact
  // single-point Inselberg duals; under a Mobius pan they curve into hyperbolic geodesics.
  function hyperbolicAxisSegments(k, halfSpan, halfLen) {
    var S = halfSpan == null ? 2.4 : halfSpan;
    var L = halfLen == null ? 1.4 : halfLen;
    var axes = [];
    for (var i = 0; i < k; i++) {
      var s = k === 1 ? 0 : S * (-1 + (2 * i) / (k - 1));
      var x = Math.tanh(s);
      var y = Math.tanh(L) / Math.cosh(s);
      axes.push({
        index: i,
        lo: kleinToPoincare([x, -y]),
        hi: kleinToPoincare([x, y])
      });
    }
    return axes;
  }

  // Evaluate a value v in [0, 1] along a geodesic axis (pLo, pHi) in Klein parameterization
  function axisPointAt(pLo, pHi, v) {
    var kLo = poincareToKlein(pLo);
    var kHi = poincareToKlein(pHi);
    return kleinToPoincare([
      kLo[0] + v * (kHi[0] - kLo[0]),
      kLo[1] + v * (kHi[1] - kLo[1])
    ]);
  }

  // Evaluate v on the canonical geodesic axis, then apply the Mobius pan isometry
  // (projective collineation in Klein coordinates, preserving exact Inselberg concurrency).
  function axisPointAtPanned(axis, v, pan) {
    var pt = axisPointAt(axis.lo, axis.hi, v);
    return pan ? mobiusTranslate(pt, pan) : pt;
  }

  function brushOpacity(count, exp) {
    var e = exp == null ? 0.53 : exp;
    var raw = 3 / Math.pow(Math.max(1, count), e);
    return Math.max(0.04, Math.min(1, raw));
  }

  // Hyndman-Fan type 7 quantile
  function quantile(sorted, p) {
    if (!sorted.length) return 0;
    if (sorted.length === 1) return sorted[0];
    var h = (sorted.length - 1) * p;
    var lo = Math.floor(h);
    var hi = Math.ceil(h);
    return sorted[lo] + (h - lo) * (sorted[hi] - sorted[lo]);
  }

  function envelopeBands(rows, d) {
    var bands = [];
    for (var j = 0; j < d; j++) {
      var col = new Array(rows.length);
      for (var i = 0; i < rows.length; i++) col[i] = rows[i][j];
      col.sort(function (a, b) { return a - b; });
      bands.push({
        dim: j,
        min: col[0],
        q25: quantile(col, 0.25),
        median: quantile(col, 0.5),
        q75: quantile(col, 0.75),
        max: col[col.length - 1]
      });
    }
    return bands;
  }

  // Heinrich-Weiskopf continuous parallel coordinates density for a bivariate Gaussian (X, Y)
  // at fractional strip position u in [0, 1] and vertical coordinate y.
  function continuousStripDensity(muX, muY, sx, sy, rho, u, y) {
    var mu = (1 - u) * muX + u * muY;
    var v = (1 - u) * (1 - u) * sx * sx + u * u * sy * sy + 2 * u * (1 - u) * rho * sx * sy;
    var varFloor = Math.max(1e-4, v);
    var z = y - mu;
    return Math.exp(-(z * z) / (2 * varFloor)) / Math.sqrt(2 * Math.PI * varFloor);
  }

  // Project point on spherical meridian axis i of totalAxes onto 3D view (x, y, z)
  function sphereMeridianPoint(axisIdx, totalAxes, val01, az, el) {
    var phi = (axisIdx / totalAxes) * 2 * Math.PI + az;
    var lat = (val01 - 0.5) * 1.45; // [-0.725, +0.725] rad latitude band
    var cl = Math.cos(lat);
    var x0 = cl * Math.sin(phi);
    var y0 = Math.sin(lat);
    var z0 = cl * Math.cos(phi);
    var ce = Math.cos(el);
    var se = Math.sin(el);
    var y1 = ce * y0 - se * z0;
    var z1 = se * y0 + ce * z0;
    return { x: x0, y: y1, z: z1, front: z1 >= 0 };
  }

  function runChecks() {
    var checks = [];

    // 1. Klein <-> Poincare round-trip
    var z = [0.37, -0.52];
    var z2 = kleinToPoincare(poincareToKlein(z));
    var rtErr = cAbs(cSub(z, z2));
    checks.push({
      name: 'Klein <-> Poincare round-trip',
      ok: rtErr < 1e-12,
      detail: 'err = ' + rtErr.toExponential(2)
    });

    // 2. Mobius translation preserves hyperbolic distance
    var w = [-0.21, 0.44];
    var a = [0.48, -0.31];
    var dBefore = hyperbolicDist(z, w);
    var dAfter = hyperbolicDist(mobiusTranslate(z, a), mobiusTranslate(w, a));
    checks.push({
      name: 'Mobius hyperbolic isometry',
      ok: Math.abs(dBefore - dAfter) < 1e-11,
      detail: '|d1 - d2| = ' + Math.abs(dBefore - dAfter).toExponential(2)
    });

    // 3. Inselberg duality preserved under Mobius pan in hyperbolic parcoords
    var axes = hyperbolicAxisSegments(6);
    var pan = [0.36, 0.24];
    // Collinear data points satisfying y1 = 0.6 * y0 + 0.15
    var ts = [0.1, 0.35, 0.65, 0.9];
    var duals = [];
    for (var i = 0; i < ts.length; i++) {
      var y0 = ts[i];
      var y1 = 0.6 * y0 + 0.15;
      var ptA = axisPointAtPanned(axes[0], y0, pan);
      var ptB = axisPointAtPanned(axes[1], y1, pan);
      duals.push([ptA, ptB]);
    }
    var refI = geodesicIntersect(duals[0][0], duals[0][1], duals[1][0], duals[1][1]);
    var maxDualSpread = 0;
    for (var i = 2; i < duals.length; i++) {
      var curI = geodesicIntersect(duals[0][0], duals[0][1], duals[i][0], duals[i][1]);
      if (!refI || !curI) { maxDualSpread = 999; break; }
      var dist = Math.hypot(refI.klein[0] - curI.klein[0], refI.klein[1] - curI.klein[1]);
      if (dist > maxDualSpread) maxDualSpread = dist;
    }
    checks.push({
      name: 'Mobius-panned Inselberg geodesic duality',
      ok: maxDualSpread < 1e-6,
      detail: 'dual spread = ' + maxDualSpread.toExponential(2)
    });

    // 3b. Focus+context: under any pan along the row, gaps between axes shrink away from the center
    var axes10 = hyperbolicAxisSegments(10);
    var focusOk = true, centerGap = 0, edgeGap = 0;
    [0, 0.22, -0.4, 0.6].forEach(function (px) {
      var mid = axes10.map(function (ax) { return axisPointAtPanned(ax, 0.5, [px, 0])[0]; });
      var gaps = [];
      for (var g = 0; g < 9; g++) gaps.push({ at: Math.abs(mid[g] + mid[g + 1]) / 2, w: mid[g + 1] - mid[g] });
      gaps.sort(function (a, b) { return a.at - b.at; });
      for (var g = 1; g < 9; g++) if (gaps[g].w > gaps[g - 1].w + 1e-9) focusOk = false;
      if (px === 0) { centerGap = gaps[0].w; edgeGap = gaps[8].w; }
    });
    checks.push({
      name: 'Hyperbolic axes are widest apart at the disk center',
      ok: focusOk && centerGap > 2 * edgeGap,
      detail: 'unpanned gaps: center ' + centerGap.toFixed(3) + ', edge ' + edgeGap.toFixed(3) + ' of the disk radius'
    });

    // 4. Heinrich-Weiskopf continuous density integrates to 1 along y
    var integral = 0;
    var dy = 0.005;
    for (var y = -1.5; y <= 2.5; y += dy) {
      integral += continuousStripDensity(0.4, 0.7, 0.12, 0.15, -0.65, 0.42, y) * dy;
    }
    checks.push({
      name: 'Continuous Gaussian strip normalization',
      ok: Math.abs(integral - 1) < 1e-4,
      detail: 'integral = ' + integral.toFixed(6)
    });

    return checks;
  }

  global.HyperPC = {
    cAdd: cAdd,
    cSub: cSub,
    cMul: cMul,
    cAbs: cAbs,
    clampDisk: clampDisk,
    mobiusTranslate: mobiusTranslate,
    hyperbolicDist: hyperbolicDist,
    poincareToKlein: poincareToKlein,
    kleinToPoincare: kleinToPoincare,
    hyperbolicGeodesicArc: hyperbolicGeodesicArc,
    geodesicIntersect: geodesicIntersect,
    hyperbolicAxisSegments: hyperbolicAxisSegments,
    axisPointAt: axisPointAt,
    axisPointAtPanned: axisPointAtPanned,
    brushOpacity: brushOpacity,
    quantile: quantile,
    envelopeBands: envelopeBands,
    continuousStripDensity: continuousStripDensity,
    sphereMeridianPoint: sphereMeridianPoint,
    runChecks: runChecks
  };
})(window);
