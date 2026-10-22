# Exceptional Atlas 05 (McKay correspondence): enrichment ledger, 2026-10-21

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

## Dropped ideas

- Showing the eigenvector relation by selecting a column in the character table: two
  selection modes in one table read as clutter; the relation is stated in prose, checked
  exactly, and visible as the spectrum in Fig 6.
- Plotting eigenvalues directly on [-2, 2]: the gap between 2 and 2 cos(pi/30) is under a
  pixel; placing them by theta = arccos(lambda/2) makes the pi/h spacing visible.
