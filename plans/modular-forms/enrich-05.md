# Enrichment 2026-10-21: 05 Modular Forms and Their Dimensions

Two new computed figures (Figure 3, the valence formula as a winding number; Figure 4, the
zeros of E_k on the arc for k = 4 to 100), the existing figures renumbered 1, 2, 5 with
"Figure N." labels like the rest of the series, and the prose cut by 30%. New helper
`docs/modular-forms/lib/05-valence.js` (global MF05) with 14 checks, all passing in
`node scripts/series-test.mjs modular-forms`.

Word counts (prose = p and li outside figures, header and footer; read from the rendered DOM):
prose 1392 to 969 (-30.4%); captions 129 to 218 (three old captions 33, 41, 47 words, two new
ones 49 and 48).

| claim | verdict | source or derivation | note |
|---|---|---|---|
| Fig 3: f = E4^3 Delta(t0) - E4(t0)^3 Delta is a weight-12 form whose only zero in F is t0 | derived | f = Delta(t0) Delta (j - j(t0)) with j = E4^3/Delta, and j takes each value once on F; at t0 = i it is Delta(i) E6^2 (since E4(i)^3 = 1728 Delta(i)), at t0 = rho it is Delta(rho) E4^3 | the page writes E6^2 and E4^3 exactly when t0 snaps to i or rho, since E6(i) and E4(rho) round to about 1e-16 |
| Fig 3: total turns of arg f round the cut-off contour = zeros inside | computed | MF05.winding with adaptive steps (each step turns arg f by < 0.2 rad); checks: interior zero 1.000000000000, t0 = i 0, t0 = rho 0, k = 16 at rho 0, k = 22 interior 1, zero above Im 2 gives 0 | integer to 1e-12 in every case |
| Fig 3: sides cancel | computed and derived | f(tau + 1) = f(tau), opposite directions; sides differ by < 1e-15 in the checks | |
| Fig 3: top edge gives -ord at the cusp; a zero above the cut-off makes it -1 | derived and computed | the top edge is a clockwise circle round q = 0; page shows top -1.00 with t0 = 0.1 + 2.3i | |
| Fig 3: the two arc halves together tend to k/12 whatever f is | derived and computed | S maps the left half onto the right half reversed and f(S tau) = tau^k f(tau), so the halves sum to k times the turning of arg tau over 30 degrees, k/12; with detour radius 0.004 the page reads 1.81 for k = 22 (11/6 = 1.83), 0.98 for k = 12 | finite detours shorten the arc, so the readout is below k/12; the caption says the arrows give limits |
| Fig 3: detour round i tends to -ord_i/2; the two corner detours together to -ord_rho/3 | derived and computed | half circle round i, two 60-degree corners round rho and rho + 1, all clockwise; page at radius 0.05: i -0.91 (ord 2, limit -1), k = 22 at i -1.33 (limit -3/2); at radius 0.004 rho detours -0.32 (limit -1/3) | |
| Fig 3 prose: "With the zero on i, f = E6^2 and the detour there takes a whole turn" | derived and computed | see first row; page reads -0.91 at radius 0.05, tending to -1 | |
| Elliptic points count 1/2, 1/3 (order of stabilisers) | cut | earlier ledger 05 entry | sentence moved into the Figure 3 paragraph and then cut; the detour description carries it |
| E_k has a forced zero at i when k = 2 mod 4, at rho when 3 does not divide k | derived | S-law at i: E(i) = i^k E(i); ST = [[0,-1],[1,1]] fixes rho with factor (rho + 1)^k = e^{i pi k/3}, which is 1 for even k only when 3 divides k | orders: i 1 for k = 6, 10, 2 mod 12; rho 1 for k = 4, 10 mod 12, 2 for k = 8, 2 mod 12 (E_k = E4^a E6^b P(j)) |
| The remaining zeros number dim S_k | computed | MF05.arcZeros: sign changes of e^{ik theta/2} E_k(e^{i theta}) strictly inside (90, 120) degrees equal dim M_k - 1 for every even k from 4 to 100 | with the valence formula this also shows the forced orders are exactly the ones above |
| Rankin and Swinnerton-Dyer proved in 1970 that all zeros of E_k in F lie on the arc | second-hand | Shigezumi, arXiv math/0607409 (read this session), citing F. K. C. Rankin and H. P. F. Swinnerton-Dyer, Bull. London Math. Soc. 2 (1970) 169-170 | original not opened |
| e^{ik theta/2} E_k(e^{i theta}) is real on the arc | computed and derived | S and conjugation fix the arc: E_k(-conj tau) = conj E_k(tau) and -1/tau = -conj tau on |tau| = 1; page check max imaginary part / term size 8.5e-15 for k <= 100 | |
| The four lattice points nearest 0 give 2cos(k theta/2) | derived | with E_k = (1/2) sum over coprime (c, d) of (c tau + d)^-k, the pairs (0, +-1), (+-1, 0) give 1 + tau^-k, times e^{ik theta/2} = 2cos(k theta/2); same decomposition in Shigezumi's summary of RSD | |
| "the rest adds less than 2" | computed; second-hand for all k | page check: max |F_k - 2cos(k theta/2)| on the arc is 1.0041 (k = 12, at rho) over k = 4..100; RSD prove |R_1| < 2 for k >= 12 (via Shigezumi) | |
| "so it changes sign between successive peaks of the cosine" | derived | at a peak 2cos = +-2 and |R| < 2, so F_k has the peak's sign | the proof's care at the ends is not described |
| Fig 4 readout: zeros of E_12 at 104.56 deg (75.44 deg in F's right half), of E_58 at 96.21, 102.41, 108.62, 114.84, of E_100 at 91.80, ..., 117.01 | computed | page; E_12, E_52 and E_100 cross-checked with mpmath at 60 digits (arc.py in the session scratch): 104.556524; 93.461538, 100.384618, 107.307533, 114.246107; 91.8, ..., 113.39995, 117.007096 | earlier ledger had 75.44 deg for E_12 on the other half |
| Fig 4: largest gap between the curves is 1.00 at rho | computed | page readout; at rho the pair (1, 1) has |rho + 1| = 1 as well | |
| Figure 2 prose: rounding error about 1e-15, toward 1e-10 near the real axis | kept | earlier ledger 05 `170` entry (worst 1.4e-10) | sentence shortened |
| Fig 1, 2, 5 captions and numbers | re-checked | Playwright drove every button and slider at 1200 and 390 px, light and dark, reduced motion on and off; no console errors; Fig 1 panel 5.1e-16 at k = 4; Fig 5 k = 12 determinant -1728 | captions now carry "Figure N." |
| Cut: automorphy-factor section (cocycle identities, three displays), "an identity about integers whose standard proof...", the T-law display, "Every E_k tends to 1 at the top" | cut | prose target | the cocycle display and two others removed from the KaTeX calls |

## Tried and dropped

- Ring-of-forms lattice picture (monomials E4^a E6^b as points on 4a + 6b = k): it shows the
  same count as Figure 5's monomial table, so it would repeat a figure.
- A phase portrait of f behind Figure 3's contour: Part 3 already has a domain colouring (of j);
  the contour coloured by piece and the running-turns chart carry the argument without it.
- Zeros of E_k up to k = 200: double precision would still find the sign changes (cancellation
  costs about 1e12 at k = 200 near rho), but 100 already shows the pattern and keeps the
  figure readable.
