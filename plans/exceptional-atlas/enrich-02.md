# Exceptional Atlas 02 (sl2 Ladders and Weyl Reflections): enrichment ledger, 2026-10-21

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

## Ideas tried and dropped

- Breadth-first search over W(E7) in the page: 2.9 million elements took 10 s in node, too long for
  a page; ran once offline as a check instead. W(E8) (696 million) is out of reach, so E7 and E8
  use the height formula, labelled.
- A separate "orbit sizes of every fundamental weight" bar chart: it repeats Fig 5's first row.
- An E8 root-string figure: E8 strings never exceed length 2, which the histogram row already shows.
