# 05 Bayes' theorem: enrichment ledger (2026-10-21)

File: `docs/algorithms-ml/05-bayes-theorem.html`. Helper: `docs/algorithms-ml/lib/05-bayes.js` (global `ML05`, 17 checks in `node scripts/series-test.mjs algorithms-ml`). No external data and no new sources; every new number is computed in the page and re-derived by `ML05.runChecks()`.

New figures: Figure 4 (prior pull against posterior width, log-log over 20 seeds) and Figure 6 (interval coverage: 30 seeded experiments plus exact coverage at every bias). The old Figure 4 is now Figure 5. Figures 3 and 5 now use a seeded RNG (they used `Math.random`), and Figure 5 opens with 20 seeded flips instead of an empty "No data yet" state. `motion.js` moved to the top of `<head>`.

Words (body paragraphs, excluding captions, readouts and subtitle): prose 775 to 657 (-15%); captions 152 to 236 (four existing captions 152 to 141, two new ones 48 and 47). Fig 1 caption 63 to 45.

| claim | verdict | source or derivation | note |
|---|---|---|---|
| Posterior mean (a + h)/(a + b + n) differs from h/n by a term that shrinks like 1/n | derived | (a+h)/(a+b+n) - h/n = (a - (a+b)h/n)/(a+b+n) | |
| Posterior sd shrinks like 1/sqrt(n) | derived, computed | Beta sd^2 = ab/((a+b)^2(a+b+1)) ~ p(1-p)/n; check: median slope -0.497 over n 500 to 5000 | replaces the old "0.289 / 0.175 / 0.067" paragraph, cut |
| Fig 4: spread of the three posterior means falls like 1/n | computed | check: median slope -0.985 over n 500 to 5000, 20 seeds, bias 0.6 | spread = max minus min of the three means, priors Beta(1,1), Beta(20,20), Beta(14,6) as in Fig 3 |
| "at bias 0.6 after about 100 flips" the spread stays below the sd | computed | 20 seeds: median 96.5, range 42 to 201 (held in 20/20 seeds by n = 5000) | readout prints 97 |
| "nearly 600 to agree within 0.01" | computed | 20 seeds: median 575.5, range 428 to 637 (20/20 seeds) | readout prints 576 |
| "At 0.9 both take over a thousand" | computed | 20 seeds at bias 0.9: medians 2443.5 (below sd) and 1472.5 (within 0.01) | |
| Fig 6 default ladder: Wilson 30 of 30, skeptical 0 of 30 (seed 7, n = 20, bias 0.85) | computed | check | |
| "At 20 flips the Wilson interval covers between 92% and 98% ... at every bias from 0.05 to 0.95" | computed | exact binomial sum on a 0.001 grid: 0.9172 to 0.9811 | coverage is discontinuous in p, so the grid min is approximate; below 0.05 it dips to 0.85 |
| "The skeptical interval covers 90% or more only between 0.37 and 0.63" (n = 20) | computed | exact, 0.001 grid: 0.375 to 0.625 | |
| "it can never reach 0.85" (n = 20) | computed | the widest-right interval, 20 heads, is Beta(40,20) with 97.5% quantile below 0.85; coverage exactly 0 | |
| "Its 95% is an average over coins drawn from its own prior, and over those it is exact" | derived, computed | prior-averaged coverage of an exact equal-tailed credible interval is 0.95 by construction; quadrature gives skeptical 0.9501, uniform 0.9505 at n = 20 | |
| "The uniform prior's interval stays within 5 points of Wilson's from 0.1 to 0.9" (n = 20) | computed | max abs difference 0.046 at p = 0.888 | |
| Fig 6 readout: Wilson 97.8%, uniform 97.8%, skeptical 0.0% at bias 0.85, n = 20; prior-averaged skeptical 95.0%, Wilson 95.1% | computed | page readout and check | |
| 4000 seeded repeats agree with exact coverage | computed | skeptical at p = 0.6, n = 20: simulated 0.9443, exact 0.9435 | |
| 16% and 67% posteriors in the base-rate section | computed | 16.10% and 67.86% (check) | already in LEDGER, now also a check |
| 69 heads in 115 flips gives 73% on (0.55, 0.65) | computed | betaCDF difference 0.7305 (check) | already in LEDGER, now also a check |
| Wilson coverage 98% at 10 flips and 94% at 50 (bias 0.6) | cut | was 0.9817 and 0.9406 (check kept) | sentence cut; Fig 6 shows coverage at any n and bias |
| "expected gap between skeptical and credulous means 0.20, 0.12, 0.03" | cut | | replaced by Fig 4 |
| Fig 3 and Fig 5 auto-flips used unseeded `Math.random` | fixed | now `ML05.mulberry32(3)` and `(4)` | brief requires seeded randomness |
| Fig 5 opened empty ("No data yet") | fixed | opens with 20 seeded flips at bias 0.6 (10 heads) | |

## Tried and dropped

- Simulated coverage alone (a ladder of intervals): exact binomial sums are cheap at n up to 200, so the curve is exact and the ladder is only the illustration.
- A separate figure for the 1/sqrt(n) width: on its own it restates a formula; paired with the 1/n prior pull it makes the "disagreement below own uncertainty" point, so the two share Figure 4.
- Plotting the skeptical-credulous gap alone: it can pass through zero at some biases (the two priors' corrections cancel near p = 0.3), which reads as a glitch on a log scale; the spread of all three means never vanishes.
- Repeated-test figure (posterior after k positive tests in odds form): would repeat Fig 1's data; skipped for the prose budget.
