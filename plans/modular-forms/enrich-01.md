# Enrichment 2026-10-21: 01 The Upper Half-Plane

Article `docs/modular-forms/01-upper-half-plane.html`, helper `docs/modular-forms/lib/01-hyperbolic.js`
(global `MF01`, 28 checks in `node scripts/series-test.mjs modular-forms`). Figures go from 3 to 5:
Figure 2 is rebuilt as a length comparison, Figures 3 (triangle area) and 4 (flows by trace) are new,
and the disk figure moves from 3 to 5. Prose 544 to 540 words, captions 171 to 257 words (3 to 5
captions; the 77-word Figure 1 caption cut to 50). Counted in headless Chromium: words of every `p`
and `li` in the article outside figures and the footer, subtitle included; captions separately.

Existing figures were driven headlessly (every preset, every handle by keyboard, both ends of every
slider) at 1200 and 390 px, light and dark, motion on and reduced. No wrong number turned up in
Figures 1 and 5 or in the old Figure 2 readout; the earlier audit's rows for them stand.

| claim | verdict | source or derivation | note |
|---|---|---|---|
| Fig 1 caption: circle of radius (Im τ) sinh 0.4 centred at height (Im τ) cosh 0.4 | computed | earlier audit row (360 points on the drawn circle, max error 1.3e-15) | caption cut from 77 to 50 words; content unchanged |
| Fig 2: length of each arc is the integral of \|dτ\|/Im τ | computed | `MF01.hypLength` sums segment length over midpoint height on 300 to 2000 point arcs | the old Fig 2 only printed the arcosh distance |
| Fig 2: the integrated geodesic length equals the arcosh formula | computed | runChecks: default pair (−1.5 + 0.5i, 1.5 + 0.5i) 3.636893 both ways; asymmetric pair agrees to 1e-5; page readout agrees to 4 decimals for all four presets (1.7918, 5.1917, 1.1803, 2.7371) | dragged far pairs agree to 2e-4 (300-point chart arcs, 2000-point readout arcs) |
| Fig 2: the minimum of the family falls on the geodesic, not the straight segment | computed | runChecks scans bulge −0.3 to 3 in steps of 0.01 for the default pair: least length 3.636893 = d; straight segment 6.0000 | the family is circular arcs through both points, so this shows the geodesic beats these curves, which the caption says; that it beats every curve is the definition of distance |
| Fig 2: straight segment at height 0.5 between ±1.5 has length 6 | computed | 3/0.5; runChecks 6.000000 | |
| Prose: geodesics bow upward because travel high up is cheap | computed | Fig 2 readout: geodesic 3.6369 against segment 6.0000 for the default pair | replaces the old "costs half as much at height 2" sentence |
| Prose: area element is dx dy/y² | derived | the metric (dx² + dy²)/y² scales lengths by 1/y, so areas by 1/y² | |
| Prose/Fig 3: area of a geodesic triangle is π minus its angle sum (Gauss–Bonnet) | computed | Fig 3 computes both: columns integrate 1/y² exactly in y (1/y_low − 1/y_high per column) and by the midpoint rule in x after x = a + (b − a)(1 − cos πt)/2 on each span between vertex abscissae. At 512 columns the two agree to 2.1e-7 (small), 6.4e-6 (ideal), 3.1e-6 (S·F), 4.8e-6 (default); at the default 16 columns to 2.2e-4, 6.6e-3, 3.2e-3, 5.0e-3 | the theorem itself is standard (Gauss–Bonnet for hyperbolic triangles), stated from memory; the page shows the agreement rather than citing it |
| Prose: the angles of a hyperbolic triangle add to less than π | derived | area > 0 and area = π − angle sum | |
| Prose/Fig 3: a vertex on the real axis has angle 0 | derived | both geodesics end orthogonally to the real axis, so they are tangent there; `MF01.angleAt` returns 0 for Im v = 0 | |
| Prose/Fig 3: an ideal triangle has area π | computed | runChecks: angle sum 0 exactly; columns 3.141586 at 512 for vertices −1.4, 0.2, 1.6; page preset (−1.6, 0.1, 1.5) 3.14159 | |
| Fig 3: S·F has angles 60°, 60°, 0° and area π/3 | computed | vertices ρ, ρ + 1 = −ρ̄ and 0 = S·∞; runChecks area 1.047197551; page readout 1.04720 | S·F is a tile of the tessellation in Part 3, whose F has the same angles |
| Fig 3 default (ideal 0.2, −1.1 + 0.9i, 1.2 + 1.1i): angles 0°, 33.4°, 49.5°, area 1.69603 | computed | page readout | caption quotes no number |
| Fig 3 small preset: angle sum 177.9°, area 0.036 | computed | page readout | |
| Prose: isometries preserve the metric; orientation-preserving ones form PSL₂(ℝ), 3-dimensional, acting by Möbius maps | sourced | earlier audit row (Conrad, "SL(2,Z)", App. B) | reworded, unchanged in substance |
| Prose: for γ ≠ ±I, \|tr γ\| < 2 elliptic with one fixed point in ℍ, = 2 parabolic with one boundary fixed point, > 2 hyperbolic with two | derived | fixed points solve cτ² + (d − a)τ − b = 0, discriminant (a + d)² − 4: negative gives a conjugate pair, one in ℍ; zero a double root on ℝ ∪ {∞}; positive two real roots (c = 0 cases: τ ↦ τ + b/d, or τ ↦ a²τ + ab fixing ∞ and one real point) | "±I" exclusion added this pass |
| Prose/Fig 4: elliptic elements rotate about the fixed point; hyperbolic ones slide along the geodesic joining their fixed points | computed | runChecks: g′(z₀) = 1/(cz₀ + d)² = e^{2iw}, rotation 2 arccos(t/2) (120.000° at t = 1, 151.045° at 0.5, 36.390° at 1.9); hyperbolic displacement d(z, gz) over a 200 × 148 grid never below its value on the axis \|z\| = 1/w, which equals 2 arcosh(t/2) (1.244725 at t = 2.4, 2.317621 at 3.5) | |
| Fig 4: the flow is exp(sX), X = [[0, 1], [−c, 0]], with c chosen so the time-1 map g has trace t | computed | X² = −cI gives exp(sX) = cos(sw)I + sin(sw)/w X (c = w²), I + sX (c = 0), cosh(sw)I + sinh(sw)/w X (c = −w²); runChecks det g = 1 and tr g = t to 1e-12 at six traces | |
| Fig 4 caption: as tr g rises to 2 the fixed point climbs to ∞; above 2 two fixed points come in along the real axis | computed | fixed points i/w (elliptic, w = arccos(t/2) → 0) and ±1/w (hyperbolic, w = arcosh(t/2)); page: 0.637i at t = 0, 9.996i at 1.99, ±10.004 at 2.01, ±0.838 at 3.6 | |
| Fig 4 readout: parabolic d(p, p + 1) = 2 arsinh(1/(2 Im p)) | computed | runChecks at Im p = 5 to 1e-12; follows from the arcosh formula with \|τ₁ − τ₂\| = 1 | |
| Fig 4 default: g = [[0.50, 0.83], [−0.91, 0.50]], rotation 120.0° about 0.955i | computed | page readout; w = π/3, 1/w = 0.9549 | |
| Fig 4 cloud | simulated | 70 points from `FigKit.seeded(20261021)`, uniform in x and in log height | positions are exact images under exp(sX); the animation runs only in view and not under reduced motion |
| Closing paragraph: modular-form transformation law; images of F tile ℍ; Parts 2 to 5 | derived | unchanged in substance (earlier audit rows) | shortened; points at Figure 5 |

## Ideas tried and dropped

- Animating the triangle's columns: the slider over column counts (4 to 512) shows the convergence
  without motion.
- Plain midpoint columns in x: with an ideal vertex the column integrand blows up like 1/√(x − x₀),
  and 256 even columns still miss an ideal triangle's π by 0.14 (vertices −1, 0, 1.5). The cosine spacing gets 6.4e-6 at 512
  and makes the dense columns near the vertices visible, so it was kept.
- Canonical forms for Fig 4 (rotation about i, τ ↦ τ + 1, τ ↦ e^ℓ τ): the fixed points jump between
  kinds. The single family X = [[0, 1], [−c, 0]] makes the parabolic case the limit of both others.
- A separate figure for curve lengths: folded into Figure 2, which already had the two endpoints.
