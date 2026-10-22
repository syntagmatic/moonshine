// Helper for 03-attention-mechanism.html: the two-head attention model the page trains,
// the toy grammar enumerated exactly, and the random-vector study behind the scaling figure.
// Attaches the global ML03 (and module.exports in node). Touches no DOM at load time.
(function (root) {
  'use strict';

  function mulberry32(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  const DET = ['the', 'a'], ADJ = ['big', 'old', 'small'], N1 = ['cat', 'dog', 'bird'],
        N2 = ['mat', 'rug', 'box'], VERB = ['sat', 'slept', 'stood'], PREP = ['on', 'by', 'under'];
  const VOCAB = [...DET, ...ADJ, ...N1, ...N2, ...VERB, ...PREP];
  const TOK = Object.fromEntries(VOCAB.map((w, i) => [w, i]));

  // A sentence with its two targets per position:
  //   partner: the word this word attaches to (det/adj -> noun, subject -> verb,
  //            verb -> subject, preposition -> its noun, last noun -> verb)
  //   prev:    the previous word (the first word names itself)
  function parse(ws) {
    const n = ws.length, cat = ws.map(w => DET.includes(w) ? 'D' : ADJ.includes(w) ? 'A' : N1.includes(w) ? 'N1' : N2.includes(w) ? 'N2' : VERB.includes(w) ? 'V' : 'P');
    const vi = cat.indexOf('V'), n1 = cat.indexOf('N1'), n2 = cat.indexOf('N2');
    const partner = cat.map((c, i) => c === 'D' || c === 'A' ? (i < vi ? n1 : n2) : c === 'N1' ? vi : c === 'V' ? n1 : c === 'P' ? n2 : vi);
    const prev = ws.map((_, i) => Math.max(0, i - 1));
    return { ws, ids: ws.map(w => TOK[w]), n, targets: [partner, prev] };
  }

  // The model behind Figures 2 to 5: a two-head attention layer with learned W_Q, W_K, W_V
  // and a linear readout, trained by backpropagation (Adam) on sentences from the grammar.
  // Each word's input is onehot(token) ++ onehot(position); with positions: false the
  // position half is left out, so the layer sees which words are present but not their order.
  function makeAttnModel(seed, opts) {
    const usePos = !(opts && opts.positions === false);
    const rand = mulberry32(seed);
    const gauss = () => { let u = 0, v = 0; while (!u) u = rand(); v = rand(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
    const pick = arr => arr[Math.floor(rand() * arr.length)];
    const V = VOCAB.length, P = 8, D = V + P, d = 6, H = 2, T = 2;

    function sample() {
      const ws = [pick(DET)];
      if (rand() < 0.5) ws.push(pick(ADJ));
      ws.push(pick(N1), pick(VERB), pick(PREP), pick(DET));
      if (rand() < 0.5) ws.push(pick(ADJ));
      ws.push(pick(N2));
      return parse(ws);
    }

    const mat = (r, c, s) => Array.from({ length: r }, () => Array.from({ length: c }, () => gauss() * s));
    const zeros = (r, c) => Array.from({ length: r }, () => new Array(c).fill(0));
    // params: Wq[h], Wk[h], Wv[h] are d x D ; U[t] is V x (H*d); b[t] is V
    const params = {
      Wq: [mat(d, D, 0.3), mat(d, D, 0.3)], Wk: [mat(d, D, 0.3), mat(d, D, 0.3)],
      Wv: [mat(d, D, 0.3), mat(d, D, 0.3)], U: [mat(V, H * d, 0.3), mat(V, H * d, 0.3)],
      b: [[new Array(V).fill(0)], [new Array(V).fill(0)]],
    };
    const flatList = () => [...params.Wq, ...params.Wk, ...params.Wv, ...params.U, ...params.b];
    const adamM = flatList().map(M => zeros(M.length, M[0].length));
    const adamV = flatList().map(M => zeros(M.length, M[0].length));
    let step = 0;
    // Every training sentence, so the evaluation can use only sentences never trained on.
    const seen = new Set();

    // W x_i = column(tok) + column(V+pos)
    const proj = (W, tok, pos) => W.map(row => row[tok] + (usePos ? row[V + pos] : 0));

    function forward(s) {
      const { ids, n } = s, sq = Math.sqrt(d);
      const heads = [];
      for (let h = 0; h < H; h++) {
        const q = ids.map((t, i) => proj(params.Wq[h], t, i));
        const k = ids.map((t, i) => proj(params.Wk[h], t, i));
        const v = ids.map((t, i) => proj(params.Wv[h], t, i));
        const raw = q.map(qi => k.map(kj => qi.reduce((a, x, c) => a + x * kj[c], 0)));
        const scaled = raw.map(r => r.map(x => x / sq));
        const attn = scaled.map(r => { const m = Math.max(...r); const e = r.map(x => Math.exp(x - m)); const z = e.reduce((a, b) => a + b, 0); return e.map(x => x / z); });
        const out = attn.map(a => v[0].map((_, c) => a.reduce((acc, w, j) => acc + w * v[j][c], 0)));
        heads.push({ q, k, v, raw, scaled, attn, out });
      }
      const z = Array.from({ length: n }, (_, i) => [...heads[0].out[i], ...heads[1].out[i]]);
      const probs = [0, 1].map(t => z.map(zi => {
        const lg = params.U[t].map((row, o) => row.reduce((a, w, c) => a + w * zi[c], params.b[t][0][o]));
        const m = Math.max(...lg); const e = lg.map(x => Math.exp(x - m)); const s2 = e.reduce((a, b) => a + b, 0);
        return e.map(x => x / s2);
      }));
      return { heads, z, probs };
    }

    // Loss and gradients over a list of sentences (summed, not averaged).
    function lossAndGrad(sents) {
      const g = flatList().map(M => zeros(M.length, M[0].length));
      const [gWq0, gWq1, gWk0, gWk1, gWv0, gWv1, gU0, gU1, gb0, gb1] = g;
      const gWq = [gWq0, gWq1], gWk = [gWk0, gWk1], gWv = [gWv0, gWv1], gU = [gU0, gU1], gb = [gb0, gb1];
      let loss = 0, count = 0;
      const sq = Math.sqrt(d);
      for (const s of sents) {
        const f = forward(s); const { n, ids } = s;
        const dz = Array.from({ length: n }, () => new Array(H * d).fill(0));
        for (let t = 0; t < T; t++) for (let i = 0; i < n; i++) {
          const p = f.probs[t][i], y = ids[s.targets[t][i]];
          loss -= Math.log(p[y] + 1e-12); count++;
          for (let o = 0; o < V; o++) {
            const dl = p[o] - (o === y ? 1 : 0);
            if (dl === 0) continue;
            gb[t][0][o] += dl;
            const Urow = params.U[t][o], gUrow = gU[t][o], zi = f.z[i], dzi = dz[i];
            for (let c = 0; c < H * d; c++) { gUrow[c] += dl * zi[c]; dzi[c] += dl * Urow[c]; }
          }
        }
        for (let h = 0; h < H; h++) {
          const { q, k, v, attn } = f.heads[h];
          const dq = q.map(r => r.map(() => 0)), dk = k.map(r => r.map(() => 0)), dv = v.map(r => r.map(() => 0));
          for (let i = 0; i < n; i++) {
            const dout = dz[i].slice(h * d, h * d + d);
            const da = v.map(vj => vj.reduce((a, x, c) => a + x * dout[c], 0));
            for (let j = 0; j < n; j++) for (let c = 0; c < d; c++) dv[j][c] += attn[i][j] * dout[c];
            const dot = attn[i].reduce((a, w, j) => a + w * da[j], 0);
            for (let j = 0; j < n; j++) {
              const ds = attn[i][j] * (da[j] - dot) / sq;
              for (let c = 0; c < d; c++) { dq[i][c] += ds * k[j][c]; dk[j][c] += ds * q[i][c]; }
            }
          }
          for (let i = 0; i < n; i++) for (let c = 0; c < d; c++) {
            gWq[h][c][ids[i]] += dq[i][c]; gWk[h][c][ids[i]] += dk[i][c]; gWv[h][c][ids[i]] += dv[i][c];
            if (usePos) { gWq[h][c][V + i] += dq[i][c]; gWk[h][c][V + i] += dk[i][c]; gWv[h][c][V + i] += dv[i][c]; }
          }
        }
      }
      return { loss, count, g };
    }

    function trainStep(batch = 16, lr = 0.02) {
      const sents = [];
      for (let bi = 0; bi < batch; bi++) { const s = sample(); seen.add(s.ws.join(' ')); sents.push(s); }
      const { loss, count, g } = lossAndGrad(sents);
      // Adam
      step++;
      const b1 = 0.9, b2 = 0.999, list = flatList();
      list.forEach((M, mi) => M.forEach((row, r) => row.forEach((w, c) => {
        const gr = g[mi][r][c] / batch;
        adamM[mi][r][c] = b1 * adamM[mi][r][c] + (1 - b1) * gr;
        adamV[mi][r][c] = b2 * adamV[mi][r][c] + (1 - b2) * gr * gr;
        const mh = adamM[mi][r][c] / (1 - b1 ** step), vh = adamV[mi][r][c] / (1 - b2 ** step);
        row[c] = w - lr * mh / (Math.sqrt(vh) + 1e-8);
      })));
      return loss / count;
    }

    // Accuracy on nSent distinct sentences that never appeared in training.
    function accuracy(nSent = 200) {
      let hit = [0, 0], tot = 0;
      const used = new Set();
      for (let s0 = 0, tries = 0; s0 < nSent && tries < 100000; tries++) {
        const s = sample(), key = s.ws.join(' ');
        if (seen.has(key) || used.has(key)) continue;
        used.add(key); s0++;
        const f = forward(s);
        for (let i = 0; i < s.n; i++) {
          tot++;
          for (let t = 0; t < T; t++) {
            const p = f.probs[t][i]; const am = p.indexOf(Math.max(...p));
            if (am === s.ids[s.targets[t][i]]) hit[t]++;
          }
        }
      }
      return hit.map(h => h / tot);
    }

    // The word the readout names for question t (0 attached, 1 previous) at each position.
    function answers(f, t) { return f.probs[t].map(p => VOCAB[p.indexOf(Math.max(...p))]); }

    return { params, parse, sample, forward, lossAndGrad, trainStep, accuracy, answers, vocab: VOCAB, d, seen, usePos, get step() { return step; } };
  }

  // Every sentence the grammar can make, with integer weights proportional to its
  // probability: an optional adjective is absent with probability 1/2, and each of the three
  // adjectives has 1/6, so "absent" weighs 3 and each adjective 1. 5184 sentences.
  function allSentences() {
    const out = [];
    for (const d1 of DET) for (const a1 of [null, ...ADJ]) for (const n1 of N1) for (const v of VERB)
      for (const p of PREP) for (const d2 of DET) for (const a2 of [null, ...ADJ]) for (const n2 of N2) {
        const ws = [d1, ...(a1 ? [a1] : []), n1, v, p, d2, ...(a2 ? [a2] : []), n2];
        out.push({ s: parse(ws), w: (a1 ? 1 : 3) * (a2 ? 1 : 3) });
      }
    return out;
  }

  // The best accuracy any order-blind model can reach on each question, exactly. Without
  // positions an attention layer is permutation-equivariant, so a word's output, and hence
  // its answer, depends only on the bag of words and on which word it is: two copies of
  // "the" in one sentence must give the same answer, and so must "the cat ... a mat" and
  // "a cat ... the mat". The ceiling picks the most likely answer for each (bag, word).
  function orderBlindCeiling() {
    const sents = allSentences();
    return [0, 1].map(t => {
      const tbl = new Map(); let tot = 0n;
      for (const { s, w } of sents) {
        const bag = [...s.ws].sort().join(' ');
        s.ws.forEach((tok, i) => {
          tot += BigInt(w);
          const key = bag + '|' + tok, ans = s.ws[s.targets[t][i]];
          if (!tbl.has(key)) tbl.set(key, new Map());
          const m = tbl.get(key); m.set(ans, (m.get(ans) || 0n) + BigInt(w));
        });
      }
      let best = 0n;
      for (const m of tbl.values()) best += [...m.values()].reduce((a, b) => (a > b ? a : b));
      const gcd = (a, b) => (b ? gcd(b, a % b) : a), g = gcd(best, tot);
      return { num: Number(best / g), den: Number(tot / g), value: Number(best) / Number(tot) };
    });
  }

  // A model's accuracy averaged over every sentence of the grammar, weighted by probability.
  function exactAccuracy(model) {
    const hit = [0, 0]; let tot = 0;
    for (const { s, w } of allSentences()) {
      const f = model.forward(s);
      for (let i = 0; i < s.n; i++) {
        tot += w;
        for (let t = 0; t < 2; t++) {
          const p = f.probs[t][i];
          if (p.indexOf(Math.max(...p)) === s.ids[s.targets[t][i]]) hit[t] += w;
        }
      }
    }
    return hit.map(h => h / tot);
  }

  // Random queries and keys with independent N(0, 1) entries, as in the variance argument
  // of Vaswani et al. (2017, footnote 4). For each dimension d, `trials` queries are each
  // scored against nKeys keys, unscaled and divided by sqrt(d). Per d it reports the
  // standard deviation of the scores, the mean largest softmax weight in a row, and the
  // mean size of the softmax's gradient: the Frobenius norm of its Jacobian diag(p) - p p^T.
  // Each d draws from its own stream (seeded by seed and d), so one d can be computed alone.
  function scaleStudy(dims, nKeys, trials, seed) {
    function softStats(s) {
      const m = Math.max(...s), e = s.map(x => Math.exp(x - m)), z = e.reduce((a, b) => a + b, 0);
      const p = e.map(x => x / z);
      // ||diag(p) - p p^T||_F^2 = sum_i p_i^2 (1 - p_i)^2 + sum_{i != j} p_i^2 p_j^2
      const s2 = p.reduce((a, x) => a + x * x, 0);
      let f2 = 0;
      for (const x of p) f2 += x * x * (1 - x) * (1 - x) + x * x * (s2 - x * x);
      return { max: Math.max(...p), grad: Math.sqrt(f2) };
    }
    return dims.map(d => {
      const rand = mulberry32(seed * 7919 + d);
      const gauss = () => { let u = 0, v = 0; while (!u) u = rand(); v = rand(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
      let ss = 0, cnt = 0, maxU = 0, maxS = 0, gU = 0, gS = 0;
      const sq = Math.sqrt(d);
      for (let t = 0; t < trials; t++) {
        const q = Array.from({ length: d }, gauss);
        const raw = [];
        for (let j = 0; j < nKeys; j++) {
          let s = 0;
          for (let c = 0; c < d; c++) s += q[c] * gauss();
          raw.push(s); ss += s * s; cnt++;
        }
        const u = softStats(raw), sc = softStats(raw.map(x => x / sq));
        maxU += u.max; maxS += sc.max; gU += u.grad; gS += sc.grad;
      }
      const sd = Math.sqrt(ss / cnt);
      return { d, sdRaw: sd, sdScaled: sd / sq, maxRaw: maxU / trials, maxScaled: maxS / trials, gradRaw: gU / trials, gradScaled: gS / trials };
    });
  }

  const STUDY_DIMS = [1, 2, 4, 8, 16, 32, 64, 128, 256, 512, 1024];

  function runChecks() {
    const out = [];
    const ok = (name, cond, detail) => out.push({ name, ok: !!cond, detail });

    // Backprop matches finite differences, with and without positions.
    for (const positions of [true, false]) {
      const m = makeAttnModel(7, { positions });
      const sents = [m.sample(), m.sample()];
      const { g } = m.lossAndGrad(sents);
      const L = () => m.lossAndGrad(sents).loss;
      let worst = 0;
      [[m.params.Wq[0], 0], [m.params.Wk[1], 3], [m.params.Wv[0], 4], [m.params.U[1], 7]].forEach(([W, gi]) => {
        for (const [r, c] of [[0, 1], [2, 3], [1, 5]]) {
          const h = 1e-5, w0 = W[r][c];
          W[r][c] = w0 + h; const lp = L(); W[r][c] = w0 - h; const lm = L(); W[r][c] = w0;
          const num = (lp - lm) / (2 * h), an = g[gi][r][c];
          worst = Math.max(worst, Math.abs(num - an) / Math.max(1e-6, Math.abs(num) + Math.abs(an)));
        }
      });
      ok(`gradient check (${positions ? 'with' : 'without'} positions)`, worst < 1e-4, `max relative error ${worst.toExponential(1)}`);
    }

    // Without positions the layer is permutation-equivariant: shuffle the words and every
    // output moves with its word, unchanged. With positions it is not.
    const sent = parse(['the', 'cat', 'sat', 'on', 'the', 'mat']);
    const perm = [3, 5, 0, 2, 1, 4];
    const shuffled = { ids: perm.map(i => sent.ids[i]), n: 6 };
    const diff = (m) => {
      const a = m.forward(sent).z, b = m.forward(shuffled).z;
      let mx = 0; perm.forEach((src, i) => a[src].forEach((x, c) => { mx = Math.max(mx, Math.abs(x - b[i][c])); }));
      return mx;
    };
    const eqNo = diff(makeAttnModel(11, { positions: false })), eqYes = diff(makeAttnModel(11));
    ok('no positions: shuffled outputs equal the original outputs, moved', eqNo < 1e-12, `max difference ${eqNo.toExponential(1)}`);
    ok('with positions: shuffling changes the outputs', eqYes > 0.01, `max difference ${eqYes.toFixed(3)}`);

    // The grammar and the order-blind ceilings quoted in the caption (11/14 and 17/24).
    const all = allSentences();
    ok('grammar has 5184 sentences, weights sum to 2 x 6 x 27 x 2 x 6 x 3 = 11664', all.length === 5184 && all.reduce((a, x) => a + x.w, 0) === 11664, `${all.length}`);
    const ceil = orderBlindCeiling();
    ok('order-blind ceiling, attached word = 11/14 (78.6%)', ceil[0].num === 11 && ceil[0].den === 14, `${ceil[0].num}/${ceil[0].den}`);
    ok('order-blind ceiling, previous word = 17/24 (70.8%)', ceil[1].num === 17 && ceil[1].den === 24, `${ceil[1].num}/${ceil[1].den}`);

    // The page's position-free model (seed 1, 400 steps) stays below the ceiling.
    const m = makeAttnModel(1, { positions: false });
    for (let i = 0; i < 400; i++) m.trainStep(16, 0.03);
    const acc = exactAccuracy(m);
    ok('position-free model, seed 1, is below both ceilings', acc[0] <= ceil[0].value + 1e-12 && acc[1] <= ceil[1].value + 1e-12,
      `attached ${(acc[0] * 100).toFixed(1)}%, previous ${(acc[1] * 100).toFixed(1)}%`);

    // The scaling study at its default (8 keys, 400 queries per d, seed 5).
    const st = scaleStudy(STUDY_DIMS, 8, 400, 5);
    const at = d => st.find(r => r.d === d);
    ok('unscaled score sd grows like sqrt(d): within 5% at d = 64 and 1024',
      Math.abs(at(64).sdRaw / 8 - 1) < 0.05 && Math.abs(at(1024).sdRaw / 32 - 1) < 0.05, `${at(64).sdRaw.toFixed(2)}, ${at(1024).sdRaw.toFixed(2)}`);
    ok('scaled score sd stays near 1 at every d (within 10%)', st.every(r => Math.abs(r.sdScaled - 1) < 0.1),
      st.map(r => r.sdScaled.toFixed(2)).join(' '));
    const big = at(1024);
    ok('scaled: largest weight and gradient flat for d >= 4 (within 10% of d = 1024)',
      st.filter(r => r.d >= 4).every(r => Math.abs(r.maxScaled / big.maxScaled - 1) < 0.1 && Math.abs(r.gradScaled / big.gradScaled - 1) < 0.1),
      `max ${at(4).maxScaled.toFixed(2)} to ${big.maxScaled.toFixed(2)}`);
    ok('unscaled at d = 64: largest weight 0.85 to 0.9, gradient 0.35 to 0.5 of scaled',
      at(64).maxRaw > 0.85 && at(64).maxRaw < 0.9 && at(64).gradRaw / at(64).gradScaled > 0.35 && at(64).gradRaw / at(64).gradScaled < 0.5,
      `max ${at(64).maxRaw.toFixed(3)}, gradient ratio ${(at(64).gradRaw / at(64).gradScaled).toFixed(2)}`);
    ok('unscaled at d = 1024: largest weight above 0.95, gradient under 0.15 of scaled',
      big.maxRaw > 0.95 && big.gradRaw / big.gradScaled < 0.15, `max ${big.maxRaw.toFixed(3)}, ratio ${(big.gradRaw / big.gradScaled).toFixed(2)}`);
    return out;
  }

  const ML03 = { mulberry32, VOCAB, parse, makeAttnModel, allSentences, orderBlindCeiling, exactAccuracy, scaleStudy, STUDY_DIMS, runChecks };
  root.ML03 = ML03;
  if (typeof module !== 'undefined' && module.exports) module.exports = ML03;
})(typeof window !== 'undefined' ? window : globalThis);
