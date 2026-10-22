# Exceptional Atlas 06 (octonions): enrichment ledger, 2026-10-21

Two computed figures added (sign conventions, laws on random elements); the
multiplication table merged into the first, the hand-typed staircase table and the
Moufang verifier merged into the second; one crash fixed; Figure 1 shrunk to one
screen; prose cut. Checks in `docs/exceptional-atlas/lib/06-octonions.js`
(`EA06.runChecks`). `lib/oct-math.js` and `lib/oct-viz.js` unchanged.

Fano plane (Figure 1) verified headlessly after the changes: every `.line-arrow` read
from the SVG, collinear nodes ordered along it; 7 of 7 orders are rotations of the Baez
triples, sides clockwise, medians vertex to centre, circle e1 -> e2 -> e4 clockwise.

| claim | verdict | source or derivation | note |
|---|---|---|---|
| Fig 5 (spheres), 8D button | wrong, fixed | `drawS7` read `OCT.viz.e[i]`, which is undefined (`oct-viz.js` exports `OCT.viz.colors.e`), so selecting S^7 threw a TypeError and drew nothing | page now reads `OCT.viz.colors.e` |
| Fig 5 caption "as many independent tangent fields as its own dimension" | reworded | S^(n-1) carries n - 1 fields; the old wording was ambiguous between the sphere and the algebra | |
| Fig 2: 30 Fano planes on seven labelled points; 2^7 orientations each, 3840 tables | computed | exhaustive search of line sets; 7!/168 = 30 | |
| Fig 2 / prose: 16 of the 128 orientations of a plane are alternative; 480 of 3840 tables overall; the same 480 are normed | computed | Alternativity tested exactly on all 512 basis triples (associator changes sign under swapping any two arguments, which by trilinearity is equivalent to alternativity); norm tested by the polarized identity on all 4096 basis quadruples. | Published value 480: Wikipedia "Octonion" (2026), uncited: second-hand. The page's number is its own count |
| Every non-alternative table fails on exactly 144 of the 512 basis triples | computed | census | shown in the status line |
| The 16 good orientations are exactly the sign changes e_p -> -e_p; as 7-bit masks they are the Hamming code (weights 0, 3 x7, 4 x7, 7) | computed | span over F2 of the seven point-flip masks equals the alternative set | |
| With a parity bit they become H8 of Part 9 (weights 0, 4 x14, 8) | computed | consistent with Part 9's text: length 8, 16 words, zero word, all-ones word, 14 of weight 4 | |
| Status line witness: x = e_a + e_b, y = e_c with (xx)y != x(xy) | computed | first failing triple in integer arithmetic | |
| "Alternative ... a law every normed algebra obeys" | from memory | composition algebras are alternative (standard; e.g. Baez, The Octonions, sec. 1) | the page shows it for these 3840 tables only |
| Fig 4: hold/fail pattern R, C all hold; H fails commutativity; O also associativity; S fails all five | computed | 600 seeded unit samples per cell (Cayley-Dickson algebras); "holds" = max residual < 1e-12. Pattern held on 20 of 20 seeds (200 samples per cell). | |
| Prose: mean of abs([a,b,c])^2 over unit octonions is exactly 21/16 | derived, computed | Trilinear, so for Gaussian vectors the mean square is the sum over basis triples (168 nonzero, each 4: 672); norms independent of directions with E abs(g)^2 = 8, so divide by 8^3. Sample mean within 0.1 of 1.3125 on 20 of 20 seeds (600 samples). | readout also shows the quaternion commutator 24/16 and others from the same formula |
| Sedenion residuals can exceed 2 | computed | max associator 2.38, commutator 2.42 in the default sample | x axis runs to 2.5 |
| Old Fig 4 staircase table | cut | hand-typed checkmarks; the "Ordered" column is now one sentence in prose | |
| Old Fig 5 Moufang verifier | merged | its test (random octonions vs sedenions) is the Moufang column of Fig 4 | the four Moufang identities list is cut; one identity is quoted |
| Old Fig 2 multiplication table | merged | now the table of Fig 2, recomputed for the chosen orientation; Baez orientation by default matches Fig 1 | lost: hover-to-load into Fig 1 |
| Fig 7 magic square, 240 units, Cayley-Dickson formula, Hurwitz 1898 | unchanged | prior ledger rows | wording shortened |

Words: prose 786 -> 629, captions 325 -> 250 (prose + captions 1111 -> 879).

Figures: 8 -> 7 (two added, three merged into them).

## Dropped ideas

- A second Fano drawing with flippable arrows for Fig 2: a new chance to draw arrows wrong.
  Line orientations are buttons showing the cyclic triple instead.
- A histogram of abs([a,b,c]) alone (the seed idea): kept, but as the enlarged cell of the
  law-by-algebra grid, where it sits next to the quaternion spike at 0 and the sedenion failures.
