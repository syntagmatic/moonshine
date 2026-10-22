# Enrichment ledger: 04 Principal Component Analysis (2026-10-21)

Two new computed figures in a new section, "Signal or Noise?": Figure 5 (sample eigenvalues of
noise plus one spike against the Marchenko-Pastur density) and Figure 6 (angle between PC1 and
the true direction against the number of points). Helper `docs/algorithms-ml/lib/04-pca.js`
(ML04, 13 checks): a Householder plus implicit-QL eigensolver (tred2/tql2) checked against
Jacobi, Bartlett sampling of the spiked covariance checked against direct sampling, and the
limits from Paul (2007). motion.js moved to the top of `<head>`. The "Where PCA Is Used"
section is cut.

Primary sources opened this session (PDF text extracted with pypdf):
- Paul, D. (2007). Asymptotics of sample eigenstructure for a large dimensional spiked
  covariance model. Statistica Sinica 17, 1617-1642
  (https://www3.stat.sinica.edu.tw/statistica/oldpdf/A17n418.pdf). Theorems 1 and 2 (stated as
  due to Baik and Silverstein 2006), Theorem 4.
- Benaych-Georges, F. and Nadakuditi, R. R. (2011), arXiv 0910.2120, section 3.2: the
  Marchenko-Pastur density and edges, and the same spike limits in their notation.

Words: prose 834 to 671, captions 265 to 257 (six captions 38, 40, 38, 50, 45, 46; the old
Figure 4 caption was 123). Total 1099 to 928 (-16%).

| claim | verdict | source or derivation | note |
|---|---|---|---|
| Unit-variance noise: sample covariance eigenvalues fill [(1 - sqrt g)^2, (1 + sqrt g)^2], g = p/n; for g = 1/2, 0.09 to 2.91 | sourced and computed | BGN 2011 section 3.2 (density sqrt((b-x)(x-a))/(2 pi g x)); Paul 2007 p. 1617; check "MP edges at 0.5 are 0.0858, 2.9142", "density integrates to 1" | Fig 5 readout computes the edges |
| The name "Marchenko-Pastur law" and its 1967 date | second-hand | BGN reference [26]: Marcenko and Pastur, Mat. Sb. 72 (114), 507-536, 1967 | the page names the law but gives no date; the formula link goes to BGN |
| Pure noise: a sample of 200 directions, all with variance 1, spreads from about 0.09 to about 2.9 | computed | Fig 5 at theta = 0; check "pure noise spreads below 0.15 to above 2.6"; 20 seeds: smallest 0.075 to 0.097, largest 2.80 to 2.99 | |
| One spike of size theta stands apart only if theta > sqrt(gamma); above, the top eigenvalue tends to (1 + theta)(1 + gamma/theta); below, to the noise edge | sourced | Paul 2007 Theorems 1 and 2 (population eigenvalue l = 1 + theta, so rho = l(1 + gamma/(l - 1))), stated there as due to Baik and Silverstein (2006) | the page credits "Baik and Silverstein, as stated by Paul"; asymptotic, gamma in (0, 1); every n in Figs 5 and 6 keeps gamma at or below 0.8 |
| Fig 5 default (n = 400, theta = 1.5, seed 1): PC1 eigenvalue 3.49, predicted 3.33 | computed | ML04.spikedRun, spikeLimits; check "within 0.25 of the prediction" | 20 seeds: 2.96 to 3.94, mean 3.350, every seed above the edge 2.91. Caption calls the hollow marker a large-sample prediction, not the expected value of one sample |
| Below the threshold, PC1 ends up perpendicular to the true direction; above, cos^2 tends to (1 - gamma/theta^2)/(1 + gamma/theta) | sourced | Paul 2007 Theorem 4 with l = 1 + theta | |
| Threshold in points: n = p/theta^2 (400 for p = 100, theta = 0.5) | derived | theta = sqrt(gamma) with gamma = p/n | |
| theta = 0.5 is "a direction with 50% more variance than any other" | derived | population variances 1 + theta = 1.5 and 1 | |
| With theta = 0.5, 64 points per dimension still leave PC1 about 17 degrees off | computed and derived | limit 17.5 deg (cos^2 = 0.9375/1.03125); page readout mean of 5 samples 17.1 deg | 20 groups of 5 samples: means 16.3 to 18.4, all within 2.5 deg of the limit |
| Fig 6 below threshold: mean angle 78 deg at n = 141 against 84 deg for a random direction (arccos(1/sqrt(100))) | computed | page readout; check "more than 75 deg at n = 141" | 20 groups at n = 200: mean above 70 deg in 19 of 20. Finite p keeps sub-threshold angles somewhat below 90; the caption says the curve is the large-sample limit |
| Fig 6 sampling: the sample covariance is drawn from its Wishart distribution (Bartlett decomposition, spike on the first axis) rather than from n points | derived and computed | centered scatter of n Gaussian points is Wishart(n - 1, D^2); PCA is rotation-equivariant; check "Bartlett matches direct sampling" (300 seeds each); scratch run with 4000 seeds each: top 2.962 vs 2.959, angle 54.7 vs 55.1 | keeps Fig 6 at 0.35 s instead of 7.5 s; Fig 5 uses the same sampler |
| Eigensolver | computed | check: matches Jacobi to 5e-14 on a 30 x 30 symmetric matrix; residual and orthonormality 1e-14 | |
| "dropping only PC3 here costs 7.4, which is 100 points times PC3's variance of 0.074" | recomputed | node rerun of the Fig 3 generator: eigenvalues 7.123, 1.235, 0.0744; 100 x 0.0744 = 7.44; page readout 7.4 | unchanged |
| Fig 4: 90% rule keeps 3 components, 95% keeps 5; elbow 2 to 3 | recomputed | page readouts k = 1..8: 52.8, 83.4, 90.8, 94.7, 97.3, 98.6, 99.5, 100% | unchanged |
| Fig 4 caption "error readout ... always 120 times the variance of the dropped components" | cut from caption | still true (k = 2: 0.166 x 10.53 x 120 = 209.8 vs readout 209.6); the general statement stays in the prose after Fig 3 | |
| Gene expression with about 20,000 genes reduced to a few dozen components; eigenfaces; stock returns compress to a few factors | cut | section "Where PCA Is Used" removed; assertion without a figure | the bioinformatics link moved to the ring paragraph |
| Code comment in Fig 3 "Eigenvalues roughly 5, 2, 0.3" | wrong, fixed | actual sample eigenvalues 7.12, 1.23, 0.074 | not reader-visible |

Existing figures audited at 1200 and 390 px, light and dark, reduced motion, every control
(Fig 1 by keyboard, Fig 2 play and reset, Fig 3 toggles, Fig 4 slider): no bugs. The earlier
finding that Fig 2's PC2 was not drawn perpendicular is already fixed (square plot, S x S).

Ideas tried and dropped:
- PCA on a real dataset (Iris, raw against standardized): would add a third figure and push the
  article past its word target; left as a lead.
- One outlier swinging PC1: the same scatter-with-drag picture as Figure 1.
- Direct sampling of n points for Figure 6: 7.5 s for the default sweep; replaced by Bartlett
  sampling (checked equal in distribution).
