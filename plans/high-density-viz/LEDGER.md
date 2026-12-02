# Claims Ledger: high-density-viz

Every checkable mathematical, empirical, and prose claim in `docs/high-density-viz/`. Verdicts: derived (worked out algebraically), computed (evaluated at runtime by library checks or headless runs of the pages), sourced (read in a named primary source).

| page | claim | kind | how we know |
|---|---|---|---|
| lib | 8D Givens rotations preserve $M^T M = I_8$ | derived, computed | `HDMath.runChecks`: `max |M^T M - I| = 0.00e+0` |
| lib | $10^6$ cells: $d=3$ gives side 100, 26 neighbors, 3 planes; $d=4$ gives side 31.62, 80 neighbors, 6 planes | derived, computed | `HDMath.scalingRow(3)` and `scalingRow(4)` in `HDMath.runChecks` |
| lib | Face-on $5^3$ lattice yields 25 / 125 visible cells under 16 px reference rule | computed | `HDMath.measureVisibilityGrid` in `HDMath.runChecks` |
| lib | Klein to Poincare round-trip and Mobius hyperbolic distance isometry | derived, computed | `HyperPC.runChecks`: round-trip `1.24e-16`, `|d1 - d2| = 0.00e+0` |
| lib | Mobius-panned parallel coordinates preserve Inselberg concurrency when evaluated on canonical Klein axes before `mobiusTranslate` | derived, computed | `HyperPC.runChecks`: `dual spread = 4.58e-16` |
| lib | Heinrich-Weiskopf continuous Gaussian density integrates to 1 along $y$ | derived, computed | `HyperPC.runChecks`: `integral = 1.000000` |
| lib | Tesseract 16v/32e, 24-cell 24v/96e, 600-cell 120v/720e | derived, computed | `Poly4D.runChecks` |
| lib | $\mathrm{Spin}(4)$ action $v \mapsto q_L v \bar{q}_R$ preserves $S^3$ norm; $q_L = q_R$ yields $\theta_2 = 0$ | derived, computed | `Poly4D.runChecks`: `|v| = 1.000000`, `theta2 = 0.0e+0` |
| lib | 600-cell $C_{10}$ right-cosets form 12 disjoint decagonal rings covering all 120 vertices; projecting along generator axis maps each ring to one $S^2$ point and the 12 bases form a regular icosahedron | derived, computed | `Poly4D.runChecks`: max within-ring spread `2.6e-16`, pairwise dots in `{-1, +-1/sqrt(5)}` |
| lib | 24-cell hyperplane slice: $w=0$ gives 12v/24e cuboctahedron; $w=1/\sqrt{2}$ gives 6v/12e octahedron; $w=0.35$ gives 24v intermediate solid | derived, computed | `Poly4D.runChecks` (`slicePolytope4D`) |
| lib | $E_8$ has 240 roots, 6,720 unit-inner-product edges, isotropic second moment $S = 60 I_8$, and $c^{30} = I_8$ with orthogonal $m=1, 7$ eigenplanes | derived, computed | `HighDim.runChecks`: `max |S - 60I| = 0.0e+0`, `c^30 err = 0.0e+0`, `plane dot = 1.4e-15` |
| lib | Extended binary Golay code $G_{24}$ has 4,096 codewords and 759 weight-8 octads | derived, computed | `HighDim.runChecks` |
| lib | Symmetric Leech sample (2,664 vectors: 1,104 shape $4^2$ + 1,560 shape $2^8$) has norm^2 = 4, exact unrounded integer inner products in `{0, +-1, +-2, +-4}`, and exact `+-k` symmetry (`+-1: 378`, `+-2: 158`) | derived, computed | `HighDim.runChecks` |
| lib | 5D pentagrid layers $k = 1..4$ lie inside exact computed windows $W_k$; vertices flagged `nearBoundary` (`< 0.14`) have mean boundary distance `0.043` vs `0.481` interior | derived, computed | `HighDim.runChecks` |
| lib | 12D benchmark: PCA mixes all 4 clusters near chance (`recall = 0.315`, `purity = 0.263`); randomly initialized local k-NN achieves `recall = 0.678`, `purity = 0.946` | computed | `HDMetrics.runChecks` |
| lib | Fiedler spectral ordering reduces edge span on shuffled ring-block graph (`200` to `38`) | computed | `HDMetrics.runChecks` |
| 01 | Johnson's Dimension Density: 16 px (4x4) threshold on 320x320 square; 3D still three-quarter view peaks at 4,111 vs 10,791 flat-packed dots (~1/3); one tumble reaches 16,960 | sourced | Ian Johnson, *How much fits in a square of screen?*, `https://enjalot.github.io/moonshine/dimension-density/` |
| 01 | Fig 1 default (n=6, fill=0.60, 4D tilt 22 deg): 3D shows 192/216 cells (89%, ball 8/8); 4D shows 349/1,296 cells (27%, ball 0/16) | computed | Headless run of `01-the-pixel-wall.html` |
| 01 | Fig 2 default (35% occupancy, random, 4D): 161/222 filled cells survive (73%) | computed | Headless run of `01-the-pixel-wall.html` |
| 01 | Million-cell side cuts: $10^6 \to 10^3$ (1,000x), $10^3 \to 100$ (10x), $100 \to 31.6$ (~3.2x), while rotation planes double 3 -> 6 and neighbors jump 26 -> 80 | derived, computed | `HDMath.scalingRow(1..4, 1e6)` |
| 02 | 3D room folding walls into focus+context is in Johnson's Dimension Density essay | sourced | Johnson, *Dimension Density* ("Opening the shell") |
| 02 | Beltrami-Klein correspondence maps hyperbolic geodesics to straight chords, preserving concurrency under Mobius pan | derived, computed | `HyperPC.geodesicIntersect` & Fig 1 live spread (`0.0e+0` geodesic vs `> 0.05` Bezier) |
| 02 | Continuous Gaussian interpolant $Z(u) = (1-u)X + uY$ has variance $(1-u)^2\sigma_X^2 + u^2\sigma_Y^2 + 2u(1-u)\rho\sigma_X\sigma_Y$ | derived, sourced | Heinrich and Weiskopf, IEEE TVCG 15(6), 2009 |
| 03 | Orthographic 24-cell collapses opposite vertices in 3D (6 3D collisions); stereographic (default poleT=0.25) and Schlegel from a vertex/cell pole have 0 3D collisions while 2D crossings depend on 3D view | computed | `Poly4D.collisions3D` and Fig 1 live readout |
| 03 | Fig 2 default (left isoclinic): eigenplane angles equal 31.5 deg and 31.5 deg | computed | Headless run of `03-conformal-and-fibered-4d.html` |
| 03 | $\mathrm{Spin}(4) \cong SU(2)_L \times SU(2)_R$ via $v \mapsto q_L v \bar{q}_R$; $q_L = q_R$ gives $\theta_2 = 0$; $q_R = 1$ gives $\theta_1 = \theta_2$ | derived, sourced | Hanson (1994), verified by `Poly4D.spin4PlaneAngles` |
| 03 | Fig 3 default (`w = 0.000`): 24-cell slice is cuboctahedron (12v, 24e); extremes `w = +-0.707` give octahedron (6v, 12e); `w = 0.35` gives 24v intermediate polyhedron | computed | `Poly4D.slicePolytope4D` & Fig 3 live readout |
| 04 | $E_8$ second moment is $60 I_8$; Coxeter tour sweeps from 240 distinct shadow points in $E_8$ ($m=1$) down to stacked Petrie shadows in $E_7, E_6, A_4$ | derived, computed | `HighDim.secondMoment` & Fig 1 live readout |
| 04 | 24D Leech shell has 196,560 minimal vectors across 3 shapes ($4^2$, $2^8$, $(-3, 1^{23})$); Fig 2 shows 2,664 symmetric vectors omitting $(-3, 1^{23})$ | sourced, computed | Conway and Sloane (1999); `HighDim.leechStratifiedSample` |
| 04 | Layer $k = \sum n_j \in \{1, 2, 3, 4\}$ vertices project inside exact pentagonal windows $W_k$ | derived, sourced | de Bruijn (1981); `HighDim.pentagridSample` |
| 04 | Fig 3 default (phason 0.12, layer k=2): 24 / 93 vertices within 0.14 of window edge dW_2; 154 incident rhombs highlighted | computed | Headless run of `04-symmetry-and-subspaces.html` |
| 05 | 12D benchmark: PCA mixes all 4 clusters (26.3% purity); random-init local k-NN separates them (94.6% purity, 67.8% 10-NN recall, Stress-1 0.519) | computed | `HDMetrics.benchmark12D` & Fig 2 live readout |
| 05 | Colliding pairs defined as distinct pairs within 2.5% of shadow span (can exceed point count when multiple points stack, e.g. 24 pairs on 16-vertex ortho tesseract; Coxeter E8 gives 30 colliding pairs, entropy 0.90, Stress-1 0.405, Recall@10 5%) | derived, computed | `HDMetrics.vertexCollisions` & Fig 3 live readout |
| lib | `rotor.js` signed 2x2 SVD reconstructs $M$; Givens, manual pulls (60 random) and geodesics keep $Q$ orthonormal | derived, computed | `Rotor.math.runChecks` in `tests/rotor.html`: SVD err 5e-16, pull miss 1.5e-14 |
| lib | A manual pull puts the axis shadow exactly on the target; a fully hidden axis comes out and a fully visible one hides | derived, computed | `Rotor.math.runChecks` |
| lib | The Grassmann geodesic starts on the current plane, ends on the target frame (orientation included), and halves both principal angles at $t = 1/2$ | derived, computed | `Rotor.math.runChecks`: end err 2e-15, midpoint err 6e-17 |
| 06 | $\binom{d}{2} = 3, 6, 28, 66, 276$ for $d = 3, 4, 8, 12, 24$ | derived | arithmetic |
| 06 | Tesseract: 16 vertices, 32 edges; $E_8$: 240 roots, 6,720 inner-product-1 edges | computed | `Poly4D.tesseract()`, `HighDim.e8Edges(HighDim.e8Roots())` in node |
| 06 | Pulling $x_4$ from the $x_1 x_2$ plane leaves $x_3$'s shadow at exactly $(0, 0)$ | derived, computed | $e_3 \perp$ span$(e_1, e_2, e_4)$; `pullAxis` in node |
| 06 | Visible shares $\sum_k |p_k|^2 = |s_x|^2 + |s_y|^2 = 2$ | derived | orthonormal screen rows |
| 06 | $E_8$ Coxeter plane from `coxeterEigenplane` puts the 240 roots on 8 radii of 30 | computed | node: radii 0.238 ... 1.140, 30 each |
| 06 | 12D benchmark: PCA shows $x_4$ 100%, $x_5$ 97%, 10-NN cluster score 26%; after sending $x_4, x_5$ away, and on $x_1 x_2$, score 100% | computed | headless drive of Figure 3 at 1280 px |
| 06 | At the default 200 px grid width, $d = 24$ cells are about 8 px | derived | $(200 - 4)/24 = 8.2$ |
