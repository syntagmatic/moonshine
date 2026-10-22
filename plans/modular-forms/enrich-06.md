# Enrichment 2026-10-21: 06 Eisenstein Series and q-Expansions

Three new computed figures (Figure 2, the weight-2 lattice sum over growing shapes; Figure 3,
lattice rows collecting into divisor sums; Figure 5, the band 1 <= sigma_{k-1}(n)/n^{k-1} <
zeta(k-1) with exact c_k), the two existing figures renumbered 1 and 4 with "Figure N." labels,
one readout bug fixed, and the prose cut by 24%. New helper `docs/modular-forms/lib/06-eisenstein.js`
(global MF06) with 12 checks, all passing in `node scripts/series-test.mjs modular-forms`.

Word counts (prose = p and li outside figures, header and footer; rendered DOM): prose 893 to
678 (-24%); captions 56 to 190 (old 31 and 25 became 38 and 27; new 50, 44, 31).

| claim | verdict | source or derivation | note |
|---|---|---|---|
| Fig 4 (coefficient table) status line printed "E6 = 1 + -504q + -16,632q^2 + ..." | wrong, fixed | read in Playwright for E6 and E10 | now "1 − 504q − 16,632q² − 122,976q³ + …" with a real minus sign |
| At k = 2 the shells add like sum 1/R, so the sum converges only conditionally and its value depends on the order | derived and computed | about 2 pi R/y points at distance R, each of size R^-2; Fig 2 shows different limits for different shapes | replaces "summed in a fixed order it converges, but to a function that is only quasi-modular" |
| Fig 2: at tau = i, discs and squares tend to 0 | computed and derived | partial sums at R = 120: 0.0000 + 0.0000i (45,224 points); predicted limit 0; by symmetry ω -> iω maps the square lattice and square to themselves and sends ω^-2 to -ω^-2 | |
| Fig 2: long rectangles along the rows tend to 3/pi = E2(i), upright ones to -3/pi | computed and derived | aspect 8: partial sum 0.8031 at R = 120 against predicted 0.8037; limit as aspect -> infinity is G2(tau) (from ln|sin| = -ln 2 - sum cos(2k theta)/k), and G2(i)/2zeta(2) = E2(i) = 3/pi; E2(i) from its q-series 0.954929658551372 | |
| Fig 2 predicted limit: G2(tau) - pi/y + (1/y) * integral of e^{-2i theta} ln r(theta) d theta over the shape's outline r(theta) | derived and computed | a shell between R D and R' D adds about (1/y) ln(R'/R) * integral of e^{-2i theta} d theta = 0, so every star-shaped D has a limit; the disc limit G2 - pi/y is the standard non-holomorphic G2* (from memory), and the check against partial sums is computed: errors 1.2e-4 (disc), 5.9e-3 (aspect 4), 1.9e-2 (aspect 3 turned 0.6 rad) at R = 160, falling like 1/R | the formula is not shown on the page; the caption says "predicted from the shape's outline" |
| "turning a rectangle moves its limit round a circle"; ever longer rectangles approach the dashed circle of radius 3/pi | derived and computed | turning by phi multiplies the integral by e^{-2i phi}; long rectangles' integral tends to pi; readout at aspect 6.1, 30 deg: 0.3777 − 0.6542i (limit 0.3781 − 0.6549i, modulus 0.756) | |
| S turns the lattice so that rows become columns; E2(-1/tau) = tau^2 E2(tau) + 6 tau/(pi i) | computed and derived | Lambda_{-1/tau} = tau^{-1} Lambda_tau; helper check |E2(-1/tau) - tau^2 E2(tau) - 6tau/(pi i)| = 4.4e-16 at 0.3 + 1.2i; and G2(-1/tau) equals tau^2 times the limit over the wide rectangle turned by arg tau to 3.7e-4 | |
| Lipschitz formula sum_n (z+n)^-k = (-2 pi i)^k/(k-1)! sum d^{k-1} e^{2 pi i d z} | computed | rows m = 1 to 4 at tau = 0.15 + 0.9i, summed directly over |n| <= 20 000, differ from the q-series by at most 1.1e-15 (k = 10; readout per weight), worst relative 7.5e-9 in the helper check | standard (Serre VII.4, from memory) |
| Fig 3: row m contributes d^{k-1} to q^n exactly when md = n; q^12 collects 1728 + 216 + 64 + 27 + 8 + 1 = 2044 = sigma_3(12) and E4 has 240 * 2044 = 490 560 there | computed | page readout in BigInt | matches earlier ledger sigma_3(12) = 2044 |
| sigma_{k-1}(n)/n^{k-1} = sum over d | n of d^{1-k} lies in [1, zeta(k-1)) | derived and computed | divisor pairing d <-> n/d; helper check for k = 4, 6, 8, 12 and n <= 5000 | |
| Fig 5 readouts: top at n = 2520 for every k shown, 1.199442 (k = 4, 2.6e-3 below zeta(3) = 1.202057), 4.2e-12 below zeta(11) at k = 12; sigma_1(n)/n reaches 3.714 at n = 2520 | computed | page, n <= 3000 | |
| sigma_1(n)/n has no ceiling: at n = m! it is at least 1 + 1/2 + ... + 1/m | derived | every d <= m divides m!, and sigma_1(n)/n = sum over d | n of 1/d | |
| c_k = -2k/B_k: 240, -504, 480, -264 (k = 4..10), -24 (k = 2 and 14), 65520/691 (k = 12), 16320/3617 (k = 16); B_2 = 1/6, B_4 = -1/30, B_12 = -691/2730 | computed | exact Bernoulli recursion in BigInt (helper check, page readout) | |
| Every q-coefficient of E12 up to n = 1380 has 691 in its denominator; first exception n = 1381; about 1 in 700 up to 200 000 | computed | helper check: first n with 691 | sigma_11(n) is 1381, 284 cases up to 200 000 (1 in 704); also d691.py in session scratch | "asymptotically almost all n" kept from the earlier pass (derived there) |
| Figures 1 and 4 re-driven | re-checked | Playwright at 1200 and 390 px, light and dark, reduced motion on and off: weight select, range slider, keyboard on the tau handle, all weight buttons; no console errors; Fig 1 at k = 10, range 8 shows lattice sum and q-series equal to 4 decimals | |
| Cut: the E4 and E6 q-series definitions as separate displays, sigma_k definition display and divisors-of-12 example, "At a prime ... grows like p^{k-1}" (now Figure 5), the Z-ring reminder, the row m = 0 remark | cut | prose target | |

## Tried and dropped

- E2's defect plotted along a path against 6 tau/(pi i): the helper checks it to 4e-16, but as a
  figure it is a flat line; Figure 2 shows where the defect comes from instead, and the prose
  states the formula.
- A plot of the density of n with 691 | sigma_11(n): it rises from 0 to 1 in 704 by 200 000 and
  would need astronomically large n to show the asymptotic claim, so it would mislead.
- Convergence rate of the k >= 4 box sums on a log-log plot: true (error falls like R^{2-k})
  but a technical aside next to Figure 1's status line.
