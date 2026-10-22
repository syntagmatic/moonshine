# Sheaves 06 enrichment, second wave (2026-10-21)

New Figure 6 (stalk width against number of classes, chosen and learned maps, on seeded synthetic
graphs), all six captions cut to 50 words or fewer, prose cut 40%, and `lib/nsd.js`'s series-test
failure fixed. Helper `docs/sheaves/lib/06-stalks.js` (global `SH06`, 7 checks); learned half of
Figure 6 precomputed by `scripts/sh-06-stalks.mjs` into `docs/sheaves/data/06-stalks.js`
(about 8 minutes in node; 600 training runs). Paper source read this session: arXiv:2202.04579v4
LaTeX (Sec. 6 "Synthetic experiments", App. F two-dimensional synthetic experiment).

Word counts (paragraph text outside figures; a math span counts as one word): prose 2652 -> 1590,
captions 638 -> 287 (145, 97, 150, 128, 118 -> 48, 46, 49, 49, 48, and 47 for the new one).

| claim | verdict | source or derivation | note |
|---|---|---|---|
| Synthetic graphs: k classes of 20 nodes, spanning tree across classes then extra edges to 2n edges, 20% within a class; features at radius 1 on the ray at angle 2 pi c / k plus unit Gaussian noise; split 80/20 | computed | `SH06.instance`; check "100 instances: connected, 2n edges, homophily 0.2" over k = 2..6, seeds 1..20 | labelled synthetic in caption and prose |
| O(2) sheaf (F = R(-2 pi c / k)) puts class c on one ray in the limit, for any k | derived + computed | gauge-equivalent to the constant R^2 sheaf (turn class c's stalk by 2 pi c / k); check: 4000 steps leave every node within 6.4e-16 rad of its class ray, k = 3, 5; O(2) diffusion equals plain diffusion in the rotated frame to 6.7e-16 | |
| 32 steps, chosen O(2): 100.0% test accuracy at every k = 2..6 | computed | `SH06` check and Figure 6 readout in Chromium | |
| 32 steps, O(1) signs (sign (-1)^c): 100.0, 63.7, 35.0, 33.0, 20.4% for k = 2..6; features alone 80.6, 60.4, 56.3, 44.8, 37.1% | computed | `SH06` check (k = 2, 3, 6) and node table `scratchpad/sh-06/fixed.txt`; same in the page readout | 20 seeds per k |
| Prop. 13's 2d = 4 class bound "does not show" because it counts one-vs-rest hyperplanes while a softmax layer cuts the plane into sectors | derived + computed | k rays from the origin are separated by argmax of w_c . x with w_c along each ray; k = 5, 6 give 100.0% | Def. 7 is hyperplane separation of each class from the rest (paper Sec. 3); App. F says beyond C = 4 classes are "not guaranteed ... linearly separable in 2D. However, they are still well separated" |
| Plain diffusion ends below chance, near guessing the largest training class (below 1/k because classes are balanced overall) | computed | 32 steps plain: 31.3, 28.7 (node 28.8), 13.1, 13.5, 12.1%; largest-training-class guess 35.6, 20.4, 11.6, 9.8, 8.8% | first tried explanation ("nodes look like their other-class neighbours") was tested and rejected: wrong predictions name a neighbour's class at the random rate (0.65 vs 0.68 at k = 4) |
| Plain k = 3 at 32 steps is 28.7% in Chromium, 28.8% in node | computed | one test node in one seed flips between engines (a borderline fit); no quoted number depends on it | |
| 32 steps learned: rotations 63.1, 37.1, 29.7, 28.3, 17.3%; scalars 79.4, 50.0, 44.4, 31.3, 27.3% | computed (precomputed) | `scripts/sh-06-stalks.mjs`, `data/06-stalks.js`; check recomputes 4 runs and matches their stored counts | |
| Learned rotations beat the features alone on 6 of 100 graphs at 32 steps, learned scalars on 22 | computed | per-seed comparison of `data/06-stalks.js` with `SH06.fixedRow('none')` (2 steps: 9 and 26; 8 steps: 4 and 27) | the 20-seed rule: the "learned below features" claim holds on 94 and 78 of 100 graphs |
| Both learned kinds average below the features alone at every k and depth except scalars on two classes at 2 and 8 steps (81.9, 85.6 vs 80.6%) | computed | `data/06-stalks.js` means against the fixed table | |
| Learned scalars on two classes at 2 steps: median transport -0.995 across classes, -0.517 within | computed | `SH06_LEARNED.scalar[2][0]` (median over all edges of the 20 graphs) | paper Sec. 6 reports negative transport on all edges of its bipartite experiment; here it is negative within classes too |
| With k >= 3 and 8 or 32 steps the learned scalars' median transport is within 0.05 of zero | computed | `SH06_LEARNED.scalar[8]`, `[32]`, rows k = 3..6: largest magnitude 0.044 | matches the WebKB collapse of Figure 5 |
| Learned rotations disagree with the paper's App. F ordering: there the 2-D bundle beat the 1-D sheaf on 3 classes; here learned rotations score below learned scalars at every k and depth | computed | `data/06-stalks.js` | reported as found; not tuned. Two variants checked at k = 3, 8 steps, 10 seeds: 1000 epochs at lr 0.02 (43.3% test, same as default) and 4x larger initial V (35.0%) |
| Learned maps: Phi(x_v, x_u) from the input features, held fixed over the steps; Adam lr 0.05, 300 epochs, no weight decay, no dropout, test accuracy at the last epoch; fixed maps use the same linear layer and recipe | design | `SH06.learned`, `SH06.fit` | paper Sec. 6: "we learn a sheaf at t=0 as a function of X(0), and we keep the sheaf constant over time" |
| Figure 4 caption: "about half a minute" per graph | verified (kept as "about 30 s") | ledger row 153 (25 to 38 s) | |
| Figures 1 to 5 readouts and every number kept in the prose | re-verified | headless runs at 1200 and 390 px, light, dark, reduced motion: F1 16 -> 12 / 20, c = 0.226, lambda_1 0.151; F2 separable at 65 not 64, class 1 only at 180; F3 all Texas/Cornell/Wisconsin percentages; F4 Texas 83.0 / 60.3 / 81.6 / 70.0 and full layer 83.0 / 80.0 / 79.7 / 83.8; F5 50/13, 103/54 deg | no errors found in existing figures |
| Cornell and Wisconsin per-model means (73.8/46.5/74.3/56.8; 84.9/61.6/83.9/72.9) | cut from prose | still in LEDGER.md row 100 and in the Figure 4 readout | prose now says "the same order" |
| "At 120 deg the classes are evenly spaced, as in Proposition 13" | cut | | |

## nsd.js

`runChecks` read `Sheaf` at call time, but `scripts/series-test.mjs` runs each library's checks right
after loading it and `nsd.js` sorts before `sheaf-math.js`, so it threw. It now falls back to a dense
coboundary Laplacian (delta^T delta built in the check, independent of `applyDelta`) when `Sheaf` is
absent, and names which one it used. In the page and in `tests/sheaves.html` it still uses
`sheaf-math.js`. Also exported more autodiff pieces in `NSD._ops` for the helper. Nothing the page
computes changed: Figure 4 and 5 readouts identical before and after.

## Tried and dropped

- Learned NSD (the page's Figure 4 models, input network, dropout, early stopping) on small synthetic graphs (40 to 80 nodes): test sets of 16 to 32 nodes made the means too noisy to read a trend.
- Oversmoothing as Dirichlet energy against depth: each operator drives its own energy to zero, so the curves only restate the spectral gap. Depth is instead the control of Figure 6, where plain diffusion's fall below chance and the O(2) sheaf's rise to 100% show it.
- An "ideal" d = 1 sheaf for k > 2 other than signs by class parity: no canonical choice; O(1) maps are exactly signs, so parity is the natural O(1) bundle.
