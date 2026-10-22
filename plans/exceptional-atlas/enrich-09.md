# Exceptional Atlas 09 (sphere packing and the Leech lattice): enrichment ledger, 2026-10-21

Audit and consolidation. Figures 14 to 6, sections 28 to 9. Prose 1,882 to 1,191 words
(37% cut), captions 532 to 279 words (counted over `<p>` outside figures, and
`.figure-caption`, in the rendered page). Helper `docs/exceptional-atlas/lib/09-packing.js`
(EA09, 32 checks, all passing under `node scripts/series-test.mjs exceptional-atlas`).
LP values from `scripts/ea-09-delsarte-lp.py` (numpy, scipy HiGHS).

Figures now: 1 E8 shells by family (rebuilt from the old table and shell explorer);
2 Delsarte certificate map (new); 3 kissing bounds by dimension (old table and chart merged,
rescaled); 4 Cohn-Elkies family (kept); 5 Construction A on the Hamming code by shell (old
Figures 8 to 11 merged); 6 Hamming decoder (kept, fixed). Cut: density derivation cards,
timeline, lattice-code dictionary table, E8/Leech comparison panel, Niemeier table.

| claim | verdict | source or derivation | note |
|---|---|---|---|
| E8 shell counts 240, 2160, 6720, 17520, 30240, 60480, 82560, 140400 (old Fig 1, hand-typed) | computed | EA09.e8Shells counts each family coordinate by coordinate (dynamic programming over squared length and sum parity, half-integers as odd y = 2x with sum y = 0 mod 4); n = 1..30 all equal 240 sigma3(n); n <= 4 also equal the explicit enumeration in e8-math.js | Fig 1 now computes them in the page |
| Theta series of E8 = E4, coefficients 240 sigma3(n) | computed for n <= 30; identity from memory | Equality checked for n <= 30; the reason (even unimodular, M4 one-dimensional) is standard (Serre, A Course in Arithmetic, ch. VII), from memory | |
| Integer / half-integer split 112 + 128, 1136 + 1024, ... | computed | EA09 checks | |
| Odd shells are exactly 8/15 half-integer; even shells strictly between 7/15 and 1/2, the share fixed by the power of 2 in n | computed (n <= 30) | Half-integer count = 128 * sum of d^3 over d with n/d odd, checked n <= 30; shares by 2-adic valuation 1..4: 0.47407, 0.46758, 0.46678, 0.46668 | Fig 1 caption |
| E8 is the only even unimodular lattice in dimension 8; even unimodular lattices need dimension divisible by 8 | from memory | Standard (Serre ch. V; SPLAG ch. 16) | unchanged from the old page |
| Delsarte bound N <= f(1)/f_0 and its two-line proof | derived | Sum over i, j of f(<x_i, x_j>): <= N f(1) since off-diagonal terms are <= 0; >= N^2 f_0 since each G_k is positive definite (addition theorem) | new sentence |
| E8 certificate f = (t+1)(t+1/2)^2 t^2 (t-1/2): Gegenbauer coefficients 3/320, 3/40, 15/64, 39/80, 399/640, 9/16, 33/128, f(1) = 9/4, bound exactly 240 | computed (exact rationals) | EA09.delsarte(8, ..., exact) with BigInt rationals; Gegenbauer basis by Gram-Schmidt against the moments of (1-t^2)^((n-3)/2) | Fig 2 readout; the polynomial is the Odlyzko-Sloane / Levenshtein one (from memory, consistent with the computation) |
| Moving either double zero raises the bound; the minimum over the slider grid is 240 at (-1/2, 0); a = -0.6 gives 246.7, b = 0.1 gives 262.7 | computed | EA09 checks, 151 x 151 grid on [-1, 1/2]^2 | many grid points are invalid (f_0 < 0, sometimes f_2..f_5 < 0); the map shows them grey |
| 24-dimensional certificate with zeros -1, (-1/2)^2, (-1/4)^2, 0^2, (1/4)^2, 1/2 gives exactly 196,560 | computed (exact) | EA09.delsarte(24, LEECH_ROOTS, true) | Fig 2 readout |
| Delsarte LP optima 13.16, 25.56, 46.34, 82.63, 140.16, 380.10, 595.83, 915.39, 1416.09, 2233.63, 3492.22, 5431.03, 8313.78, 12218.67, 17877.06, 25900.78, 37974.00, 56851.69, 86537.48, 128095.85 (dims 3..23 except 8), 6 (dim 2), 240, 196560 | computed (precomputed by script) | scripts/ea-09-delsarte-lp.py, degree 30 and 60 agree to 2 decimals (dims 21, 22 to 0.01) | Earlier the page showed 9 of these with no committed script; dims 11, 13-15, 17-19, 21-23 added |
| Best known kissing configurations 2, 6, 12, 24, 40, 72, 126, 240, 306, 510, 604, 841, 1154, 1932, 2564, 4320, 5730, 8358, 12460, 19448, 31560, 49896, 93150, 196560 and best upper bounds 12, 24, 44, 77, 134, 363, 553, 868, 1355, 2064, 3174, 4853, 7320, 10978, 16406, 24417, 36195, 53524, 80810, 122351 (dims 3..23 except 8) | sourced | Cohn, Table of kissing number bounds, cohn.mit.edu/kissing-numbers, read 2026-10-21 | the page had dims 1-10, 12, 16, 20, 24; now all 24; upper bounds new |
| Plain LP bound is exact only in dimensions 1, 2, 8 and 24 | derived for n <= 24 | For every n in 3..23 the LP optimum exceeds Cohn's best upper bound, so the LP bound exceeds the kissing number; for n > 24 the general statement is from memory (Levenshtein; Pfender and Ziegler, Notices AMS 2004, not opened: 403) | page only claims it up to 24 |
| 12 in dim 3 proved 1953 (Schutte, van der Waerden); 24 in dim 4 by Musin 2003 | from memory | unchanged from the old page | |
| E8 density pi^4/384 = 0.2537 | derived | V_8 = pi^4/24, radius 1/sqrt 2, covolume 1; EA09 check | five derivation cards cut to one display line |
| Cohn-Elkies family: (2, -1, 2.5) is the optimum, 2.005 times E8 | derived and computed | Validity iff a > 0, b <= 0, a + 2b <= 0, a + 4b/alpha >= 0; ratio a alpha^4/(pi^4 (a + 4b/alpha)) is increasing as a falls at fixed a alpha, so a = -2b; then alpha^5/(pi^4(alpha - 2)) is least at alpha = 5/2, value 2.00507. EA09 grid check over the slider ranges at step 0.05 finds nothing lower | Fig 4 caption cut 88 to 50 words |
| Viazovska arXiv 1603.04246 posted 14 March 2016 (Annals 185 (2017)); CKMRV arXiv 1603.06518 posted 21 March 2016 | sourced | arXiv abstract pages, opened 2026-10-21 | "a week later" |
| Shape of Viazovska's f and of phi (quasimodular weight 0 with E2; weakly holomorphic weight -2 for Gamma(2)) | sourced earlier | LEDGER.md row of 2026-09-27 (arXiv 1603.04246 eq. 28, 43); not reopened | "from theta functions" for psi_I is from memory |
| Numerical Cohn-Elkies searches came within a hair of 1 | second-hand | Cohn and Elkies 2003; Cohn's survey notes; not opened | |
| Densest packing known only in 1, 2, 3, 8, 24; Hales 1998 | from memory | | |
| Extended Hamming code: 16 words, weights 1/14/1, self-dual | computed | EA09 checks | |
| Construction A on H8: shell of squared length 4k equals E8 shell 2k (240, 2160, 6720, 17520 for k = 1..4); 16 + 14 x 16 + 0 | computed | EA09.constructionACount convolves per-coordinate counts; vectors listed by enumeration | Fig 5 |
| Old Fig 12 caption: two flips "can tie", three flips "can land it nearer a wrong codeword" | wrong, fixed | Exhaustive: 1 flip 128/128 corrected; 2 flips 448/448 four-way ties (each weight-2 coset holds 4 weight-2 words); 3 flips 896/896 decoded to a wrong codeword at distance 1 | Fig 6 tallies all cases; prose says "always" |
| Old decoder showed only 2 of the 4 tied codewords | wrong, fixed | `candidates.slice(0, 2)` | all four shown |
| Old decoder drew a random codeword with Math.random | fixed | | "Next codeword" steps through the 16 |
| Old Fig 13 (E8 vs Leech) bars "on a log scale" | wrong, cut | Bar widths were hand-typed fractions (logE8: 0.90 ...), not computed from any scale | figure cut; facts kept in prose |
| Old Fig 2 caption: half-integer lines "indigo" | inconsistent, cut | Series colour for the half-integer family is orange (#ea580c) in Part 8; page token now matches | figure replaced |
| Golay code: [24, 12, 8], weights 1, 759, 2576, 759, 1 | computed | EA09.golay24 from the cyclic code with g(x) = 1 + x^2 + x^4 + x^5 + x^6 + x^10 + x^11, extended by parity | |
| Construction A on Golay, scaled 1/sqrt 2: 48 vectors of squared length 2, even unimodular, Niemeier 24A1 | computed (48) and derived | Count from EA09; covolume 2^12 scaled by 2^-12; norms = weight mod 4 | |
| Leech minimal vectors 97,152 + 98,304 + 1,104 = 196,560; no vectors of the shorter shapes | computed | EA09.leechShapeCounts tests membership (all x_i of one parity m, {x_i = m + 2 mod 4} a codeword, sum = 4m mod 8; SPLAG ch. 4 sec. 11, from memory) on every candidate of each shape | |
| Leech theta 1 + 0 Q + 196560 Q^2 + 16773120 Q^3 + 398034000 Q^4 = E4^3 - 720 Delta | computed | EA09.leechTheta (BigInt) | |
| 24 Niemeier lattices, 23 with roots; roots from 24A1 to D24 and E8^3 | from memory | Modular Forms 13 computes the list | Niemeier table cut (MF13 Fig 2 shows all 24) |
| Lepowsky and Meurman 1982; Turyn 1967 | from memory | unchanged | |
| \|Co0\| = 8,315,553,613,086,720,000 (about 8.3 x 10^18); Co1 = Co0/{+-1}; Co2, Co3 stabilisers of norm 4, 6 vectors; HS, McL, M24 inside Co0 | derived (order product 2^22 3^9 5^4 7^2 11 13 23) / from memory (rest) | LEDGER.md 2026-09-27 cites ATLAS and SPLAG ch. 10 | |
| Leech density pi^12/12! = 0.001930 | computed | EA09 check | no longer on the page (comparison panel cut) |

## Ideas tried and dropped

- Count E8 shells by literal enumeration in the page: 9^8 candidates at squared length 16 is too slow; the per-coordinate count is exact and instant, and the explicit enumeration in e8-math.js is used as a cross-check for n <= 4.
- A 100% stacked bar for the integer / half-integer split: the 8/15 vs 7/15 difference was invisible; replaced by a share dot plot on a zoomed axis.
- Kissing bounds on a log scale (as before): the LP-to-best gap and the SDP bounds were invisible; replaced by multiples of the best known configuration.
- Toggling Figure 2 to dimension 24 with four movable zeros: too many controls for one figure; the exact 24-dimensional bound is in the readout instead.
- A Leech shell figure: Modular Forms 13 already shows Niemeier shell counts against Leech.
