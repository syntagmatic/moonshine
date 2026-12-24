# Exceptional Atlas: claims ledger

This series has not had a full fact-check. The rows below are only the leads
flagged in plans/FACT-CHECK.md and settled on 2026-09-27.

| Page | Claim | Verdict | Source or derivation | Fix |
|---|---|---|---|---|
| 02 | Weyl group "rebuilds the whole root system from a single root" (old subtitle) | fine | Body says one orbit only when simply-laced (two orbits otherwise). Subtitle, index card and PROMPT no longer make the claim; PROMPT only says one E8 root's orbit fills all 240, which is true (E8 is simply-laced). | none |
| 05 | Every finite subgroup of SU(2) except Z/2 has a_ij in {0, 1} | wrong, fixed | Trivial group: V = 2 rho_0, so a_00 = 2 (double loop, degenerate affine A_0). Z/2: a_01 = 2. Z/n for n >= 3: V = chi_1 + chi_-1 distinct, so 0/1; binary dihedral and 2T/2O/2I graphs are simple. | "except two", added the trivial-group case |
| 05 | Intro: double covers of the Platonic rotation groups produce the ADE diagrams | wrong, fixed | Klein's list: cyclic and binary dihedral groups give A_n, D_n; only 2T, 2O, 2I (Platonic double covers) give E6, E7, E8. | Intro now assigns each family its diagrams |
| 07 | The three branched solutions of 1/p + 1/q + 1/r > 1 | wrong, fixed | (n, 2, 2) satisfies it for all n (with Part 4's arm convention, p + q + r - 2 nodes, giving D_{n+2}); only the exceptional solutions number three. | Sentence names the (n, 2, 2) family, then the three exceptional ones |
| 08 | Fig 9 caption: 600-cell inner products are cosines of multiples of 36 degrees | wrong, fixed | Inner products among 2I are 0, +-1/2, +-phi/2, +-1/(2 phi), +-1; +-1/2 is cos 60 / cos 120, not a multiple of 36. The runtime readout already listed 60. | Caption adds 60 and 120 degrees and the value list |
| 09 | Kissing table best known: dim 9 = 272, dim 10 = 336 | wrong, fixed | 272 and 336 are the laminated-lattice kissing numbers. Cohn's table of kissing bounds / Wikipedia (2026): 9 -> 306, 10 -> 510 (Ganzhinov 2022), 12 -> 841 (2026, arXiv 2606.18984 / 2609.09179), 20 -> 19,448 (Cohn and Li 2024, arXiv 2411.04916). | Table rows 9, 10 and chart data 9, 10, 12, 20 updated; caption cites Cohn's table as of 2026 |
| 09 | phi "is a combination of modular forms of weight 8 and 12" (prose and KaTeX sketch) | wrong, fixed | Viazovska, arXiv 1603.04246, eq. (28): phi_0 = phi_-4 E2^2 + 2 phi_-2 E2 + j - 1728, "not modular" (quasimodular, weight 0); eq. (43): psi_I, a weakly holomorphic modular form of weight -2 for Gamma(2). Each eigenfunction is sin^2(pi r^2/2) times a Laplace-type integral of phi(-1/z) z^2 e^{pi i r^2 z} (up to constants). | Prose describes the two pieces; formula replaced with the integral shape; dropped the undefined "linear operator A" |

## 06 octonions: Fano plane and related facts (2026-09-27)

Checked by computation (node against `lib/oct-math.js`, and headless Chromium
reading the drawn SVG), not by eye.

| Page | Claim | Verdict | Source or derivation | Fix |
|---|---|---|---|---|
| 06 | `OCT.oct.mul` is Baez's table, triples (i, i+1, i+3) mod 7 | fine | All 42 ordered products of distinct units match the seven triples and their reverses; all 21 pairs covered once. Random tests: norm multiplicative, alternative and Moufang laws hold to 1e-14, associator up to 9. | none |
| 06 | Cayley-Dickson formula (a, b)(c, d) = (ac - conj(d) b, da + b conj(c)) gives the octonions, then sedenions with zero divisors | fine | `OCT.cd` at 8D: norm multiplicative, alternative to 1e-14. At 16D: (e3 + e10)(e6 - e15) = 0. | none |
| 06 | Fig 1 layout: sides, medians and inscribed circle are the seven Baez lines; index doubling rotates the picture by a third of a turn | fine | Midpoints and circle radius R/2 checked; each drawn line holds its triple; i -> 2i sends 1 -> 2 -> 4 and 3 -> 6 -> 5 by +120 degrees, fixes 7. | none |
| 06 | Fig 1 direction arrows give each line's cyclic order | wrong, fixed | Arrows pointed from L[0] toward L[1]. On (5, 6, 1) and (4, 5, 7) those are the line's endpoints, so the arrow read e5 -> e1 -> e6 (implying e5 e1 = +e6; it is -e6) and e4 -> e7 -> e5. Rendered SVG read back: 2 of 7 wrong before, 7 of 7 right after. | Arrow now runs from the endpoint that starts the cycle toward the middle point; selected pairs bold the line's own arrow instead of drawing a separate pair arrow that could contradict it |
| 06 | Moufang identities 3 "(ab)(ca) = a(bc)a" and 4 "flexible variant (ab)(ca) = (a(bc))a" | wrong, fixed | Both computed (a(bc))a, so 4 duplicated 3; "flexible" names (ab)a = a(ba), a different law. | 3 is (ab)(ca) = (a(bc))a, 4 is (ab)(ca) = a((bc)a); both verified on octonions, fail on sedenions |
| 06 | Each doubling from R to S loses one property | wrong, fixed | O -> S loses alternativity and the multiplicative norm (the page's own table shows two crosses). | Caption and prose say the step to S loses two |
| 06 | Fig 7 detail: +-1 "span the one-dimensional Cartan of su(2)" | wrong, fixed | +-1 are the two roots of an su(2) in E8 = E7 x A1 + (56, 2); roots are not the Cartan. The main text already said roots. | Detail now says roots |
| 06 | 240 integral units split 2 / 126 / 112 by real part; 126 are E7's roots; 112 = (56, 2) | fine | Ran the page's generator: 240 units closed under all 57,600 products, split 2 / 126 / 112, inner products {0, +-1/2, +-1}. | none |
| 06 | Magic square dimensions from Der(A) + A' x J' + Der(J) | fine | O row: 14 + 7(3 dim B + 2) + {3, 8, 21, 52} = 52, 78, 133, 248; symmetric. | none |
| 06 | Associator figure labels | fixed (display) | Showed products equal to +-1 as "e0" / "-e0". | Shows 1 / -1 with a real minus sign |

| 09 | Kissing table and Figure 4 "Delsarte LP bound" values 44.99, 78.47, 135.48, 364.09, 554.51 (dims 5, 6, 7, 9, 10) and chart 36764 (dim 20), attributed to Odlyzko and Sloane (1979) | wrong, fixed | 44.99, 364.09, 554.51 and 36764 are Mittelmann-Vallentin (2010) SDP bounds, not LP; 78.47 and 135.48 match neither. Solved Delsarte's LP numerically (primal over a 20000-point grid on [-1, 1/2], Gegenbauer degree 30 and 60, scipy HiGHS; stable to 3 decimals): 46.34, 82.63, 140.16, 380.10, 595.83, 1416.09, 8313.78, 37974; dims 3, 4, 8, 24 reproduce 13.16, 25.56, 240, 196560. Could not check O-S's printed table itself, so the caption now says the values are recomputed | Table and chart data replaced with the computed LP optima; caption says they were recomputed numerically |
| 09 | Degree-2 families in \|x\|^2 "can never" satisfy both Cohn-Elkies conditions, "which is why the family uses a linear one" | wrong, fixed | Degree 2 contains degree 1, and the page's own linear family passes (e.g. a = 1, b = -1/2, alpha = 2: f <= 0 for r >= sqrt 2, f-hat proportional to 1 - 2/alpha + k^2/(8 alpha^2) >= 0). The bare Gaussian (degree 0) fails: f > 0 everywhere or f-hat < 0 everywhere | Sentence now names the bare Gaussian as the case that fails |
| 09 | Leech automorphism group "contains three of the 26 sporadic simple groups"; Co1 "contains" Co2 and Co3 as vector stabilisers | wrong, fixed | Co0 = 2.Co1 is a non-split extension, so Co1 is a quotient, not a subgroup. Co2 and Co3 are stabilisers of type-2 and type-3 vectors in Co0. Co0 also contains M11, M12, M22, M23, M24, HS and McL (ATLAS of Finite Groups; Conway and Sloane, SPLAG ch. 10) | Line on Leech now says the group gave three new sporadics, one as a quotient and two as subgroups; Conway section says Co0 contains Co2, Co3, notes Co1 is a quotient, and names HS, McL and the Mathieu groups |
| 09 | Literal "&fhat;" in prose and Figure 6 plot title | wrong, fixed | Not an HTML entity, so it rendered as text | Replaced with f + combining circumflex (f&#770;) |
| 08 | "Each orbit lands on a regular 30-gon, a Petrie polygon of 4_21" | wrong, fixed | Computed the Bourbaki Coxeter element on all 240 roots: 8 orbits of 30, each a regular 30-gon in the Coxeter plane, but (x, cx) = 1 only on the outer ring (radius 1.14, matching the page); three rings have (x, cx) = -1 and four have 0, so their consecutive vertices are not edges of 4_21 | Only the outer ring is called a Petrie polygon |
| 08 | Node deletion computed in "Figure 7 of Part 3" | wrong, fixed | In Part 3 the delete-a-node figure (fig-delete-node) is Figure 6; Figure 7 is the classical families | Changed to Figure 6 |
| 03 | Rank 2: "four angles give four root systems. A2 ..., B2 and C2 a double bond, G2" | wrong, fixed | Angles between simple roots 90, 120, 135, 150 degrees give A1 x A1, A2, B2 = C2, G2. The listed four count B2 and C2 twice and omit A1 x A1 | Prose names A1 x A1 at 90 degrees and A2, B2, G2 for the rest, noting the figure also shows the C2 labelling; Figure 2 caption says "irreducible rank-2 root systems" |
| 05 | math-tensor-decomp shows a_ij in {0, 1} | wrong, fixed | The prose right below gives a_ij = 2 for Z/2 and the trivial group | Formula now reads a_ij in Z_{>=0} |

## Enrichment 2026-10-21

Nine articles enriched in one day by five agents, one commit per article (01 has a follow-up commit for phone-width tick labels). Each block keeps that agent's claims table and what it tried and dropped (merged from the per-article `enrich-NN.md` files, now removed); the commit named in each block gives the figure-by-figure summary and word counts. Numbers marked computed come from the article's helper in `docs/exceptional-atlas/lib/` (run by `node scripts/series-test.mjs exceptional-atlas`, 352 checks at the merge, all passing) or from the page's own readout, as each row's note says. Rows marked from memory or second-hand are listed under exceptional-atlas in `plans/FACT-CHECK.md`. Part 9 was consolidated from 14 figures to 6, so figure numbers in the 2026-09-27 rows above for 09 refer to the old page: the Delsarte LP bounds now live in Figure 3's kissing chart, and the kissing table, density cards, timeline and Niemeier table are gone. Part 3 gained a figure, so its delete-a-node figure, Figure 6 in the 08 row above, is now Figure 7; Part 8 no longer cites it by number.

### 01 enrichment

Commit 7f0ec6e and 893838b.

Two new computed figures (Figures 3 and 4), one existing caption fixed, prose cut from 1420 to
1060 words, captions 182 to 223 words (existing 35 / 54 / 93 to 35 / 48 / 48; new 50 and 42).
Helper `docs/exceptional-atlas/lib/01-roots.js` (global `EA01`) holds the exact linear algebra
and 41 checks; `node scripts/series-test.mjs exceptional-atlas` runs them.

| claim | verdict | source or derivation | note |
|---|---|---|---|
| Fig 3: so(4), so(5), sp(4) and Der(O) have dimensions 6, 10, 10, 14 | computed | Exact nullspaces over Q (BigInt rationals): X^T B + B X = 0 for B antidiagonal (so) or antidiagonal with signs (+,+,-,-) (sp); for Der(O), D(e_a e_b) = D(e_a) e_b + e_a D(e_b) on the 7 imaginary units with Baez's triples (i, i+1, i+3) mod 7, the same table as Part 6. Every basis matrix comes out integral (checked). | EA01 checks "dim ..." and "closed under the bracket" |
| Fig 3: the common kernel of ad H1 - a, ad H2 - b has dimension 2 at (0, 0) and 1 at each root; 4, 8, 8, 12 roots | computed | Rank over Q of the stacked integer matrices for every (a, b) in [-3, 3]^2. For the compact Der(O), ad H is a rotation (eigenvalues +-ia), so the pair +-(a, b) is detected on a real plane: kernel of [ad1^2 + a^2; ad2^2 + b^2; ad1 ad2 + ab], halved. roots + 2 = dim in all four cases. | Cartan of Der(O): the derivations inside the span of the rotations of the planes (e4, e5), (e1, e3), (e2, e6), which left multiplication by e7 turns; exact nullspace gives H1 = R13 - R45, H2 = R26 - R45 |
| Fig 3: squared lengths under the Killing form: so(4) 1/2 (x4); so(5) and sp(4) 1/6 (x4) and 1/3 (x4); Der(O) 1/12 (x6) and 1/4 (x6) | computed | (alpha, beta) = alpha^T (s K)^-1 beta with K = tr(ad Hi ad Hj) exact, s = -1 for the compact form. Consistent with the long root having squared length 1/h' (h' the dual Coxeter number: 2 per so(4) factor, 3 for B2, 4 for G2), which is from memory | so(5) and sp(4) agree exactly, as they must (so(5) = sp(4)) |
| Fig 3 caption: sp(4) gives the same eight roots turned 45 degrees | derived | With the diagonal Cartans used (H orthogonal and of equal Killing norm in both), so(5)'s short roots are (+-1, 0), (0, +-1) and long (+-1, +-1); sp(4)'s short are (+-1, +-1) and long (+-2, 0), (0, +-2). Same lengths, axes swapped with diagonals. | Seen in the rendered figure |
| Fig 3: G2 angles 30, 60, ..., 180 degrees, length ratio 3 | computed | From the exact inner products; displayed angles rounded from acos | EA01 check |
| Fig 4: kappa(X, Y) = c tr(XY) exactly on 60 seeded random integer pairs, c = 2N on sl(N) (N = 2..6), N - 2 on so(N) (N = 3..8), N + 2 on sp(N) (N = 2, 4, 6, 8) | computed | kappa = tr(ad X ad Y) with ad in the nullspace basis; all values checked to be safe integers. The published forms (2n tr on sl_n; (n - 2) tr on so_n; (2n + 2) tr on sp_2n) are from memory | ratio chart uses 12 pairs per algebra; EA01 checks use 40 pairs, seed 7 |
| Fig 4: gl(N) fits no single ratio; kappa = 2N tr(XY) - 2 tr X tr Y; det kappa = 0 | computed and derived | Derivation: ad X ad Y (Z) = XYZ - XZY - YZX + ZYX, and the trace of Z -> A Z B is tr A tr B, giving n tr(XY) - 2 tr X tr Y + n tr(YX). Degenerate because the identity is central, so kappa(I, .) = 0 | checked for N = 2..5 in page, 2..4 in EA01 |
| Prose: on a simple algebra every invariant symmetric form is a multiple of kappa | from memory | Schur's lemma applied to the adjoint representation (Humphreys, Introduction to Lie Algebras, exercises to section 6) | Fig 4 shows it for the classical families |
| Prose: "the first three [facts] follow from the Jacobi identity and joint-eigenspace bookkeeping" | wrong, fixed | Only [g_a, g_b] in g_(a+b) is the Jacobi identity. "Zero eigenspace is h" and "-a is a root" use the Killing form (kappa(g_a, g_b) = 0 unless a + b = 0, plus non-degeneracy); Humphreys section 8.1-8.2, from memory | Now: the third is Jacobi, the first two need the Killing form, the fourth sl2 |
| Old Fig 3 (now Fig 5) caption: "Every root has the same length, 1/n" | wrong, fixed | The Gram matrix shows 1/n on the diagonal, which is the squared length. Derivation: t_a = (E_ii - E_jj)/(2n) since kappa = 2n tr; kappa(t_a, t_a) = 2n * 2/(4n^2) = 1/n | Caption cut from 93 to 48 words |
| Fig 2: hexagon coloured positive roots (i < j) green while the grid coloured cells by the sign of h_i - h_j at the current H | inconsistent, fixed | At the default H = diag(2, -1, -1), E23 is grey in the grid but alpha_23 was green on the hexagon | Hexagon now uses the grid's encoding (positive, negative, zero), legend gains "Zero"; caption states the default zero pair |
| Fig 2 readout "6 − -3" and hyphen minus signs in Figs 1 and 2 | display, fixed | | real minus signs, negative operand in parentheses |
| Fig 5 status: det kappa on sl2, sl3, sl4 = -128, -5,038,848, 140,737,488,355,328 | checked | sl_n basis pairs (E_ij, E_ji) give blocks [[0, 2n], [2n, 0]] and the H block is 2n times the A_(n-1) Cartan matrix: sl2: (-16) * 8 = -128; sl3: (-36)^3 * 36 * 3 = -5,038,848; sl4: (-64)^6 * 512 * 4 = 2^47 | float LU happens to be exact here; left as is |
| Fig 5 status and caption: adjacent simple roots at 120 degrees; kappa on h matches the sum over roots | checked | Readout from the page for n = 2, 3, 4 | |
| Root table: A_n n(n+1), B_n and C_n 2n^2, D_n 2n(n-1); E8 248 - 8 = 240 | checked | Count of the listed root sets | unchanged |
| so(3) with A_u is R^3 with the cross product | checked | [A_u, A_v] = A_(u x v) by direct expansion | unchanged |
| Cut: "Bilinearity and antisymmetry give [x, x] = 0"; the sentence that the exceptional algebras have no clean matrix model | cut | The second contradicts Fig 3, which builds G2 as 7 x 7 matrices | |

#### Ideas tried and dropped

- Jacobi identity checker on random elements: for a matrix commutator it holds identically, so the
  figure could only ever print 0. Nothing for the reader to find.
- sl3 as a Fig 3 option: it would repeat Fig 2's hexagon.
- so(6) = sl(4): rank 3 needs a projection, and Part 3 Fig 7 already names the coincidence.
- A heat map of the ad(H) matrix: in the nullspace basis of the split algebras it is diagonal, so it
  shows nothing the kernel scan does not.

### 02 enrichment

Commit dc15173.

Three new computed figures (Figures 1, 5 and 6), one existing figure fixed, prose cut from 1006
to 705 words, captions 136 to 272 words (existing 52 / 40 / 44 to 52 / 40 / 35; new 49, 46, 50).
The hand computation of the B2 Cartan integers is cut; Figure 1's readout gives n for any pair.
Helper `docs/exceptional-atlas/lib/02-weyl.js` (global `EA02`) does all of it in integers from the
Cartan matrices of `lie-math.js`, with 28 checks; `node scripts/series-test.mjs exceptional-atlas`.

| claim | verdict | source or derivation | note |
|---|---|---|---|
| Fig 1: the alpha-string through beta is unbroken, beta - p alpha ... beta + q alpha, with h_alpha eigenvalues n + 2k symmetric about 0 and p - q = n_(beta, alpha) | computed | Roots generated from the Cartan matrix by the string algorithm (root counts 6, 8, 12, 48, 72, 126, 240 match lie-math.js); p - q = n checked on every ordered pair in A2, B2, G2, F4, E8 (24, 48, 120, 2,208, 57,120 pairs). That the string spans one irreducible sl2 representation is from memory (Humphreys, Introduction to Lie Algebras, 8.4) | |
| Fig 1 default: G2, alpha = alpha1 (short), beta = alpha2: p = 0, q = 3, eigenvalues -3, -1, 1, 3, reverse integer -1, product 3 = 4 cos^2 150 | computed | EA02 check "G2 default" | |
| Fig 1 bottom: string lengths over ordered pairs beta != +-alpha: A2 all 2 (24); B2 8/16/24 at lengths 1/2/3; G2 24/48/48 at 1/2/4 (no length 3); F4 720/1,056/432; E8 30,240/26,880 | computed | EA02 stringHistogram; lengths stop at 2 in E8, 3 in F4, 4 in G2 | G2 having no string of length 3 was not expected; it holds on every pair |
| Prose: s_alpha reverses the alpha-string through beta, so s_alpha(beta) is a root | derived | s_alpha(beta + k alpha) = beta - (n + k) alpha maps k to -n - k, which sends [-p, q] onto itself since n = p - q | |
| Prose: Cartan integers of non-proportional roots lie in {0, +-1, +-2, +-3}; B2 simple roots give -2 and -1 | derived / computed | n n' = 4 cos^2 theta < 4; B2 values from Fig 1 readout | replaces the old "{0, +-1, +-2, +-3, +-4}", which included values only proportional pairs reach |
| Prose: "In a simply-laced root system ... W acts transitively and there is one orbit" | wrong, fixed | A1 x A1 is simply-laced with two orbits. Needs irreducibility (Humphreys 10.4 Lemma C, from memory) | Now: in an irreducible system each length is one orbit |
| Fig 5: |W| as a product of orbit sizes of fundamental weights; E8 default route 240 x 56 x 27 x 16 x 5 x 4 x 3 x 2 = 696,729,600; deleting a1 first gives 2160 x 64 x 7 x 6 x 5 x 4 x 3 x 2, same product; G2 12, F4 1,152, E6 51,840, E7 2,903,040 | computed | Orbit by breadth-first search in Dynkin labels, s_k: l_j -> l_j - l_k C[k][j], exact integers, chunked in the page (the largest, the branch node of E8, has 483,840 points). That the stabiliser of w_i is the Weyl group of the diagram minus node i is from memory (Humphreys, Reflection Groups and Coxeter Groups 1.12) | |
| Fig 5 status: published order of W(E8) is 696,729,600 | second-hand | Wikipedia, "E8 (mathematics)", opened 2026-10-21: "The Weyl group of E8 is of order 696729600", factorised 2^14 3^5 5^2 7 | G2, F4, E6, E7 orders agree with the standard values (from memory) |
| E8 fundamental orbit sizes 2160, 17280, 69120, 483840, 241920, 60480, 6720, 240 | computed | EA02 check | not shown in prose |
| Prose: in E8, w8 is the highest root, so its orbit is the 240 roots and the stabiliser is W(E7) | computed | Highest root 2,3,4,6,5,4,3,2 has Dynkin labels 0,...,0,1 (EA02 check); orbit 240 | |
| Prose: 696,729,600 = 2^14 3^5 5^2 7 is 1,920 x 9! and 135 x 2^7 8! | derived | 696,729,600 / 362,880 = 1,920; / 5,160,960 = 135 | unchanged numbers |
| Fig 6: elements of W by length by breadth-first search from rho (layer l + 1 = {s_k x : x_k > 0}); G2 12 over 0..6, B3 48 over 0..9, F4 1,152 over 0..24, E6 51,840 over 0..36; one element of top length; rank-many of length 1 | computed | EA02 lengthStepper; top length equals the number of positive roots in each case (that this holds in general is from memory, Humphreys RGCG 1.8) | |
| Fig 6: counts from root heights (number of exponents equal to k = roots of height k minus roots of height k + 1; Poincare polynomial prod (1 + ... + q^m)); exponents E6 1 4 5 7 8 11, E7 1 5 7 9 11 13 17, E8 1 7 11 13 17 19 23 29 | computed, theorem from memory | Kostant's height theorem is from memory. Cross-check: agrees with the search at every length for G2, B3, F4, E6 in the page, and for E7 (2,903,040 elements, 10 s in node, run once on 2026-10-21, not in the page) | E7 and E8 bars are formula only and drawn outlined; the readout says no search was run |
| Fig 6 E8 readout: 696,729,600 elements over lengths 0 to 120, largest count 18,210,722 at length 60 | computed from the height formula | BigInt product | sum equals Fig 5's product |
| Old Fig 1 (now Fig 2): G2's long roots ran outside the 420-px frame | wrong, fixed | scale 95 x sqrt 6 = 233 > 210; two long roots were clipped and unclickable (found by driving every root) | scale now fits the longest root |
| Old Fig 1 summary called the clicked root "alpha_k", clashing with the simple roots | fixed (display) | | now "root k of n" |
| Old Fig 3 (now Fig 4): caption "Whatever the starting root ... the orbit ends at 240"; control "Apply to the frontier"; record joined with the composition sign | fixed | The start is fixed at alpha1, each click reflects all collected roots (not a frontier), and the record is a click list, not a composite element | Caption and labels say what the figure does |
| Old Fig 2 (now Fig 3): a simple reflection fixes 126 roots and moves 114, for every i | checked | page readout for all eight | unchanged |

#### Ideas tried and dropped

- Breadth-first search over W(E7) in the page: 2.9 million elements took 10 s in node, too long for
  a page; ran once offline as a check instead. W(E8) (696 million) is out of reach, so E7 and E8
  use the height formula, labelled.
- A separate "orbit sizes of every fundamental weight" bar chart: it repeats Fig 5's first row.
- An E8 root-string figure: E8 strings never exceed length 2, which the histogram row already shows.

### 03 enrichment

Commit bd5e25c.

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

### 04 enrichment

Commit 81cf9e9.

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

### 05 enrichment

Commit df777d3.

Two computed figures added (character table, spectra); the five-families table
folded into the spectra figure; Figure 1 equator fixed; prose cut. Checks live in
`docs/exceptional-atlas/lib/05-mckay.js` (`EA05.runChecks`, run by
`node scripts/series-test.mjs exceptional-atlas`), over Z/2, Z/3, Z/5, Z/10, BD_8 to
BD_24, 2T, 2O, 2I.

| claim | verdict | source or derivation | note |
|---|---|---|---|
| Fig 1 side note: the drawn sphere is the equator q0 = 0 | wrong, fixed | The sphere was drawn at radius R, but points pass through r -> 0.8 R tanh(r / 1.2), so q0 = 0 (r = 1) lands at 0.546 R. | Sphere now drawn at that radius; note says elements with q0 > 0 lie inside and that -1 (sent to infinity) is not drawn |
| Fig 2: character table computed from the quaternions | computed | Characters found numerically (tensoring with V, splitting by the class-sum operator), then made exact: on g of order m each character is a sum of m-th roots of unity, multiplicities read off by a DFT over the powers of g and rounded (max distance from an integer 3e-15 over all cases). | Values shown as integers, a + b phi, a + b sqrt2, sqrt3, omega, i, zeta^k by numeric match (1e-7) to the exact element |
| Fig 2 readout: orthogonality and every a_ij checked exactly in Z[zeta_M] | computed | Row orthogonality sum_c abs(C) chi_i conj chi_j = abs(G) delta_ij and a_ij = (1/abs(G)) sum_c abs(C) chi_V chi_i conj chi_j evaluated with integer arithmetic mod the cyclotomic polynomial Phi_M (M the group exponent, 60 for 2I); a_ij integral and equal to the float ones. | checks "exact row orthogonality", "exact a_ij equal the float ones" |
| Fig 2: highlighted rows sum to chi_V chi_i in every column | computed | Same exact a_ij; the product row is formatted from the exact product. | |
| Prose: identity column has squared length abs(G); row of V is 2 Re g | derived | Column orthogonality at g = e; trace of a unit quaternion in SU(2) is 2 q0. | check "sum of dim^2 = abs(G)" |
| Prose: A d = 2 d, so d is the kernel of the affine Cartan matrix 2I - A; dims are the marks | derived, computed | Evaluate V tensor rho_i = sum a_ij rho_j at the identity. A d = 2 d checked for every case; marks of E8~ along arms (1..6, 4, 2, 3) match Part 4. | |
| Prose: each column of the character table is an eigenvector of A with eigenvalue chi_V(g) = 2 Re g | derived, computed | Evaluate the same identity at g. Checked exactly in Z[zeta_M] for every class; float spectrum of A (Jacobi) equals sorted 2 q0 over classes to 1e-9. | |
| Fig 6 / prose: deleting rho_0, top eigenvalue is 2 cos(pi/h) with h = sum of dims; finite eigenvalues at 2 cos(pi m / h) | computed | Jacobi eigenvalues of the finite adjacency matrix, all cases to 1e-9; 2I: 1.9890438 = 2 cos(pi/30). | Theorem that the Perron-Frobenius eigenvalue of a finite ADE graph is 2 cos(pi/h): from memory (standard; Humphreys, Reflection Groups and Coxeter Groups, 3.18 area). The page claims only what it computes |
| Prose: h = 12, 18, 30 is the Coxeter number of E6, E7, E8 | computed; consistent | sum of dims = 12, 18, 30. Part 7 states Coxeter numbers 12 (E6) and 18 (E7); Part 8 states h = 30 for E8. "Coxeter number = sum of affine marks" from memory (Bourbaki ch. VI). | agrees with Parts 7 and 8 |
| Readout: E8 exponents m = 1, 7, 11, 13, 17, 19, 23, 29 | computed | round(theta h / pi) of the finite eigenvalues of 2I's graph | |
| a_ij in {0, 1} except Z/2 and the trivial group | unchanged | prior ledger row (2026-09-27) | wording shortened |
| Fig 5 (old): five-families table | cut | Hand-typed irrep counts; its rows and click-to-select live on in Fig 6 | |
| Intro: "tabulated (Humphreys, Slodowy)" | cut | Not opened this session; the page computes the decompositions | |
| Unused `lib/lie-math.js` load | removed | No reference to `Lie` in the page | |

Words: prose 901 -> 633, captions 237 -> 225 (prose + captions 1138 -> 858).

#### Dropped ideas

- Showing the eigenvector relation by selecting a column in the character table: two
  selection modes in one table read as clutter; the relation is stated in prose, checked
  exactly, and visible as the spectrum in Fig 6.
- Plotting eigenvalues directly on [-2, 2]: the gap between 2 and 2 cos(pi/30) is under a
  pixel; placing them by theta = arccos(lambda/2) makes the pi/h spacing visible.

### 06 enrichment

Commit 87512a6.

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

#### Dropped ideas

- A second Fano drawing with flippable arrows for Fig 2: a new chance to draw arrows wrong.
  Line orientations are buttons showing the cyclic triple instead.
- A histogram of abs([a,b,c]) alone (the seed idea): kept, but as the enlarged cell of the
  law-by-algebra grid, where it sits next to the quaternion spike at 0 and the sedenion failures.

### 07 enrichment

Commit aec5ab8.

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

### 08 enrichment

Commit 8998e70.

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

### 09 enrichment

Commit 34b98dd.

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

#### Ideas tried and dropped

- Count E8 shells by literal enumeration in the page: 9^8 candidates at squared length 16 is too slow; the per-coordinate count is exact and instant, and the explicit enumeration in e8-math.js is used as a cross-check for n <= 4.
- A 100% stacked bar for the integer / half-integer split: the 8/15 vs 7/15 difference was invisible; replaced by a share dot plot on a zoomed axis.
- Kissing bounds on a log scale (as before): the LP-to-best gap and the SDP bounds were invisible; replaced by multiples of the best known configuration.
- Toggling Figure 2 to dimension 24 with four movable zeros: too many controls for one figure; the exact 24-dimensional bound is in the readout instead.
- A Leech shell figure: Modular Forms 13 already shows Niemeier shell counts against Leech.

## Fixes 2026-12-24

From plans/audit/exceptional-atlas.md. Library checks run with `node scripts/series-test.mjs exceptional-atlas`. Opening states and controls were driven in headless Chromium.

| Page | Claim | Verdict | Source or derivation | Fix |
|---|---|---|---|---|
| 02 | Length counts are read off root heights by "a theorem of Kostant" | incomplete, fixed | Kostant gives the exponents as the partition dual to the heights (Shapiro and Steinberg observed it; Viswanath, arXiv math/0609248, via search summary, not opened); the counts then come from prod [m_i + 1]_q, the Chevalley-Solomon formula | Both steps named |
| 02 | Fig 3 shows the fixed roots in grey against the moved ones in amber | wrong as drawn, fixed | 114 amber polylines painted over the 126 grey ones | Two bands on the same axes. Opens on alpha_3 = e2 - e1: all 126 fixed roots have x1 = x2 and all 114 moved ones do not (computed) |
| 02 | Figs 2 and 4 opened with nothing selected and with one root | fixed | Browser check: G2 long root, orbit 6 of 12; orbit of alpha_1, 240; Reset gives 1 | Fig 2 opens on a long root of G2, Fig 4 on the full orbit |
| 04, index | The weight test alone leaves chains, chains with one double bond (at the end, or in the middle of four nodes) and single-bond trees with one branch node | gap, fixed | Added the two missing steps of the textbook proof (Humphreys 11.4, from memory): a chain of single bonds contracts to one unit vector, so two double bonds, two branch nodes or one of each give a node of weight at least 4; Cauchy-Schwarz on weighted arms gives (p-1)(q-1) < 2. EA04 checks: of all 9,762 trees on up to 7 nodes with a double or triple bond only B/C, F4 and G2 are positive definite; det B = 2 - (p-1)(q-1) for p, q <= 12 | Two paragraphs, new heading and intro |
| 04, index | "The first four articles prove" the classification of algebras | overclaim, fixed | They derive the list of diagrams. Existence and uniqueness of the algebra for each is Serre's theorem (Humphreys section 18, from memory), which the series does not prove | Index says "show why" and names Serre; 04 cites it |
| 04 | Fig 5 covers "every T-shaped tree with arms up to 12" | wrong, fixed | p, q <= 12 but the control offers r = 2, 3, 4 only | Caption gives the range |
| 04 | Fig 1 opened on an empty canvas | fixed | Browser check: opens affine, n = 9, det B = 0.000 | Opens on E8 + 1 |
| 05 | Fig 5's affine E diagrams carry the node numbers of Parts 3 and 4 | wrong, fixed | Edges computed from lie-math.js simple roots and minus the highest root: E6~ 0-2 1-3 2-4 3-4 4-5 5-6; E7~ 0-1 1-3 2-4 3-4 4-5 5-6 6-7; E8~ 0-8 1-3 2-4 3-4 4-5 5-6 6-7 7-8 (Bourbaki, as 03, 04 and 07 use). All three diagrams in 05 numbered nodes by array position; the drawn SVG now reads back to those edge lists. A~ and D~ already agreed | Nodes carry Bourbaki numbers, caption says so |
| 05 | Fig 4 legend: "Black node = trivial rep" | wrong, fixed | The node is drawn in --c-affine, red. In dark mode the dimensions 1 to 3 were light on yellow and could not be read | Legend says red; node numbers readable in both themes, branch labels moved off the edge |
| 06 | "No other algebra has such a norm" (Hurwitz); every normed algebra is alternative | wrong, fixed | Needs a unit: C with a * b = conj(ab) is multiplicative, is not alternative and is none of R, C, H, O. Hurwitz 1898 gives dimensions 1, 2, 4, 8; the list of algebras is for unital ones (Wikipedia, Hurwitz's theorem, via search summary; Baez, The Octonions, Theorem 1, from memory) | Both sentences and the subtitle |
| 06 | Fig 3 opened on e1, e2, e4, a Fano line, which associates; "they end on the same node" | fixed | oct-math.js: (e1 e2) e3 = -e6, e1 (e2 e3) = e6; with e4 both are -1 | Opens on e1, e2, e3; caption says what each choice gives |
| 06 | Fig 2: "shaded cells differ from Figure 1" | wrong, fixed | The diagonal is tinted always; changed cells are yellow | Caption names both |
| 06 | Fig 1 opened on "? x ? = ?" | fixed | Browser check | Opens on e1 e2 = e4 |
| 07 | Jordan, von Neumann and Wigner found four families and one exception "of such algebras" | missing hypotheses, fixed | Their list is of simple, finite-dimensional, formally real Jordan algebras (nLab and Wikipedia, Jordan algebra, via search summary) | Hypotheses stated |
| 07 | E8 has no representation smaller than 248, "so Part 8 builds it from its 240 roots" | wrong, fixed | The trivial representation is smaller, and Part 8 studies the roots without building the algebra | "Nontrivial"; the last clause says what Part 8 does |
| 08 | Fig 4 marks the edges the hyperplane cuts | wrong as drawn, fixed | At x1 = 0 the hyperplane cuts 448 edges (computed); 3,864 more only end on it and were drawn red as well, which hid the cut points | Only cut edges are red; vertices on the slice have their own mark |
| 08 | Fig 9 shows 120 products | clipped, fixed | The last of 10 rows lay below the viewBox; browser check that all 120 squares are inside | Taller viewBox; caption explains the grey squares |
| 09 | Leech recipe: integer vectors reducing to a codeword with sum divisible by 4, plus the coset of (-3, 1, ..., 1), over sqrt 8 | wrong, fixed | Undoubled, (+-1^8, 0^16) has squared length 1. With the set doubled first: generators have inner products in 8Z and squared lengths in 16Z, none below 32; index 2^13 x 2^24 / 2 = 2^36 = 8^12, so unimodular; agrees with the Conway-Sloane test (SPLAG ch. 4 sec. 11, sum = 4m mod 8) on 4,000 seeded vectors (three new EA09 checks). A vector shorter than 32 would be (4, 0^23) or (+-1^24), both excluded | "Double them all" |
| 09 | Fig 3 best upper bounds | stale, updated | Cohn, cohn.mit.edu/kissing-numbers, read 2026-12-24: dims 5-7 43, 76, 132; dims 10-23 552, 867, 1354, 2062, 3172, 4851, 7312, 10951, 16368, 24366, 36128, 53422, 80634, 122084. Lower bounds unchanged. Many new entries cite preprints or data sets. Replaces the values read 2026-10-21 | Data and caption |
| 09 | Fig 6 opened with no bits flipped; at phone width the last bits were cut off | fixed | Browser check: two flips, distance 2 from 4 codewords. The phone rule came before the base rule and never applied | Opens on a tie; rule moved |
