# Enrichment ledger: 01 Gradient descent (2026-10-21)

Three new computed figures (3, 5, 7), one existing-figure bug fixed (Figure 2's "Diverges"
verdict), captions over 70 words cut, prose 747 to 652 words, captions 395 to 316 (prose =
`<p>` text outside figures, header and footer; captions = `.figure-caption` text). Helper
`docs/algorithms-ml/lib/01-gd.js` (global `ML01`) holds the arithmetic and 17 checks, run by
`node scripts/series-test.mjs algorithms-ml`. Old Figures 3 and 4 are now 4 and 6.
`motion.js` moved to the top of `<head>`. Audit scripts (not committed) were node replicas of
the inline figure code, plus Playwright drives at 1200 and 390 px, light and dark, motion on
and reduced.

| claim | verdict | source or derivation | note |
|---|---|---|---|
| Fig 2: small rate 0.02 needs about 300 steps; medium 0.5 settles in 10; large 2.5 bounces forever | computed | node replica of `simulate`: 299 steps to within 0.01; 10 steps; 80 crossings, 2-cycle | unchanged claim, caption cut 120 to 47 words |
| Fig 2 verdict "Diverges" from rate 3.81 (old caption: "from about 3.8 it diverges and flies off for good") | wrong, fixed | far from the minimum L'' -> 1/2, so u' = u(1 - lr/2) - (lr/2) sign u contracts for lr < 4; 2-cycle half-width tends to lr/(4 - lr) (39.0 at 3.9, 20000-step run) | the old verdict called any swing wider than 20 "diverged". The verdict now keeps running unshown (20000 steps) and says Diverges only if the swing grows: bounces 2.01 to 3.99, diverges from 4.00 (page sweep, 0.01 steps). Check `Fig 2: bounded bounce` |
| Prose: rates between 2 and 4 bounce forever, unstable at the bottom, stable up the walls | derived + computed | L(u) = u^2/4 + sqrt(1+u^2)/2: L''(0) = 1, L'' -> 1/2; stability limits 2/1 and 2/(1/2) | replaces "about 3.8" |
| Prose: a step multiplies the distance along each principal direction by 1 - eta lambda; shrinks only while eta < 2/lambda; steepest direction sets the limit | derived | GD on a quadratic: e' = (I - eta H) e, eigen-directions decouple | |
| Fig 3: the loss blows up past 2/lambda_max | computed | `measuredEdge` bisects over [0.001, 2] using only GD runs (loss still rising after 1000 steps); `symEigenvalues` (Jacobi) gives lambda_max. Default: 0.04639 both; d = 2 and 40, 20 seeds each: worst gap 0.000% | the bisection never reads the eigenvalues |
| Fig 3 default (20 parameters, offset 1): 2/lambda_max = 0.0464; one parameter alone 0.417 to 0.585 (2/H_ii); centred 0.483 | computed | `lsqProblem(20, 1, 1)`: lambda_max 43.11; diag of H; `lsqProblem(20, 1, 0)` | synthetic data, labelled so. Check `Fig 3 default` |
| Prose: each parameter alone could take a rate above 0.4; together they diverge past 0.046; centring raises the limit about tenfold | computed | as above; ratio 10.4 at default; 7x to 14x for all 20 seeds at d = 20 | check `centring raises the edge` |
| Prose: a shared input offset makes one direction (all parameters together) very steep | derived | H = (2/n) X^T X with X = Z + m 1 1^T adds about 2 m^2 d along the all-ones direction: lambda_max 4.1 (m = 0) to 43.1 (m = 1) at d = 20 | |
| Fig 4 caption: GD swings between walls and ends far down the valley; momentum's swing dies within about ten steps | computed | across-valley offset v: GD v_k = 1.1(-0.9)^k (still 0.134 at step 20, end distance 0.527); momentum beta 0.5: |v| 0.99, 0.15, 0.56, 0.15, 0.22, 0.16, 0.05, 0.10, 0.02 by step 9 | old caption said "within about five steps": loose, now "about ten"; caption cut 110 to 50 |
| Fig 4: Adam loops, its per-parameter scaling ignores the tilt | computed | Adam path dips to v = -0.54 below the floor, ends 0.27 away | |
| Fig 4 legend: "full gradient" dropped from the GD swatch | editorial | | |
| Prose: at its best fixed rate GD shrinks the error by (kappa-1)/(kappa+1) per step, so its count grows like kappa | derived | eta = 2/(L + mu): both |1 - eta L| and |1 - eta mu| equal (kappa-1)/(kappa+1) | check `GD contracts by exactly` |
| Prose: tuned momentum shrinks it by (sqrt kappa - 1)/(sqrt kappa + 1), count grows like sqrt kappa | derived | heavy ball with eta = 4/(sqrt L + sqrt mu)^2, beta = ((sqrt kappa - 1)/(sqrt kappa + 1))^2: char. polynomial z^2 - (1 + beta - eta lambda) z + beta has |z| = sqrt beta for all lambda in [mu, L], double roots at L and mu | tuning is Polyak's heavy-ball choice (attribution from memory, not named on the page) |
| Fig 5: kappa = 120 needs 829 GD steps and 103 momentum steps to 1e-6 (rate models 829 and 75.5) | computed | `itersToTol`: last step above 1e-6 of the start, from (1, 1) | check `k = 120` |
| Fig 5 caption: momentum runs above its line because its error decays like t r^t | derived | double root at the extreme eigenvalues gives (A + B t) r^t; measured/model 1.36 at 120, 1.53 at 10^4 | |
| Fig 5: tenfold kappa costs GD 10x, momentum about 3.4x | computed | 6908 to 69078 and 315 to 1056 | not quoted in prose, shown by the dots |
| Fig 5 caption: default kappa 120 is Figure 4's valley | computed | curvatures 12 and 0.1 in the Fig 4 code | |
| Prose: momentum tuned to the valley vs Fig 4's beta = 0.5 | note | Fig 4 uses beta 0.5, not the tuned 0.69 | the page does not claim Fig 4 is tuned |
| Fig 6 caption: 64 simulated points around w 0.7, b 1.2; green dot the least-squares minimum (0.609, 1.191); 50 steps at rate 0.1; zigzag at batch 1, straight in at 64 | computed | `ML01.regressionData()` reproduces the first 128 draws of mulberry32(42), the page's data before this change; batch 64 ends at distance 0.000 | data now comes from the helper; batch draws use the page rng from its start, so a given Resample path differs from before |
| Old Fig 4 caption: batch-1 final distance averages about 0.4, neighbourhood in about fifteen steps | cut (moved to Fig 7) | 4000-run replica: mean final distance 0.397, within 1.1x of stationary at step 15 | |
| Fig 7: simulated SGD wander matches the exact steady-state model | computed | `wanderModel` solves M = (I - lr H) M (I - lr H) + lr^2 f [mean (a_i - H) M (a_i - H) + mean r_i r_i^T], f = (N-B)/(B(N-1)) (sampling without replacement), exact including the gradient-dependent noise; `sgdWander`: 40 seeded runs, 150 burn-in + 150 measured steps from the minimum | 20 seeds x 12 settings (B 1, 4, 16, 48; lr 0.02, 0.1, 0.2): worst 6.1%. Slider capped at 0.2, inside the checked range |
| Fig 7 default (rate 0.1): batch 1 wanders 0.445 (model), 0.456 (simulated); batch 4 0.200 | computed | as above | check `Fig 7 default` |
| Prose: quadrupling the batch only about halves the wander | computed | 1 to 4: 2.2x; 4 to 16: 2.35x (simulated, rate 0.1) | |
| Fig 7 caption: batches drawn without replacement stop wandering at 64 | derived + computed | f = 0 at B = N: every batch is the full gradient; simulated 0.000; with replacement (f = 1/B) the model gives 0.050 | dashed line labelled as a model |
| Not on the page: batch 1 has a steady state only below rate 0.33, while full batch converges up to 2/lambda_max = 0.745 | computed | bisection on `wanderModel` positivity; `symEigenvalues` of the 2x2 Hessian | kept in the checks for a future caption; near 0.33 the simulated wander is heavy-tailed and finite runs underestimate it, which is why the slider stops at 0.2 |
| Prose: Keskar et al. 2017, small batches land in flatter minima that generalize better; Dinh et al. 2017, reparametrization makes a minimum arbitrarily sharp | sourced (existing LEDGER rows) | arXiv 1609.04836, 1703.04933 | reworded shorter, not re-opened this session |
| Removed: "well-tuned SGD with momentum generalizes better than adaptive methods" | cut | | was sourced to Wilson et al. 2017 in LEDGER.md; cut for length |
| Removed: "Modern optimizers adapt the step size during training for this reason" | cut | | |

Ideas tried and dropped

- Escape time from a saddle against gradient noise: the article never mentions saddles, so the
  figure would argue a point the text does not make.
- Learning-rate sweep against the number of parameters alone (centred inputs): the edge moves
  only from 0.88 to 0.39 between 1 and 40 parameters (Marchenko-Pastur growth of lambda_max);
  the input offset shows the same mechanism tenfold, so the offset became the second control.
- Iterations against kappa for GD alone: measured equals the model exactly by construction;
  adding momentum gives the figure something to measure (the t r^t gap).
- Noise ball up to rate 0.3: at batch 1 the model's steady state disappears at 0.33 and
  simulated RMS over 40 runs became seed-dependent (3.4 vs model 2.0 at 0.3), so the slider stops
  at 0.2.
