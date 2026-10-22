# Enrichment 2026-10-21: 09 Weight 2, Differential Forms, and Modular Curves

Page: `docs/modular-forms/09-weight-2-and-modular-curves.html`. Helper: `docs/modular-forms/lib/09-modular-curves.js`
(`MF09`, 28 checks in `runChecks()`, all passing). Sources opened this session: LMFDB pages for 11.a (isogeny
class), 11.a2, 37.a1, 37.b (class), 389.a1, 5077.a1, 32.a3, and the L-function pages
2-11-1.1-c1-0-0, 2-37-1.1-c1-0-1, 2-37-1.1-c1-0-0. Earlier ledger rows for 09 still stand except where a row
below supersedes or cuts them.

Figures before: an index/cusps/genus table and a genus bar chart, both of the same three numbers over N
(merged and replaced). Figures after: (1) coset tiles of a Γ₀(N) fundamental domain, (2) the genus formula as
diverging stacked bars, (3) the eta product against point counts, (4) Z(t) on the critical line.

Prose words 1006 to 785; caption words 71 to 173 (two captions to four; each new caption at most 45 words).
Counted as words of `<p>`/`<li>` text outside captions (subtitle included), and of `.figure-caption` text.

| claim | verdict | source or derivation | note |
|---|---|---|---|
| Right cosets Γ₀(N)γ correspond to bottom rows (c : d) in P¹(ℤ/N) | derived | γ'γ⁻¹ has lower-left c'd − d'c, which is 0 mod N iff (c':d') = u(c:d) | the helper lists cosets this way |
| Cusp classes are orbits of T on the cosets, widths = orbit sizes, sum of widths = μ | derived + computed | γ∞ ~ γ'∞ iff Γ₀(N)γ' = Γ₀(N)γT^k; check: N = 1..100 the orbit count equals Σ_{d\|N} φ(gcd(d, N/d)) and the widths sum to the index formula | Fig 1 colours, side list |
| ν₂ = cosets fixed by S, ν₃ = cosets fixed by ST | derived + computed | γ(i) is elliptic iff γSγ⁻¹ ∈ Γ₀(N); ST fixes ρ; check: counts equal the x² ≡ −1 and x² + x + 1 ≡ 0 solution counts, N = 1..100 | Fig 1 squares/triangles |
| Fig 1 domain has exactly μ tiles, one per coset, all with centre in \|Re τ\| ≤ 1/2, ν₂ squares and ν₃ triangles | computed | runChecks, N = 1..40 (slider goes to 30) | grown by taking the largest neighbouring tile γS F, γT F, γT⁻¹F with a new coset |
| Γ₀(11): 12 tiles, 2 cusps of widths 1 and 11, ν₂ = ν₃ = 0 | computed | runChecks | Fig 1 default |
| Γ₀(30): index 72, 8 cusps, genus 3 | computed | runChecks | |
| Genus formula term by term for N = 1..60, integral for every N | computed | runChecks to N = 100; genus N = 1..50 equals OEIS A001617 (table in helper, as in the 2026-09 ledger) | Fig 2 |
| "Γ₀(18) has index 36 and eight cusps, and genus 0" | computed + derived | 18·(3/2)(4/3) = 36; Σ φ(gcd(d, 18/d)) = 1+1+2+2+1+1 = 8; ν₂ = ν₃ = 0; 1 + 3 − 4 = 0 | Fig 2 default readout |
| Prime p: two cusps, genus close to p/12 | derived | g = (p+1)/12 − ν₂/4 − ν₃/3 with ν₂, ν₃ ∈ {0, 2} | |
| First levels of genus 1, 2, 3 are 11, 22, 30 | computed | runChecks | supersedes the old "23" wording, already fixed in 2026-09 |
| f = η(τ)²η(11τ)² = q∏(1 − qⁿ)²(1 − q¹¹ⁿ)², multiplied out exactly | computed + sourced | helper `etaProduct11` (integer arithmetic, max \|a(n)\| = 80 for n ≤ 1000); first 18 terms equal LMFDB 11.2.a.a | Fig 3 q-line |
| 11a1 is y² + y = x³ − x² − 10x − 20, first in Cremona's tables | sourced | LMFDB 11.a2 (Cremona 11a1), [0,−1,1,−10,−20], Γ₀(11)-optimal | |
| a(p) of the eta product = p + 1 − #E(𝔽_p) on 11a1 at every prime ≤ 1000, p = 11 included | computed | runChecks to 200; node run of the helper to 1000: 168 of 168 | Fig 3 default caption |
| 11a2 [0,−1,1,−7820,−263580] and 11a3 [0,−1,1,0,0] have the same counts | computed + sourced | equations and isogeny degrees 5, 5, 25 from LMFDB 11.a; 168 of 168 primes ≤ 1000 agree | |
| "11a2 has a single rational point and 11a1 and 11a3 have five each" | sourced | LMFDB 11.a: rank 0, torsion trivial for 11.a1 (Cremona 11a2), ℤ/5 for 11.a2 and 11.a3 | E(ℚ) = torsion at rank 0 |
| 37a1 agrees with the eta product at 3 of the 46 primes below 200 (2, 19, 167); 5 of 168 to 1000 | computed | runChecks; Fig 3 readout | |
| a_n of 37a1, 37b1, 389a1, 5077a1, 32a2 from point counts equal LMFDB q-expansions to n = 17..19 | computed + sourced | runChecks against the LMFDB pages listed above | helper also used by Part 10 |
| Point count for general Weierstrass models, odd p by (2y + a₁x + a₃)² = 4x³ + b₂x² + 2b₄x + b₆ | derived + computed | bijection on 𝔽_p² for odd p; equals brute force for six curves at nine primes | counts any singular point too |
| Z(t) = ±\|L(1 + it)\| from Λ(1 + it) = 2∫₀^∞ g(eᵛ)eᵛ cos(tv) dv (ε = +1) or 2i∫ … sin(tv) dv (ε = −1), g(u) = Σ a_n e^{−2πnu/√N} | derived + computed | from Λ(s) = ∫₁^∞ g(u)(u^{s−1} + ε u^{1−s}) du (split of the Mellin integral at u = 1 using g(1/u) = ε u² g(u)); 16-point Gauss–Legendre on panels of 0.05; value at t = 14.5 for 37a1 unchanged when the split moves to u = 1.2 or 1.5 | Fig 4 |
| L(1) of 11a1 = 0.25384 (page 0.2538418609, LMFDB 0.2538418608); of 37b1 0.72568 (page and LMFDB 0.7256810619) | computed + sourced | runChecks; LMFDB L-function pages | Fig 4 readout shows both |
| First zeros: 11a1 6.3626, 37a1 5.0032, 37b1 3.5091; all LMFDB zeros below 15 found to within 2e−4 (bisection gives 1e−6) | computed + sourced | runChecks; LMFDB lists | Fig 4 readout shows page and LMFDB values |
| Λ(1 + it) real for ε = +1, imaginary for ε = −1 | derived | Λ(1+it) = εΛ(1−it) = ε·conj Λ(1+it) since a(n) are real | |
| Root numbers: 11a1 +1, 37a1 −1, 37b1 +1 | sourced | LMFDB L-function pages (sign 1, −1, 1) | 2026-09 rows (ε = −η, η = −a(N)) still stand |
| Ranks 11a1 0, 37a1 1, 37b1 0 | sourced | LMFDB curve pages | |
| Cut: "Γ₀(2) has index 3, three copies of the standard domain" | cut | now visible in Fig 1 at N = 2 | true, not needed |
| Cut: "N = 11 gives genus 1, and N = 23 and N = 37 both give genus 2" | cut | | true; Fig 2 shows it |
| Cut: Petersson product, Abel–Jacobi and Torelli sentence; "k/2-differentials" | cut | | true, loose; off the argument |
| Cut: old Fig 1 caption and table; old Fig 2 caption | cut | merged into Fig 2 | |

## Ideas tried and dropped

- Level 389 (rank 2) in Fig 4, to show a double zero at t = 0: works (the helper has the curve), but the
  prose here only needs ε, and Part 10's BSD figure covers ranks 0 to 3. Left out to keep the figure on its step.
- Computing the two level-37 newforms from the form side (theta series of a quaternion algebra): far too much
  machinery for one figure. Fig 4 takes their coefficients from point counts on 37a1 and 37b1, which Fig 3
  has just shown to be the same thing at level 11; the q-expansions agree with LMFDB 37.2.a.a/b.
- Plotting Z(t) beyond t = 15: Λ(1 + it) falls like e^{−πt/2}, so the quadrature loses relative accuracy;
  15 keeps every LMFDB zero below it within 2e−4.
