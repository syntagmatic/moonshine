# Enrichment 2026-10-21: 04 Cusps and the Cusp-Form Condition

Article `docs/modular-forms/04-cusps-and-cusp-forms.html`, helper `docs/modular-forms/lib/04-cusps.js`
(global `MF04`, 13 checks in `node scripts/series-test.mjs modular-forms`). Figures go from 2 to 5:
Figure 2 (Ford circles), Figure 3 (tiles in the q-disc) and Figure 5 (the weighted size
y^(k/2)|f| over ℍ) are new; the old Figure 2 (truncated q-expansions) becomes Figure 4. Prose 643 to
635 words, captions 112 to 251 words (2 to 5 captions; no existing caption was over 70 words, the
truncation caption lost its control instructions). Counted in headless Chromium: words of every `p`
and `li` in the article outside figures, the header and the footer; captions separately,
"Figure N." included.

Existing figures were driven headlessly (cusp presets, compute button, form buttons, both sliders
by keyboard to both ends, pointer over the plot) at 1200 and 390 px, light and dark, motion on and
reduced. No wrong number turned up; the earlier audit's rows for Figures 1 and 4 (was 2) stand.

| claim | verdict | source or derivation | note |
|---|---|---|---|
| [[p, −y],[q, x]] with px + qy = 1 sends i∞ to p/q; all cusps equivalent; ℍ*/SL₂(ℤ) genus 0 with one cusp | derived | earlier ledger rows, unchanged | prose tightened |
| Cut: Γ₀(N) has two cusps for prime N, six for N = 12 | cut | true (earlier fix-pass row); dropped for length, Part 9's table shows it | |
| The matrix γ = [[p, r],[q, s]] carries the half-plane Im τ > 1 to the disc tangent at p/q with radius 1/(2q²) | derived + computed | Im(γτ) = Im τ/\|qτ + s\|²; the image of a horocycle at ∞ is a horocycle at γ(∞) = p/q, and its top is where qτ + s is real, height 1/q² on Im τ = 1, so diameter 1/q². runChecks: γ(0.3 + i) lies on that circle for every p/q with q ≤ 30 (error < 1e-12), det 1 | |
| Ford circles at p/q, r/s touch exactly when \|ps − qr\| = 1, and never overlap | derived + computed | (p/q − r/s)² + (R₁ − R₂)² = (R₁ + R₂)² with R = 1/(2q²), 1/(2s²) reduces to (ps − qr)² = 1; for \|ps − qr\| ≥ 2 the distance exceeds the sum. runChecks / Fig 2 readout: Q = 8, 23 circles, 43 touching pairs from distances, 43 with \|ps − qr\| = 1, 0 overlapping; Q = 24, 181 circles, 359 and 359, 0 overlapping, smallest relative gap of a non-touching pair 0.011 | 43 = 1 + 2(23 − 2): each circle with q ≥ 2 touches its two Farey parents; in ledger only |
| Prose: two points above Im τ = 1 are equivalent only by a translation; that half-plane mod τ ↦ τ + 1 is a neighbourhood of the cusp in the quotient | derived | for c ≠ 0 and Im τ > 1, Im(γτ) = Im τ/\|cτ + d\|² ≤ 1/(c² Im τ) < 1 | |
| Fig 2: γ sends the integer n to the neighbour (pn + r)/(qn + s) | derived + computed | the circles at the integers (radius 1/2) are the ones touching Im τ = 1; γ maps Ford circles to Ford circles and preserves tangency. runChecks: neighbours of 1/3 with denominator ≤ 10 are 0/1, 1/4, 2/7, 3/10, 3/8, 2/5, 1/2; default 2/5: γ = [2, −1; 5, −2], neighbours 1/2 (n = 0), 1/3 (1), 3/7 (−1), 3/8 (2) | |
| q maps ℍ onto the punctured disc, \|q\| = e^(−2π Im τ), cusp to 0 | derived | earlier ledger | |
| Prose and Fig 3: both vertical edges of F land on one ray | derived | arg q = 2π Re τ = ±π on Re τ = ±1/2: the negative real axis | |
| Prose and Fig 3: the spike of F fits within 0.0043 of the puncture; farthest reach e^(−π√3) at ρ and −ρ̄ | computed | `MF04.qOfF`: largest \|q\| over 801 boundary points of F is 0.004333 = e^(−π√3), at Re τ = ±1/2 | |
| Fig 3: Im τ > 1 becomes \|q\| < e^(−2π) = 0.001867 | derived | \|q\| = e^(−2π Im τ) | |
| Fig 3: tiles up to translation (bottom row (c, d) up to sign) whose top is above Im τ = 0.004: 426 drawn | computed | `MF04.qTiles` walks across tile sides acting on the bottom row; 174 above 0.01 (runChecks) | count not on the page |
| Truncation prose and Fig 4 caption | computed | earlier rows; caption shortened only | |
| y^(k/2)\|f(x + iy)\| is unchanged by every γ | derived + computed | Im(γτ)^(k/2) \|f(γτ)\| = y^(k/2)\|cτ + d\|^(−k) \|cτ + d\|^k \|f(τ)\|. runChecks: value at τ from 401 terms equals the value at the reduced point (16 terms) to 1e-8 relative, at four points with Im τ ≥ 0.25, for Δ, E₄ and E₁₂; the Fig 5 readout shows both | |
| Up the spike it behaves like y^(k/2)\|a(0)\|, bounded exactly for cusp forms | derived + computed | f = a(0) + O(e^(−2πy)) on F's spike; F minus the spike is compact. runChecks: y⁶\|E₁₂\| at 3i = 729.00, y²\|E₄\| at 3i = 9.0000 | |
| Fig 5: maximum of y⁶\|Δ\| on F is 0.0020272, at ρ | computed | `MF04.maxOnF`: grid over half of F (x step 0.005, y step 0.01 to height 2.47), refined by pattern search: 0.0020271678 at −0.5 + 0.866i; equals the value at ρ to 1e-9 | ρ is a critical point because the order-3 rotation about it preserves the function; that the global maximum sits there is a numerical finding |
| Fig 5 readout: \|τ(n)\| ≤ M(4πe/12)⁶ n⁶ = 1.0785 n⁶ | derived + computed | a(n) = ∫₀¹ f(x + iy) e^(−2πin(x + iy)) dx gives \|a(n)\| ≤ M y^(−k/2) e^(2πny); minimising over y gives y = k/(4πn) and the bound M (4πe/k)^(k/2) n^(k/2). (πe/3)⁶ = 532.03, times 0.0020272 = 1.0785 | readout prints 1.079 |
| Fig 5 readout: largest \|τ(n)\|/n⁶ for n ≤ 300 is 1, at n = 1 | computed | exact BigInt τ(n) to n = 300 | consistent with 07's n^(11/2) scale; no disagreement with 07 |
| Prose: Eisenstein coefficients grow like n^(k−1) | derived | n^(k−1) ≤ σ_(k−1)(n) ≤ ζ(k−1) n^(k−1) | |
| Fig 5 caption: Δ fades into every cusp, E₁₂ blows up at every rational point | derived + computed | invariance carries the behaviour at i∞ to every cusp; visible on the shared log scale 10⁻⁶ to 10⁴ | |

## Ideas tried and dropped

- Replacing Figure 1 with the Ford circles: Figure 1 takes any typed pair of fractions, which the
  Ford figure (fractions in [0, 1] with q ≤ 24) cannot, so both stay.
- A line chart of the band of y^(k/2)|f| against y: the article's Figure 4 is already a log-scale
  line chart against y; the heat map over ℍ shows the invariance and every cusp at once.
- Naming the coefficient bound after Hecke: the attribution is from memory, so the page gives the
  argument without a name.
