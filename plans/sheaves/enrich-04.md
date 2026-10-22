# Essay 04 enrichment (2026-10-21, second wave)

Article: `docs/sheaves/04-sheaf-laplacian.html`. Helper: `docs/sheaves/lib/04-laplacian.js` (global `SH04`,
15 checks in `node scripts/series-test.mjs sheaves`). Two new figures: Figure 4 (time to agreement on six
graph families, measured by RK4 against the bound ln(1/eps)/lambda) and Figure 6 (median synchronization
error by neighbours and corrupted share, 20 layouts per cell, linked to Figure 5). The old Figure 4
(synchronization) is now Figure 5 and gained a neighbours control. Nothing in the page is fetched; all data is
simulated and labelled so. No scripts were needed.

Prose (paragraphs outside figures, KaTeX text included, counted headlessly): 1579 to 1029 words (-35%).
Captions: 552 to 299 words (213, 149, 89, 101 before; 50, 49, 50, 50, 50, 50 after).

| claim | verdict | source or derivation | note |
|---|---|---|---|
| Fig 1 default splits {A, C, F, H} from {B, D, E, G}; AB flip gives lambda_min 0.276, cycle B-A-C; census 1 / 13 / 39 / 11 classes; AB 0.276, CG 0.354 | computed, rechecked | headless readouts this session | unchanged, all agree with the earlier ledger rows |
| Fig 3 at 90 deg: 0.06815 (n = 6), 0.01711 (n = 12) | computed, rechecked | headless readouts | unchanged |
| Fig 5 (old Fig 4) default: 182 edges, mean degree 9.1, median 9.5 deg, worst 39.0 deg; 60% corrupted median 67.5 deg | computed, rechecked | headless readout; SH04 check "Fig 5 default"; node audit with the page's generator | unchanged; the generator moved into `SH04.syncLayout` and draws the same numbers in the same order |
| Relative gap averages 0.86 / 0.32 / 0.14 with mean median error 3.0 / 10.4 / 32.4 deg (30 layouts, 10 deg noise); default layout 0.04 at 50%, 0.19 at 60% | computed, rechecked | node rerun with the page's generator and Sheaf.symEig | prose kept, shortened; the raw-gap sentence (0.64 to 0.41) cut for length, its ledger row stands |
| Singer recovers n = 400 angles from a full set of offsets of which 90% are outliers | sourced | arXiv:0905.3174 abstract, opened this session | the 1/sqrt(n) threshold in the old ledger row 22 could not be read in the PDF this session (no text extraction); it is not stated on the page |
| Fig 4: smallest nonzero eigenvalue is 2 - 2cos(pi/n) (path), 2 - 2cos(2pi/n) (cycle), 2 - 2cos(pi/n) (cycle with one -1 edge), 2 - 2cos(pi/s) (s x s grid), n (K_n) | derived, computed | path P_n spectrum 2 - 2cos(pi k/n); signed cycle with holonomy -1 is the phase-pi magnetic cycle, 2 - 2cos((2k + 1)pi/n); grid = P_s box P_s; SH04 check: closed forms match Sheaf.symEig to 1.6e-13 at every drawn size | |
| The cycle with one enemy edge has H^0 = 0 and drains at exactly the path's rate | derived, computed | lambda_min = 2 - 2cos(pi/n) = path lambda_2 (above); SH04 check at n = 64; measured 2148 vs 2151 at 0.1% | |
| Fig 4 measured time never exceeds ln(1/eps)/lambda; equals it on K_n | derived, computed | ||x(t) - x_inf|| <= e^{-lambda t} ||x(0) - x_inf|| from the eigen-sum; on K_n every nonzero eigenvalue is n, so it is an equality. SH04 check: 153 of 153 (3 eps x 51 graphs) within 1e-3 of or under the bound; K_n within 1.4e-4 (RK4 step error) | RK4 step h = 0.25 / max degree; a first try at h = 1 / max degree overshot the bound by up to 8% (integrator error, not physics) |
| RK4 time agrees with the eigendecomposition | computed | SH04 check: path on 64, spike start, 2151.213 both ways (bisection on Sheaf.heat) | |
| Fig 4 readout at 0.1%: 16 to 64 vertices multiplies the time by 14 (path, bound 16), 14 (cycle), 3.4 (grid, bound 3.8), 1.3 (random 4-regular), 0.25 (K_n) | computed | SH04 check (14.02, 13.89, 3.44, 1.26, 0.25); headless readout | at 1e-6 the path factor is 15.1 against 16: the dots close in on the lines as eps shrinks (ratio 0.75 at 0.1%, 0.88 at 1e-6 for the path on 64) |
| Random 4-regular graphs (seeded pairing model, n = 6 to 64): simple, connected; lambda_2 0.80 to 1.05 for n = 16 to 64 | computed | SH04 checks | small n are not expanders (n = 6 is K_6 minus a matching, lambda_2 = 4); prose says "hardly at all", which is the n = 16 to 64 range the readout quotes |
| "The path and the cycle slow down like n^2, the grid like n, ... the complete graph speeds up" | derived, computed | closed forms above: 1/lambda ~ n^2/pi^2, n^2/(4pi^2), n/pi^2, 1/n | |
| Complex inverse iteration (`SH04.bottomPhases`) gives the same estimate as Sheaf.symEig on the real 80 x 80 form | computed | SH04 check on five settings: per-vertex errors agree to 1.6e-6 deg; offline over all 1400 instances of the page's 10 deg table (K = 4 to 39, 0 to 90%; scratch val6.cjs): per-layout median errors agree to 0.011 deg, cells to 0.0004 deg | used for Fig 6 because symEig takes 21 ms per instance; the page computes a 1400-instance table in under 1 s in Chromium |
| Fig 6 at 10 deg noise: seven neighbours reach a 45 deg median at 70% corrupted (40.6 at 60%, 49.3 at 70%); all 39 neighbours at 90% (13.5, 27.1, 61.4 at 70, 80, 90%) | computed | SH04 check (medians over seeds 1 to 20 of each layout's median error); headless readout "60% with 4 or 5; 70% with 7 or 10; 80% with 14 or 20; 90% with all 39" | these are medians over 20 layouts; individual layouts scatter (readout gives the middle half, e.g. K = 10 at 60%: 24.2 to 35.3 deg) |
| Fig 6: noise 0 and 10 deg give identical 45 deg steps; at 30 deg only the 14-neighbour row moves, by one column (80% to 70%) | computed | headless readouts at all three noise levels | prose: "moves where a row crosses 45 deg by at most one column" |
| Fig 6: seven neighbours, nothing corrupted: 2.5 deg at 10 deg noise, 7.9 deg at 30 deg | computed | SH04 check | not on the page after the prose cut; kept as a check |
| "More neighbours hold out longer, then fail more abruptly" | computed | 10 deg table: all 39 go 13.5 to 61.4 between 70% and 90%; seven go 12.0 to 49.3 between 30% and 70%; four go 15.4 to 50.5 between 20% and 60% | qualitative, from the table the page computes |
| A random guess scores about 75 deg (median error after the best rotation) | computed | SH04 check: median of 2000 draws of 40 uniform truths and guesses, 75.2 deg | the 90% column reads 61 to 74 deg |
| K = 3 dropped from Fig 6 | computed | 4 of 20 K = 3 layouts are disconnected, so the bottom eigenvector is not unique and the error is meaningless there | rows are K = 4, 5, 7, 10, 14, 20, 39 (mean degree 5.0 to 39) |
| Fig 5 "on a regular graph the two methods agree exactly" | derived | L = D - H with D = dI; unchanged from the earlier ledger | true of the K = 39 setting now offered |

Ideas tried and dropped:

- Seed 2, the spectrum against one edge's rotation angle: on a cycle this is the existing Figure 3 (holonomy is the twist on one edge). On a graph with more loops the picture is the same chart with different data, and the location effect (a bridge's twist gauges away, rim vs chord) repeats the census's point in Figure 1.
- Seed 1 as a scatter of measured rate against lambda across a zoo of sheaves: the dots lie on y = x by construction, which shows nothing a reader would not expect. Time against n by family, with the bound as lines, carries the same check and shows the exponents.
- Random starts for Figure 4: one start per graph made the path's time jump around (36.7 at n = 12 against 36.9 at n = 8) because the start's weight on the slowest mode varies; a knocked vertex is deterministic and gives a smooth ratio of 0.75 to 1.
- Singer's 1 - 1/sqrt(n) threshold drawn on the complete-graph row: not read in the primary source this session, so not drawn.
- Precomputing Figure 6: unnecessary once the complex Hermitian inverse iteration replaced the 80 x 80 Jacobi solver (about 0.6 ms per estimate in Chromium).
