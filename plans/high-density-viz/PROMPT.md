# High-Density Visualization

A five-part series exploring how to visualize high-dimensional objects past the 4D pixel wall measured in Ian Johnson's "How much fits in a square of screen?" (https://enjalot.github.io/moonshine/dimension-density/), for readers comfortable with basic linear algebra and geometry.

Every figure computes its geometry, pixel survival counts, dual intersections, symmetry planes, and quality metrics at runtime in the browser, using five pure-JS libraries (`hd-math.js`, `hyperbolic-pc.js`, `poly4d.js`, `highdim.js`, `metrics.js`) backed by unit checks in `tests/high-density-viz.html`. Each article includes primary references in its footer.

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

## Traps to Avoid

- Do not interpolate axis values *after* Mobius-panning endpoints in Klein coordinates: evaluate on the canonical axis first and apply `mobiusTranslate` afterward.
- Project 600-cell Hopf rings onto $S^2$ along the generator's own imaginary axis $u = (1/2, 1/(2\varphi), 0)/\|u\|$, not $i$, so each coset collapses to a single point and the 12 bases form an icosahedron.
- Never hardcode pentagrid acceptance polygons: derive $W_k$ directly from $\sum_{j \in S} e_j^*$ ($|S|=k$) and keep each integer layer $k = \sum n_j$ separate.
- Keep `../lib/motion.js` first in `<head>`, keep every figure <= 800 px tall at 390 px width, and avoid em dashes everywhere.
