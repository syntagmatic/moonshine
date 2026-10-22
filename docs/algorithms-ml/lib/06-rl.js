// Helper for 06-reinforcement-learning.html: the grid world, tabular Q-learning, value
// iteration and the maximization-bias example, as plain functions the figures call.
// Attaches the global ML06 (and module.exports in node). Touches no DOM at load time.
(function (root) {
  'use strict';

  // Same grid as the page: 7x7, start (0,0), goal (6,6) +10, pits (2,3) and (4,2) -10, other moves -1.
  const ROWS = 7, COLS = 7, START = [0, 0], GOAL = [6, 6], PITS = [[2, 3], [4, 2]];
  const ACTIONS = [[-1, 0], [0, 1], [1, 0], [0, -1]]; // up, right, down, left
  const R_STEP = -1, R_GOAL = 10, R_PIT = -10;
  const NS = ROWS * COLS;
  const idx = (r, c) => r * COLS + c;
  const KIND = new Int8Array(NS); // 0 normal, 1 goal, 2 pit
  KIND[idx(GOAL[0], GOAL[1])] = 1;
  for (const [r, c] of PITS) KIND[idx(r, c)] = 2;
  const terminal = s => KIND[s] !== 0;
  const reward = s => KIND[s] === 1 ? R_GOAL : KIND[s] === 2 ? R_PIT : R_STEP;
  // Deterministic move; bumping the boundary leaves the agent in place.
  const NEXT = new Int16Array(NS * 4);
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) for (let a = 0; a < 4; a++) {
    let nr = r + ACTIONS[a][0], nc = c + ACTIONS[a][1];
    if (nr < 0 || nr >= ROWS || nc < 0 || nc >= COLS) { nr = r; nc = c; }
    NEXT[idx(r, c) * 4 + a] = idx(nr, nc);
  }
  const S0 = idx(START[0], START[1]);

  function mulberry32(seed) {
    return function () {
      seed |= 0; seed = seed + 0x6D2B79F5 | 0;
      let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  // First maximal action, as the page's bestAction (ties go to the lowest index).
  function argmax(Q, s) {
    let b = 0, v = Q[s * 4];
    for (let a = 1; a < 4; a++) if (Q[s * 4 + a] > v) { v = Q[s * 4 + a]; b = a; }
    return b;
  }
  function maxQ(Q, s) { const o = s * 4; return Math.max(Q[o], Q[o + 1], Q[o + 2], Q[o + 3]); }
  // Greedy route length from the start, or -1 if it revisits a cell or ends in a pit.
  function greedyLength(Q) {
    let s = S0, n = 0;
    const seen = new Uint8Array(NS);
    while (!terminal(s)) {
      if (seen[s]) return -1;
      seen[s] = 1;
      s = NEXT[s * 4 + argmax(Q, s)];
      n++;
    }
    return KIND[s] === 1 ? n : -1;
  }
  // One Q-learning episode, the page's update: random action with probability eps
  // (the random draw may pick the greedy action too), capped at 200 steps.
  function qEpisode(Q, eps, alpha, gamma, rng) {
    let s = S0, steps = 0, total = 0;
    while (!terminal(s) && steps < 200) {
      const a = rng() < eps ? Math.floor(rng() * 4) : argmax(Q, s);
      const s2 = NEXT[s * 4 + a], r = reward(s2);
      Q[s * 4 + a] += alpha * (r + gamma * maxQ(Q, s2) - Q[s * 4 + a]);
      total += r; s = s2; steps++;
    }
    return total;
  }
  // One seeded run: per-episode reward and greedy route length.
  function qRun(seed, eps, alpha, episodes, gamma = 0.9) {
    const Q = new Float64Array(NS * 4), rng = mulberry32(seed);
    const rewards = new Float64Array(episodes), greedy = new Int16Array(episodes);
    for (let e = 0; e < episodes; e++) {
      rewards[e] = qEpisode(Q, eps, alpha, gamma, rng);
      greedy[e] = greedyLength(Q);
    }
    // First episode after which the greedy route is the 12-step optimum for good.
    let settled = null;
    for (let e = episodes - 1; e >= 0 && greedy[e] === 12; e--) settled = e + 1;
    return { rewards, greedy, settled };
  }
  function median(xs) {
    const s = Array.from(xs).sort((a, b) => a - b), m = s.length >> 1;
    return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
  }
  function quantile(xs, q) {
    const s = Array.from(xs).sort((a, b) => a - b);
    const i = (s.length - 1) * q, lo = Math.floor(i), hi = Math.ceil(i);
    return s[lo] + (s[hi] - s[lo]) * (i - lo);
  }
  // Sweep cell: SEEDS runs at (eps, alpha). Mean reward per episode over the whole run,
  // and the episode at which the greedy route settles (null runs never settle).
  function sweepCell(eps, alpha, seeds, episodes) {
    const runs = [];
    for (let s = 1; s <= seeds; s++) runs.push(qRun(s, eps, alpha, episodes));
    const meanReward = runs.map(r => r.rewards.reduce((x, y) => x + y, 0) / episodes);
    const settled = runs.map(r => r.settled);
    return { runs, meanReward, settled, medReward: median(meanReward),
      nSettled: settled.filter(x => x !== null).length,
      medSettled: settled.every(x => x !== null) ? median(settled) : null };
  }
  const SWEEP_EPS = [0.01, 0.05, 0.1, 0.2, 0.3, 0.5, 0.7, 0.9];
  const SWEEP_ALPHA = [0.05, 0.1, 0.2, 0.4, 0.7, 1];

  // Value iteration with a slip probability: the intended move happens with probability
  // 1 - slip, each perpendicular move with slip / 2. Synchronous sweeps from V = 0.
  function transitions(slip) {
    const T = [];
    for (let s = 0; s < NS; s++) for (let a = 0; a < 4; a++) {
      const list = [[NEXT[s * 4 + a], 1 - slip]];
      if (slip > 0) for (const b of [(a + 1) % 4, (a + 3) % 4]) list.push([NEXT[s * 4 + b], slip / 2]);
      T.push(list);
    }
    return T;
  }
  function backup(V, T, gamma) {
    const out = new Float64Array(NS);
    for (let s = 0; s < NS; s++) {
      if (terminal(s)) continue;
      let best = -Infinity;
      for (let a = 0; a < 4; a++) {
        let q = 0;
        for (const [s2, p] of T[s * 4 + a]) q += p * (reward(s2) + gamma * V[s2]);
        if (q > best) best = q;
      }
      out[s] = best;
    }
    return out;
  }
  // Max-norm error of each sweep against the fixed point (found by iterating to convergence).
  function viErrors(gamma, slip, sweeps) {
    const T = transitions(slip);
    let V = new Float64Array(NS);
    for (let i = 0; i < 5000; i++) {
      const W = backup(V, T, gamma);
      let d = 0;
      for (let s = 0; s < NS; s++) d = Math.max(d, Math.abs(W[s] - V[s]));
      V = W;
      if (d === 0) break;
    }
    const Vstar = V;
    const errs = [];
    let U = new Float64Array(NS);
    for (let k = 0; k <= sweeps; k++) {
      let e = 0;
      for (let s = 0; s < NS; s++) e = Math.max(e, Math.abs(U[s] - Vstar[s]));
      errs.push(e);
      U = backup(U, T, gamma);
    }
    return { errs, Vstar };
  }

  // Maximization bias (Sutton and Barto, Example 6.7): from A, "right" ends with reward 0,
  // "left" moves to B with reward 0; from B each of nB actions ends with a reward drawn
  // from a normal with mean -0.1 and variance 1. Epsilon-greedy, eps 0.1, alpha 0.1, gamma 1.
  function gauss(rng) {
    let u = 0, v = 0;
    while (u === 0) u = rng();
    v = rng();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  }
  function pickEps(q, eps, rng) {
    if (rng() < eps) return Math.floor(rng() * q.length);
    let best = 0;
    for (let a = 1; a < q.length; a++) if (q[a] > q[best]) best = a;
    // Break ties at random, as an all-zero start would otherwise always pick action 0.
    const ties = [];
    for (let a = 0; a < q.length; a++) if (q[a] === q[best]) ties.push(a);
    return ties.length > 1 ? ties[Math.floor(rng() * ties.length)] : best;
  }
  // One run of each learner, seeded by its run number so that chunked and whole
  // computations agree. Adds 1 to left[e] for each episode e that goes left from A.
  function maxBiasRun(run, episodes, nB, leftQ, leftD, mean = -0.1, eps = 0.1, alpha = 0.1) {
    const rng = mulberry32(7919 * (run + 1));
    // Q-learning. A's actions: 0 = left, 1 = right.
    const A = [0, 0], B = new Float64Array(nB);
    for (let e = 0; e < episodes; e++) {
      if (pickEps(A, eps, rng) === 1) { A[1] += alpha * (0 - A[1]); continue; }
      leftQ[e]++;
      let m = -Infinity;
      for (let b = 0; b < nB; b++) if (B[b] > m) m = B[b];
      A[0] += alpha * (0 + m - A[0]);
      const b = pickEps(B, eps, rng);
      B[b] += alpha * (mean + gauss(rng) - B[b]);
    }
    // Double Q-learning: act on the sum of two tables; each update picks one table at random,
    // chooses the best next action with it and evaluates that action with the other.
    const A1 = [0, 0], A2 = [0, 0], B1 = new Float64Array(nB), B2 = new Float64Array(nB);
    const sumA = [0, 0], sumB = new Float64Array(nB);
    for (let e = 0; e < episodes; e++) {
      sumA[0] = A1[0] + A2[0]; sumA[1] = A1[1] + A2[1];
      const a = pickEps(sumA, eps, rng);
      const [Au, Bu, Be] = rng() < 0.5 ? [A1, B1, B2] : [A2, B2, B1];
      if (a === 1) { Au[1] += alpha * (0 - Au[1]); continue; }
      leftD[e]++;
      let bStar = 0;
      for (let b = 1; b < nB; b++) if (Bu[b] > Bu[bStar]) bStar = b;
      Au[0] += alpha * (0 + Be[bStar] - Au[0]);
      for (let b = 0; b < nB; b++) sumB[b] = B1[b] + B2[b];
      const b = pickEps(sumB, eps, rng);
      const Bt = rng() < 0.5 ? B1 : B2;  // B's actions end the episode, so the target is just the reward
      Bt[b] += alpha * (mean + gauss(rng) - Bt[b]);
    }
  }
  // Fraction of runs going left from A at each episode, for both learners.
  function maxBias(runs, episodes, nB) {
    const leftQ = new Float64Array(episodes), leftD = new Float64Array(episodes);
    for (let r = 0; r < runs; r++) maxBiasRun(r, episodes, nB, leftQ, leftD);
    for (let e = 0; e < episodes; e++) { leftQ[e] /= runs; leftD[e] /= runs; }
    return { leftQ, leftD };
  }
  const MB_ACTIONS = [1, 2, 5, 10, 20, 50, 100];

  function runChecks() {
    const out = [];
    const ok = (name, cond, detail) => out.push({ name, ok: !!cond, detail });
    // Grid facts.
    let bfs = new Int16Array(NS).fill(-1), q = [S0]; bfs[S0] = 0;
    while (q.length) { const s = q.shift(); if (terminal(s)) continue; for (let a = 0; a < 4; a++) { const t = NEXT[s * 4 + a]; if (bfs[t] < 0 && KIND[t] !== 2) { bfs[t] = bfs[s] + 1; q.push(t); } } }
    ok('shortest pit-free route from start to goal is 12 steps', bfs[idx(6, 6)] === 12, String(bfs[idx(6, 6)]));

    // Figure 3: value iteration.
    const det = viErrors(0.9, 0, 60);
    ok('deterministic grid, gamma 0.9: value iteration exact at sweep 12, not before', det.errs[12] === 0 && det.errs[11] > 0,
      `error at 11: ${det.errs[11].toFixed(4)}`);
    const vStart = -10 + 20 * Math.pow(0.9, 11);
    ok('V*(start) = -10 + 20 * 0.9^11 = -3.72', Math.abs(det.Vstar[S0] - vStart) < 1e-12, det.Vstar[S0].toFixed(4));
    // Distance to the goal avoiding pits, by BFS from the goal.
    const dist = new Int16Array(NS).fill(-1), qq = [idx(6, 6)]; dist[idx(6, 6)] = 0;
    while (qq.length) { const t = qq.shift(); for (let s = 0; s < NS; s++) if (!terminal(s) && dist[s] < 0) for (let a = 0; a < 4; a++) if (NEXT[s * 4 + a] === t) { dist[s] = dist[t] + 1; qq.push(s); break; } }
    let posOk = true, nPos = 0;
    for (let s = 0; s < NS; s++) if (!terminal(s)) { const pos = det.Vstar[s] > 0; if (pos) nPos++; if (pos !== (dist[s] <= 7)) posOk = false; }
    ok('exact values are positive exactly for the 31 cells within 7 steps of the goal', posOk && nPos === 31, `${nPos} positive`);
    let boundOk = true, worst = 0;
    for (const slip of [0, 0.05, 0.1, 0.2, 0.3]) for (const g of [0.5, 0.7, 0.9, 0.99]) {
      const r = viErrors(g, slip, 60);
      r.errs.forEach((e, k) => { const ratio = e / (Math.pow(g, k) * r.errs[0]); if (ratio > worst) worst = ratio; if (ratio > 1 + 1e-12) boundOk = false; });
    }
    ok('error never exceeds gamma^k times the starting error (slip 0 to 0.3, gamma 0.5 to 0.99)', boundOk, `max ratio ${worst.toFixed(4)}`);
    const s10 = viErrors(0.9, 0.1, 200);
    const below = s10.errs.findIndex(e => e < 1e-6), boundBelow = Math.ceil(Math.log(1e-6 / s10.errs[0]) / Math.log(0.9));
    ok('slip 0.1, gamma 0.9: error below 1e-6 well before the bound promises it', below > 0 && below < boundBelow / 3, `sweep ${below} vs bound ${boundBelow}`);

    // Figure 5: the sweep (20 seeds, 300 episodes).
    const grid = SWEEP_EPS.map(e => SWEEP_ALPHA.map(a => sweepCell(e, a, 20, 300)));
    let allSettle = true;
    SWEEP_EPS.forEach((e, i) => SWEEP_ALPHA.forEach((a, j) => { if (a >= 0.1 && e <= 0.5 && grid[i][j].nSettled !== 20) allSettle = false; }));
    ok('alpha >= 0.1 and epsilon <= 0.5: all 20 seeds settle on the 12-step route within 300 episodes', allSettle, '');
    const a01 = SWEEP_ALPHA.indexOf(0.1);
    const rows = SWEEP_EPS.map((e, i) => i).filter(i => SWEEP_EPS[i] <= 0.5);
    const rowRange = rows.map(i => grid[i][a01].medSettled - grid[i][SWEEP_ALPHA.length - 1].medSettled);
    const colRange = SWEEP_ALPHA.map((a, j) => j).filter(j => j >= a01).map(j => {
      const v = rows.map(i => grid[i][j].medSettled); return Math.max(...v) - Math.min(...v); });
    ok('settling time varies more with alpha (each row) than with epsilon (each column), epsilon <= 0.5',
      Math.min(...rowRange) > Math.max(...colRange), `min row range ${Math.min(...rowRange)}, max column range ${Math.max(...colRange)}`);
    const drop = SWEEP_ALPHA.map((a, j) => grid[0][j].medReward - grid[SWEEP_EPS.length - 1][j].medReward);
    ok('reward per episode falls by more than 15 from epsilon 0.01 to 0.9 at every alpha', drop.every(d => d > 15), drop.map(d => d.toFixed(1)).join(', '));
    const fastest = SWEEP_EPS.every((e, i) => { const v = grid[i].map(c => c.medSettled); return v[v.length - 1] !== null && v.every(x => x === null || x >= v[v.length - 1]); });
    ok('alpha = 1 settles fastest (median) at every epsilon', fastest, '');
    const iA = SWEEP_EPS.indexOf(0.1), iB = SWEEP_EPS.indexOf(0.5), j2 = SWEEP_ALPHA.indexOf(0.2);
    ok('Figure 4 settings (alpha 0.2, epsilon 0.1 and 0.5): both settle in 20 of 20 seeds, larger epsilon earns less',
      grid[iA][j2].nSettled === 20 && grid[iB][j2].nSettled === 20 && Math.max(...grid[iB][j2].meanReward) < Math.min(...grid[iA][j2].meanReward),
      `median reward ${grid[iA][j2].medReward.toFixed(1)} vs ${grid[iB][j2].medReward.toFixed(1)}`);

    // Figure 7: maximization bias (1000 runs, as the page).
    const mb10 = maxBias(1000, 300, 10), mb1 = maxBias(1000, 300, 1);
    const peakQ = Math.max(...mb10.leftQ.slice(0, 50)), peakD = Math.max(...mb10.leftD.slice(0, 50));
    const tailMean = a => Array.from(a.slice(250)).reduce((x, y) => x + y, 0) / 50;
    ok('10 actions from B: Q-learning goes left in over 85% of runs early on; double Q never above 55%', peakQ > 0.85 && Math.max(...mb10.leftD) < 0.55, `${peakQ.toFixed(3)}, ${peakD.toFixed(3)}`);
    ok('10 actions from B: over episodes 251 to 300 Q-learning still goes left more than double Q-learning, which is within 3 points of 5%',
      tailMean(mb10.leftQ) > tailMean(mb10.leftD) + 0.03 && Math.abs(tailMean(mb10.leftD) - 0.05) < 0.03, `${tailMean(mb10.leftQ).toFixed(3)} vs ${tailMean(mb10.leftD).toFixed(3)}`);
    let maxGap1 = 0;
    for (let e = 0; e < 300; e++) maxGap1 = Math.max(maxGap1, Math.abs(mb1.leftQ[e] - mb1.leftD[e]));
    ok('1 action from B: the two learners never go left more than 52% of the time (nothing to maximize over)', Math.max(...mb1.leftQ) < 0.52 && Math.max(...mb1.leftD) < 0.52, `largest gap between curves ${maxGap1.toFixed(3)}`);
    return out;
  }

  const ML06 = { ROWS, COLS, NS, idx, NEXT, KIND, S0, terminal, reward, mulberry32, argmax, maxQ, greedyLength,
    qEpisode, qRun, sweepCell, SWEEP_EPS, SWEEP_ALPHA, median, quantile, transitions, backup, viErrors, maxBiasRun, maxBias, MB_ACTIONS, runChecks };
  root.ML06 = ML06;
  if (typeof module !== 'undefined' && module.exports) module.exports = ML06;
})(typeof window !== 'undefined' ? window : globalThis);
