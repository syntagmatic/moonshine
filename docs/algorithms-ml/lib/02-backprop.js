// Helper for 02-backpropagation.html: the arithmetic behind Figures 3 and 4.
// Attaches the global ML02 (and module.exports in node). Touches no DOM at load time.
(function (root) {
  'use strict';

  function mulberry32(seed) {
    return function () {
      seed |= 0; seed = seed + 0x6D2B79F5 | 0;
      let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  // ---------- Figure 3: gradient check on the 2-3-1 network of Figures 1 and 2 ----------
  // Same draws, in the same order, as createNetwork(42) in the page. Parameters are flattened as
  // wH[0][0], wH[0][1], wH[1][0], ..., wH[2][1], bH[0..2], wO[0..2], bO (13 in all).
  function smallNet(seed = 42) {
    const rng = mulberry32(seed);
    const wH = [0, 1, 2].map(() => [rng() * 2 - 1, rng() * 2 - 1]);
    const bH = [0, 1, 2].map(() => rng() * 0.4 - 0.2);
    const wO = [0, 1, 2].map(() => rng() * 2 - 1);
    const bO = rng() * 0.4 - 0.2;
    return [...wH[0], ...wH[1], ...wH[2], ...bH, ...wO, bO];
  }
  const PARAM_NAMES = ['x₁→h₁', 'x₂→h₁', 'x₁→h₂', 'x₂→h₂', 'x₁→h₃', 'x₂→h₃',
    'bias h₁', 'bias h₂', 'bias h₃', 'h₁→a', 'h₂→a', 'h₃→a', 'bias a'];

  // Loss (a - target)^2 of the 2-3-1 sigmoid net. With single = true every operation is rounded
  // to 32-bit floats, as a float32 implementation would.
  function smallLoss(p, x, target, single) {
    const r = single ? Math.fround : (v => v);
    const sig = z => r(1 / r(1 + r(Math.exp(-z))));
    let out = r(p[12]);
    for (let j = 0; j < 3; j++) {
      const z = r(r(r(r(p[2 * j]) * r(x[0])) + r(r(p[2 * j + 1]) * r(x[1]))) + r(p[6 + j]));
      out = r(out + r(r(p[9 + j]) * sig(z)));
    }
    const a = sig(out), e = r(a - r(target));
    return r(e * e);
  }
  // Backpropagation in double precision: dL/dp for all 13 parameters.
  function smallGrad(p, x, target) {
    const sig = z => 1 / (1 + Math.exp(-z));
    const h = [0, 1, 2].map(j => sig(p[2 * j] * x[0] + p[2 * j + 1] * x[1] + p[6 + j]));
    const a = sig(p[12] + p[9] * h[0] + p[10] * h[1] + p[11] * h[2]);
    const dOut = 2 * (a - target) * a * (1 - a);
    const g = new Array(13).fill(0);
    for (let j = 0; j < 3; j++) {
      const dz = dOut * p[9 + j] * h[j] * (1 - h[j]);
      g[2 * j] = dz * x[0]; g[2 * j + 1] = dz * x[1]; g[6 + j] = dz; g[9 + j] = dOut * h[j];
    }
    g[12] = dOut;
    return g;
  }
  // Relative error of forward and central differences against backprop, for each step size.
  function gradCheck(k, epsList, { single = false, x = [0.6, 0.4], target = 0.85, p = smallNet() } = {}) {
    const bp = smallGrad(p, x, target)[k];
    const L = q => smallLoss(q, x, target, single);
    const at = (d) => { const q = p.slice(); q[k] += d; return L(q); };
    const L0 = L(p);
    return epsList.map(eps => {
      const fwd = (at(eps) - L0) / eps, ctr = (at(eps) - at(-eps)) / (2 * eps);
      const rel = v => Math.abs(v - bp) / Math.max(Math.abs(v), Math.abs(bp), 1e-300);
      return { eps, fwd: rel(fwd), ctr: rel(ctr) };
    });
  }
  function bestOf(rows, key) {
    return rows.reduce((b, r) => (r[key] < b[key] ? r : b), rows[0]);
  }
  function logSpaced(a, b, n) {
    return Array.from({ length: n }, (_, i) => a * Math.pow(b / a, i / (n - 1)));
  }

  // ---------- Figure 4: what one full gradient costs ----------
  // A sigmoid MLP: nIn inputs, `depth` hidden layers of `width` units, one linear output, loss
  // (y - t)^2. Every routine counts the multiplications it performs as it runs (sigmoid and its
  // slope are counted as one each).
  function mlp(nIn, width, depth, seed = 1) {
    const rng = mulberry32(seed);
    const g = () => (rng() * 2 - 1) * Math.sqrt(3 / width);
    const layers = [];
    let fan = nIn;
    for (let l = 0; l < depth; l++) {
      layers.push({ W: Array.from({ length: width }, () => Array.from({ length: fan }, g)), b: Array.from({ length: width }, g) });
      fan = width;
    }
    const out = { w: Array.from({ length: width }, g), b: g() };
    const x = Array.from({ length: nIn }, () => rng() * 2 - 1), t = 0.5;
    const P = layers.reduce((s, L) => s + L.W.length * L.W[0].length + L.b.length, 0) + width + 1;
    return { layers, out, x, t, P, nIn, width, depth };
  }
  // Parameters in a fixed order, read and written through these two helpers.
  function getP(net, k) {
    for (const L of net.layers) {
      const n = L.W.length * L.W[0].length;
      if (k < n) return L.W[Math.floor(k / L.W[0].length)][k % L.W[0].length];
      k -= n;
      if (k < L.b.length) return L.b[k];
      k -= L.b.length;
    }
    return k < net.out.w.length ? net.out.w[k] : net.out.b;
  }
  function setP(net, k, v) {
    for (const L of net.layers) {
      const n = L.W.length * L.W[0].length;
      if (k < n) { L.W[Math.floor(k / L.W[0].length)][k % L.W[0].length] = v; return; }
      k -= n;
      if (k < L.b.length) { L.b[k] = v; return; }
      k -= L.b.length;
    }
    if (k < net.out.w.length) net.out.w[k] = v; else net.out.b = v;
  }
  const sig = z => 1 / (1 + Math.exp(-z));
  function forward(net, ops) {
    let h = net.x;
    const hs = [h];
    for (const L of net.layers) {
      h = L.W.map((row, i) => { let s = L.b[i]; for (let j = 0; j < row.length; j++) s += row[j] * h[j]; ops.mul += row.length + 1; return sig(s); });
      hs.push(h);
    }
    let y = net.out.b;
    for (let j = 0; j < h.length; j++) y += net.out.w[j] * h[j];
    ops.mul += h.length + 1;                                  // readout, then the square
    return { hs, y, loss: (y - net.t) * (y - net.t) };
  }
  // Reverse mode: one forward pass, then one backward pass.
  function backprop(net, ops) {
    const f = forward(net, ops);
    const grad = [];
    const dy = 2 * (f.y - net.t); ops.mul += 1;
    const top = f.hs[f.hs.length - 1];
    const gOutW = top.map(v => dy * v); ops.mul += top.length;
    let dh = net.out.w.map(w => w * dy); ops.mul += top.length;
    const per = [];
    for (let l = net.layers.length - 1; l >= 0; l--) {
      const L = net.layers[l], h = f.hs[l + 1], hin = f.hs[l];
      const dz = dh.map((g, i) => g * h[i] * (1 - h[i])); ops.mul += 2 * dh.length;
      const gW = dz.map(d => hin.map(v => d * v)); ops.mul += dz.length * hin.length;
      if (l > 0) {
        dh = hin.map((_, j) => { let s = 0; for (let i = 0; i < dz.length; i++) s += L.W[i][j] * dz[i]; return s; });
        ops.mul += dz.length * hin.length;
      }
      per.unshift({ gW, gb: dz });
    }
    for (const { gW, gb } of per) { for (const row of gW) grad.push(...row); grad.push(...gb); }
    grad.push(...gOutW, dy);
    return grad;
  }
  // Forward mode: one pass of dual numbers (value, tangent) per parameter. A product of duals
  // (a, a')(b, b') = (ab, a'b + ab') costs three multiplications.
  function forwardMode(net, ops) {
    const grad = [];
    for (let k = 0; k < net.P; k++) {
      let kk = k;
      let h = net.x.map(v => [v, 0]);
      for (const L of net.layers) {
        const nW = L.W.length * L.W[0].length;
        h = L.W.map((row, i) => {
          let s = L.b[i], ds = (kk >= nW && kk - nW === i) ? 1 : 0;
          for (let j = 0; j < row.length; j++) {
            const dw = kk === i * row.length + j ? 1 : 0;
            s += row[j] * h[j][0]; ds += dw * h[j][0] + row[j] * h[j][1];
          }
          ops.mul += 3 * row.length;
          const a = sig(s); ops.mul += 3;                       // sigmoid, its slope, slope x tangent
          return [a, a * (1 - a) * ds];
        });
        kk -= nW + L.b.length;
      }
      let y = net.out.b, dy = kk === net.out.w.length ? 1 : 0;
      for (let j = 0; j < h.length; j++) { y += net.out.w[j] * h[j][0]; dy += (kk === j ? 1 : 0) * h[j][0] + net.out.w[j] * h[j][1]; }
      ops.mul += 3 * h.length + 2;
      grad.push(2 * (y - net.t) * dy);
    }
    return grad;
  }
  // Central finite differences: two forward passes per parameter.
  function finiteDiff(net, ops, eps = 1e-5) {
    const grad = [];
    for (let k = 0; k < net.P; k++) {
      const v = getP(net, k);
      setP(net, k, v + eps); const up = forward(net, ops).loss;
      setP(net, k, v - eps); const dn = forward(net, ops).loss;
      setP(net, k, v);
      grad.push((up - dn) / (2 * eps));
    }
    return grad;
  }
  // Run all four for one network size; returns counts and the agreement between methods.
  function costRow(width, { nIn = 4, depth = 3 } = {}) {
    const net = mlp(nIn, width, depth);
    const c = { fwd: { mul: 0 }, bp: { mul: 0 }, fm: { mul: 0 }, fd: { mul: 0 } };
    forward(net, c.fwd);
    const gb = backprop(net, c.bp), gf = forwardMode(net, c.fm), gd = finiteDiff(net, c.fd);
    const scale = Math.max(...gb.map(Math.abs));
    const dev = g => Math.max(...g.map((v, i) => Math.abs(v - gb[i]))) / scale;
    return { width, P: net.P, fwd: c.fwd.mul, bp: c.bp.mul, fm: c.fm.mul, fd: c.fd.mul, devFM: dev(gf), devFD: dev(gd) };
  }

  function runChecks() {
    const out = [];
    const add = (name, ok, detail) => out.push({ name, ok: !!ok, detail });

    // Backprop against central differences on the page's network (target 0.85 at inputs 0.6, 0.4).
    const p = smallNet(), x = [0.6, 0.4], t = 0.85, g = smallGrad(p, x, t);
    let worst = 0;
    for (let k = 0; k < 13; k++) {
      const q = p.slice(), r = p.slice(), e = 1e-5; q[k] += e; r[k] -= e;
      worst = Math.max(worst, Math.abs((smallLoss(q, x, t) - smallLoss(r, x, t)) / (2 * e) - g[k]));
    }
    add('Fig 3: backprop matches central differences on all 13 parameters', worst < 1e-9, `max abs diff ${worst.toExponential(1)}`);
    add('Fig 3: output-weight gradients are -0.082, -0.106, -0.073 (as in Figure 2)',
      [9, 10, 11].map(k => g[k].toFixed(3)).join(',') === '-0.082,-0.106,-0.073', [9, 10, 11].map(k => g[k].toFixed(4)).join(', '));

    // The V: forward difference best near sqrt(u), central near u^(1/3); single precision far worse.
    const eps = logSpaced(1e-16, 1, 97);                       // the grid Figure 3 plots
    let fOk = 0, cOk = 0, sOk = 0, cBetter = 0, n = 0;
    const fe = [], ce = [], sf = [], ratio = [];
    for (let k = 0; k < 13; k++) {
      if (Math.abs(g[k]) < 1e-3) continue;                     // skip near-zero gradients
      n++;
      const d = gradCheck(k, eps), s = gradCheck(k, eps, { single: true });
      const bf = bestOf(d, 'fwd'), bc = bestOf(d, 'ctr'), bs = bestOf(s, 'ctr');
      fe.push(bf.eps); ce.push(bc.eps); sf.push(bs.ctr); ratio.push(bs.ctr / bc.ctr);
      if (bf.eps >= 1e-10 && bf.eps <= 1e-5) fOk++;
      if (bc.eps >= 1e-7 && bc.eps <= 1e-3) cOk++;
      if (bs.ctr > 100 * bc.ctr) sOk++;
      if (bc.ctr < bf.fwd) cBetter++;
    }
    add('Fig 3: best forward-difference step between 1e-10 and 1e-5 for every parameter', fOk === n, `${fOk} of ${n}; best steps ${Math.min(...fe).toExponential(0)} to ${Math.max(...fe).toExponential(0)}`);
    add('Fig 3: best central-difference step between 1e-7 and 1e-3 for every parameter', cOk === n, `${cOk} of ${n}; ${Math.min(...ce).toExponential(0)} to ${Math.max(...ce).toExponential(0)}`);
    add('Fig 3: central beats forward at their best steps for every parameter', cBetter === n, `${cBetter} of ${n}`);
    add('Fig 3: in single precision the best check is at least 100x worse than in double', sOk === n,
      `best single ${Math.min(...sf).toExponential(1)}; ratio ${Math.min(...ratio).toExponential(0)} to ${Math.max(...ratio).toExponential(0)}`);
    const def = gradCheck(9, eps), df = bestOf(def, 'fwd'), dc = bestOf(def, 'ctr');
    const su = Math.sqrt(Math.pow(2, -52)), cu = Math.cbrt(Math.pow(2, -52));
    add('Fig 3 default (h1 -> a): one-sided best within 10x of sqrt(u), two-sided within 10x of cbrt(u)',
      df.fwd < 1e-7 && df.eps > su / 10 && df.eps < su * 10 && dc.ctr < 1e-10 && dc.eps > cu / 10 && dc.eps < cu * 10,
      `one-sided ${df.fwd.toExponential(1)} at ${df.eps.toExponential(1)} (sqrt u ${su.toExponential(1)}), two-sided ${dc.ctr.toExponential(1)} at ${dc.eps.toExponential(1)} (cbrt u ${cu.toExponential(1)})`);

    // Costs: backprop is a fixed few forward passes; forward mode and finite differences grow with P.
    const rows = [2, 8, 24].map(w => costRow(w));
    const ratios = rows.map(r => r.bp / r.fwd);
    add('Fig 4: backprop costs 2 to 3.5 forward passes at every size', ratios.every(v => v > 2 && v < 3.5), ratios.map(v => v.toFixed(2)).join(', '));
    add('Fig 4: forward mode costs about 3 forward passes per parameter', rows.every(r => Math.abs(r.fm / r.fwd / r.P - 3) < 0.3), rows.map(r => (r.fm / r.fwd / r.P).toFixed(2)).join(', '));
    add('Fig 4: finite differences cost exactly 2 forward passes per parameter', rows.every(r => r.fd === 2 * r.P * r.fwd), rows.map(r => r.P).join(', '));
    add('Fig 4: all three methods give the same gradient', rows.every(r => r.devFM < 1e-12 && r.devFD < 1e-7), rows.map(r => `${r.devFM.toExponential(0)}/${r.devFD.toExponential(0)}`).join(', '));
    return out;
  }

  const ML02 = { mulberry32, smallNet, PARAM_NAMES, smallLoss, smallGrad, gradCheck, bestOf, logSpaced,
    mlp, forward, backprop, forwardMode, finiteDiff, costRow, runChecks };
  root.ML02 = ML02;
  if (typeof module !== 'undefined' && module.exports) module.exports = ML02;
})(typeof window !== 'undefined' ? window : globalThis);
