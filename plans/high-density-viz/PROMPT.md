# High-Density Visualization

A six-part series exploring how to visualize high-dimensional objects past the 4D pixel wall measured in Ian Johnson's "How much fits in a square of screen?" (https://enjalot.github.io/moonshine/dimension-density/), for readers comfortable with basic linear algebra and geometry.

Every figure computes its geometry, pixel survival counts, dual intersections, symmetry planes, and quality metrics at runtime in the browser, using five pure-JS libraries (`hd-math.js`, `hyperbolic-pc.js`, `poly4d.js`, `highdim.js`, `metrics.js`) backed by unit checks in `tests/high-density-viz.html`, plus the site-wide rotation control `../lib/rotor.js` (checks in `tests/rotor.html`) for article 6. Each article includes primary references in its footer.

## Semantic Color Vocabulary

- `--c-budget` (`#c2410c` / `#fb923c`): visible marks, pixel budget, target interior ball, near-boundary warnings
- `--c-hidden` (`#64748b` / `#94a3b8`): occluded, peripheral, or background lattice elements
- `--c-geom` (`#3730a3` / `#818cf8`): geometric structure (geodesics, stereographic arcs, Coxeter eigenplanes)
- `--c-dual` (`#0f766e` / `#2dd4bf`): dual/complementary representations (Inselberg duals, internal space W_k, Hopf S^2, Fiedler matrix)
- `--c-density` (`#b45309` / `#fbbf24`): aggregated fields, envelopes, multiplicity discs, stretched distortion chords

## Articles

### 1. The Pixel Wall: Why 4D Breaks Naive Projection
Compare 3D ($n^3$) and 4D ($n^4$) lattices side-by-side under a CPU painter-buffer pixel counter scaled to the 16-pixel (4 by 4) survival threshold inside a 320 by 320 reference square. Show how sparsity, hollow shells, and separated clusters reopen sightlines, and chart diminishing returns in step distance ($10\times, 3.2\times, 2\times, 1.6\times$) against rising rotation planes ($\binom{d}{2}$) across $d = 1 \dots 8$.

### 2. Geometry of Density: Non-Euclidean Axes, Envelopes, and Fields
Move to parallel coordinates inside the Poincare disk: drag to Mobius-pan axes into center focus+context while verifying via the Beltrami-Klein correspondence that exact hyperbolic geodesics preserve Inselberg point-line concurrency whereas Bezier curves break it. Scale row counts from 80 to 2,400 across fixed alpha, power-law opacity, hull plus IQR bands, and Heinrich-Weiskopf closed-form bivariate Gaussian continuous fields alongside a vertical midpoint density-vs-saturation profile. Close with 16 dimensions wrapped cyclically around great-circle meridians on a rotatable 3D sphere.

### 3. Opening the Fourth Dimension: Stereographic Arcs, Hopf Rings, and Factorized Rotations
Compare orthographic, stereographic great-circle arcs, and Schlegel central projections on the tesseract, 24-cell, and 600-cell alongside both exact 3D vertex collapse counts and 2D screen collision/crossing counts. Factorize Spin(4) = SU(2)_L x SU(2)_R into two 3D trackballs driving four vertex orbit trails and a live KaTeX eigenplane-angle readout. Thin 4D density either by sweeping a moving 3D hyperplane $w \in [-0.7071, +0.7071]$ across the 24-cell (octahedron at $\pm 1/\sqrt{2}$, cuboctahedron at $0$, 24-vertex intermediate slices) or by toggling the 12 disjoint 10-vertex decagonal Hopf rings of the 600-cell from their 12 icosahedral base points on $S^2$.

### 4. Navigating 8D to 24D: Eigenplanes, Constrained Subspaces, and Dual Windows
Show why PCA ties across all planes on $E_8$ ($S = 60 I_8$), then tour along Stiefel geodesics from a random 8D plane through both $E_8$ Coxeter eigenplanes ($m=1, 7$) and $E_7, E_6, A_4$ Petrie planes, merging overlapping shadows into multiplicity-area discs. In 24D, construct a negation-symmetric sample of 2,664 norm-4 Leech vectors from the extended binary Golay code $G_{24}$ (all 1,104 shape $4^2$ plus 1,560 shape $2^8$, omitting $(-3,1^{23})$), lock one screen axis near a reference vector with small tilt $\varepsilon$ to stratify points into discrete inner-product columns while dragging only the 23D complement, and inspect picked vectors on a 4 by 6 Curtis MOG grid. Close with linked 5D pentagrid physical tilings and exact layer-$k$ convex-hull acceptance windows $W_k$ ($k \in \{1..4\}$) showing vertices approaching $\partial W_k$ before phason flips.

### 5. Linked Views, Distortion Forensics, and Measuring What Survived
Link a rotatable 4D orthogonal projection of the 24-cell to 4-axis parallel coordinates supporting gap-drag Givens rotations in $\mathbb{R}^4$, vertical axis hyper-slab brushing, and angular strum brushing. On a 12D benchmark where PCA mixes all four clusters near chance (~26% purity), morph smoothly between PCA and a randomly initialized unsupervised local k-NN layout while overlaying true 12D neighbor chords and a live Shepard diagram with Kruskal Stress-1, Recall@10, and label purity. Close with a compact 4-column quality selector (7 projections) beside a side-by-side shadow preview and the 24-cell inner-product matrix under coordinate, Reverse Cuthill-McKee, and Fiedler spectral orderings.

### 6. One Control for Every Dimension: Grab, Glide, and the Plane Grid
Replace per-figure rotation schemes with one control on an orthonormal view basis $Q$ (screen x, screen y, depth, hidden rows), open with the table of $\binom{d}{2}$ planes (3, 6, 28, 66, 276 for $d = 3, 4, 8, 12, 24$). Grab: each axis is a biplot handle at its shadow $p_k$; dragging the tip to $t$ applies the smallest rotation, the one in span(screen, $r_k$) taking $(t, \sqrt{1-|t|^2})$ to $(p_k, |r_k|)$ (Cook and Buja's manual control), with hidden axes parked evenly on an inner ring and the depth row set to the last axis touched so a background drag tumbles toward it. Figure 1 is the tesseract from the $x_1 x_2$ plane with a live KaTeX line for $p_k$, $|r_k|$ and the angle turned since the grab. Glide: animate along the Grassmann geodesic from a signed $2 \times 2$ SVD of frame dot products (principal angles both halve at the midpoint), plus the in-screen spin that lands the target orientation; the tour chains these to random planes. Figure 2 is the 240 $E_8$ roots and 6,720 edges from a random plane, gliding to the $E_8$ Coxeter and $E_7$, $E_6$, $A_4$ Petrie planes, with a live readout of the principal angles to the nearest of them. Plane grid: lower triangle of $d \times d$ cells filled by $|p_i \times p_j|$ and outlined by $|\Omega_{ij}|$ of the current motion; drag a cell for a Givens turn, tap to glide there; the diagonal holds the axes filled by $|p_k|^2$ (shares sum to 2), tap to bring in or send away. Figure 3 is the article 05 12D benchmark opening on PCA ($x_4, x_5$ noise, about 26% 10-NN cluster score) and reaching 100% when $x_4, x_5$ are sent away or the $x_1 x_2$ cell is tapped. Close with where it falls short (crowded dock past about 16 axes, 8 px cells at $d = 24$, a blind tour, no place for the 4D isoclinic factorization of article 03).

## Traps to Avoid

- Do not interpolate axis values *after* Mobius-panning endpoints in Klein coordinates: evaluate on the canonical axis first and apply `mobiusTranslate` afterward.
- Project 600-cell Hopf rings onto $S^2$ along the generator's own imaginary axis $u = (1/2, 1/(2\varphi), 0)/\|u\|$, not $i$, so each coset collapses to a single point and the 12 bases form an icosahedron.
- Never hardcode pentagrid acceptance polygons: derive $W_k$ directly from $\sum_{j \in S} e_j^*$ ($|S|=k$) and keep each integer layer $k = \sum n_j$ separate.
- Keep `../lib/motion.js` first in `<head>`, keep every figure <= 800 px tall at 390 px width, and avoid em dashes everywhere.
- `rotor.js`: inside the animation tick, `noteMotion` must not schedule a second frame (guard `wake()` while ticking) or pending ticks double every frame and the page hangs a few seconds into the first glide.
- `rotor.js`: report a pull's angle from where the axis was when grabbed, not the last pointer step, and keep the view box square with `max-width` (a `max-height` cap on an `aspect-ratio` box stretches the canvas).
- Article 6 prose: pulling one axis does move the other visible axes (the screen tilts); only directions outside span(screen, $r_k$) are untouched.
- `rotor.js` usability (from a cold review): keep a one-line gesture hint visible above every view (it swaps to the key legend on keyboard focus), word the readout as 'Most visible axes' and 'closest preset ... (N° off)', label the hovered grid cell, let Shift-drag tumble toward the fourth view row, and at phone width with d > 6 replace the grid with 40 px axis chips (tap to show or hide an axis) under a 250 px view, since 12 grid cells cannot reach a tappable size; smaller grids keep a short key beside them on phones. Every figure stays under 800 px at 390 px.
