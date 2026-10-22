# Enrichment 2026-10-21: 03 Inflation

Two new figures (Figure 3, deflation as a recognition test, with every single swap plotted
against the step that catches it; Figure 4, the second eigenvalue of four two-letter rules as
the spread of their letter counts), one wrong existing figure fixed (the Robinson figure, now
Figure 5), and the prose cut. New helper `docs/quasicrystals/lib/03-inflation.js` (global
`QC03`, 23 checks, all passing in `node scripts/series-test.mjs quasicrystals`).

Words (KaTeX spans counted as one word; prose is every `<p>` outside figures, subtitle
included, footer and references excluded): prose 921 to 736 (down 20%); captions 190 (69, 52,
69) to 220 over five figures (48, 42, 40, 43, 47).

| claim | verdict | source or derivation | note |
|---|---|---|---|
| Fig 5 (was Fig 3): carried-over (red) vertices fill the window of their own panel, flipped and shrunk by phi | wrong, fixed | Computed: at 5 steps, 80 of 191 red vertices lay outside the dashed shape drawn (-W_k/phi in panel k), and 70 new vertices lay strictly inside it; from 3 steps on the figure visibly disagreed with its caption | Multiplying by phi changes the index. Dashed shape in panel k is now -W_{2k mod 5}/phi; readout counts red vertices outside it (0 at every step 1 to 7) and other vertices strictly inside it (0) |
| phi e_j = -(e_{j+2} + e_{j-2}), so multiplication by phi sends index j to -2j mod 5 (1->3, 2->1, 3->4, 4->2) | derived, computed | e_{j+2} + e_{j-2} = 2 cos 144 deg e_j = -phi e_j; the entries of K sum to -2 times the old sum. Checked numerically in QC03.runChecks and by matching each red vertex to its parent (all 1->3, 2->1, 3->4, 4->2, steps 1 to 7) | |
| For indices 1 and 4 the shrunk copy is the whole window, so from two steps on those vertices are all old | derived, computed | -W_2/phi = W_1 and -W_3/phi = W_4 (window circumradii phi and 1, vertex angles 180 and -144 deg). Counted: steps 2 to 7 have no new vertex of index 1 or 4; at step 1 there are 5 new index-1 vertices, on the window edge | step 1 is the ambiguous case where two center indices fit |
| Center index: the walk gives indices only relative to the center's; exactly one of five choices fits from two steps on | computed | Out-of-window counts per choice, steps 2 to 7, have exactly one zero; step 1 has two | The old wording said the walk fixes K "up to adding the same integer to every entry", which changes the index by a multiple of 5 and so does not explain the freedom; reworded to what the code does |
| Fig 5 readout: 890 halves (550 thick, 340 thin) at 5 steps | computed | Counted in the page; QC03 check from the count matrix [[2,1],[1,1]] applied to (0 thick, 10 thin) | |
| At t = 2 only points whose conjugate lies in the half of the window nearest 0 survive | wrong, fixed | 2x* in [-1/phi, 1) iff x* in [-1/(2 phi), 1/2), the window halved toward 0, not its "middle half" (window midpoint is 0.19). Page: 27 of 56 (48%) | |
| Fig 2: only phi and phi^2 reach 100% | computed (unchanged) | Stem list recomputed in node: 251 stems; 1.618 and 2.618 at 56/56; next 2.000 (48%), 2.236 (43%), 3.000 (32%) | |
| t - t* = a sqrt5 forces a = 1, then b in {0, 1} | derived (unchanged) | t* = b - a/phi, so t - t* = a(phi + 1/phi) = a sqrt5; t in (1,3) and |t*| < 1 give 0 < a sqrt5 < 4 | |
| Window [-1/phi, 1) flipped and shrunk is (-1/phi, 1/phi^2] | derived (unchanged) | x* -> -x*/phi maps -1/phi to 1/phi^2 and 1 to -1/phi | |
| Deflation (LS -> L, lone L -> S) of a Fibonacci chain gives a chain of bigger tiles whose conjugates are the old ones times -phi | derived | Kept points are the block starts, conjugate in [0, 1) (a point with x* in [-1/phi, 0) is the middle of an LS). Rescaled by 1/phi their conjugates are multiplied by -phi and fill (-phi, 0], a window of length phi | the window moves; the claim does not name it |
| Fig 3: the 2,584-letter Fibonacci chain deflates 14 times with no failure, ending at 1 letter, every level legal (no SS, no LLL) | computed | QC03.runChecks and page readout | chain starts 600 tiles from the origin, window [-1/phi, 1) |
| Fig 3: a swap of LS to SL moves the point between them outside the window by delta = x* + 1/phi | derived | The swap changes (a, b) to (a - 1, b + 1), so x* grows by 1/phi + 1 = phi; x* + phi - 1 = x* + 1/phi | |
| Fig 3: every caught swap is caught at step floor(log_phi(1/delta)); 305 of 305 in letters 900 to 1,700, 1 not caught (delta = 0.00045 needs 16 steps, the chain allows 14) | computed | QC03.runChecks; page readout recomputes the count | The heuristic (each step multiplies the violation by phi) is in the prose; the exact floor is measured, not proved |
| Fig 3: 306 single swaps in letters 900 to 1,700 | computed | flips(ch, 900, 1700).length | caption number |
| Fig 3 default: swap at letters 1277, 1278, delta = 0.0806, caught at step 5 | computed | QC03 check | |
| Fig 3: periodic chain LSLSLLSL repeated (slope 3/5, the same word as article 01's period-8 approximant) has period 8, 5, 3, 2, 1 after 0 to 4 steps, is all S after 5 and fails at step 6 | computed, derived | QC03 checks and page readout | |
| Fig 3: random chains (P(L) = 1/phi, seeded mulberry32) fail at step 1 (seed 1); seeds 1 to 50 all fail by step 2 | computed | QC03 checks | random button reseeds; readout names the seed |
| Count matrix [[1,1],[1,0]] has eigenvalues phi and -1/phi; frequency of L is 1/phi, L:S = phi | derived, computed | characteristic polynomial x^2 - x - 1 | |
| Fig 4: Fibonacci deviation (#a - N/phi over prefixes of the fixed point) stays in (-1/phi^2, 1/phi], spread 1.000 at generation 21 (28,657 letters) | derived, computed | d = #L - N/phi = -x*/phi with x* in Figure 1's window [-1, 1/phi) | caption: "fill the window of Figure 1, scaled by -1/phi" |
| Fig 4: silver rule a -> aab, b -> a: lambda_2 = 1 - sqrt2, spread 1.000 at generation 11 | computed | QC03 check | |
| Fig 4: period doubling a -> ab, b -> aa: lambda = 2, -1; spread grows by exactly 1/3 per generation from generation 3 (4.667 at 14) | computed | QC03 check | prose: "by a fixed step" |
| Fig 4: a -> ab, b -> aaa: lambda = (1 +- sqrt13)/2 = 2.303, -1.303; spread 22.90 at generation 12, x1.320 over the last generation | computed | QC03 check (ratio within 0.05 of 1.303) | prose: "by a factor near abs(lambda_2)" |
| Unbounded deviation means no strip of fixed width through the square grid holds the chain | derived | The prefix count vectors (#a, #b) are the lattice path; a strip parallel to the frequency direction bounds the deviation | Claim limited to strips through Z^2; it does not say such rules have no model-set description in any internal space (period doubling has a 2-adic one, from memory, not stated) |
| Hat: Smith, Myers, Kaplan, Goodman-Strauss 2023; clusters (metatiles) obey substitution rules; every hat tiling is hierarchical | sourced | arXiv:2303.10798 abstract, opened 2026-10-21: "can form clusters called metatiles, for which substitution rules can be defined", "the hat must form hierarchical, and hence aperiodic, tilings" | wording kept from before |
| "Penrose found his tilings this way, and much of the early theory ... was written in this language" | cut | no ledger row, not needed | |

## Tried and dropped

- Penrose rhomb counts as their own figure (seed 2): article 02 is adding rhomb frequencies,
  so the counts went into Figure 5's readout instead (thick and thin halves per step).
- Count vectors iterated in the plane converging onto the eigenvector (seed 1): the error is
  exactly (-1/phi)^n, which one sentence says; Figure 4 shows the same eigenvalue doing
  something less guessable.
- Thue-Morse in Figure 4: lambda_2 = 0 and bounded deviation, but it is not a model set, so it
  would have made "bounded spread is the window" misleading. Article 04 already uses it.
- Conway worms or Ammann bars (seed 5): not computable from the existing Robinson code without
  decorating the triangles; skipped for time.
- A discrepancy-against-length plot: article 01 is adding one for the Fibonacci chain, so
  Figure 4 is drawn per generation as histogram strips over four rules instead.
