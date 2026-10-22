# Exceptional Atlas 08 (240 Roots, Gosset and the Coxeter Plane): enrichment ledger, 2026-10-21

Audit of all nine figures. The static face-count table (Figure 3) is replaced by a computed
clique census, the hard-coded eigenvalue figure (Figure 5) by an exact computation of the
Coxeter element, and the parallel-coordinates panel inside Figure 7 is removed (it repeated
Figure 1's chart on the same 240 roots). Figure count stays at nine. Helper
`docs/exceptional-atlas/lib/08-gosset.js` (EA08), 21 checks run by
`node scripts/series-test.mjs exceptional-atlas`, all pass.

Word counts (prose = p, li, h2, h3 outside figures; KaTeX MathML excluded): prose 1261 to 845,
captions 437 to 381.

| claim | verdict | source or derivation | note |
|---|---|---|---|
| Simplex faces of 4_21 by dimension: 240, 6720, 60480, 241920, 483840, 483840, 207360, 17280 | computed | clique enumeration of the inner-product-1 graph with bitsets, in the page (about 0.3 s) and in EA08 | matches the old static table |
| Every vertex, edge, ..., 5-face has 56, 27, 16, 10, 6, 3 common neighbours | computed | the census records the common-neighbour count of every clique; each size has one value | prose: f2 = 6720 × 27 / 3 |
| 6-faces: 138,240 have one common neighbour, 69,120 none; 8-cliques have none | computed | census | |
| 2160 cross-polytope facets, one per norm-4 lattice vector, 14 roots on each | computed | the 2160 vectors of norm 4 (doubled: (±4, 0⁷), (±2⁴, 0⁴), (±3, ±1⁷) with coordinate sum ≡ 0 mod 4); the roots with ⟨r, w⟩ = 2 lie on the supporting hyperplane ⟨x, w⟩ = 2, since ⟨r, w⟩ ≤ 2 for all roots | |
| Every 8-clique is a facet | derived | for a clique with sum s, members have ⟨r, s⟩ = 2 + 7 = 9 and every other root has ⟨r, s⟩ ≤ 8 | |
| Facets 17,280 + 2,160 = 19,440; Euler f0 − f1 + ... − f7 = 0; 2 f6 = 8 f7 + 128 × 2160 | computed | census plus the two facet counts; status line shows the Euler sum | old table only asserted 19,440 |
| The 27 common neighbours of an edge: each perpendicular to 10 others, and that graph is the 27-lines graph of Part 7 | computed | EA08 check, explicit isomorphism with EA07.lines27() | page status line shows the 10 |
| Seeded walks follow 240, 56, 27, 16, 10, 6, 3, then end at 7 or 8 vertices | computed | 40 seeds: all follow the sequence; 30 end on a simplex facet (8 vertices), 10 on a 6-face with no common neighbour | button steps the seed |
| Coxeter element of E6, E7, E8 (first 6, 7, 8 Bourbaki simple roots), integer matrix in the simple-root basis: order 12, 18, 30 | computed | exact integer powers in the page | |
| Characteristic polynomials x⁶ + x⁵ − x³ + x + 1, x⁷ + x⁶ − x⁴ − x³ + x + 1, x⁸ + x⁷ − x⁵ − x⁴ − x³ + x + 1 (Φ30) | computed | Faddeev-LeVerrier in integers; E8 compared with Φ30 = Φ15(−x) | |
| Exponents 1,4,5,7,8,11 / 1,5,7,9,11,13,17 / 1,7,11,13,17,19,23,29 | computed | m with p(e^{2πim/h}) = 0, tolerance 1e-9 on the unit circle | |
| ∏(m + 1) = 51,840 / 2,903,040 / 696,729,600 | computed | product in the page; shown beside the published orders (Humphreys, Reflection Groups and Coxeter Groups, table 2.4, from memory) | labelled "published" on the page |
| h × rank = number of roots: 72, 126, 240 | computed | roots counted in the page as E8 roots in the span of the first r simple roots | |
| Any order of the reflections gives the same polynomial | computed | 20 seeded shuffles, all identical (EA08); general fact (Coxeter elements of a tree are conjugate) from memory | |
| Coxeter plane: 8 rings of 30; radii 0.238, 0.385, 0.474, 0.573, 0.704, 0.767, 0.927, 1.140; pairs in ratio φ | computed | EA08 check with E8.project.toCoxeterPlane | |
| H4 4-spaces (exponents 1, 11 and 7, 13): 120 roots at √(1 − 1/√5), 120 at √(1 + 1/√5), inner in one is outer in the other, squares sum to 2 | computed | EA08 check (null spaces of c² − 2cos(2πm/30)c + I, tolerance 1e-9) | |
| {1, 11, 19, 29} are the exponents of H4; 7 × {1, 11, 19, 29} mod 30 = {7, 13, 17, 23} | from memory / derived | H4 exponents from Humphreys table 3.1 (from memory); the product mod 30 is arithmetic | |
| Fig 9: 465 products give 120 distinct unit quaternions; inner products −1, −0.809, −0.5, −0.309, 0, 0.309, 0.5, 0.809, 1 | computed | page, now pre-run on load | |
| Old Fig 9 caption and readout: "the 465 unordered pairs" | wrong, fixed | the loop takes i ≤ j over 30 roots: 435 pairs of distinct roots plus 30 squares | caption and readout say 465 products |
| Old Fig 5: eigenvalues, angles and exponents hard-coded; labels "2-eigenspace" | replaced | the planes are invariant real planes, not eigenspaces; the new figure computes everything | stats panel and table removed |
| Old Fig 3: face table typed in | replaced | computed census | |
| Old Fig 4 readout cards (slice level, axis, vertices, edges) | changed | one-line readout, phone layout puts the cross-section beside it (1212 px to 745 px tall at 390) | |
| Old Fig 7: parallel-coordinates panel under the scene | cut | same chart type and data as Figure 1; its paragraph cut too; console logging and debug handles removed | |
| Old Fig 8: in-SVG titles, white point strokes in dark mode | fixed | titles duplicated the HTML labels and were unreadable at 390; strokes now EA.c('#ffffff'); discs stay side by side at 390 (1079 px to 547 px) | caption no longer says "c-eigenplane angle" for the right disc, which uses the exponent-7 plane |
| Old Fig 2 status: "every pair's inner product is in {−2, −1, 0, 1, 2}" | fixed | distinct pairs never give 2 | |
| Gosset 1900; icosians and the golden-field form (Conway and Sloane, SPLAG ch. 8); odd part of the Clifford algebra gives a second 600-cell | from memory | kept from the old page, shortened | |
| Petrie polygon only on the outer ring | computed earlier | LEDGER.md row (2026-09-27); not re-run | |

Ideas tried and dropped:

- Inner-product distribution among the 240 roots (seed idea): already Figure 2.
- Eigenvalues of the Coxeter element (seed idea): Figure 5 existed but was hard-coded; rebuilt as a
  computation rather than added.
- Dropping Figure 6 (the Coxeter-plane picture) because Figure 7 starts from the same picture:
  kept, since Figure 6 is the only place the 56 neighbours of a root are shown, and Figure 7's
  stage 0 is the start of an animation rather than a separate figure.
