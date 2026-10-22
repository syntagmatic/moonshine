# Enrichment 2026-10-21: sheaves 07, Germs and analytic continuation

Two new figures on the three-valued function w with w^3 - 3w = z (helper
`docs/sheaves/lib/07-branching.js`, global `SH07`, 10 checks), one readout bug
fixed, the three tallest figures shrunk at phone width, prose cut 40% and
every caption brought to 50 words or fewer. Figures are renumbered: old 1 to
3 keep their numbers, new 4 (radius per germ) and 5 (loops permute the
germs), old 4 (cover and nerve) is now 6.

Word counts (prose: body paragraphs outside figures, header and footer; each
inline formula counts as one word): prose 2722 before, 1631 after; captions
103, 153, 159, 161 (576) before, 50, 49, 49, 47, 49, 49 (293) after.

| claim | verdict | source or derivation | note |
|---|---|---|---|
| Fig 2 readout after two cube-root loops printed "e^(22πi/3) × the principal value" | fixed | string built as 'e^(' + m + '2πi/3)'; now 'e^(4πi/3)' for m = 2 | readout checked over http after the fix |
| w^3 - 3w = z has a double root exactly at z = -2 (w = 1, 1, -2) and z = 2 (w = -1, -1, 2) | derived | 3w^2 - 3 = 0 gives w = +-1; w^3 - 3w + 2 = (w - 1)^2 (w + 2), w^3 - 3w - 2 = (w + 1)^2 (w - 2) | |
| A branch point is a singularity only of the two germs that meet there | derived | the third root is simple there, so the implicit function theorem continues it analytically | |
| Germ series by reverting s = p1 u + p2 u^2 + u^3 (p1 = 3(w0^2 - 1), p2 = 3 w0) | computed | `SH07.runChecks`: a_1..a_11 at c = -1 + 0.5i agree with the Cauchy integral of the Newton-tracked root (256 points, radius half the true radius) to 2.4e-16 for all three germs | independent of the series |
| True radius = distance to the nearest branch point where the germ's own sheet is singular | computed | `trueRadius` follows the root along the straight segment with Newton steps shrinking quadratically to 1/400^2 short of the point, and asks whether it reaches the double root | radius of convergence = distance to the nearest singularity of the analytic continuation on the disk (standard, Cauchy-Hadamard); no series used |
| Fig 4 default -1 + 0.5i: two germs (w = 1.55 + 0.12i, 0.33 - 0.19i) reach -2 at 1.118, the third (w = -1.88 + 0.07i) reaches +2 at 3.041; fit gives 1.117, 1.117, 3.040 | computed | runChecks entry; readout over http at 1200 and 390 px | caption states the -2 / +2 split |
| Fit log\|a_k\| = A - k log R + gamma log k over k = 12..47 is within 1% of the true radius wherever one branch point is at least 10% nearer than the other | computed | node sweep on a 0.1 grid over [-3.5, 3.5] x [-2.5, 2.5] excluding 0.15 of the branch points: 10809 germs, worst 0.96% when distances differ by more than 10%; runChecks repeats it on a 0.25 grid (1758 germs, worst 0.85%) | |
| Where both branch points are equally far (imaginary axis, the germ singular at both), the fit can miss by up to 10% | computed | same sweep: 35 germs over 2%, all with distance ratio <= 1.046, worst 9.6% (at c = 0, the odd germ w = 0, where even coefficients nearly cancel); runChecks bound "within 10% anywhere" | prose says "up to 10%" |
| gamma near -3/2, the signature of a square-root branch point | computed; derived from memory | default point gamma = -1.53, -1.53, -1.52; 0.1 grid 1st to 99th percentile -1.59 to -1.40. (1 - z/p)^(1/2) has coefficients ~ k^(-3/2) p^(-k) / (-2 sqrt pi) (singularity analysis, Flajolet and Sedgewick, from memory) | |
| Loop a (round -2, based at 0, counterclockwise) swaps the germs sqrt 3 and 0 and fixes -sqrt 3; b (round +2) swaps 0 and -sqrt 3 | computed | `continueWord`, 96 steps per loop, every value a root to 1e-13; runChecks | readout over http |
| ab and ba are the two different 3-cycles; aa and (ab)^3 return every germ | computed | runChecks; Fig 5 readouts for each preset | |
| The commutator a b a^-1 b^-1 winds 0 times round each branch point and is a 3-cycle (sqrt 3 -> 0 -> -sqrt 3 -> sqrt 3) | computed | runChecks (winding by summed angle increments; permutation by nearest base root); default of Fig 5 | |
| Continuing along a word gives the product of its letters' permutations | computed | 20 seeded random 6-letter words at 64 steps per loop | |
| The two loops generate all six permutations, so the three germs lie in one component and the Riemann surface is connected | computed, derived | BFS closure of the two transpositions has 6 elements; transitivity gives one component | |
| With two branch points winding numbers do not decide the outcome; the homotopy class does | derived, computed | monodromy theorem (background); the commutator is the counterexample computed above | qualifies the earlier sentence "with one branch point, the outcome depends only on how many times the path winds round it", which stays |
| Re-expansion's coefficients reach about 4 x 10^18 on the far side of 0 (was "4.4e18 at -1") | computed | `Germs.circuit(sqrt, n, 'reexpand')` peak 4.0e18 to 4.4e18 for n = 6..480 | rounded to cover the readout's 4.0e18 at the default 21 steps |
| Fig 2, 3, 6 heights at 390 px were 954, 896, 976 px | fixed | plane and nerve capped at 260 / 230 px and the surface canvas at 0.7 of its width when stacked, Fig 3 panels 210 px tall: now 837, 816, 862 | desktop unchanged |
| History cut to one paragraph: Leray's 1945 course (Thm 12, constant coefficients, finite closed covers), "faisceau" in the 1946 note on closed sets, Thm 49.2 in 1950 for closed covers, Cartan's exposé of 9 April 1951 (local homeomorphism, credited to Lazard, connected component = analytic function on its domain of existence), Weierstrass / Weyl as the standard account | kept, sourced as before | LEDGER.md 07 rows (Gallica scans, Numdam PDF, Miller 2000) | the Weierstrass / Weyl line remains unsourced and says so on the page |
| Cut: Leray's motive (keeping his mechanics from the German war effort), the CRAS announcement sentence, Cartan's "Hausdorff by analytic continuation" remark, "That is Figure 2 in two sentences", the directions-not-taken paragraph (Curry, Kashiwara-Schapira, Abramsky-Brandenburger) and their references, the intro's Weierstrass sentence, the "off by 2" exact-arithmetic sentence, the "fractional powers" sentence, the second-essay one-piece-cover cross-reference | cut | | PROMPT.md's 07 paragraph still names the directions-not-taken and needs the new figures |

## Tried and dropped

- Seed: radius of convergence along a path for z^(1/n) and log z against the
  distance to the singularity. Dull: the only singularity is 0, and the page's
  coefficients come from the differential equation with radius |c| built in,
  so the measurement would return what was put in. Moved to w^3 - 3w = z,
  where the radius depends on which germ, not only on the point.
- Seed: monodromy counted, sheet index or helix after k loops for z^(1/n) and
  log z. Figure 2 already shows the sheets (and the log helix) and Figure 6
  multiplies the maps to the same monodromy; it would repeat both. The
  non-abelian loops of Figure 5 are the step the article lacked.
- Seed: gluing on a cover of an annulus where local germs agree on overlaps
  and no global section exists. That is the existing cover figure (now Fig 6).
- A pole on one sheet only, f = 1/(w - w_1) over the existing three functions:
  makes the same point as Fig 4 with an invented function.
- Envelope fits (running maximum of |a_k| over a window of 3 to 7) for the
  radius: worse than the plain fit (median error 0.2 to 1% against 0.04%).
