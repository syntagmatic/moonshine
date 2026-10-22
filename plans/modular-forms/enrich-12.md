# Enrichment 2026-10-21: 12 The Monster and McKay's Coincidence

Agent mf-1112. Figures 4 to 3. The prime-factorisation bar chart is replaced by a computation of
Ogg's supersingular primes; the five-row dimension table and the dimension-versus-coefficient bar
chart are cut (both showed the first five dimensions, which the equation above them already lists);
the decomposition explorer stays. New: Fig 2 (Ogg) and Fig 3 (Thompson's test). Helper
`docs/modular-forms/lib/12-monster.js` (MF12, 21 checks). Data
`docs/modular-forms/data/12-monster-characters.json`, written by
`scripts/mf-12-monster-characters.py`. Word counts from the rendered DOM as for 11: prose 1292 to
891 (-31%); captions 148 to 127 (3 captions, each 50 words or fewer).

| claim | verdict | source or derivation | note |
|---|---|---|---|
| Character values chi_1..chi_8 on 1A, 2A, 2B, 3A, 3B, 3C (e.g. chi_2 = 196883, 4371, 275, 782, 53, -1) | sourced | GAP Character Table Library (T. Breuer) 1.3.11, `data/ctomonst.tbl`, table "M", origin line "ATLAS of finite groups"; fetched by the committed script | the six columns are the first six in ATLAS order; their centraliser orders are in the JSON (2A: 8309562962452852382355161088000000 = 2 \|B\|; 2B: 139511839126336328171520000) |
| The 194 degrees square-sum to \|M\| = 808017424794512875886459904961710757005754368000000000 | computed | the script asserts it from the same file | backs "squares add up to the order" |
| T_2A = t + 24 + 4096/t, T_2B = t + 24, t = (eta(tau)/eta(2tau))^24; T_3A = s + 12 + 729/s, T_3B = s + 12, s = (eta(tau)/eta(3tau))^12; T_3C = j(3tau)^{1/3} | from memory, checked | the page's coefficients match OEIS A101558 (2A), A007246 (2B), A007243 (3A), A007244 (3B), A007245 (3C), all with a(0) = 0, read this session (OEIS search pages) | MF12 checks compare 4 to 6 terms of each |
| T_2A unchanged by tau -> -1/(2tau) | derived | eta(-1/tau) = sqrt(-i tau) eta(tau) gives t(-1/(2tau)) = 2^12 / t, so t + 4096/t is fixed | |
| "Conway and Norton found them" (the trace series) | sourced (earlier ledger) | Gannon, arXiv math/0402345 sec. 3.1 | |
| Trace of g on a sum of irreps is the same sum of character values | derived | linearity of trace | |
| Fig 3 counts: decompositions of c(n) into irrep dimensions by dimension alone: 2, 112, 91 422, 417 444 627, 35 640 643 587 749 (n = 1..5) | computed | `MF12.decompositions`: nested loop over the high multiplicities, then a floor-sum count of (m1, m2, m3); cross-checked against brute-force enumeration for n <= 4 | |
| With the 2A trace: 1, 1, 1, 1, 2; 2B: 1, 1, 2, 247, 2 091 317; 3A: 1, 1, 1, 2, 3; 3B: 1, 1, 1, 34, 224 884; 3C: 1, 1, 1, 4, 8995; all six: 1 each | computed | same function, second equation solved as a two-variable linear Diophantine equation with the bounds from m1, m2 >= 0; brute force agrees for n <= 4 | |
| V_4 = 2rho1 + 3rho2 + 2rho3 + rho4 + rho6; V_5 = 4rho1 + 5rho2 + 3rho3 + 2rho4 + rho5 + rho6 + rho7 | computed | unique solution under all six classes; matches each T_g coefficient | V_1..V_3 agree with the stored heads in moonshine-math.js and Gannon (3.1) |
| c(4) has two small decompositions, 3,3,1,2,1,0 and 2,3,2,1,0,1; 2A keeps the second | computed | MF12 check; the first gives 10 891 264 on 2A against T_2A's 10 698 752 | the two sums were in the page before (earlier ledger: He et al.) |
| Fig 2: for p <= 149 the supersingular j are the images under j = 256(l^2 - l + 1)^3 / (l^2 (l - 1)^2) of the roots in F_{p^2} of H_p(l) = sum C(m, i)^2 l^i, m = (p - 1)/2 | from memory (Silverman, AEC V.4.1, not opened), checked | the count found equals floor(p/12) + 0, 1, 1, 2 (p = 1, 5, 7, 11 mod 12) for every p <= 200 (MF12 check), the Eichler-Deuring count (from memory) | two independent memories that agree on 46 primes |
| p = 2: the only supersingular j is 0 | derived | in characteristic 2, j = a1^12 / Delta, and a curve with a1 != 0 has a rational point of order 2 (y^2 + xy = x^3 + a2x^2 + a6 has (0, sqrt a6)), so is ordinary; y^2 + y = x^3 has 3 points over F_2, trace 0, so is supersingular | Legendre form needs odd p; the page hard-codes p = 2 |
| Primes <= 149 (and <= 200 in the checks) with every supersingular j in F_p: 2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 41, 47, 59, 71, exactly the primes dividing \|M\| | computed | MF12 check | Ogg's theorem itself (equivalence with genus of X0(p)+ = 0) stays sourced from the earlier ledger (Ogg, Sem. DPP 1974/75) |
| p = 37: j = 8 in F_37 and 3 +- 10 sqrt 2 = 3 +- sqrt 15 outside | computed | MF12 check; (10 sqrt 2)^2 = 200 = 15 mod 37 | |
| "a j whose curve has no points of order p even over the algebraic closure" (definition of supersingular) | from memory | Silverman AEC V.3.1 | |
| Exponents 46, 20, 9, 6, 2, 3, 1, ... above the columns | computed (existing) | `Moon.monster.primes`; product equals the order (earlier ledger) | |
| Cut: dimension table, comparison chart, factorisation chart | cut | | "After rho2 each dimension is 20 to 110 times the one before" went with the table |
| Cut: "With about 8 x 10^53 elements the Monster cannot be stored element by element" and the paragraph on the four families as a list | cut | | the families stay as one sentence |

## Tried and dropped

- Seed "3A series as a second trace check": kept, alongside 2B, 3B and 3C, as columns of Fig 3
  rather than a separate figure.
- Extending the decomposition explorer to c(4) and c(5) with the computed V_4 and V_5: would need
  rho_6 and rho_7 in the explorer and duplicates the detail row of Fig 3. Not done.
- A figure of all 194 degrees (sorted squares as a share of \|M\|): the data is in the JSON, but it
  would be a third new figure and the sum-of-squares paragraph is short. Not built.

## For the lead

- Article 13's Fig 2 ("Decomposition of V_n into Monster irreducibles", segments sized by
  multiplicity x dimension) is the same picture as 12's decomposition explorer (Fig 1). Worth a
  look when merging; I did not touch 13.
