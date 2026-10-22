# Enrichment 2026-10-21: 02 SL₂(ℤ), Generators and Relations

Article `docs/modular-forms/02-sl2z-and-mobius.html`, helper `docs/modular-forms/lib/02-words.js`
(global `MF02`, 11 checks in `node scripts/series-test.mjs modular-forms`). The word builder (old
Figure 2) is replaced by the tree of PSL₂(ℤ), which keeps its S and T buttons and adds U, U⁻¹,
undo, Figure 1's matrix and clickable arcs; Figure 4 (fixed points of elliptic matrices) is new.
Figures 3 to 4. Prose 1073 to 772 words (−28%), captions 179 to 198 words (Figure 3's cut from 63 to
51). Counted in headless Chromium: words of every `p` and `li` in the article outside figures and the
footer, subtitle included; captions separately.

Existing figures were driven headlessly at 1200 and 390 px, light and dark, motion on and reduced:
all five presets and four typed matrices in Figure 1 (including det 3 and −I), both stabiliser modes
and the probe by keyboard in Figure 3. Readouts match the earlier audit (T²ST, TST⁴ST²ST,
T²ST³ST³ST³ST³ST³ST for [[233,144],[144,89]]; 120.0° three times about ρ, 180.0° about i). No wrong
number found; one wording fix (Figure 1's word is in a grey box, not on a grey line).

| claim | verdict | source or derivation | note |
|---|---|---|---|
| Fig 1 caption: "the grey box is the word" | fixed | the word sits in a shaded box (`.word-display`), not a line | was "grey line" |
| Prose: SL₂(ℤ) acts on ℍ, Im(γτ) = Im τ/\|cτ + d\|², ±γ act alike, PSL₂(ℤ) acts faithfully | sourced | earlier audit rows (Conrad, "SL(2,Z)", App. A) | shortened, unchanged in substance |
| Prose: Euclidean algorithm proof that S and T generate; [[5,2],[7,3]] = TST⁴ST²ST in three rounds; 5/7 = 1 − 1/(4 − 1/2) | computed | earlier audit rows; page readout this pass | shortened |
| Prose: S has order 2 and U = ST order 3 in PSL₂(ℤ); PSL₂(ℤ) ≅ ℤ/2 ∗ ℤ/3, each element exactly one word alternating S with U or U⁻¹ | sourced | Conrad Thm C.1 (earlier audit row); runChecks S² = −I, U³ = −I, U² = U⁻¹ up to sign | the old "contains free subgroups of every finite rank" and "trivial centre" sentence was cut |
| Prose: T = SU and T⁻¹ = U⁻¹S in PSL₂(ℤ) | computed | S·ST = S²T = −T; runChecks | |
| Prose/Fig 2: the images of the arc from i to ρ form a tree, two arcs at each image of i, three at each image of ρ | derived | the arc's ends have stabilisers {I, S} and {I, U, U²}, so g·e₀ meets gS·e₀ at g·i and gU·e₀, gU²·e₀ at g·ρ; no nontrivial element fixes the arc (i and ρ are in different orbits), so arcs correspond one-to-one to elements; a cycle would give two different reduced words for one element, contradicting Conrad Thm C.1 | the tree-of-a-free-product picture is Serre's (Trees, I.4), from memory |
| Prose/Fig 2: a word is a walk, one arc per letter; a reduced word never doubles back; only one such walk joins two arcs | derived | appending x moves from arc g·e₀ to gx·e₀, which shares the vertex g·i (x = S) or g·ρ (x = U, U⁻¹); SS and UU⁻¹ return to the same arc | |
| Fig 2 status: the 890 reduced words of length ≤ 14 multiply out to 890 different elements | computed | `MF02.distinctCheck(14)`, keys of ±M | a finite check of the uniqueness, shown live |
| Fig 2 status: words of length 0, 1, 2, ... number 1, 3, 4, 6, 8, 12, 16, 24, 32 | computed | `MF02.sphereCounts`; from length 1 on each word ending in S extends 2 ways and each ending in U±1 one way, so the count grows by √2 per letter | the growth-rate idea from the brief kept as this readout |
| Fig 2 default: T T S T reduces to S U S U⁻¹ (4 letters), γ = [[2, 1], [1, 1]] | computed | page readout; runChecks `wordOf([[2,1],[1,1]])` = SUSV | |
| Fig 2: S S and U U U reduce to the empty word with γ = −I; T T⁻¹ to I | computed | page readout | the old word builder's "collapses to ±I" claim, kept as the status line |
| Fig 2: "γ of Figure 1" gives the reduced word of the typed matrix, e.g. [[5,2],[7,3]] → S U⁻¹ S U S U S U⁻¹ S U⁻¹ (10 letters) | computed | `MF02.wordOf` rewrites the Euclidean word with T = SU, T⁻¹ = U⁻¹S and reduces; runChecks: for all 730 matrices up to sign with entries in [−12, 12] the word is reduced and multiplies back to ±M (longest 25 letters) | |
| Fig 2 drawing: tree edges for all 442 words of length ≤ 12, Farey lines g·(0, i∞) for words of length ≤ 10, vertices for length ≤ 7 | computed | Möbius images, then the Cayley transform of Part 1 | |
| Prose: discreteness keeps the images of a point a positive distance apart | derived | earlier audit row (d(gτ, hτ) = d(τ, g⁻¹hτ)) | reworded |
| Prose: stabilisers of i and ρ, S a half-turn, ST a third of a turn | sourced | earlier audit rows (Conrad Ex. A.1, A.2) | shortened |
| Prose: the exceptions (points with nontrivial stabiliser) are the tree's vertices | derived | they are the orbits of i and ρ (next paragraph), which are the tree's vertices | |
| Fig 3 caption: geodesics meet at 180° about i and 120° about ρ | computed | earlier audit row; readout 180.0°, 120.0° × 3 this pass | moved from the deleted prose sentence into the caption |
| Prose: γ ≠ ±I fixes a point of ℍ only when \|tr γ\| < 2 (elliptic, in Part 1's terms); integer traces −1, 0, 1; trace 0 conjugate to ±S, trace ±1 to (ST)±1 | sourced | earlier audit rows (Conrad App. A, Thm 2.7, Remark 2.8) | ties to Part 1's trace classification |
| Fig 4: every elliptic matrix with entries in [−N, N] fixes a point that reduces to i (trace 0) or ρ (trace ±1) | computed | `MF02.elliptic(N)`: fixed point (a − d + i√(4 − t²))/(2c), checked fixed by M to 1e-9, reduced into F by T-shifts and S; runChecks at N = 4, 8, 12; page at N = 2 to 40 reports 0 elsewhere | ρ and ρ + 1 both count as ρ (T·ρ = ρ + 1) |
| Fig 4 default N = 12: 730 matrices up to sign, 548 hyperbolic, 132 parabolic, 49 elliptic (21 trace 0, 28 trace ±1) and ±I; 35 fixed points, 21 at i, 14 at ρ | computed | page readout and `MF02.traceCensus` | each ρ-type point is fixed by two of the matrices (γ and γ²) |
| Fig 4 at N = 40: 7834 matrices, 201 elliptic, 139 fixed points | computed | page readout | elliptic count grows roughly linearly in N, the total roughly as N², so elliptic matrices become rare |
| Fig 4: the fixed points sit on edge midpoints and corners of tiles | derived | images of i lie at the midpoint of the arc of the bottom edge of a tile; images of ρ are tile corners | drawn over the tiles γ·F for words of length ≤ 13 |
| Cone-point paragraph | derived | earlier audit rows | unchanged |
| Cut: "It has trivial centre and contains free subgroups of every finite rank" | cut | true (earlier audit row) but no longer used by the argument | prose target |
| Cut: the paragraph instructing how to use Figure 1, the Figure 2 click instructions, the Figure 3 drag instruction, the ρ + 1 = −ρ̄ remark | cut | covered by captions or Figure 4's reduction | prose target |

## Ideas tried and dropped

- Word length against matrix size for every matrix with entries up to N, as a scatter. The data is
  real (at N = 60, 17,626 matrices; words from 19 to 121 letters at max entry 60, the short ones
  Fibonacci-like, the long ones Tⁿ-like), but the hoped-for exact link to the continued fraction of
  a/c fails: at N = 40 the S, U word length minus twice the sum of a/c's partial quotients ranges from −3 to 80
  because the word also encodes b/d. Without that link the chart only restates that Tⁿ is long, and
  it would have needed prose the 25 to 35% cut could not afford.
- A separate growth-rate figure: an exact match with 1, 3, 4, 6, 8, 12, ... is a one-line fact, so it
  became a readout under the tree.
- Recentering the tree on the walker: the tree is homogeneous, so the picture would not change, only
  which arcs are red.
