# Exceptional Atlas 01 (Lie Algebras, Cartan and Roots): enrichment ledger, 2026-10-21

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

## Ideas tried and dropped

- Jacobi identity checker on random elements: for a matrix commutator it holds identically, so the
  figure could only ever print 0. Nothing for the reader to find.
- sl3 as a Fig 3 option: it would repeat Fig 2's hexagon.
- so(6) = sl(4): rank 3 needs a projection, and Part 3 Fig 7 already names the coincidence.
- A heat map of the ad(H) matrix: in the nullspace basis of the split algebras it is diagonal, so it
  shows nothing the kernel scan does not.
