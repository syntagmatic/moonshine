# Enrichment 2026-10-21: 11 The j-Function

Agent mf-1112. Figures 4 to 5: the j heatmap (Fig 1) becomes a two-panel map from F to the j-plane,
the j-versus-J bar chart is cut, and two figures are new (Lehner's congruences, class polynomials).
Helper `docs/modular-forms/lib/11-jvalues.js` (MF11, 25 checks). Word counts are from the rendered
DOM: prose is `p` and `li` outside figures, header and footer; captions are `.figure-caption`.
Prose 1121 to 730 (-35%); captions 275 to 227 (5 captions, each 50 words or fewer).

| claim | verdict | source or derivation | note |
|---|---|---|---|
| Fig 1: j is real on the sides of F (negative), on the arc (0 to 1728) and on the imaginary axis above i (1728 up) | computed | MF11 check "boundary" evaluates j at a point of each piece; the figure maps the whole boundary with `MF11.jd` | real because the sides, the arc and the imaginary axis are each fixed by an orientation-reversing symmetry (tau -> -conj(tau) composed with T or S); derived |
| Fig 1: the left half of F maps to the upper half of the j-plane, the right half to the lower | computed | MF11 check "left half of F maps to Im j > 0"; derived from j ~ e^{-2 pi i tau} near the cusp | |
| Fig 1: dragging j inverts it to a point of F | computed | `MF11.invert`: nearest point of a 61 x 25 table of F in the compressed plane, then damped Newton on j(tau) - w with j' from the q-series, reduced to F after each step; check recovers five points of F to 9e-15 | returns null (point stays) if Newton fails to reach 1e-6 relative; not observed in the drag tests |
| Fig 1 preset j = -3375 lands on Re tau = -1/2, Im tau = 1.323 | computed | (1 + sqrt(-7))/2 has Im sqrt 7 / 2 = 1.3229; j = -3375 is H_-7 (Sage docs, below) | the page returns the equivalent point -1/2 + 1.323i |
| Fig 1 compression asinh(\|j\|/200), rim \|j\| = 10^7 | design | | a point beyond the rim is drawn on it and the readout says so |
| "Every complex number is j of exactly one point of the quotient" | derived (existing) | earlier ledger row; Fig 1 shows it | |
| Lehner 1949: 2^11 divides c(n) for even n; 2^{3a+8} when 2^a exactly divides n; bounds at 3, 5, 7 | second-hand | Andersen and Jenkins, arXiv 1106.1188, introduction (read via ar5iv): c(2^a 3^b 5^c 7^d n) = 0 mod 2^{3a+8} 3^{2b+3} 5^{c+1} 7^d, citing Lehner, Amer. J. Math. 71 (1949) 136-148 and 373-386 | Lehner's papers not opened. The page reads the statement one prime at a time with exponent at least 1, which is the only reading consistent with c(1) = 2^2 3^3 1823 |
| Fig 2: the lowest exponent in each column equals the bound: p = 2: 11, 14, ..., 32 (a = 1..8); p = 3: 5, 7, 9, 11, 13; p = 5: 2, 3, 4; p = 7: 1, 2, 3 | computed | exact BigInt c(n), n <= 500, `MF11.valuations`; MF11 checks for each p | the bound is attained, not only respected, for every a present |
| Fig 2: at 11 the floor is a (a = 1, 2); 45 multiples of 11 up to 500 | computed | MF11 check "11 divides c(n) ..." | no source opened for a congruence at 11, so no step is drawn and no attribution made |
| Fig 2: at 13 there is no floor (30 of 38 multiples of 13 have exponent 0; 13 does not divide c(13)) | computed | MF11 check | |
| 744 = 720 + 24 from E4^3 = 1 + 720q and q/Delta = 1 + 24q | derived | coefficient of q^0 in E4^3 (q/Delta)/q: 720 + 24 | the old paragraph said the same at more length |
| Integer coefficients: E4 and q/Delta in Z[[q]], q/Delta starts with 1 so its inverse is integral | derived (existing) | | the Z[j] sentence was cut |
| Fig 5: class polynomials H_D for the 94 fundamental discriminants -3 to -300 | computed | `MF11.classPoly`: reduced forms, q = e^{-pi sqrt\|D\|/a - pi i b/a} in BigInt fixed point (pi by Machin, exp by halving and squaring, cos and sin by Taylor), j by the exact q-series, product of (x - j) multiplied out | working precision = estimated coefficient size + h + 104 bits + log2 c(N); the largest distance of any coefficient from an integer over all 94 is 3e-35 |
| H_-7 = x + 3375, H_-23 = x^3 + 3491750x^2 - 5151296875x + 12771880859375, H_-148 = x^2 - 39660183801072000x - 7898242515936467904000000, H_-163 = x + 262537412640768000, H_-4 = x - 1728 | sourced + computed | SageMath reference manual, `sage.schemes.elliptic_curves.cm`, hilbert_class_polynomial examples (read this session); MF11 checks match | |
| H_-15 = x^2 + 191025x - 121287375, roots (-191025 +- 85995 sqrt 5)/2 | computed; roots from memory | MF11 check; roots agree with the page to double precision | |
| Class numbers h(-3..-23) = 1,1,1,1,1,2,2,3; h(-47) = 5, h(-71) = 7, h(-239) = 15 | computed | count of reduced forms, MF11 check | standard values, from memory |
| D = -195: four real conjugates | computed | page | not claimed in text |
| "The conjugates of j(tau) are its values at the h reduced forms of the same discriminant; K(j(tau)) is the Hilbert class field" | from memory (standard; Cox, Primes of the form x^2 + ny^2, Thm 11.1, not opened) | the page's integer coefficients are evidence for the first half | the Hilbert class field sentence was in the page before (earlier ledger: SPECIALIST) |
| "Class number 1 is the case where j(tau) is itself an integer" | derived | degree of H_D is h | |
| Heegner bars 0.49, 0.35, 0.24, 0.07, 0.14, 0.22, 2.2e-4, 1.3e-6, 7.5e-13 | computed (existing) | read from the rendered page | caption cut from 119 to 46 words; "for d <= 19 the tail is not small" left to the bars |
| e^{4 pi} ~ 286 000; leading term 202 764 at n = 1, 3% high | computed (existing) | earlier ledger rows | the next-term correction sentence was cut |
| Bridge figure (j against J bar chart) | cut | | four bars and a toggle that changed one bar; the 744 point is one sentence of prose |
| "Every c(n) for n >= 1 is a positive integer" and the Z[j] ring statement | cut | | not needed by the argument after the cuts |

## Tried and dropped

- Seed "j along the boundary as a path plot against arc length": built as the boundary colouring of
  the two-panel Fig 1 instead, which shows the same correspondence and also the two halves; a 1-D
  plot of j would need a symlog axis across -infinity to +infinity and loses the halves.
- Seed "j((1 + sqrt -15)/2) to double precision": doubles recover H_-15 but fail by D = -71
  (coefficients past 2^53); the fixed-point version covers all D down to -300 and includes -15.
- Seed "Lehner valuation grid" (rows primes, columns n): drawn first as a scatter against n; the
  floor was hard to see among 500 dots, so it became one column per exponent a of p in n.
