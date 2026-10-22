# Enrichment 2026-10-21: 03 The Fundamental Domain

Article `docs/modular-forms/03-fundamental-domain.html`, helper `docs/modular-forms/lib/03-domain.js`
(global `MF03`, 17 checks in `node scripts/series-test.mjs modular-forms`). Figures go from 3 to 5:
Figure 2 (tiles in a hyperbolic disc) and Figure 4 (rounds of reduction against Im τ, with continued
fractions) are new; the old Figures 2 and 3 become 3 and 5. Prose 919 to 669 words (−27%), captions
143 to 246 words (3 to 5 captions; no existing caption was over 70 words). Counted in headless
Chromium: words of every `p` and `li` in the article outside figures, the header and the footer;
captions separately, "Figure N." included.

Existing figures were driven headlessly (tile buttons, reduction handle by keyboard and drag,
resolution select, grid toggle) at 1200 and 390 px, light and dark, motion on and reduced. No wrong
number turned up; the earlier audit's rows for Figures 1, 3 (was 2) and 5 (was 3) stand. One
non-numeric note: the reduction figure draws each S step as a straight dashed segment, though a code
comment calls it an arc; the caption says "segments", so nothing visible is wrong.

| claim | verdict | source or derivation | note |
|---|---|---|---|
| F is a hyperbolic triangle with angles π/3, π/3, 0; Gauss-Bonnet gives area π − 2π/3 = π/3 | computed + derived | `MF03.cornerAngle` measures 60.000000° at ρ from tangent vectors (vertical edge (0, 1), arc tangent (sin 2π/3, −cos 2π/3)); readout prints π − (60.0° + 60.0° + 0°) = 1.0471976 | moved from its own paragraph into one sentence and the Fig 2 readout |
| Area of F = π/3 by quadrature | computed | Area = ∫ over \|x\| ≤ 1/2 of dx/√(1 − x²) after integrating dy/y² exactly; Simpson with 200 intervals gives 1.0471975513 (π/3 = 1.0471975512) | Fig 2 readout |
| Fig 2: hyperbolic disc of radius r has area 2π(cosh r − 1); area ÷ (π/3) = 6(cosh r − 1) | derived | standard; 157.85 at r = 4, 8936.87 at r = 8 (runChecks) | |
| Fig 2: disc model centred at i, the disc D(i, r) is the circle of radius tanh(r/2) | derived | Cayley map w = (τ − i)/(τ + i) is an isometry to the unit disc sending i to 0; distance from 0 is 2 artanh\|w\| | |
| Fig 2: tiles meeting D(i, r): 10, 34, 362, 3498, 31494 at r = 1, 2, 4, 6, 8 | computed | `MF03.tileCensus`: walk over tiles across their three sides (γT, γT⁻¹, γS), keep γF when the exact hyperbolic distance from γ⁻¹i to F is ≤ r. `distToF` is checked against dense boundary sampling on 300 random points (never larger, max gap 3.4e-5) | |
| Fig 2: copies of 2i inside D(i, r): 158 at r = 4, 8970 at r = 8 | computed | same walk, distance from γ·2i to i | 2i has trivial stabiliser in PSL₂(ℤ), so one copy per tile |
| Fig 2 caption: from r = 4 on, the dots stay within 5% of area ÷ (π/3) | computed | runChecks over r = 4.0, 4.1, ..., 8.0 (the slider's steps): ratio 0.970 to 1.041 | hyperbolic lattice-point counting predicts ratio → 1; not quoted on the page |
| Fig 2 caption: tiles meeting the disc run 2.3 to 3.5 times area ÷ (π/3) for r from 4 to 8 | computed | runChecks: 2.293 to 3.524 | not monotone step to step (counts jump), but the trend rises: 2.09 at r = 3, 2.29 at 4, 2.58 at 5, 2.90 at 6, 3.22 at 7, 3.52 at 8 |
| Prose: the excess comes from much of a disc's area lying near its edge and from every tile's infinitely long spike | computed | runChecks: cutting every tile off at height 3/2 (in F's coordinates) and recounting gives 1.558 at r = 4 and 1.539 at r = 6 (flat), against 2.293 and 2.905 for the full tiles. The flat part is the edge effect, the growth is the spikes | |
| Termination of reduction (finitely many (c, d) with \|cτ + d\| < 1) | derived | unchanged argument from the earlier fix pass, reworded | |
| Fig 4: S-inversion counts for 600 seeded points (seed 20261021), Re τ uniform in [−1/2, 1/2), Im τ = 10^(−u), u uniform in [0, 10] | computed | `MF03.sample`; max 11 inversions | |
| Fig 4 readout: least-squares slope 0.65 inversions per factor 10 in 1/Im τ | computed | `MF03.slope`; runChecks bounds it in (0.6, 0.7) | a theoretical slope from the Lévy constant of nearest-integer continued fractions (π²/(12 ln φ) per digit, from memory) would give 0.67; not on the page |
| Prose: the T-shifts are the digits of the nearest-integer continued fraction of Re τ | computed + derived | When Im τ ≪ 1, S sends x + iy to −x/(x² + y²) + i y/(x² + y²) ≈ −1/x, and the shift is round(x), which is the NICF step x ↦ −1/x − round(−1/x). runChecks: in 96.3% of the 600 points every shift but possibly the last equals the NICF digit (the last shift sees the now large Im τ) | readout states the per-point agreement |
| Prose: the rounds run until the convergent denominators reach about 1/√(Im τ) | computed + derived | After k rounds Im = y/((q_k x − p_k)² + q_k² y²) ≤ 1/(q_k² y), so a round with q_k √y ≫ 1 cannot leave Im τ small enough to need another S. runChecks over the sample: last denominator used q_(s−1) ≤ 1.244/√y, next one q_s ≥ 0.930/√y | "about" covers the 0.93 to 1.24 band |
| Prose: count grows like log(1/Im τ) | computed | slope check above; decade means rise steadily | |
| Fig 4: Re τ = 3/7 stops at 3 inversions (from Im τ ≈ 0.02 down), reduced Im = 1/(49 Im τ) | computed + derived | NICF of 3/7 is 0; −2, 3 (exact integer arithmetic, `nicfRat`); count reaches 3 at Im τ = 0.0213. γ with bottom row (7, −3) gives Im(γτ) = y/\|7τ − 3\|² = y/(49 y²) | runChecks at y = 1e-6: Im 20408.2 = 1/(49e-6) |
| Fig 4 readout (π): NICF 3; −7, 16, 294, ...; count stays at 3 from Im τ ≈ 10⁻⁴ to 10⁻⁹; π within 3 × 10⁻⁷ of 355/113 | computed + derived | runChecks digits; count 3 from u = 4.11 to 9.08; 3 − 1/(−7 − 1/16) = 355/113 and \|π − 355/113\| = 2.67 × 10⁻⁷ | |
| Fig 4 readout (√2): NICF 1; −2, 2, −2, ... | computed | `nicf(√2)` | |
| Quotient: cone angle π at i, 2π/3 at the merged corner ρ ~ −ρ̄ | derived | F's interior angle at i is π and S folds the arc about i, so the quotient has total angle π there (2π/2 for a stabiliser of order 2); the corners ρ and −ρ̄ are glued (by T) into one point with angle π/3 + π/3 = 2π/3 (2π/3 for order 3) | stabiliser orders 2 and 3 as in the earlier ledger (Conrad Thm A.3) |
| Domain colouring: \|q\| ≤ e^(−π√3) ≈ 0.0043 on F, first omitted j term below 2 × 10⁻⁹ | computed | earlier audit row (t03.mjs), unchanged | sentence shortened |
| Cut: "The zeros at the copies of ρ cluster toward every rational point" | cut | not wrong (Fig 5 caption keeps the zeros), dropped for length | |
| Cut: "Its graph would live in ℝ⁴" | cut | dropped for length | |

## Ideas tried and dropped

- Gluing picture (matched boundary points of F coloured alike, i and ρ marked as cone points):
  illustrative only, it computes nothing the prose does not state; the cone angles went into one
  sentence instead.
- Expecting the tiles that meet a disc to approach area ÷ (π/3): they do not, and the ratio keeps
  rising with r. The figure shows that instead and adds the marked-point count, which does approach
  it.
- Quoting the NICF Lévy constant: from memory, so only the fitted slope is on the page.
