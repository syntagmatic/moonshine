# Enrichment ledger: 04 Pruning and the Diophantine Threshold (2026-10-21)

Audit and enrichment of `docs/exceptional-atlas/04-pruning-and-diophantine.html`. Checks live in
`docs/exceptional-atlas/lib/04-census.js` (`EA04.runChecks()`, run by
`node scripts/series-test.mjs exceptional-atlas`). Every figure was driven headlessly over http at
1200 px and 390 px, forced dark and forced reduced motion.

New figures: Figure 2 (every tree up to 12 vertices against λ = 2) and Figure 5 (det B over the
(p, q) grid). Old Figures 2, 3, 4 are now 3, 4, 6. No other article cites a Part 4 figure number.
Eleven sections became five.

| claim | verdict | source or derivation | note |
|---|---|---|---|
| Presets paragraph: "A failing diagram's verdict names one of the two reasons proved above, a cycle or too much bond weight at a node" | wrong, cut | The builder's hints also include "two branch points", "branches longer than the Ẽ8 limit", "a double bond too deep in the chain" and others | Paragraph cut; its preset facts moved into the Fig 1 caption |
| Fig 1 caption, 72 words | fixed | Over the 70-word limit | Cut to 49 |
| Old "two constraints leave chains, B/C/F4 chains and one-branch trees" | imprecise, fixed | The tree and weight arguments alone allow o=o-o=o (affine C̃3) and two branch nodes (D̃n); positivity removes them | Sentence now says the positivity test of the next section leaves that list |
| Fig 6 (old 4) caption describes Ẽ8 with marks; the figure opened on finite E8 | fixed | Caption must be true of the default state | Opens on Ẽ8 |
| Fig 6 status repeated the type ("Residual type: D8 · 8 surviving nodes · type D8") | fixed | Display | Now "Remaining: D8 · 8 nodes · deleted mark 2, prime" |
| Fig 6 deletions: D8, A8, A1+A7, A1+A2+A5, A4+A4, D5+A3, E6+A2, E7+A1; α0 gives E8 | fine | Driven headlessly, all nine | none |
| Maximal full-rank subalgebras come from deleting a node of prime mark (Borel and de Siebenthal) | from memory | Not reopened this session; the five named maximal ones agree with the standard list | Unchanged claim; the status now computes the mark and its primality |
| Builder presets: D̃4, Ã2, E8 + 1 affine with det B = 0; F4, G2, E8 finite with det B = 1 | fine | Driven headlessly | none |
| For single bonds B = 2I − A, so the graph passes exactly when the largest adjacency eigenvalue is below 2 | derived | Eigenvalues of B are 2 − eigenvalues of A | New prose |
| Unlabelled trees on 1..12 vertices: 1, 1, 1, 2, 3, 6, 11, 23, 47, 106, 235, 551 (987 in all) | computed and sourced | Generated in the page (leaf addition, centre-rooted AHU canonical form); matches OEIS A000055 b-file, fetched 2026-10-21 | Fig 2 |
| Finite trees per n: 1,1,1,2,2,3,3,3,2,2,2,2 (paths; D from 4; E6, E7, E8); affine: D̃ from 5 vertices, Ẽ6, Ẽ7, Ẽ8 at 7, 8, 9; 24 of 987 finite, 11 affine | computed | Exact: positive definite iff all leading minors of B positive (BigInt Bareiss); affine iff det B = 0 and B minus a vertex is positive definite (interlacing plus Perron-Frobenius for a connected graph). Agrees with power-iteration λ against 2 (1e-9) for all 987 | Fig 2 readout |
| λ(E8) = 1.98904; λ(path on 12) = 2cos(π/13) | computed | Power iteration on A + I to 1e-12; 2cos(π/30) = 1.989044 matches Part 5's helper | Fig 2 readout |
| det B of T(p, q, r) = pq + qr + rp − pqr = pqr(1/p + 1/q + 1/r − 1) | derived and computed | Schur complement at the branch node: each arm is a chain of p − 1 nodes with det p, and (C⁻¹) at the node next to the branch is (p − 1)/p, so det = pqr(2 − Σ(p − 1)/p). Exact determinant of the actual matrix equals the formula for 2 ≤ p, q ≤ 12, r = 2..4 | New display formula and Fig 5 |
| Below the threshold, exactly one negative eigenvalue | derived and computed | Branch node ordered last: the first n − 1 leading minors are products of chain determinants, all positive; the LDLᵀ pivots are ratios of consecutive minors, so only the last can be negative, with the sign of det B. Checked on the whole grid | Replaces the interlacing sketch; backs the Fig 4 caption's old claim |
| E_n = T(n − 3, 3, 2) has det 3, 2, 1, 0, −1, −2 for n = 6..11; D_n has det 4 | computed | Fig 5, row q = 3, r = 2: "falls by one per node" | none |
| Zero cells: (6,3,2), (4,4,2), (3,3,3) and their permutations (3, 3, 2 zero cells for r = 2, 3, 4) | computed | Fig 5 | Matches Fig 3's equality cases |
| E10 = (7, 3, 2) | fine | 7 + 3 + 2 − 2 = 10 nodes; det −1 | Dropped the word "hyperbolic" with the sentence it was in |
| Part 5 finds Ẽ6, Ẽ7, Ẽ8 through the double covers of the tetrahedral, octahedral and icosahedral rotation groups | fine | Consistent with LEDGER row for 05 (only 2T, 2O, 2I give E) | Reworded |

Prose 1327 to 829 words; captions 234 to 268 (new captions 48 and 47 words; Fig 1 cut from 72 to
49). Counted over `p` and `li` outside figures, header and footer.

Ideas tried and dropped:

- Census over every connected graph, not just trees: needs canonical labelling of general graphs;
  the only extra boundary cases are the cycles Ã_n, which the builder already shows.
- A separate figure for the (p, q, r) region against the sign of det: merged into Fig 5, whose cell
  colours are the sign and whose dashed curve is the region's boundary.
