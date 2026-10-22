# Enrichment 2026-10-21 (second wave): essay 01, Stalks and restriction maps

Two new computed figures: the triangle of lines drawn as three constraint planes in C⁰ = ℝ³ (new Figure 2),
and the hexagon with ℝ² stalks swept over a twist angle (new Figure 5). Old Figures 2 and 3 are now 3 and 4.
Helper `docs/sheaves/lib/01-twists.js` (global `SH01`, 10 checks, all pass under `node scripts/series-test.mjs sheaves`).
No randomness in the new figures, so no seed sweep was needed. Word counts (prose = paragraphs outside figures
plus the subtitle, each inline formula one word; captions include the "Figure N." label): prose 1471 to 925,
captions 140 + 163 + 134 = 437 to 48 + 50 + 48 + 50 + 46 = 242.

| claim | verdict | source or derivation | note |
|---|---|---|---|
| Fig 2: on the triangle with rule x_{k+1} = s_k x_k, each edge's rule is a plane through 0 in C⁰ = ℝ³ with normal e_{k+1} − s_k e_k, and H⁰ is their intersection | derived | ker δ is the intersection of the kernels of its rows | |
| Fig 2: any two planes meet in a line, the sections of the path left when the third edge is dropped; with scalars 1, 1, s these are (1,1,1), (s,1,1), (s,s,1) | derived, computed | a path's sections are fixed by the value at its first vertex; `SH01.runChecks` verifies each line solves the two remaining rows for s = −1, ½, 2, 1 | |
| Fig 2: the three lines coincide only when s = 1 (product of the scalars 1) | derived, computed | (1,1,1) ∥ (s,1,1) iff s = 1; check that they coincide at s = 1 | prose says "product of the scalars is 1", true for any three scalars since x_0 = h x_0 |
| Fig 2 readout: exact rank of δ is 3 for every slider value except s = 1, where it is 2 | computed | `SH01.rankZ` (BigInt elimination, no division) on δ × 20 for s = k/20, k = −40..40 | exact, no tolerance |
| Fig 2 readout: at s = −1 the three lines are pairwise 70.5° apart | derived, computed | angle between (1,1,1), (−1,1,1), (−1,−1,1) as lines is acos(1/3) = 70.53°; check | |
| On the hexagon with ℝ² stalks and invertible maps, H⁰ is the fixed space of the holonomy H = M₅⋯M₀ | derived | the rules fix x_1..x_5 from x_0, and closing the loop asks x_0 = H x_0 | |
| On the hexagon, det δ = det(H − I) | computed | `SH01.runChecks`: 300 random GL₂ sheaves, max relative residual 1.8e−13 | the scalar case det δ = h − 1 is the 1×1 version |
| Two sheaves with invertible maps on a cycle are isomorphic exactly when their holonomies are conjugate | derived | vertex gauge g_k sends M_k to g_{k+1} M_k g_k⁻¹ and H to g_0 H g_0⁻¹; conversely, conjugate holonomies let you gauge vertex by vertex along the path, and the last edge matches because the holonomies agree | |
| Fig 5 readout: det δ = det H − tr H + 1 | derived | det(H − I) for a 2×2 matrix | |
| Fig 5: tr(M R_θ) = (m00 + m11) cos θ + (m01 − m10) sin θ and det(M R_θ) = det M, so sections occur where that trace equals det M + 1 | derived | `SH01.sectionAngles`, cross-checked against sign changes of the sampled curve on a 0.1° grid | |
| Stretch diag(2, ½) on DE: det(H − I) = 2 − 2.5 cos θ; sections only at θ = ±acos(0.8) = ±36.87°, none at θ = 0 | derived, computed | closed form; dim H⁰ = 1 at both roots and 0 at θ = 0 by `Sheaf.cohomology` | prose: "turning AB by 36.87° either way creates one" |
| Shear [[1,1],[0,1]] on DE: det(H − I) = 2 − 2 cos θ − sin θ; sections only at 0° and 2 atan(½) = 53.13°, dim 1 at each | derived, computed | closed form; check, and dim 0 at 30° | |
| Reflection diag(1, −1) on DE: det(H − I) = 0 and dim H⁰ = 1 at every angle | derived, computed | M R_θ is a reflection (trace 0, det −1), with eigenvalues ±1, so a one-dimensional fixed space; check at −180, −90, 0, 17, 90, 133, 180° | |
| Identity on DE: sections only at 0°, where dim H⁰ = 2 | derived, computed | 2 − 2 cos θ; check | |
| Scaling by 2 on DE: no section at any angle | derived, computed | det(H − I) = 5 − 4 cos θ ≥ 1; check on a 0.5° grid | |
| The determinant cannot count: identity and shear holonomies both give det(H − I) = 0, rank δ 10 versus 11 | computed | Fig 5 readout at θ = 0 for identity and shear (headless) | |
| Fig 5 rank tolerance: singular values above 10⁻⁵ of the largest count | computed | `Sheaf.nullspace`: eigenvalues of δᵀδ below 10⁻¹⁰ · max(1, λ_max) are zero | stated in the readout |
| Fig 1 prose: from the constant sheaf ℝ², projections take H⁰ from 2 to 4; the quarter turn gives 0 | computed | headless: presets const2, proj, twist give 2, 4, 0 | reworded from the existing claim |
| Audit, old Fig 1 (now 1): presets give dim H⁰ 1, 2, 4, 0 with H¹ 1, 2, 0, 0; "Next section" steps 4 sections on the projections preset | computed, confirmed | headless run 2026-10-21 | no bug |
| Audit, old Fig 2 (now 3): default gap 1.60 on FA, every arc dim 1; flip E keeps h = −1; AB = −1 gives h = 1, dim 1; AB = 2 gives −2; AB = 2, DE = ½ gives −1 | computed, confirmed | headless run 2026-10-21 | no bug |
| Audit, old Fig 3 (now 4): ring 0.518, 0.306 after AB = 2, DE = ½, det −2.000, residual 2 × 10⁻¹⁵; caption's ranges (h uniform on [−4, 4], rescalings in [⅓, 3]) match the code | computed, confirmed | headless run and code read | no bug; ring label and readout renumbered to Figure 3 |
| "2 on AB and ½ on DE take the ring from 0.518 to 0.306" | cut from prose | still in the old ledger rows and the Fig 4 readout | prose cut |
| With 2-cells, functoriality forces F_{e⊴f} ∘ F_{v⊴e} = F_{v⊴f} | cut | | prose cut |

## Ideas tried and dropped

- Census over F₂ of every sheaf with 1-dimensional stalks (seed idea): over F₂ the only nonzero scalar is 1, so a line cannot twist and the census only counts components cut off by zero maps. Planes over F₂ on the triangle with invertible maps split 1/6, 1/2, 1/3 into dim H⁰ = 2, 1, 0 by the conjugacy classes of GL₂(F₂) ≅ S₃, which a reader can derive. Neither shows the article's point.
- Coboundary drawn as a heat grid that changes under edits (seed idea): Figure 1 already draws δ live with signed shading and the edited block outlined.
- Twist-angle sweep with rotations only (seed idea as stated): dim H⁰ jumps only at zero twist, which essay 04's Figures 2 and 3 already show. Kept the sweep but with non-orthogonal maps on another edge, where the seed's "only at the untwisted values" is false: a stretch moves the section angles to ±36.87° and a reflection gives sections at every angle. That is Figure 5.
- Rank over F_p of the same integer maps (sections appearing at primes dividing det δ): exact and correct, but a step away from the article's argument.
