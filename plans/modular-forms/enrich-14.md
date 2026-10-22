# Enrichment 2026-10-21: 14 Borcherds' Proof and Beyond

Page: `docs/modular-forms/14-borcherds-proof-and-beyond.html`. Helper:
`docs/modular-forms/lib/14-replication.js` (MF14, 23 checks in `node scripts/series-test.mjs
modular-forms`). Sources opened this session: OEIS A007241 and A045478 (2A), A007246 (2B),
A007243 (3A), A007244 (3B) (data and formula fields, fetched as JSON), A000521. Everything else
rests on the 2026-09-25 ledger rows for this page (Borcherds 1992, Carnahan 0908.4223, Gannon
2004, the arXiv abstracts for the later moonshines), which were not reopened.

Figures before: proof pipeline (six boxes, computes nothing), schematic root diagram (A2, and a
made-up GKM picture with invented multiplicities), KNZ product grid, replication cascade for J.
After: the Monster Lie algebra's roots (new, replaces the schematic), KNZ grid (kept, caption cut),
cascade for J (kept), twisted replication for five classes (new). The pipeline is cut.

Words (text of `p` and `li` outside figures, references included): prose 1834 to 1184 (-35%);
captions 197 to 178 (four captions; the 77-word KNZ caption cut to 47).

| claim | verdict | source or derivation | note |
|---|---|---|---|
| Proof pipeline figure (six stages) | cut | | diagram with no computation; the intro sentence carries the plan |
| Schematic GKM root diagram with "illustrative multiplicities" | cut | | invented data; replaced by the real root system of the Monster Lie algebra |
| Weyl denominator identity as a separate equation | cut | | the GKM identity with "the inner sum is 1" covers it |
| Borcherds proved the conjecture in 1992 for all 194 classes | sourced (2026-09-25) | Borcherds 1992 | |
| Affine imaginary roots are multiples of delta, multiplicity at most the rank | derived (2026-09-25) | Kac | |
| (m, n) is a root iff mn = -1 or mn >= 1; norm -2mn; multiplicity c(mn) | derived and computed | Borcherds Thm 5.1 (2026-09-25 row); c(k) = 0 for k = 0 and k <= -2; MF14.root | figure draws II_{1,1} for m, n in -3..6 |
| Circles grow with the digits of c(mn); c(36) has 32 digits | computed | MF14.c from E4^3/Delta, check "c(36) has 32 digits" | |
| The axes m = 0, n = 0 are the null cone | derived | norm -2mn = 0 iff mn = 0 | |
| (1, -1) is the only real simple root; simple roots (1, n), n >= 1, with multiplicity c(n) | sourced (2026-09-25) and computed | Borcherds 1992 p. 4-5; MF14 check | |
| Reflection in (1, -1) swaps m and n; W has two elements | derived | r(b) = b - (b, a) a with (a, a) = 2 and ((m, n), (1, -1)) = m - n, giving (n, m) | readout states the image of the selected root |
| Roots on one hyperbola mn = const share multiplicity; default (2, 3): c(6) = 4 252 023 300 096, shared by (1, 6), (2, 3), (3, 2), (6, 1) | computed | MF14.root; positive divisor pairs of 6 | |
| Readout "as a Monster module" for mn <= 3, e.g. c(3) = 2.1 + 2.196883 + 21296876 + 842609326 | sourced (2026-09-25) | lib Moon.mckay heads, Gannon 2004 eq. 3.1 | |
| No two imaginary simple roots are orthogonal: (1, n).(1, n') = -(n + n') | derived | | so each S in the GKM identity is empty or one root |
| With p = e^-(1,0), q = e^-(0,1), e^rho = p^-1 and the sum side is (p^-1 - sum c(n) q^n) - (q^-1 - sum c(n) p^n) = J(p) - J(q) | derived | e^rho is the p^-1 prefactor of the KNZ left side; rho = (1, 0) satisfies (rho, a_i) = (a_i, a_i)/2 for (1, -1) and (1, n); det of the swap is -1 | new equation math-sum-side; Borcherds writes rho = (-1, 0) in his sign convention, so the page avoids naming rho |
| Product side runs over (1, -1) and (m, n) with m, n >= 1 | derived | other (m, n) with m > 0 have exponent c(mn) = 0 | |
| KNZ caption: row a = 0 is -J(q), column b = 0 is J(p), mixed coefficients 0, halves reach 2.3 x 10^16 at D = 6 | computed (2026-09-25) | grid code unchanged; JC now MF14.c (same values, computed to c(80)) | caption shortened only |
| Replication for g = 1 and the cascade figure | computed (2026-09-25) | unchanged | |
| Hauptmoduln: T_2B = (eta(t)/eta(2t))^24 + 24; T_3B = (eta(t)/eta(3t))^12 + 12; T_2A = t + 24 + 2^12/t, t = (eta(t)/eta(2t))^24; T_3A = t + 12 + 3^6/t, t = (eta(t)/eta(3t))^12 | sourced and computed | OEIS A007246 ("24 + chi(-q)^24/q"), A007244 ("12 + (eta(q)/eta(q^3))^12"); the 2A and 3A forms derived (Fricke involution sends t to 2^12/t and 3^6/t; constants chosen so a(0) = 0) and checked against A007241 and A007243 | MF14 checks match OEIS for 16 to 25 terms |
| Seeds a(1) = 4372, 276, 783, 54 for 2A, 2B, 3A, 3B | sourced and computed | OEIS as above | |
| Order-2 replication: a(2n) = a(n+1) + (sum_{i<n} a(i) a(n-i) - [n even] a_{g^2}(n/2)) / 2 | derived | Faber polynomial identity P2(f) = 2 sum a(2n) q^n + T_{g^2}(2 tau) (Norton's replicability, with replicates T_{g^k}) | reduces to the page's formula for J at g = 1 |
| Order-4 replication gives a(2k+1), k >= 3, from P4(f) = 4 sum a(4n) q^n + 2 sum a_{g^2}(2n) q^{2n} + T_{g^4}(4 tau) and the order-2 formula at n = 2k | derived and computed | MF14.cascade; seeds 1, 2, 3, 5 left free, as Borcherds 1992 sec. 9 says | Borcherds states his recursions with c_g and c_{g^2} only; the page's form uses T_{g^4} at indices divisible by 4, so the prose says only "the series of the powers of g" |
| T_{g^2}, T_{g^4} for each class: 2A, 2B use J (g^2 = 1); 3A, 3B use themselves (g^2 = g^-1 has conjugate traces and the series are real); 1A uses J | derived | | readout names them |
| Cascade from the four seeds reproduces each of the five Hauptmoduln (caption: 2B at all 24 coefficients) | computed | MF14 check to a(40); figure shows 24 | |
| Order-3 identity P3(f) = 3 sum a(3n) q^n + T_{g^3}(3 tau) holds for the true series of all five classes (figure: q^1 to q^8) | computed | MF14 check to q^12 | not used by the cascade |
| Of 120 one-seed changes by 1 to 3 (5 classes x 4 seeds x 6 values), 88 break the order-3 identity at q^3 and the other 32, odd changes for 2A and 2B, give a half-integer coefficient | computed | MF14 check | prose |
| Norton conjectured, Koike proved replicability of the candidates; seven irreducibles, seven elements of 2^{1+24}.Co1; Fields Medal citation | sourced (2026-09-25) | as before | condensed |
| Mathieu, umbral, O'Nan and Thompson moonshine | sourced (2026-09-25) | as before | condensed; the Steiner system S(5,8,24) and the "arithmetic invariants of elliptic curves" clauses cut |

## Tried and dropped

- Checking the full twisted denominator identity as a grid for order-2 classes (product
  (1 - p^m q^n)^{a_g(mn)} (1 - p^{2m} q^{2n})^{(c(mn) - a_g(mn))/2}): correct and easy, but it would be
  the KNZ grid again with different numbers; the replication figure shows the same identity's
  consequence with a parameter.
- Monster character values chi(g) on 196883 (4371, 275, 782, 53) as separate claims: they are
  a_g(1) - 1 and add nothing; no ATLAS table opened this session.
- Keeping the A2 root diagram as a contrast: one sentence covers it.
