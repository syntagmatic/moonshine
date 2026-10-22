# Enrichment ledger: 02 Backpropagation (2026-10-21)

Two new computed figures (3: gradient check, 4: cost of a full gradient), wrong ReLU numbers in
the deep-network prose fixed, Figure 1 caption cut, prose 837 to 748 words, captions 227 to 294
(prose = `<p>` text outside figures, header and footer; captions = `.figure-caption` text).
Helper `docs/algorithms-ml/lib/02-backprop.js` (global `ML02`) holds the arithmetic and 11
checks. Old Figures 3 and 4 are now 5 and 6. `motion.js` moved to the top of `<head>`. Audit:
node replica of the page's `layerGradients` over 30 to 60 seeds; Playwright drives at 1200 and
390 px, light and dark, motion on and reduced.

| claim | verdict | source or derivation | note |
|---|---|---|---|
| Fig 2 edge labels: output-weight gradients -0.082, -0.106, -0.073 | computed (rechecked) | `ML02.smallGrad` on `smallNet(42)` (same draws as `createNetwork(42)`), inputs 0.6, 0.4, target 0.85 | backprop matches central differences on all 13 parameters to 2.5e-12 |
| Prose: nudging a weight by eps and dividing the loss change by eps estimates the gradient; large nudges feel the curve bend, tiny ones drown in rounding, two-sided cancels most of the bending | derived | Taylor: one-sided error eps L''/2 + O(u L/eps); two-sided eps^2 L'''/6 + O(u L/eps) | |
| Fig 3 caption: both errors fall, bottom out and rise again; one-sided best near sqrt u, two-sided near cbrt u, u the rounding unit | computed + derived | `gradCheck` on the 97-point eps grid the figure plots; default weight h1 -> a: one-sided best 3.0e-9 at eps 4.6e-8 (sqrt u = 1.5e-8), two-sided 9.0e-13 at 6.8e-6 (cbrt u = 6.1e-6). Optimal step balancing the two error terms scales as u^(1/2) and u^(1/3) | across the 12 weights with gradient above 1e-3: one-sided best steps 3e-9 to 1e-6, two-sided 5e-7 to 7e-5, two-sided better at its best for all 12 |
| Fig 3 single precision: every operation rounded with Math.fround | computed | best two-sided error 2e3x to 6e6x worse than double for every weight (default weight: 3.3e-6 at eps 1.5e-2) | the button is not mentioned in prose |
| Prose: nudging costs a forward pass per weight, two for the two-sided version | computed | `finiteDiff` counts exactly 2 P forward passes | check `finite differences cost exactly 2` |
| Prose: forward-mode differentiation also takes one pass per weight | computed | `forwardMode` runs one dual-number pass per parameter; a dual product costs 3 multiplications, so each pass costs 2.96 to 3.00 plain passes | |
| Prose: one backward pass delivers every gradient | computed | `backprop`: 2.64 (width 2, 25 parameters) to 2.94 (width 32, 2305 parameters) forward passes, forward plus backward | check `backprop costs 2 to 3.5 forward passes` |
| Fig 4 caption: multiplications for one full gradient, sigmoid net with 4 inputs and three hidden layers, counted as the code runs; backprop near three forward passes, the other two grow in proportion to the parameter count | computed | counters incremented in the loops that do the multiplying (sigmoid and its slope count one each); widths 2 to 32 | all three methods give the same gradient: forward mode within 2e-17, finite differences within 3e-11 (relative to the largest entry) |
| Fig 6 prose: sigmoid at scale 1, gradient falls by a factor of four or five per layer | computed | depth 10: median 4.64 per layer, range 3.13 to 5.55 over seeds 1 to 30; default seed 7: 4.67 | unchanged |
| Fig 6 prose: near scale 8 the shrink falls to about 1.4 per layer on a typical draw; some draws do not shrink; about 60% of units within 0.05 of 0 or 1 | computed | median 1.37, range 0.77 to 1.66 (30 seeds); near-flat median 0.60; default seed 7: 1.15, 0.60 | old text "about 1.3"; "on a typical draw" added since the default draw gives 1.15 |
| Fig 6 prose (old): at sqrt 2, 2 to 20 layers shrinks layer 1's gradient "only about fivefold"; scale 1 "about two thousandfold"; scale 2 grows "about ten thousandfold" | wrong, fixed | 60 seeds: sqrt 2 median shrink 8x, default seed 21x; scale 1 median 3000x (range 160x to 51000x), default 8800x; scale 2 median growth 8000x (47x to 3.5e6x), default 252x | the ratio compares two independent draws, so it varies widely |
| Fig 6 prose (new): at sqrt 2 usually less than thirtyfold either way; at scale 1 a hundredfold or more; at scale 2 grows by about as much | computed | sqrt 2: 56 of 60 seeds within 30x either way (extremes 0.07x and 150x); scale 1: 60 of 60 at least 160x; scale 2: 59 of 60 at least 100x growth | |
| Fig 6 prose: ReLU profile stays roughly flat at every scale | computed | per-layer median 0.98 to 1.19 at scales 0.5 to 8 (30 seeds) | |
| Prose: sigmoid slope at most 0.25 at z = 0; ten layers at a quarter give about one millionth | derived | 0.25^10 = 9.5e-7 | |
| He et al. 2015 scaling sqrt(2/n) | sourced (existing LEDGER row) | arXiv 1502.01852 | not re-opened this session |
| Fig 1 caption cut 72 to 49 words; Fig 5 (XOR) and Fig 6 captions renumbered | editorial | | XOR default run: epoch 200, loss 0.0025 (reduced motion) |
| Removed: "A weight with a large gradient has a big effect on the loss and gets a big adjustment" | reworded | "a weight the loss is sensitive to gets a big adjustment" | follows the old LEDGER note that gradient size is sensitivity, not blame |

Ideas tried and dropped

- Wall-clock time instead of multiplication counts in Figure 4: varies run to run and by
  machine, so a caption could not stay true; counts are exact.
- XOR success rate over seeds against hidden width: about optimization, not about computing
  gradients, which is this article's argument.
- Model lines (truncation and rounding asymptotes) on Figure 3: the V reads without them; the
  sqrt u and cbrt u marks carry the rule of thumb.

Layout fix (existing): Figure 1 stacked to 982 px at 390 px wide because its three 162 px mini
panels wrapped one per row; they now carry a viewBox and sit two per row under 560 px, 842 px
tall.
