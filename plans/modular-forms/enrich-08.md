# Enrichment 2026-10-21: 08 Hecke Operators and the Hecke Algebra

Three new figures (T_p as a sum over the p + 1 index-p sublattices; T_p on the plane S_24 with
its two irrational eigenforms; L(Delta, s) as Dirichlet sum, Euler product and integral) and a
small prose cut. New helper `docs/modular-forms/lib/08-hecke.js` (MF08); the page also loads
`lib/07-tau.js` for exact tau(n) to 10,000. `node scripts/series-test.mjs modular-forms`: all 17
MF08 checks pass.

Word counts (paragraphs outside figures, without headings; captions separately): prose 680 -> 643;
captions 87 -> 236 (three new captions of 49, 50 and 50 words; old ones unchanged).

Existing figures driven at 1200 and 390 px, light and dark, reduced motion on and off (Playwright,
8 configs, no console errors, no NaN, no overflow, no SVG text under 10.5 px): every form x prime x
coefficient button of the calculator (96 states; no text past its route box), keyboard Enter on a
form button, and the eigenvalue table (9 primes match on every computed coefficient). Statuses
checked against hand values: T_p(E4^3) constant term 1 + p^11 (2049, 177148, 48828126,
1977326744). No defects found. Not fixed: the calculator stands about 1000 px tall at 390 px
(button rows wrap and the stacked route diagram is 330 px), over the 800 px guide.

| claim | verdict | source or derivation | note |
|---|---|---|---|
| (T_p f)(tau) = p^(k-1) sum over ad = p, 0 <= b < d of d^-k f((a tau + b)/d) | derived + computed | Expanding: the d = p terms give (1/p) sum_b f((tau+b)/p) = sum a(pm) q^m, the a = p term gives p^(k-1) f(p tau) = sum p^(k-1) a(m/p) q^m, which is the page's coefficient formula. MF08.latticeTerms: sum equals lambda_p f(tau) for Delta, E4, E6, p <= 7 at three tau, worst relative error 1e-14 | |
| "A modular form of weight k is really a function of lattices"; the p + 1 index-p sublattices of Z + Z tau correspond to (a b; 0 d), ad = p, 0 <= b < d | from memory + derived | Serre, A Course in Arithmetic VII.2 and VII.5.1 (not reread this session); the bijection: Z d + Z(a tau + b) for each matrix, p + 1 of them | sublattice membership test in the page: m + n tau is in it iff a divides n and d divides m - b n/a |
| Fig lattice default (E4, p = 3, tau = 0.15 + 1.10i): four terms sum to 31.9164 + 5.4734i = 28 E4(tau) | computed | page readout | a = p term is close to p^3 = 27 because E4(3 tau) is near 1 |
| S_24 echelon basis g1 = Delta E4^3 - 696 Delta^2 = q + 195660q^3 + ..., g2 = Delta^2 = q^2 - 48q^3 + 1080q^4 + ... | computed | MF08 (BigInt to q^40) | |
| T_2 on (g1, g2) = [[0, 1], [20468736, 1080]]; char poly x^2 - 1080x - 20468736; discriminant 576 x 144169; roots 540 +- 12 sqrt(144169) | computed | MF08.heckeMatrix, runChecks | the brief's seed value confirmed |
| 144169 is prime, so the coefficients lie in Q(sqrt 144169) and not in Q | computed + sourced | trial division in runChecks; LMFDB newform 1.24.a.a (read this session): coefficient field Q(sqrt 144169), defining polynomial x^2 - x - 36042, beta = 12 sqrt(144169) | |
| a(2) = 540 - beta, a(3) = 169740 + 48 beta, a(4) = 12663328 - 1080 beta, a(5) = 36534510 + 15040 beta for f1, conjugates for f2 | computed + sourced | MF08.eigenAp / eigenCoeff; LMFDB 1.24.a.a q-expansion | figure readout for p = 2..13 |
| T_p = u + w T_2 for p = 3..13, so all T_p share the two eigenlines | computed | runChecks | the figure's "eigenlines stay put" |
| a(6) = a(2)a(3), a(10) = a(2)a(5), a(4) = a(2)^2 - 2^23 in Q(sqrt 144169) | computed | runChecks (exact BigInt pairs) | not on the page |
| Both eigenforms satisfy |a(p)| <= 2 p^(23/2) for p <= 13 | computed | runChecks | the plot's scaling divides by 2 p^(23/2); scaled a(2) are -0.693 and 0.880 |
| Fig L: L(Delta, s) from Lambda(s) = (2 pi)^-s Gamma(s) L(Delta, s) = sum tau(n) int_1^inf e^(-2 pi n t)(t^(s-1) + t^(11-s)) dt | derived + computed | Mellin transform of Delta(it) split at t = 1, using Delta(i/t) = t^12 Delta(it); Simpson on [1, 1 + 60/(2 pi n)] with 6000 steps, n <= 20; Lanczos log-gamma | |
| L(Delta, 6) = 0.7921228386 | computed + sourced | page gives 0.792123 (helper 0.7921228386); LMFDB L-function 1-1-1.1-c11-0-0, L(1/2) in analytic normalisation = L(Delta, 6) (read this session) | readout labels the LMFDB value |
| s = 7: sum to 10^4 off by 1.2e-6, product over p < 10^4 off by 4.4e-6; s = 6.5: 1.2e-4 and 7.7e-4; s = 6: sum 0.8046, product 0.5594 against 0.7921 | computed | page readout | caption: "at s = 6 neither settles by N = 10,000" |
| Dirichlet series and Euler product converge absolutely for Re s > 13/2 | derived | |tau(n)| <= d(n) n^(11/2) (Deligne) gives convergence for Re s > 13/2; the page says no more than that | earlier draft said "only for", cut because the sharpness rests on a result not checked this session |
| "the Mellin integral of Part 9 gives L(Delta, s) for every s" | derived | the split integral above is entire in s; Part 9 introduces the Mellin transform for weight 2 | |
| T_2 char poly, "When dim S_k = 1 (k = 12, 16, 18, 20, 22, 26)" | unchanged | LEDGER 08 | merged into one paragraph |
| "Each factor is a quadratic in p^-s ..." and "Every coefficient of T_p(Delta) equals tau(p) times ..." | cut | | the KaTeX and the eigenvalue table say it |
| "Ramanujan's size bound waited for Deligne in 1974" | unchanged claim | LEDGER 07 / 08 | shortened from the parenthesis |

## Tried and dropped

- Plotting L(Delta, s) on a vertical line Re s = 7: the partial sums spiral, but the real-s view
  shows the same convergence with a readable y-axis and room for the s = 6 comparison.
- Drawing all p + 1 sublattices at once as small multiples: six panels at p = 5 left each lattice
  too small at 390 px; one lattice panel with a chip per sublattice instead.
- Shrinking the existing calculator below 800 px at 390 px: needs a different narrow layout of the
  route diagram; left for a later pass.
