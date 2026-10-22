# Enrichment ledger: 03 Simple Roots and Dynkin Diagrams (2026-10-21)

Audit and enrichment of `docs/exceptional-atlas/03-simple-roots-and-dynkin.html`. Checks live in
`docs/exceptional-atlas/lib/03-reflect.js` (`EA03.runChecks()`, run by
`node scripts/series-test.mjs exceptional-atlas`). Every figure was driven headlessly over http at
1200 px and 390 px, forced dark and forced reduced motion.

Figure numbers changed: new Figure 2 (closure under reflection) and new Figure 9 (roots rebuilt from
the Cartan matrix). The old Figures 2 to 7 are now 3 to 8; the delete-a-node figure is Figure 7.
Part 8 still says "Figure 6 of Part 3" for it.

| claim | verdict | source or derivation | note |
|---|---|---|---|
| Fig 1 caption: 135° at ratio 2 and 150° at ratio 3 are "the only ways to get a product of 2 or 3" | wrong, fixed | The product is 4cos²θ, so 45° gives 2 and 30° gives 3 too, and ratios 1/2, 1/3 work as well. Sweep of the figure: allowed at 45, 135 with ratio 0.5 or 2; 30, 150 with ratio 3 (1/3 is not on the slider grid) | Caption now says a product of 2 or 3 needs ratio 2 or 3 or its inverse |
| Fig 1 verdict at 180°: "forbidden by the Diophantine constraint" | wrong, fixed | At 180° β is a multiple of α, so the pair is not independent; β = −α is a root. No Diophantine constraint is involved | Verdict reads "Not independent" with that reason |
| Fig 5 (old 4) caption: "the seven −1 entries" | wrong, fixed | The matrix is symmetric: 14 entries are −1, seven above the diagonal (computed, check "E8 Cartan matrix has 14 entries -1") | "fourteen −1 entries, seven above the diagonal" |
| Fig 6 (old 5): empty until clicked | fixed | Highest root selected on load: r108 = (0,0,0,0,0,0,1,1), coefficients 2,3,4,6,5,4,3,2, height 29 (computed, check) | Simple-root labels moved below the bars; they sat inside negative bars |
| Fig 3 (old 2) type descriptions gave coordinates of α₁, α₂ | changed | With h adjustable the simple roots move, so the coordinates went stale; descriptions now give lengths and angle only | none |
| E8 Cartan table cells had a pointer cursor and no action | fixed | No click handler was ever attached | Cursor removed |
| Fig 7 (old 6) root counts after deleting each node: 84, 56, 44, 28, 32, 46, 74, 126 (D7, A7, A6+A1, A4+A2+A1, A4+A3, D5+A2, E6+A1, E7) | fine | Computed by filtering the 240 roots; matches 2·(number of positive roots) of each named type | none |
| Highest root of E8 is (2,3,4,6,5,4,3,2), height 29 | fine | Computed from coordinates (Fig 6) and from the Cartan matrix alone (Fig 9) | none |
| Closing {α, β} under reflection is finite at every whole-degree angle, with 2m vectors on m mirrors, m = 180/gcd(θ, 180) (4m when m is odd and the lengths differ) | computed | The reflections generate a dihedral group of order 2m (rotation by 2θ has order m). Checked for every θ = 1..179 and ratios 1/3, 1/2, 1, 3/2, 2, 3 | New Fig 2 readout |
| The closure lies on ℤα + ℤβ exactly at 90° (any ratio), 60°/120° (ratio 1), 45°/135° (ratio 2 or 1/2), 30°/150° (ratio 3 or 1/3) | computed and derived | If both Cartan numbers are integers, s_α(β) = β − n_{β,α} α keeps every image integral; if not, s_α(β) is already off the lattice. Float test to 1e-7 agrees with the exact rule on all 1074 cases | New Fig 2 strip |
| At 108° with equal lengths: 10 vectors on 5 mirrors, 6 off the lattice (all but ±α, ±β), Cartan numbers −0.618 | computed | 2cos 108° = −0.618 | Fig 2 default |
| At 1°: 360 vectors | computed | m = 180 | Prose says the set is finite at every whole-degree angle |
| The pentagon's reflections form a finite group but not the Weyl group of any Lie algebra | derived | A Weyl group preserves the root lattice; the closure at 108° leaves ℤα + ℤβ (computed) | none |
| "A product of 2 or 3 splits as 1 × 2 or 1 × 3, which fixes the ratio of squared lengths at 2 or 3" | derived | n_{α,β}/n_{β,α} = (α,α)/(β,β) when (α,β) ≠ 0 | Replaces a longer sentence |
| Turning h once round meets 6, 8, 8, 12 simple systems for A2, B2, C2, G2, equal to the Weyl group orders, and the Cartan matrix never changes | computed | `EA03.chambers` sweeps 3600 directions; library `weylOrder` gives 6, 8, 8, 12. Every whole-degree h off a mirror gives the same matrix (headless sweep) | New readout in Fig 3; replaces the prose claim's sole support |
| From the Cartan matrix alone the string rule finds 120 positive roots of E8 (heights 1 to 29), and the right counts for A8, B8, C8, D8, A2, B3, D4, E6, E7, F4, G2 | computed | Root strings: p − q = Σ_j b_j A_ji (Humphreys, Introduction to Lie Algebras, §9.4, from memory for the citation; the rule is checked here against the coordinate root systems of lie-math.js) | New Fig 9 |
| Rank + 2 × (positive roots) = dimension | computed | Checked against lie-math.js `dim` for all types above | Fig 9 readout |
| Row lengths of the height stack for E8 are 1, 7, 11, 13, 17, 19, 23, 29, the exponents | computed | Traces of c^k (c = s1⋯s8, exact integers) equal Σ_j cos(2πk e_j/30) for k = 1..30 with these e_j, so they are the rotation angles of c. Same check passes for every type above. Part 8 lists the same set | Fig 9 caption points to Part 8 |
| Text: "Part 2 showed ... integers" and the rest of the rewritten prose | fine | Restates Part 2 and standard definitions | none |

Prose 772 to 597 words; captions 273 to 344 (two new captions of 46 and 44 words; old captions
trimmed). Counted over `p` and `li` outside figures, header and footer.

Ideas tried and dropped:

- "The closure stays finite only at the allowed angles" (seed): false. It is finite at every rational
  multiple of 180°. The figure shows the true version: finite everywhere, on the lattice only at the
  allowed pairs.
- Cartan determinant against rank for each family: built instead in Part 4 as the determinant of
  T(p, q, r), where the sign of the determinant is the article's argument. In Part 3 it would only
  repeat D_n = 4 and E6, E7, E8 = 3, 2, 1 there.
