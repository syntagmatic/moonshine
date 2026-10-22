# Enrichment 2026-10-21: 07 The Discriminant and Ramanujan's tau

Two new figures (which primes carry a divisor-sum congruence; Deligne's bound over the primes
below 10,000) and a prose cut. New helper `docs/modular-forms/lib/07-tau.js` (MF07) computes
tau(n) exactly in BigInt from Delta = q (prod (1 - q^n)^3)^8 with Jacobi's sparse cube, about
0.2 s for n <= 10,000 in node; both new figures compute it once, when the first of them nears
the screen. `node scripts/series-test.mjs modular-forms`: all 23 MF07 checks pass.

Word counts (paragraphs and list items outside figures, without headings; captions separately):
prose 981 -> 709 (-28%); captions 144 -> 228 (two new captions of 47 and 42 words; old ones
unchanged except the heatmap caption, 48 -> 43).

Existing figures driven at 1200 and 390 px, light and dark, reduced motion on and off (Playwright,
8 configs, no console errors, no NaN, no overflow, no SVG text under 10.5 px): heatmap probe by
keys and click (tau = -0.4 + 0.15i reads log10|Delta| = 2.17, equal to the value through the
reduction to F, (c tau + d)^-12 Delta(g tau)); all 20 table rows match mod 691; checker at 15 x 15,
1 x 15, 15 x 1. No defects found in them.

| claim | verdict | source or derivation | note |
|---|---|---|---|
| tau(n) computed exactly to n = 10,000 | computed | MF07.tauTo; equals the direct product q prod (1-q^n)^24 to n = 300, OEIS A000594 first 12 terms, tau(30) = -29211840 | runChecks |
| Fig "exceptional primes": for primes l = 2..61, best rule tau(n) = n^a sigma_b(n) mod l (a, b in 0..l-1) fails by n = 4 | computed | MF07.survey, n <= 2000; latest first failure n = 4 (l = 13, 41, 43, 61) | readout per bar |
| Rules hold to n = 2000 exactly for l = 2, 3, 5, 7, 691 | computed | MF07.survey | mod 691 the only rule of 477,481 is sigma_11; mod 7 n sigma_3(n) (and n^4 sigma_3); mod 5 n sigma_1; mod 3 n sigma_1; mod 2 n sigma_1 |
| tau(n) odd exactly when n is an odd square | derived + computed | Delta = q prod(1-q^n)^24 = q prod(1-q^{8n})^3 mod 2 = sum q^{(2k+1)^2} (Jacobi); checked n <= 10,000 | readout for l = 2 |
| Exceptional primes for Delta are 2, 3, 5, 7, 23, 691; reducible case at 2, 3, 5, 7, 691; at 23 the image is S3 | sourced | Serre, "Congruences et formes modulaires [d'apres H. P. F. Swinnerton-Dyer]", Sem. Bourbaki 416 (1971/72, publ. 1973), sec. 3.3, numdam PDF read this session | Serre's X_l is the image; prose says "up to scalars" (the S3 is the projective image). Swinnerton-Dyer, LNM 350 (1973), not read |
| "Serre and Swinnerton-Dyer explained the list in the early 1970s" | sourced | same exposé (title credits Swinnerton-Dyer) | |
| Stronger forms: mod 2^11 (n = 1 mod 8, sigma_11), 2^13 (n = 3, 1217 sigma_11), 2^12 (n = 5, 1537 sigma_11), 2^14 (n = 7, 705 sigma_11), 3^6 / 3^7 (n = 1 / 2 mod 3, n^-610 sigma_1231), 5^3 (5 not dividing n, n^-30 sigma_71), 7^2 (n = 3, 5, 6 mod 7, n sigma_9) | second-hand + computed | Exact forms from Wikipedia "Ramanujan tau function" (read this session), which cites Kolberg 1962, Ashworth 1968, and Lahivi and D. H. Lehmer without references; each checked in the page for every qualifying n <= 2000 (and in scratch to 3000), zero failures | No attribution on the page; a human should check the primary sources |
| tau(n) = 0 mod 23 whenever n is a non-residue mod 23 | second-hand + derived + computed | For primes: Wikipedia citing Wilton 1930 (PLMS 31) and Swinnerton-Dyer 1973; extended to all n: a non-residue n has a non-residue prime p to an odd power, tau(p) = 0 and tau(p^e) = -p^11 tau(p^{e-2}) mod 23; checked at all 957 such n <= 2000 | Also checked for primes p <= 1500: tau(p) = 2 mod 23 if p = x^2 + xy + 6y^2, -1 if p = 2x^2 + xy + 3y^2 (not on the page) |
| Fig "Deligne": tau(p)/(2 p^alpha) for the 1229 primes below 10,000; at alpha = 11/2 all in [-1, 1] | computed | MF07.deligne | Deligne 1974 as in LEDGER 07 |
| Largest |value| 0.980 at p = 7589; nearest miss of 0 is 3.2e-4 at p = 7993 | computed | MF07.deligne(T, 5.5) | in readout and prose |
| alpha = 5: 1189 of 1229 outside [-1, 1]; alpha = 6: largest 0.188 (at p = 2) | computed | MF07.deligne | readout; prose says only 11/2 gives a band that neither spreads nor collapses |
| 65520 = -432000 = 566 mod 691 | computed | LEDGER 07 | wording merged into one sentence |
| Discriminant of 4x^3 - g2 x - g3 is 16(g2^3 - 27 g3^2) = 16 (2 pi)^12 Delta | derived | LEDGER 07 (Serre, Course VII.4.4) | reworded from "up to a factor of 16" |
| "magnitudes on the scale of n^(11/2); ratio between 0.2 and 1.2 for n <= 30" | cut | | the Deligne figure shows the scale |
| Sato-Tate for Delta (BLGHT 2011) | cut | | Part 10 is expected to carry Sato-Tate; no figure here supported it |
| "691 divides the numerator of B12" in the irregular-prime sentence | cut (merged) | | now "by Kummer's criterion it divides the class number of Q(zeta_691)", 691 dividing B12/12 stated above it |

## Tried and dropped

- A separate Lehmer figure (min |tau(n)|/n^(11/2) over n): the nearest miss over primes sits in
  the Deligne readout and one prose sentence; a figure of its own repeated the scatter's data.
- The mod-23 quadratic-form rule for primes (2 for x^2 + xy + 6y^2, -1 for 2x^2 + xy + 3y^2) as
  part of the readout: checked, but adds a third explanation to a readout already dense at 390 px.
- Sato-Tate histogram: left to Part 10, per the brief.
