# Exceptional Atlas 07 (F4, E6 and E7): enrichment ledger, 2026-10-21

Two new computed figures (the Albert algebra bench, the blow-up lattice search), the static
Jordan-matrix table and the Figure 1 facts list removed, the 27-lines graph now computed from
intersection numbers. Helper `docs/exceptional-atlas/lib/07-albert.js` (EA07), checks run by
`node scripts/series-test.mjs exceptional-atlas` (26 checks, all pass). Octonion products use
`OCT.oct.mul` from `lib/oct-math.js`, Part 6's table (e1 e2 = e4).

Word counts (prose = p, li, h2, h3 outside figures; KaTeX MathML excluded): prose 1288 to 955,
captions 185 to 204.

| claim | verdict | source or derivation | note |
|---|---|---|---|
| det X = abc − a\|x\|² − b\|y\|² − c\|z\|² + 2 Re(xyz) for X = [[a, z, ȳ], [z̄, b, x], [y, x̄, c]] | computed | EA07 runChecks: Cayley-Hamilton X³ − T X² + S X − N 1 = 0 holds exactly on 40 seeded integer elements with this N; the layout and formula are Baez, The Octonions, sec. 3.4 (from memory) | exact: integer entries, all intermediates dyadic rationals |
| Re(xyz) is the same for either bracketing | computed | 40/40 seeded triples, exact | |
| With Re(zyx) in place of Re(xyz) the cubic fails for 28 of 40 seeded elements | computed | EA07 runChecks, seeds 1000..1039 | prose quotes 28 of 40 |
| Jordan identity holds, (X∘Y)∘Y ≠ X∘(Y∘Y) | computed | 40/40 seeded pairs each, exact; figure computes both on the reader's X | |
| Default X (2, 1, 3; x = 1 + e1, y = e2 + e3, z = e4 − e5): terms 6, −4, −2, −6, −2, det −8, tr 6, S 5 | computed | EA07 check; figure readout | |
| v v* with v = (1, e1, e2) is 3 times a point of OP²: X∘X = 3X, det 0 | computed | EA07 check (entries in one quaternion subalgebra) | "A point of OP²" button |
| OP² = {X∘X = X, tr X = 1}, 16-dimensional; F4 its isometries, E6(−26) its collineations | from memory | standard (Baez, The Octonions, sec. 4.3) | kept from the old page, shortened |
| Jordan, von Neumann, Wigner (1934): four families plus h3(O) | from memory | kept from the old page | |
| F4 = Der(h3(O)), E6 = reduced structure algebra, 52 + 26 = 78 | from memory | kept; arithmetic checked | |
| Blow-up classes: D·D = a² − Σm², D·K = −3a + Σm, K = −3h + Σe | derived | intersection form diag(1, −1, ..., −1) on Z^{1,n} | |
| Exceptional classes / roots for n = 1..8: 1/0, 3/2, 6/8, 10/20, 16/40, 27/72, 56/126, 240/240 | computed | exhaustive search in the page (Cauchy-Schwarz bounds the degree for n ≤ 8), EA07 check | root counts match lie-math: A1 2, A2×A1 8, A4 20, D5 40, E6 72, E7 126, E8 240 |
| Names A2×A1, A4, D5, E6, E7, E8 for the root lattices of n = 3..8 points | from memory | Manin, Cubic Forms, ch. IV; Dolgachev, Classical Algebraic Geometry, ch. 8 | the counts are computed; the names are matched by count only |
| Exceptional classes are lines for points in general position | from memory | same sources | prose says "in general position" |
| Six points: 6 e_i, 15 h − e_i − e_j, 6 conics 2h − (five e) | computed | EA07 check: types by degree 0:6, 1:15, 2:6 | |
| Eight points: 8, 28, 56, 56, 56, 28, 8 by degree 0..6 | computed | EA07 check | figure shows the patterns |
| Nine points: K·K = 0, search never closes; 171, 4788, 29592 exceptional classes up to degree 2, 7, 12 | computed | EA07 check; Cauchy-Schwarz gives no upper bound when n = 9 | figure readout gives the count for the chosen bound |
| Nine points: every three consecutive degrees hold exactly 240 roots (E8 roots shifted by multiples of K, affine E8) | computed | windows starting at −6, −3, 0, 3, 6 each hold 240; translation by K preserves D·D = −2, D·K = 0 when K·K = 0 | |
| 27 lines: each meets 10, 135 meeting pairs, intersection numbers 0 or 1 | computed | from the classes; agree with the six blow-up rules the old page listed (EA07 check) | the rule list is cut from the prose |
| W(E6) orbit of the minuscule weight: 27; W(E7): 56 | computed | Lie.invertMatrix(cartan) row times simple roots, Lie orbit; figure status line | |
| 27 weights: inner products 4/3 (self), 1/3 with 16, −2/3 with 10; graph at −2/3 isomorphic to the lines graph | computed | EA07 check, explicit isomorphism by backtracking | prose says "a computer search finds an explicit matching" |
| Short roots point at the 24 octahedral cells of the long 24-cell | computed | each short root s: max over long roots of ⟨v, s⟩ is 1, attained by 6 roots (EA07 check) | |
| W(F4) has one orbit of 24 long and one of 24 short roots | computed | Lie.F4().orbit (EA07 check) | |
| 24-cell: 96 edges, 8 neighbours per vertex, both sets | computed | Figure 1 status line | |
| W(F4) of order 1152 is the symmetry group of the 24-cell | from memory | Coxeter, Regular Polytopes, table I | |
| Cayley and Salmon 1849; Gürsey, Ramond and Sikivie 1976; 27 = 16 + 10 + 1 under SO(10) | from memory | kept from the old page | |
| E7: 56 = 1 + 1 + 27 + 27, 133 = 78 + 1 + 27 + 27 | from memory | kept; arithmetic checked | |
| Old: "Apart from the simplices, the 24-cell is the only self-dual regular polytope in dimension 3 or more" | cut | false without "convex": the great 120-cell and grand stellated 120-cell are self-dual star polytopes (from memory) | sentence removed |
| Old: "The same 24 vertices have two descriptions": D4 roots and ±e_i ∪ ½(±1)⁴ | wrong, cut | the two sets are different 24-cells (the long and the short roots), related by a rotation and scaling, not the same vertices | replaced by the dual-pair statement |
| Old Figure 3 caption: "6 E-lines at the top, 15 L-lines in the middle arc, 6 C-lines at the bottom" | wrong, fixed | nodes run clockwise from the top: E1..E6 upper right, L across the right, bottom and left, C1..C6 upper left | caption now says where E1 starts and the order |
| Old Figure 1 facts list (rank, dim, \|W\|, h, highest root) | cut | metric grid; the numbers that matter are in prose | |
| Old 27-lines graph used hand-coded meeting rules | changed | now computed from D·D′ | same 135 edges |

Ideas tried and dropped:

- F4 roots by inner product (counts of long and short roots at each angle from a chosen root):
  computed, but the table is the same from every root of each length (6 at 45°, 12 at 90°,
  6 at 135°; 8 at 60°, 6 at 90°, 8 at 120°, 1 antipode), so the figure had nothing to explore.
- The 24 short roots as the Hurwitz units, the group 2T: Part 5 already shows 2T on the 3-sphere.
