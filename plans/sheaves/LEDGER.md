# Claims ledger: Sheaves series

Every checkable claim in the prose and captions. Verdicts: derived (working in
the page or here), computed (a figure or `sheaf-math.js` check computes it),
sourced (read in the named primary source this session).

| page | claim | kind | how we know |
|---|---|---|---|
| lib | Constant sheaf R on a graph has L equal to the graph Laplacian D - A | computed | `Sheaf.runChecks`: path of 4, entries and spectrum 2 - 2cos(pi k/4) |
| lib | x^T L x = sum over edges of the squared discrepancy | derived, computed | L = delta^T delta so x^T L x = |delta x|^2; check on a random rotation sheaf |
| lib | Heat flow exp(-tL) x0 tends to the orthogonal projection of x0 onto ker L; energy never increases | derived, computed | L symmetric PSD: components along eigenvectors decay as e^{-lambda t}; checks at t = 400 and monotone energy on a grid of t |
| lib | Rotation sheaf on the n-cycle with holonomy theta has spectrum 2 - 2cos((2 pi k +/- theta)/n), k = 0..n-1 | derived, computed | R^2 with rot(theta) is e^{i theta} plus e^{-i theta} on C; each gives the magnetic cycle's spectrum. Checked against Jacobi for (5, 0), (5, 1.1), (6, pi), (7, 2.5) |
| lib | Holonomy 0 spread over several edges gives dim H^0 = 2 | computed | check with six edge angles summing to 0 |
| lib | Signed triangle: one negative edge gives H^0 = 0, two give H^0 = R | computed | checks |
| exp | (random graph, not the page config) Spectral synchronization recovers angles exactly without noise, degrades gradually with Gaussian-ish noise, and fails once outliers dominate | computed | node run, n = 40, p = 0.25, seed 3: error 0.0 deg (clean), 3.0 (sigma 0.2), 7.4 (sigma 0.5), 10.9 (30% outliers), 36.3 (60%), 76.7 (85%) |
| 04 | ker L = H^0; heat flow x' = -Lx converges to the orthogonal projection onto H^0 | derived, sourced | Hansen and Ghrist, J. Appl. Comput. Topol. 3(4):315-358 (2019), arXiv:1808.01513, Thm 3.1 and Prop 8.1 (written x' = -Delta x) |
| 04 | The connection Laplacian (Singer and Wu) is the sheaf Laplacian of an O(n) bundle | sourced | Hansen and Ghrist 2019 say so directly; Singer and Wu, Comm. Pure Appl. Math. 65(8):1067-1144 (2012), arXiv:1102.0075 |
| 04 | Signed graph has a nonzero section iff every cycle has an even number of negative edges (Harary) | derived, computed; citation confirmed | BFS sign propagation: a conflict closes a cycle with sign product -1, and the page's finder names it. Harary, Michigan Math. J. 2(2):143-146 (1953). OPEN: theorem wording not read in the primary PDF (Project Euclid blocks scripts) |
| 04 | Fig 1 default: balanced, flow splits {A, C, F, H} from {B, D, E, G}; flipping edge AB makes cycle B-A-C odd, lambda_min 0.276 | computed | headless run of the page |
| 04 | lambda_min = 2 - 2cos(theta/n) ~ theta^2/n^2; doubling n quarters it | derived, computed | Taylor expansion; Fig 3 readout at 90 deg: 0.06815 (n = 6) vs 0.01711 (n = 12), ratio 3.98 |
| 04 | Singer's spectral method uses the top eigenvector of H_ij = e^{i delta_ij}; on a regular graph L = dI - H has the same eigenvectors | sourced, derived | Singer, Appl. Comput. Harmon. Anal. 30(1):20-36 (2011), arXiv:0905.3174. Real 2x2 rotation blocks are the realification of e^{i delta} |
| 04 | On the complete graph Singer recovers n = 400 angles with 90% outliers | sourced | Singer 2011, numerical example; threshold p > 1/sqrt(n) for nontrivial correlation |
| 04 | Fig 4: each object has about nine neighbours | computed | 182 edges on 40 vertices, mean degree 9.1 |
| 04 | Fig 4 default (noise 10 deg, 20% corrupted, seed 11): most errors under 20 deg, none reach 45 | computed | headless run: bins 21 / 14 / 4 / 1 over 0-40 deg, median 9.5, worst 39.0 |
| 04 | Fig 4: at 60% corrupted the estimate is near random; noise alone at 90 deg also degrades it | computed | headless run: median 67.5 deg and 61.7 deg |
| lib | dim H^0 = dim C^0 - rank delta, dim H^1 = dim C^1 - rank delta; so h0 - h1 = dim C^0 - dim C^1 for any maps | derived, computed | rank-nullity; `Sheaf.runChecks` on 20 random sheaves with stalk dims 0-2 and integer maps |
| lib | Constant sheaf on the hexagon: H^0 = H^1 = R. One -1 edge: H^0 = H^1 = 0. Constant sheaf on the hexagon with a chord: H^1 = R^2 | computed | checks |
| lib | Signed tree has H^0 = R, H^1 = 0; a single edge with stalk R between zero vertex stalks has H^1 = R | derived, computed | root the tree and solve outward, which needs the far endpoint's map surjective; counterexample check |
| lib | Twisted hexagon with any one edge removed has dim H^0 = 1 | computed | check over all six cuts |
| lib | Least-squares residual b - delta x lies in ker delta^T; on the constant hexagon it equals the mean of b on every edge; on a signed tree it is zero | derived, computed | normal equations; checks |
| lib | Cech complex of the five hexagon covers agrees with the cellular complex for the constant and twisted sheaves, except the one-piece cover of the constant sheaf (Cech 1, 0 vs cellular 1, 1); d1 d0 = 0 on the wide cover | computed | checks. Sections over each open set computed as a kernel; restrictions as coordinate projections in orthonormal bases |
| 01 | Reversing an edge negates its block row of delta and leaves ker delta unchanged | derived | (delta x)_e changes sign |
| 01 | A cellular sheaf is a functor from the cell poset; with the Alexandrov topology (up-closed sets open, basis the open stars) it is an honest sheaf; definition credited to Shepard 1985 | sourced | Curry thesis arXiv:1303.3255, Def. 4.1.6, Def. 4.2.2, Cor. 4.2.13 and Intro p. xiv (see SOURCES.md item 7) |
| 01 | Fig 1 presets: constant R gives H^0 = 1 (and C^1 leftover 1); constant R^2 gives 2; projections onto one coordinate give 4 with H^1 = 0; one quarter turn on the triangle gives 0 | computed | headless run of the page |
| 01 | The pendant edge CD constrains C only when D's map onto the edge is not surjective | derived | surjective map lets D match any value; zero or R to R^2 inclusion does not |
| 01 | Twisted hexagon: every proper arc is isomorphic to the constant sheaf; the loop has no nonzero section; the gap lands on the closing edge | derived, computed | vertex-by-vertex rescaling on a path; x_0 = h x_0; Fig 2 readout moves the gap with the start vertex |
| 01 | For sheaves of lines with invertible scalar maps on a cycle, holonomy is a complete isomorphism invariant | derived | rescaling g_v at a vertex multiplies one incident scalar by g_v and divides the other; product telescopes; equal holonomies let you rescale around the path to match |
| 01 | Fig 2: holonomy -1 then flip E keeps -1; changing AB to -1 gives +1 and H^0 = 1; to 2 gives -2 | computed | headless run of the page |
| 02 | H^1 = C^1 / im delta is isomorphic to ker delta^T, the least-squares residual | derived; sourced for the Hodge form | orthogonal decomposition; Hansen and Ghrist 2019 Thm 3.1 (ker Delta^k = H^k) |
| 02 | Cellular sheaves are sheaves for the Alexandrov topology, so Cech covers by open stars make sense | sourced | Curry Cor. 4.2.13 |
| 02 | Two-arc cover overlaps in two components with F(U12) = R^2; wide cover has triple overlap {BC, DE, FA} with F = R^3; four-arc cover is R^4 -> R^6 -> R^2 | computed | Fig 2 readout, headless run |
| 02 | Cech agrees with sheaf cohomology when pieces and intersections are acyclic ("usually credited to Leray") | background; sourced (session 6) | standard theorem. RESOLVED 2026-09-28 session 6: Leray 1950 Thm 49.2 (closed covers), 1946 CRAS announcement, 1945 Thm 12 constant coefficients; see the 07 rows and SOURCES item 8 addendum |
| lib | With edge values free, the radius-minimising edge value is the midpoint and the consistency radius is max_e |(delta x)_e| / 2 | derived, computed | max of two distances to fixed points is smallest at their midpoint; `runChecks` on 20 random sheaves with 30 perturbed edge assignments each. Robinson 2020 Example 4 (circumcentre, constant sheaf) and Remark 3 (radius vs diameter) |
| lib | Every global section has consistency radius 0 | derived, computed | every restriction holds exactly; check on the H^0 basis of the random sheaves |
| lib | D(a, s) >= c(a) / (1 + K) for every global section s (Robinson Prop. 23) | sourced, computed | Robinson 2017 arXiv v3 Prop. 23 (proof read: two triangle inequalities); 2020 Prop. 1 restates it. Check on the random sheaves with random edge values, for the fused section and each basis section |
| lib | Least-squares fusion on the constant sheaf of a connected graph is the mean at every vertex; harmonic extension to one withheld vertex is its neighbours' mean | derived, computed | H^0 = constants; L row of a free vertex is deg x - sum of neighbours; checks |
| lib | Position sheaf (R^2 world, R^2 camera turned 35 deg, two lines of position at 0 and 120 deg): H^0 = R^2, H^1 = R^2, K = 1; fusion equals the normal equations (2I + u_P u_P^T + u_Q u_Q^T) p = r + c + c_P u_P + c_Q u_Q | derived, computed | dim C^0 = C^1 = 6, rank 4; checks |
| lib | In the sup distance a nearest global section need not be unique: readings 0, 2 of x and 5 of y give D = 1 for every section (1, 1, w), w in [4, 6]; least squares gives (1, 1, 5) | derived, computed | max(|t|, |t-2|) >= 1; grid search finds no D below 1. NOTE: Robinson 2017 Prop. 25 asserts Problem 19 has a unique solution for sheaves of Banach spaces; with the max norm this example contradicts it. The page states the example and does not repeat Prop. 25 |
| 03 | Consistency radius: Robinson 2017 Def. 20 (min epsilon over nested open sets) and 2020 Def. 7 (sup over pairs U in V) | sourced | both definitions read in the arXiv text this session (1603.01446v3, 1805.08927v6) |
| 03 | On a graph with the Alexandrov topology the nested pairs of open stars are the incidences; an assignment on stars can have a larger radius under the full definition | derived; sourced for the caveat | star(v) carries F(v), an edge is open alone, star(e) in star(v) iff v <| e. Robinson 2020 Sec. 9 and Example 2 say the star-supported radius can be strictly larger |
| 03 | Missing readings: Robinson's radius of a partial assignment is the infimum over extensions (2020 Def. 16); the page fills gaps by harmonic extension, so its radius is an upper bound | sourced, derived | Def. 16 read; any particular extension bounds the infimum |
| 03 | Nearest global section as the sup-distance problem (Robinson 2017 Problem 19) | sourced | read |
| 03 | Least-squares fusion is the same orthogonal projection onto H^0 that heat flow converges to | derived | 04 ledger row; fuse and projectKernel both project onto ker L |
| 03 | Fig 1 default radius 0.14 (R-C 0.10, R-P 0.05, C-P 0.14, R-Q 0.05, C-Q 0.04); camera knock gives R-C 0.28, C-P 0.29, C-Q 0.20 with R-P, R-Q 0.05; P knock gives R-P 0.22, C-P 0.31 with R-C 0.10; red = threshold >= radius / 2 | computed | headless run of the page (pw-fix03.mjs); fix pass 2026-09-29: .08, knock values for the old +-1 window) |
| 03 | Intel Berkeley lab: 54 motes, Feb 28 to Apr 5 2004, humidity, temperature, light, voltage about every 31 s; data public with an acknowledgement request | sourced | db.csail.mit.edu/labdata/labdata.html read this session |
| 03 | Window 7-9 March 2004 (Sun-Tue): motes 5, 15, 28 absent; 51 motes, 126 of 7344 half-hour medians missing; Delaunay edges <= 8 m give 106 edges, connected, mote 16 has one neighbour (17), mote 18 has three (14, 17, 19) | computed | scripts/sheaves-intel-lab.mjs and node checks on its output |
| 03 | Sunday night radius near 0.7 C (0.68 at 03:00, 0.70 at 06:00); Monday 09:00 radius 4.30 on edge 19-21 with 21 edges >= 1 C, 26 at noon | computed | headless run, default epsilon 1 |
| 03 | Mote 18 is silent Tue 01:30 to 05:00 (8 bins, with 7 or 8 other motes); reads 122.05 at 05:30, 122.13 at 06:00, 122.15 from 06:30 to the window's end; the all-motes radius drops to 0.54 to 0.68 C during the silence because the gap is filled | computed | node check of data/intel-lab.js with the page's fill; fix pass 2026-09-29 |
| 03 | With mote 18 stuck, the mean (nearest section of the constant sheaf) moves by about 2 C: (122.15 - 23.0) / 51 = 1.94 | computed | Tue 21:00 readout |
| 03 | RETIRED 2026-09-29 (sentence cut in the 03 enrichment): Sun 03:00, +3 C to one mote: whole star lit (epsilon 1) for 45 of 51 motes, +2 C only 5 of 51; Mon noon +3 C: 21 of 51, 26 edges already lit | computed | node sweep over all motes with the page's fill and consistency functions |
| 03 | For readings on vertices, delta x lies in im delta, so carries no H^1 class; constant sheaf on the lab graph has dim H^1 = 106 - 51 + 1 = 56 | derived | connected graph, Euler characteristic |
| lib | Stubborn flow (Thm 5.1): fixed vertices hold, the limit is harmonic off them, equals the harmonic extension when H^0(G, U) = 0, and a component with no stubborn vertex converges to its own mean | derived, computed | closed form y_inf = P_ker y0 - L_YY^+ L_YU u (paper's proof, im L_YU in im L_YY); `runChecks` on random sheaves with stalks 1-2 |
| lib | H^0(G, {v}; R) = 0 for the constant sheaf on a connected graph (Example 6.3) | computed | check on the hexagon |
| lib | Map flow (8.1) converges to the Frobenius-nearest sheaf with x a section, delta_e (I - x_e x_e^T / |x_e|^2); Example 8.2 gives (-3/17, 12/17) | derived, sourced, computed | Hansen and Ghrist 2021 Thm 8.1 and its proof (per-edge linear flow, projection onto ker); RK4 integration matches the closed form to 1e-14; 20 random competitors are all farther |
| lib | Joint flow (9.1) conserves each vertex's diagonal block of alpha delta^T delta - beta x x^T; |delta|_F, |x|, |delta x| and the Rayleigh quotient never increase | sourced, computed | proof of Thm 9.3 (d/dt diag M = 0) and Thm 9.4; random sheaf, max drift 5e-12 |
| lib | The joint flow can approach its limit slowly: on the check's random sheaf the energy goes 6.53 -> 6.7e-4 (t = 20) -> 1.5e-4 (t = 40), roughly 1/t^2, with |x| near 2.08 | computed | the paper claims convergence (LaSalle, gradient flow) and gives no rate |
| lib | One edge, scalar stalks: an agent with alpha F^2 < beta x^2 never changes the sign of their opinion; one with alpha F^2 > beta x^2 never changes the sign of their map | derived, computed | conserved alpha F_v^2 - beta x_v^2 cannot pass through 0 in the forbidden coordinate; 40 random starts (68 firm, 12 flexible agents) |
| lib | Example 9.5 (alpha = beta = 1, x = (-4, 1), F = (1, 1)): ends at x = (-3.876, 0.746), F = (-0.144, 0.746), both saying 0.557; u's opinion stays below -sqrt(15) | derived, computed | invariants -15 and 0; check. Paper's Fig. 7 caption: the agent on the left has learned to lie |
| 05 | Discourse sheaf vocabulary: opinion space, discourse space, expressions; consensus on an edge does not mean equal opinions (quoted); constant sheaf is the implicit classical model | sourced | Hansen and Ghrist 2021 Sec. 3, read this session in the arXiv text |
| 05 | The paper has no heat flow on expressed 1-cochains; its dynamics are opinion diffusion (4.1), stubborn agents (5.1), control (6.1), reluctance (7.1), map diffusion (8.1), joint (9.1), nonlinear (Secs. 10-12). "Persuasion" is this page's word for Sec. 5 | sourced | read Secs. 1-9 and 12 in full; searched the text for other flows |
| 05 | x_v' = -alpha sum +/- F_{v,e}^T (delta x)_e, so a person moves only in the span of their own maps' transposes | derived | (L x)_v = sum over incident edges of +/- F^T (delta x)_e |
| 05 | Fig 1: policy preset dim H^0 = 6 of 10 (5 unexpressed directions + 1 common stance); topic 1 preset 6; polite company 6, balanced; one lie (E to A) 5 with every stance 0 | derived, computed | headless run of the page, readouts |
| 05 | Fig 1 defaults (seed 7): common stance 0.46, private opinions up to 1.28 apart; polite company stance 0.77 | computed | headless run |
| 05 | Harmonic extension is unique iff H^0(G, U; F) = 0; stabilizable when it vanishes (Thm 6.1); reluctance as a stubborn parent (Sec. 7) | sourced, derived | paper states "when H^0(G,U;F) = 0 they are unique"; the converse (add a relative section) is the page's |
| 05 | Karate club: 34 members, 78 edges, club after the split from Zachary's Table 3 as distributed with NetworkX; the page drops the interaction weights because the NetworkX matrix is not symmetric in 7 pairs | sourced, computed | networkx/generators/social.py read this session; asymmetry found by script. Zachary, J. Anthropol. Res. 33(4):452-473 (1977), DOI 10.1086/jar.33.4.3629752 via Crossref |
| 05 | Members 1 and 34 pinned at +1 and -1: 33 of 34 on the side they joined, member 9 at -0.193 the exception, member 3 at +0.016; discord 15.76; free values stay within [-1, 1] | computed | node with `harmonicExtend` and headless readout |
| 05 | Polite lies on the 11 cross-faction edges (officer end -1): balanced, endpoint exactly +1 on Mr Hi's club and -1 on the officers', discord 0 (2.7e-30) | computed | node and headless readout |
| 05 | Pinning member 9 at +1 as well moves member 31 across (discord 21.91) | computed | headless readout |
| 05 | Mr Hi is the instructor and member 34 the administrator; the club split after a dispute between them | background | standard reading of Zachary's data (NetworkX labels the clubs 'Mr. Hi' and 'Officer'). OPEN: not read in Zachary's paper this session |
| 05 | Map flow moves each map by +/- g x_w^T / |x_e|^2, so in Example 8.2 the maps move in the ratio 4 to 1 | derived | nearestSheaf formula; Delta F = (-20/17, -5/17) |
| 05 | Mild start x = (-0.5, 1), F = (1, 1): alpha = beta = 1 persuades u (x_u -> 0.224, both say 0.2); at alpha = 0.3, beta = 1 it is v who lies (believes 0.84, says -0.12) while u stays at -0.21 | computed | node runs and headless readout. An earlier draft claimed u would lie below alpha = beta/4; the run showed v lies instead and the text was corrected |
| 05 | Both agents on the asymptotes ((-1, 1), (1, 1), alpha = beta = 1): both slide toward the origin, slowly (x = F = 0.079 at t = 40) | computed | node run |
| 05 | Signed Laplacian delta^T S delta need not be PSD; for the constant sheaf a cutset of negative edges makes it indefinite (Prop. 12.1) | sourced | Sec. 12 read; the proposition's hypothesis is a non-surjective restriction, which the paper notes always holds for the constant sheaf |
| 05 | Bounded confidence: edges whose expressed disagreement exceeds a threshold stop acting (Sec. 11) | sourced | Thm 11.1 discussion |
| lib | Normalised Laplacian D^{-1/2} L D^{-1/2} of the constant sheaf: heat flow tends to <x0, y> y with y = sqrt(deg) | derived, computed | L 1 = 0 so Delta D^{1/2} 1 = 0; `runChecks` on a random bipartite graph at t = 400 and by projection |
| lib | Prop. 9: positive symmetric weights on a connected bipartite graph with |A| = |B| never put all of A below all of B in sqrt(weighted degree) | sourced, computed | Bodnar et al. arXiv:2202.04579 Prop. 9 and its proof (App. B) read this session; 200 random weighted graphs, sum_A y^2 = sum_B y^2 to 7e-15 |
| lib | Prop. 10: F = -alpha_e at the class-A end, +alpha_e at the B end separates any connected two-class graph in the limit | sourced, computed | Prop. 10 and proof read; 50 random graphs with within-class edges added, threshold accuracy 1 |
| lib | Prop. 11: one-dimensional stalks, invertible maps, three classes: never separable in the limit | sourced, computed | Prop. 11 proof (convex combination) read; 60 random path-independent scalar sheaves |
| lib | Rotation by 2 pi c / 3 out of class-c nodes: dim H^0 = 2, each class on its own ray, all three separable; random rotations on a graph with cycles give H^0 = 0 | derived, computed | x_v = R(-phi_v) w solves every edge; Lemma 6 (dim H^0 <= d, equality iff path-independent) read |
| lib (nsd) | Delta for rotation and diagonal maps equals (D + I)^{-1/2} L (D + I)^{-1/2} with L from sheaf-math; plain Delta kills (D + I)^{1/2} 1; a layer with identity weights is one Euler step | computed | `NSD.runChecks`, errors <= 2.2e-16 |
| lib (nsd) | Autodiff gradients match central finite differences for all four model kinds | computed | relative error <= 3.6e-7 on 12 to 42 random entries each |
| 06 | GCN = sigma((I - Delta_0) X W), one Euler step of heat diffusion plus weights | sourced | Bodnar et al. eqs. 1 and 2 |
| 06 | NSD layer eq. 6; eq. 55 adds (1 + eps), eps in [-1, 1]^d, "used across all of our experiments in the discrete models"; augmented normalisation (D + I)^{-1/2}; Phi(x_v, x_u) = sigma(V[x_v || x_u]); models Diag, O(d) (Householder), Gen | sourced | Sec. 5 and App. E read. The page's eps is tanh of a parameter, its rotations are pi tanh(.) angles, not Householder |
| 06 | Paper's synthetic experiment: d = 1, W1 = I, W2 = I, sigma = id; learned transport negative on all edges; App. F: O(2) model rotates more across heterophilic edges | sourced | Sec. 6 and App. F read |
| 06 | Fig 1 (seed 3, 20 nodes, 28 edges, all between classes): best threshold 16 of 20 at t = 0, 12 in the plain limit, 20 with the sign flip; lambda_1 = 0.151 for both | computed | node prototype and headless readout |
| 06 | Sign-flip sheaf on a bipartite graph is isomorphic to the constant sheaf; same spectrum | derived, computed | negate class-B coordinates; rows change sign only; readout eigenvalue identical |
| 06 | Fig 2 (seed 1, 18 nodes, 28 edges, 3 within classes): dim H^0 = 2 at every phi; outer classes separable at any phi >= 1 deg, middle from 65 deg; at 180 deg classes 0 and 2 collide | computed | node sweep at 1 deg steps; headless readouts at 0, 30, 64, 65, 120, 180 |
| 06 | WebKB via Geom-GCN: Texas 183 nodes, 279 undirected non-loop edges (325 lines, 16 self-loops), 17 within-class, largest class 101; Cornell 183 / 277; Wisconsin 251 / 450; 1703-word vocabulary | computed | scripts/sheaves-webkb.mjs on the raw files |
| 06 | Splits hold 48/32/20% (Texas 87/59/37, Wisconsin 120/80/51) although the files are named 0.6_0.2 | computed | masks read from the ten .npz files per graph; each node in exactly one set |
| 06 | Diffusion-only layers, 10 splits: Texas 83.0 / 60.3 / 81.6 / 70.0 (features, plain, scalar, rotations), largest class 58.9; Cornell 73.8 / 46.5 / 74.3 / 56.8; Wisconsin 84.9 / 61.6 / 83.9 / 72.9 | computed | node runs of `NSD.presets(false)`; the page reproduces Texas exactly in headless Chromium (12 s) |
| 06 | Full layer (eq. 55), Texas: 83.0 / 80.0 / 79.7 / 83.8, split spread 4 to 7 points | computed | node and headless page run |
| 06 | Scalar maps collapse to zero on the first split of Texas, Cornell and Wisconsin (median transport 0.00 by epoch ~75), also with weight decay 0; Texas validation 53% -> 75% between epochs 25 and 75 | computed | node runs with the page presets; Fig 4 readout |
| 06 | Rotations, first Texas split, epoch 300: median |angle| between classes 50 vs 13 deg within (layer 1), 103 vs 54 (layer 2); best val 71.2% at epoch 63, test 70.3% | computed | node and headless readout |
| 06 | NSD reports first on 5 of 6 heterophilic benchmarks after a hyperparameter search; the page does not test this | sourced | Sec. 6 "Results" and Table 2 read; numbers deliberately not quoted |
| lib (germs) | Series of sqrt, cbrt, log about c (coefficients from 2zf' = f, 3zf' = f, zf' = 1) agree with the continued closed form at 0.6 of the radius | computed | `Germs.runChecks`, max error 1.1e-12 |
| lib (germs) | A continuation step that sums the old series at the new centre and takes the other coefficients from the ODE gives the same first 10 coefficients as re-expanding the old series | computed | check, scaled error 4.9e-14. Re-expanding every coefficient at every step blows up (prototype: value ~1e5 after one loop at 12 to 60 steps; truncating to K terms also diverges for K >= 24), so the page does not do that; measured properly in the 07 enrichment rows below (coefficient error 9e12 to 1.3e15, cause cancellation not compounding) |
| lib (germs) | Once round 0: sqrt returns negated, twice returns; log gains 2 pi i per counterclockwise loop (-4 pi i for two clockwise); cbrt multiplies by e^{2 pi i/3}, three loops return; after three loops every one of 48 coefficients matches the closed-form germ | derived, computed | checks, errors <= 5.3e-14 |
| lib (germs) | A loop not enclosing 0 returns the same germ; paths above and below 0 reach -1 as i and -i | computed | check (monodromy theorem, not proved in the page) |
| lib (germs) | Disk covers n = 3..8: centres at 2 pi k/n, turned by pi/n for even n, so the negative real axis bisects overlap floor((n-1)/2) and no centre lies on it; radius as before; no disk contains 0, exactly consecutive disks overlap | derived, computed | geometry check plus the tightened cut check (`Germs.runChecks`); fix pass 2026-09-29 |
| lib (germs) | Local system of solutions on the disk cover, as a cellular sheaf on the nerve with maps measured by continuing both branches to the overlap midpoint: sqrt H^0 = H^1 = 0, cbrt 0, 0, log 1, 1 (complex dims), n = 3..8; equals ker, coker (M - 1) | derived, computed | `Sheaf.cohomology` on the realified sheaf; group cohomology of Z with coefficients in the monodromy representation |
| lib (germs) | Principal branches (principal value at each centre), n = 3..8: every overlap +1 except the one the negative real axis bisects, −1 (n = 6: 1,1,−1,1,1,1) | computed | tightened check, all n, tolerance 1e-10; fix pass 2026-09-29: the old check accepted either of two positions, and for n = 6 the −1 was below the axis, not straddling it |
| lib (germs) | Edge map on overlap k, k+1 writes g_k in g_{k+1}'s basis, so the product (log: sum) of the maps round the cycle equals the counterclockwise monodromy: sqrt −1, cbrt e^{2 pi i/3}, log +2 pi i, for any branch choice | derived, computed | continuation of g_0 through the disks multiplies by each map; check vs `Germs.monodromy`, error 7.8e-14 over 20 random choices; fix pass 2026-09-29 |
| lib (germs) | Open-star cover of a cellular sheaf: each star carries F(v) and the Cech H^0 (equalizer) is ker delta | derived, computed | 20 random sheaves with `Sheaf.cech` |
| lib (germs) | exp(-1/x): derivatives P_k(1/x) e^{-1/x}, P_{k+1} = t^2 (P_k - P_k'), all tending to 0 at 0+ | derived, computed | check against finite difference; max |derivative| 0..6 is 2.7e-20 at x = 0.01 |
| 07 | O is a sheaf; bounded holomorphic functions fail gluing (z on the disks |z| < n); constant functions fail gluing on disconnected sets, sheafification is locally constant | background, derived | standard |
| 07 | O_a = C{z - a}; identity theorem; flat function's germ at 0 is not its (zero) Taylor series | background, computed | Fig 1 readout: at x = 0 all coefficients 0; at 0.6: 0.189, 0.525, -0.146, -0.297, 0.738 |
| 07 | Etale space of O is Hausdorff (identity theorem), so continuation along a path is unique; etale space of smooth functions is not Hausdorff | background, sourced | Cartan exp. 14 p. 14-03: "la topologie du faisceau F est séparée (principe du prolongement analytique)"; lifting argument standard |
| 07 | Connected component of the germ sheaf through a germ = the Riemann surface (analytic function on its domain of existence) | sourced | Cartan exp. 14 p. 14-03, "une composante connexe de F n'est pas autre chose qu'une fonction analytique dans tout son domaine d'existence (surface de Riemann non ramifiée sur X)" |
| 07 | Fig 2: centres clamped to 0.18 <= abs(c) <= 1.0 and plane spans +/-2.15, so every disk fits; once round still gives sqrt −1.000, cbrt −0.500 + 0.866i, log +6.283i, twice +12.566i | computed | headless run, all three modes; fix pass 2026-09-29 |
| 07 | Fig 3: default six disks sqrt 1 of 6 overlaps disagrees, H^0 = H^1 = 0; clicking disk U0 gives 3 of 6, holonomy −1; log H^0 = H^1 = 1, shifts sum to +2 pi i; cbrt n = 3 product omega; all equal to the Fig 2 monodromy | computed | headless run, `fix07/verify.mjs`; fix pass 2026-09-29 |
| 07 | On a convex set a locally constant sheaf is constant and acyclic, so the disk cover satisfies Leray's hypothesis and its Cech complex computes the annulus | derived, sourced for the theorem | Leray 1950 Thm 49.2 (closed covers); the open-cover form is the standard later one (Cartan seminar exp. 19-20 still states it for closed covers) |
| 07 | Leray POW 1940-45 in Oflag XVII-A, Austria; camp university; switched to algebraic topology to keep his mechanics from the German war effort | sourced | Miller 2000 (SOURCES item 8) |
| 07 | 1945 course: finite closed cover of a compact Hausdorff space, members and finite intersections "simple" (acyclic) => cohomology of the nerve | sourced | Leray, J. Math. Pures Appl. 24 (1945), Théorème 12 p. 138 and Remarque 3 p. 139, read in the Gallica scan this session |
| 07 | "faisceau" first defined in CRAS 222 (1946) 1366, on closed sets; same note p. 1367 announces the acyclic-cover statement without proof | sourced | Gallica scan read this session. Not ruled out: an earlier use of the word |
| 07 | Proof with sheaf coefficients: Leray 1950, Théorème 49.2(a), p. 90, closed locally finite covers of finite order; sheaves on closed sets (no. 23, p. 43) | sourced | Gallica scan read this session. RESOLVES the 02 OPEN row on Leray's theorem |
| 07 | Etale space first defined in Cartan's seminar, exposé 14, dated 9.4.1951, p. 14-01, "topological" form credited to Lazard; Cartan says "faisceau", not "espace étalé" | sourced | Numdam PDF and page image read this session. Miller says April 8; the typescript says 9.4.1951. 1948-49 exposés 12-17 not online, not read |
| 07 | Weierstrass / Weyl lineage of the space of germs | background | no primary source read names them (Cartan exp. 14-20 searched); the page says so |
| 07 | Cosheaves in Curry's thesis; Kashiwara-Schapira, J. Appl. Comput. Topol. 2 (2018) 83-113; Abramsky-Brandenburger, New J. Phys. 13 (2011) 113036 | sourced (metadata) | Crossref this session; papers not read, the page only names their subject |

## Fix pass 2026-09-29

Corrections and new claims from the graphics audit fix pass (audit notes and the check scripts named below live in temp/sheaves-audit/, which is gitignored). Rows the pass superseded were replaced in place above.

| page | claim | kind | how we know |
|---|---|---|---|
| 01 | Fig 2 draws the path at true scale: AB = 2, x = 2 gives 2, 4, 4, -4, -4, -4, -4 with gap 6 on FA | computed | headless verify.mjs: all path points inside the plot band, readout "demand −4.00 ... gap of 6.00"; fix pass 2026-09-29: removed clamp; y domain from the full drag range |
| 01 | Fig 2 caption: flipping a vertex moves the crosses and the holonomy stays put | computed | h label drawn in the SVG; flip E after AB = 2 keeps "h = −2"; fix pass 2026-09-29: h now drawn at the closing stalk |
| 01 | Fig 1 "Next section" steps a basis with one free coordinate per vector; projections preset gives e_yA, x on ABC, e_xD, y on BCD | computed | headless verify.mjs section glyphs; fix pass 2026-09-29: pivot (RREF) basis in page |
| 02 | One-piece cover gives the right answer for the twisted sheaf "by luck" | corrected | Twisted hexagon: cellular H⁰ = H¹ = 0 (readout, Sheaf.cohomology). The single piece X has no higher cohomology, so Leray's acyclicity hypothesis holds; fix pass 2026-09-29: Prose now says it is the theorem's reason, not luck |
| 02 | Subtitle: H¹ "only ever lives on loops" | corrected | Line 60's counterexample: one edge with stalk ℝ between zero-stalk vertices is a tree with H¹ = ℝ; fix pass 2026-09-29: Qualified: "when the restriction maps are invertible" |
| 02 | Tree with a −1 edge has the same H⁰, H¹ and explainability as the constant tree | verified | Negate x on the side of edge B–D containing D, E, F. Then δ_twist becomes δ_const. Headless readout: H¹ = 0, H⁰ = 1, residual 0 in both; fix pass 2026-09-29: New readout sentence |
| 02 | After "Make them agree" with Ȟ⁰ = 0, only the zero family glues | verified | d0 injective when Ȟ⁰ = 0, so ker d0 = 0. Headless: three arcs and one piece, twisted; fix pass 2026-09-29: Readout wording |
| 04 | Fig 4: the spectral gap closes as the estimate fails ("with clean data the gap is wide; as it closes ... a guess") | false as stated | fix04/gap.cjs: default layout absolute gap is 0.120 at 50% but 0.650 at 60% (median error 67.5°); 30-layout mean absolute gap only 0.64 to 0.41 over 0-50%; Spearman vs median error −0.42 (absolute) vs −0.64 (relative) over 1500 instances; fix pass 2026-09-29: Prose and readout switched to the relative gap (λ₂ − λ₁)/λ₂, framed as a trend, not a threshold |
| 04 | Fig 4 prose: relative gap averages 0.86 clean, 0.32 at 20%, 0.14 at 50%, with median error 3°, 10°, 32° (30 layouts, 10° noise); raw gap 0.64 to 0.41 | verified | fix04/gap.cjs `means` mode, page generator (N = 40, K = 7, seeds 1-30); fix pass 2026-09-29 |
| 04 | Fig 4 prose: on the default layout the relative gap falls to 0.04 at 50% and climbs back to 0.19 at 60% | verified | fix04/gap.cjs default mode, seed 11; page readout shows 0.04 and 0.19; fix pass 2026-09-29 |
| 04 | Fig 3 readout: smallest eigenvalue "from 2 − 2cos(θ/n)" | false for θ > 180° | at 270°, n = 6: 2 − 2cos(θ/n) = 0.586, but λ_min = 0.06815 = 2 − 2cos((360° − 270°)/6); fix pass 2026-09-29: Label switches to 2 − 2cos((360° − θ)/n) past 180° |
| 04 | Fig 2 caption: spreading the twist "leaves the limit unchanged" | misleading (trivially true, since the limit is 0; the visible limit pattern differs) | fix04/gauge.cjs: at θ = 90 the one-edge gauge's slowest mode steps 15° per vertex and the spread gauge's steps 0°, both λ = 0.06815; fix pass 2026-09-29: Now "changes the pattern ... but not how fast it decays" |
| 04 | Fig 1 readout: "every value shrinks at least as fast as e^(−λt)" | imprecise | individual entries are not monotone; the bound is on the norm; fix pass 2026-09-29: Now "‖x(t)‖ ≤ e^(−λt)‖x(0)‖" |
| 05 | Fig 2 readout, polite lies with nobody stubborn: "everyone holds −0.03" | wrong, corrected | H⁰ of the polite sheaf is spanned by s = (+1 on Hi club, −1 on officers); the limit is the projection c·s with c = mean(s_i x_i) (fix05/numbers.cjs); fix pass 2026-09-29: readout now reports ±c by club |
| 05 | "released from the leaders' harmonic extension, the club's mean is −0.02" (new prose) | verified | mean of `stubborn(constant sheaf, leaders ±1).limit` = −0.0206; heat flow on the constant sheaf projects onto the plain mean (fix05/numbers.cjs); fix pass 2026-09-29: added to prose |
| 05 | Fig 3 asymptote run: stances still 0.0016 apart at t = 312 | verified | exact solution x_v = −x_u = F = a, a' = −2a³, a = (1+4t)^(−1/2), gap 2/(1+4t) = 0.0016 at t = 312 (audit-05 derivation; RK4 agrees); fix pass 2026-09-29: readout states it |
| 06 | "For this graph and these starting points it [class 1 separability] comes free at 65°" | wrong cause, rounded value | The Fig 2 rotation sheaf is gauge-equivalent to the constant R^2 sheaf (stalk at class-c node rotated by c phi); spectrum phi-independent to 1.5e-14; limits are sqrt(d_v)\; fix pass 2026-09-29: w\ | on class rays. Class 1 separable iff 1 > 2ab cos phi/(a+b), a = √6, b = √5 (max degrees of classes 0, 2; min degree of class 1 is 1): phi* = arccos((√6+√5)/(2√30)) = 64.676°. Bisection with `Sheaf.separable2` gives 64.676° for the page's x0 and 4 random x0 (`temp/sheaves-audit/fix06/threshold.cjs`) | Prose now states the isomorphism, that degrees alone decide, and 64.68° for almost every starting point |
| 06 | Fig 3 caption: "forty runs take about half a minute" | verified | 25.4 to 38.0 s headless for Texas, Cornell, Wisconsin (diffusion) and Texas, Wisconsin (full layer) (`fix06/timing.txt`); fix pass 2026-09-29 |
| 06 | Fig 3 means quoted in prose (Texas 83.0/60.3/81.6/70.0; Cornell 73.8/46.5/74.3/56.8; Wisconsin 84.9/61.6/83.9/72.9; Texas full 83.0/80.0/79.7/83.8) | verified after the resume change | `fix06/timing.txt`; interrupted-and-resumed Texas run gives the same means; fix pass 2026-09-29 |
| 03 | With mote 18 withheld and gaps filled without it, the radius at Tue 05:30 is 0.67 C (was 13.83 when 18 fed mote 14's fill) | computed | data03.cjs, headless readout; fix pass 2026-09-29: compute() fix |
| 03 | RETIRED 2026-09-29 (sentence cut in the 03 enrichment): Mote 16 reads 1.05 to 1.29 C below mote 17 in the Sunday small hours; +3 C lights no edge, -3 C lights exactly 16-17 | computed | data03.cjs sweep, headless readout "0 of 106" / "1 of 106"; fix pass 2026-09-29: replaces the implied "+3 lights one edge" |
| 03 | RETIRED 2026-09-29 (sentence cut in the 03 enrichment): Sunday small hours (00:00 to 07:00) radius 0.56 to 0.76 C; +3 C lights the whole star for 45 to 47 of 51 motes at eps 1 (Sun 00:00 to 06:00) | computed | data03.cjs; fix pass 2026-09-29 |
| 07 | g(0.05) = e^{-20} ≈ 2.06 × 10^{-9} > 0, below the plot's resolution | computed | `Germs.flat(0.05, 0)`; readout at x = 0.05 prints 2.1e−9; fix pass 2026-09-29: (prose line 57) |

## Enrichment 2026-09-29

One new figure per essay after the fix pass. Check scripts named below live in temp/sheaves-audit/ (gitignored).

### 01 enrichment

| page | claim | kind | how we know |
|---|---|---|---|
| 01 | On the hexagon with scalar maps (x_{k+1} = s_k x_k, edges and vertices in loop order), δ is square and det δ = h − 1 | derived, computed | permutation expansion: identity gives ∏(−s_k) = h (n = 6 even), the 6-cycle gives −1; max residual 2.8e−14 over 2000 random sheaves (temp/sheaves-audit/enrich01/proto.cjs) and ≤ 2e−15 over the 341 points of Fig 3 |
| 01 | Rescaling vertex coordinates keeps h and det δ but changes the smallest singular value of δ | derived, computed | δ' = diag(1/g_{k+1}) δ diag(g_k); Fig 3 readout: 40 rescalings at h = −1 keep det −2.000, σ_min spreads (e.g. 0.134 to 0.394 at seed 1) |
| 01 | Default twisted hexagon (one −1 edge) has σ_min(δ) = 0.518; with AB = 2 and DE = ½ (h still −1) it is 0.306 | computed | Fig 3 readout via Sheaf.symEig of Sheaf.laplacian; 0.518 = 2 sin(π/12) from the twisted circulant |
| 01 | σ_min(δ) = 0 exactly when h = 1 | derived | δ square: singular iff det δ = h − 1 = 0 |
| 01 | σ_min(δ)² is the smallest eigenvalue of L = δᵀδ, the least disagreement of a unit-length assignment | derived | singular values of δ are square roots of eigenvalues of δᵀδ; Rayleigh quotient |
| 01 | For rotation maps the Laplacian spectrum on a cycle depends on the holonomy alone | derived | orthogonal vertex gauge moves all twist to one edge and preserves the spectrum; closed form Sheaf.cycleSpectrum (essay 04 Fig 3) |
### 04 enrichment

| page | claim | kind | how we know |
|---|---|---|---|
| 04 | Fig 1 census: the 8192 sign patterns on the 13-edge graph fall into 64 switching classes of 128 (2^(E−V+1)) | computed, derived | enrich04/census.cjs orbits under all 2^8 switchings; the page recomputes it on load; the cycle space mod 2 has dimension 13 − 8 + 1 = 6 |
| 04 | λ_min and the frustration index are switching invariants | derived, computed | switching conjugates L by a diagonal ±1 matrix; census.cjs max deviation 2e-15 over sampled patterns |
| 04 | λ_min ≤ 4ℓ/n, strict on this graph for every unbalanced class | derived, computed | Rayleigh quotient at the best ±1 split: each violated edge costs 4; equality needs every vertex on the same number of violated edges, impossible for 1 ≤ ℓ ≤ 3 with n = 8; census max λ/bound 0.804 |
| 04 | Census counts: 1, 13, 39, 11 classes at ℓ = 0..3; λ_min ranges 0.276-0.354, 0.475-0.764, 0.828-1.206; rows do not overlap; within-row spread up to 1.6× | computed | census.cjs; page census readout |
| 04 | One enemy edge: AB or EF cheapest (0.276), chord CG dearest (0.354); two flips CD+CG 0.475 vs AC+EG 0.764 | computed | census.cjs and vec.cjs (flips from the default signs); page readouts |
### 06 enrichment

| page | claim | kind | how we know |
|---|---|---|---|
| 06 | On Texas, with D^{-1/2} normalization, 67.0% of the label energy (centred one-hot class indicators) lies at λ ≥ 1, 13.8% exactly at λ = 1 | computed | Figure 3 readout; node `temp/sheaves-audit/enrich06/spec2.cjs` (tred2/tql2 and `Sheaf.symEig` agree to 1e-13); 33.0 / 13.8 / 53.1% below / at / above 1 |
| 06 | λ = 1 has multiplicity 74 in Δ0 on Texas, the null space of the adjacency matrix, and one step removes it | derived + computed | Δ0 = I - D^{-1/2} A D^{-1/2}, so Δ0 x = x iff A D^{-1/2} x = 0; count 74 (\|λ - 1\| < 1e-8) in `spec2.txt`; gain 1 - λ = 0 |
| 06 | Two plain steps keep 25.9% of the label energy with D^{-1/2}, 14.0% with the model's (D + I)^{-1/2}; the latter's spectrum is [0, 1.46] | computed | kept = sum a_i (1 - λ_i)^4; Figure 3 readout and `spec.txt`. The audit's 42% / 28% are the one-step values (sum a(1 - λ)^2), shown by the page at steps = 1 |
| 06 | Cornell and Wisconsin behave the same way (λ ≥ 1: 70.6%, 65.1%; two steps keep 22.3%, 22.6%, then 14.5%, 14.6% with (D + I)) | computed | Figure 3 readout; `spec2.txt` |
| 06 | With the sign-flip sheaf and the model's normalization, Texas's label energy below λ = 1 rises from 56.8% to 78.3%, two steps keep 30.9%; the smallest eigenvalue is 0.039, so the sheaf is not balanced and nothing reaches the kernel | computed + derived | Figure 3 readout (maps = sign flip); `spec2.txt`; balance iff nontrivial kernel on a connected signed graph (Harary; essay 4) |
| 06 | The page's plain diffusion uses (D + I)^{-1/2} L (D + I)^{-1/2} with X - ΔX steps | computed | `lib/nsd.js` header and its check "plain Delta kills (D + I)^{1/2} 1"; `Sheaf.normalizedLaplacian(S, true)` equals my hand-built operator exactly |
### 02 enrichment

| page | claim | kind | how we know |
|---|---|---|---|
| 02 | On the constant hexagon all six edges have the same arrow in H¹, and the class coordinate is the loop total divided by √6 | derived | ker δᵀ = span (1,…,1)/√6; class = basis·b = Σb/√6; headless drag matched to 0.00 px |
| 02 | Class's distance from the origin equals ‖r‖ | derived | r = b − δx ∈ ker δᵀ and basis orthonormal, so ‖basis·b‖ = ‖basis·r‖ = ‖r‖; headless within 2 dp |
| 02 | With the chord, the three edges on each side share an arrow; the chord's arrow lies along the difference of the two loops | derived | Axes (z1−z2)/√10, rim/√6: arrows (1/√10, 1/√6), (−1/√10, 1/√6), (−2/√10, 0); headless chord and AB drags |
| 02 | ‖b‖² = ‖δx‖² + ‖r‖² (drawn as a right triangle) | derived | im δ ⟂ ker δᵀ; drawn triangle hyp² = legs² to 1e-16 |
| 02 | Twisted theta: H¹ is carried by loop ADEF; AB, BC, CD have zero arrows, explained on loop ABCD with E, F copying D | computed | Sheaf.nullspace(δᵀ) = (0,0,0,½,½,½,½); Sheaf.explain(e_AB, e_BC, e_CD) gives |r| = 0 with x_E = x_F = x_D (absorb.cjs) |
| 02 | A change some assignment explains does not move the class | derived | basis ⟂ im δ; headless "Values some assignment explains" puts the class at the origin |
### 03 enrichment

| page | claim | kind | how we know |
|---|---|---|---|
| 03 | With clean radius c0 and a fault δ on a mote of degree >= 2 whose neighbours all reported, thresholding at ε lights exactly its star whenever c0 < ε <= abs(δ)/2 - c0; such ε exists iff abs(δ) > 4 c0; both ends are attained (fault off the worst edge; fault at an end of it pushing toward the other) | derived | triangle inequality on edge gaps; the fill is x + δ h_v with h_v = e_v when no neighbour is silent |
| 03 | Fig 3 trial set: Sun 00:00 to 20:30 (42 half hours), degree >= 2, mote and neighbours reporting, both signs: 3994 trials, 50 motes; c0 0.56 to 2.33 C | computed | enrich03/grid.cjs with the page's lib, data and fill; page readout "of 3994 trials" |
| 03 | Every Fig 3 cell inside the wedge is at 100% and none outside is (210 cells in, 0 of 1390 out) | computed | enrich03/grid.cjs; 6.2M in-wedge samples, 0 failures (census.cjs) |
| 03 | At ε just above c0 (1.05 c0) thresholding finds the fault in 8% of trials at abs(δ) = 2 c0, 70% at 3 c0, 97% at 4 c0, 100% from 4.2 c0; left of ε = c0 at most 3% | computed | enrich03/grid.cjs; headless readouts of the same cells |
| 03 | For abs(δ) >= 2 c0 and ε > c0 the success share depends only on abs(δ) - 2ε, so the soft edge is parallel to the bound | derived | star thresholds are abs(δ)/2 + const there; grid check 635 of 650 shifted pairs equal, 15 differ by one trial (float ties) |
| 03 | Audit E1's 66% at δ = 2 c0 and 0 failures in 4152 are for the eps-free argmax localiser, not thresholding (reproduced: 0.664, 0/4152) | computed | census03.cjs rerun; not stated on the page |
### 07 enrichment

| page | claim | kind | how we know |
|---|---|---|---|
| 07 | One ODE-reseeding step changes the value by at most \|binom(alpha,48)\| x^48/(1-x) relative to \|a_0\| (log: x^48/(48(1-x)) absolute), x = h/\|c\|; the new germ is exact given its value, so over n steps the error is at most n \|a_48\| x^48/(1-x) | derived | tail of the series with \|a_m\|\|c\|^m = \|a_0\|\|binom(alpha,m)\|, decreasing in m; `Germs.truncBound`, runChecks entry (n = 8, 10, 21, 60, all three functions) |
| 07 | Fig 3: one sqrt loop, page's method, largest coefficient error 1.8e-8 (8 chords), 8.0e-13 (10), 2.0e-15 (12), 1.3e-15 (21, h = 0.298\|c\|); under the bound for n = 7..11, roundoff from h ~ 0.52\|c\| | computed | `Germs.circuit`, node sweep `enrich07/sweep2.js`; figure readout |
| 07 | Fig 3: re-expanding all 48 coefficients returns the sqrt germ off by 9e12 to 1.3e15 in its coefficients (value a_0 off by 9e8 to 6e11) at every step size from 6 to 480 chords | computed | `Germs.circuit(...,'reexpand')`, node sweep; corrects the audit table, which gave value error only |
| 07 | In exact arithmetic full re-expansion returns the starting germ (a polynomial has no branch point): off from the closed form by 2 (sqrt), sqrt 3 (cbrt), 2 pi (log) | derived, computed | Taylor shift of a polynomial is exact; 90-digit mpmath run returns the start germ to 1e-51 (`enrich07/reexp_mp2.py`) |
| 07 | Halfway round (c = -1) the re-expanded coefficients reach 4.4e18 (sqrt, k = 15; cbrt 7.2e18, log 1.05e20); float error there ~1e7, which the cancelling return does not remove | computed | `circuit().sizes`/`peak`; mpmath comparison of float vs exact trajectory |
| 07 | The page's steps: drag steps at most 0.278\|c\| (<= 0.3); Once round 0.105\|c\| | derived | moveTo caps log r and angle steps at 0.18: \|e^(0.18+0.18i) - 1\| = 0.278; 2 sin(pi/60) |
| lib (germs) | Header comment: re-expansion fails because it continues the truncated polynomial and cancels ~18 digits, not because truncation errors compound | derived, computed | as above; replaces the old comment |
### 05 enrichment

| page | claim | kind | how we know |
|---|---|---|---|
| 05 | Only α/β matters for where the one-edge joint flow ends; scaling both rates rescales time | derived | the vector field is (α·, β·) times g; t → c t with (α, β) → (α, β)/c leaves trajectories fixed |
| 05 | In the clock τ = ∫ g dt the one-edge joint flow is linear: u moves by (x, F)' = (αF, βx) and v by its reverse; g never changes sign; each stance is monotone, d(F_u x_u)/dτ = αF_u² + βx_u² | derived, computed | divide eq. 9.1 on one edge by g; g' = −g(α ΣF² + β Σx²). The closed-form end state matches Sheaf.jointFlow to 5 decimals on four starts, and RK4 on a 500-cell grid with 0 mismatches (enrich05/numbers.cjs) |
| 05 | A stance reaches zero when tanh(√(αβ) τ) = min(ρ, 1/ρ), ρ = √α|F|/(√β|x|); if the stances start with opposite signs, the agent with ρ farther from 1 flips (lies if ρ < 1, changes mind if ρ > 1) and the other does not | derived, computed | solve the linear system for F = 0 or x = 0; the stances meet between their starts. 0 mismatches against the exact solver on 3000 random starts, and on the page's own grids (enrich05/numbers.cjs, pagegrid.cjs) |
| 05 | Figure 4's solid boundaries: \|x_u\|/\|F_u\| = \|x_v\|/\|F_v\| and α/β = \|x_u x_v\|/\|F_u F_v\|; at the default start x_u = −1 and α/β = \|x_u\|; on them both agents fall silent | derived, computed | ties ρ_u = ρ_v and ρ_u ρ_v = 1; limit stance ~1e-16 at 5 boundary points (enrich05/numbers.cjs) |
| 05 | At most one stance changes sign, so no start teaches both agents to lie; same-sign stances mean nobody flips | derived | stances are monotone toward each other and meet at one value between their starts |
| 05 | Figure 3 at α = 0.3, β = 1, x = (−0.5, 1), F = (1, 1): v ends believing 0.84 and saying −0.12, u at −0.21 | computed | exact solver and Sheaf.jointFlow: u (−0.21004, 0.56011), v (0.84017, −0.14003); headless Figure 3 readout after the Figure 4 click (enrich05/verify-out.txt) |
| 05 | Figure 2 at the default end: most friendships carry some discord, and it is concentrated on a few edges | computed | limit edge discord median 0.198, max 1.333, 66 of 78 edges > 0.03, half the energy on 7 edges (enrich05/club.cjs) |

## Enrichment 2026-10-21

A second enrichment, one agent and one commit per essay: new computed figures in every essay, prose cut by 35 to 45% and every caption brought to about 50 words. Each block keeps that agent's claims table and what it tried and dropped (merged from the per-essay `enrich-NN.md` files, now removed); the commit named in each block has the figure-by-figure summary. Numbers marked computed come from the essay's helper in `docs/sheaves/lib/` (`SH01` to `SH07`, run with the shared libraries by `node scripts/series-test.mjs sheaves`, 169 checks at the merge, all passing; since the merge the runner also loads `docs/sheaves/data/*.js`, so SH03's six Intel Lab checks run in node) or from the page's own readout, as each row's note says. Rows marked from memory are listed under sheaves in `plans/FACT-CHECK.md`.

Several essays were renumbered, so figure numbers in the rows above refer to the pages as they were before this pass: in 01 the old Figures 2 and 3 (twisted hexagon, det against holonomy) are now 3 and 4; in 02 the Cech cover figure, old Figure 2, is now 3; in 03 the fault heatmap, old Figure 3, is now 4; in 04 synchronization, old Figure 4, is now 5; in 05 the learning-to-lie plane and the who-will-lie phase diagram, old Figures 3 and 4, are now 4 and 5; in 07 the cover and nerve, old Figure 4, is now 6. Rows above whose sentences were cut from the prose (listed as cut or retired in the blocks below) still describe the figures' readouts, which kept those numbers. After the merge, the figures still over about 800 px tall at 390 px wide (03 Figures 1 and 2, 05 Figure 4, 07 Figure 6) were shortened at phone width in their own commits, without changing what they compute; heights quoted in the blocks below are from before that.

### 01 enrichment

Commit be943dd.

Two new computed figures: the triangle of lines drawn as three constraint planes in C⁰ = ℝ³ (new Figure 2),
and the hexagon with ℝ² stalks swept over a twist angle (new Figure 5). Old Figures 2 and 3 are now 3 and 4.
Helper `docs/sheaves/lib/01-twists.js` (global `SH01`, 10 checks, all pass under `node scripts/series-test.mjs sheaves`).
No randomness in the new figures, so no seed sweep was needed. Word counts (prose = paragraphs outside figures
plus the subtitle, each inline formula one word; captions include the "Figure N." label): prose 1471 to 925,
captions 140 + 163 + 134 = 437 to 48 + 50 + 48 + 50 + 46 = 242.

| claim | verdict | source or derivation | note |
|---|---|---|---|
| Fig 2: on the triangle with rule x_{k+1} = s_k x_k, each edge's rule is a plane through 0 in C⁰ = ℝ³ with normal e_{k+1} − s_k e_k, and H⁰ is their intersection | derived | ker δ is the intersection of the kernels of its rows | |
| Fig 2: any two planes meet in a line, the sections of the path left when the third edge is dropped; with scalars 1, 1, s these are (1,1,1), (s,1,1), (s,s,1) | derived, computed | a path's sections are fixed by the value at its first vertex; `SH01.runChecks` verifies each line solves the two remaining rows for s = −1, ½, 2, 1 | |
| Fig 2: the three lines coincide only when s = 1 (product of the scalars 1) | derived, computed | (1,1,1) ∥ (s,1,1) iff s = 1; check that they coincide at s = 1 | prose says "product of the scalars is 1", true for any three scalars since x_0 = h x_0 |
| Fig 2 readout: exact rank of δ is 3 for every slider value except s = 1, where it is 2 | computed | `SH01.rankZ` (BigInt elimination, no division) on δ × 20 for s = k/20, k = −40..40 | exact, no tolerance |
| Fig 2 readout: at s = −1 the three lines are pairwise 70.5° apart | derived, computed | angle between (1,1,1), (−1,1,1), (−1,−1,1) as lines is acos(1/3) = 70.53°; check | |
| On the hexagon with ℝ² stalks and invertible maps, H⁰ is the fixed space of the holonomy H = M₅⋯M₀ | derived | the rules fix x_1..x_5 from x_0, and closing the loop asks x_0 = H x_0 | |
| On the hexagon, det δ = det(H − I) | computed | `SH01.runChecks`: 300 random GL₂ sheaves, max relative residual 1.8e−13 | the scalar case det δ = h − 1 is the 1×1 version |
| Two sheaves with invertible maps on a cycle are isomorphic exactly when their holonomies are conjugate | derived | vertex gauge g_k sends M_k to g_{k+1} M_k g_k⁻¹ and H to g_0 H g_0⁻¹; conversely, conjugate holonomies let you gauge vertex by vertex along the path, and the last edge matches because the holonomies agree | |
| Fig 5 readout: det δ = det H − tr H + 1 | derived | det(H − I) for a 2×2 matrix | |
| Fig 5: tr(M R_θ) = (m00 + m11) cos θ + (m01 − m10) sin θ and det(M R_θ) = det M, so sections occur where that trace equals det M + 1 | derived | `SH01.sectionAngles`, cross-checked against sign changes of the sampled curve on a 0.1° grid | |
| Stretch diag(2, ½) on DE: det(H − I) = 2 − 2.5 cos θ; sections only at θ = ±acos(0.8) = ±36.87°, none at θ = 0 | derived, computed | closed form; dim H⁰ = 1 at both roots and 0 at θ = 0 by `Sheaf.cohomology` | prose: "turning AB by 36.87° either way creates one" |
| Shear [[1,1],[0,1]] on DE: det(H − I) = 2 − 2 cos θ − sin θ; sections only at 0° and 2 atan(½) = 53.13°, dim 1 at each | derived, computed | closed form; check, and dim 0 at 30° | |
| Reflection diag(1, −1) on DE: det(H − I) = 0 and dim H⁰ = 1 at every angle | derived, computed | M R_θ is a reflection (trace 0, det −1), with eigenvalues ±1, so a one-dimensional fixed space; check at −180, −90, 0, 17, 90, 133, 180° | |
| Identity on DE: sections only at 0°, where dim H⁰ = 2 | derived, computed | 2 − 2 cos θ; check | |
| Scaling by 2 on DE: no section at any angle | derived, computed | det(H − I) = 5 − 4 cos θ ≥ 1; check on a 0.5° grid | |
| The determinant cannot count: identity and shear holonomies both give det(H − I) = 0, rank δ 10 versus 11 | computed | Fig 5 readout at θ = 0 for identity and shear (headless) | |
| Fig 5 rank tolerance: singular values above 10⁻⁵ of the largest count | computed | `Sheaf.nullspace`: eigenvalues of δᵀδ below 10⁻¹⁰ · max(1, λ_max) are zero | stated in the readout |
| Fig 1 prose: from the constant sheaf ℝ², projections take H⁰ from 2 to 4; the quarter turn gives 0 | computed | headless: presets const2, proj, twist give 2, 4, 0 | reworded from the existing claim |
| Audit, old Fig 1 (now 1): presets give dim H⁰ 1, 2, 4, 0 with H¹ 1, 2, 0, 0; "Next section" steps 4 sections on the projections preset | computed, confirmed | headless run 2026-10-21 | no bug |
| Audit, old Fig 2 (now 3): default gap 1.60 on FA, every arc dim 1; flip E keeps h = −1; AB = −1 gives h = 1, dim 1; AB = 2 gives −2; AB = 2, DE = ½ gives −1 | computed, confirmed | headless run 2026-10-21 | no bug |
| Audit, old Fig 3 (now 4): ring 0.518, 0.306 after AB = 2, DE = ½, det −2.000, residual 2 × 10⁻¹⁵; caption's ranges (h uniform on [−4, 4], rescalings in [⅓, 3]) match the code | computed, confirmed | headless run and code read | no bug; ring label and readout renumbered to Figure 3 |
| "2 on AB and ½ on DE take the ring from 0.518 to 0.306" | cut from prose | still in the old ledger rows and the Fig 4 readout | prose cut |
| With 2-cells, functoriality forces F_{e⊴f} ∘ F_{v⊴e} = F_{v⊴f} | cut | | prose cut |

#### Ideas tried and dropped

- Census over F₂ of every sheaf with 1-dimensional stalks (seed idea): over F₂ the only nonzero scalar is 1, so a line cannot twist and the census only counts components cut off by zero maps. Planes over F₂ on the triangle with invertible maps split 1/6, 1/2, 1/3 into dim H⁰ = 2, 1, 0 by the conjugacy classes of GL₂(F₂) ≅ S₃, which a reader can derive. Neither shows the article's point.
- Coboundary drawn as a heat grid that changes under edits (seed idea): Figure 1 already draws δ live with signed shading and the edited block outlined.
- Twist-angle sweep with rotations only (seed idea as stated): dim H⁰ jumps only at zero twist, which essay 04's Figures 2 and 3 already show. Kept the sweep but with non-orthogonal maps on another edge, where the seed's "only at the untwisted values" is false: a stretch moves the section angles to ±36.87° and a reflection gives sections at every angle. That is Figure 5.
- Rank over F_p of the same integer maps (sections appearing at primes dividing det δ): exact and correct, but a step away from the article's argument.

### 02 enrichment

Commit 82d226e.

Three new figures (holonomy parity, the obstruction cocycle, a refining cover of a grid), one
existing sentence fixed, prose cut. Helper `docs/sheaves/lib/02-glue.js` (global `SH02`) holds
the exact arithmetic (BigInt rationals and fraction-free ranks) and 19 checks, all passing in
`node scripts/series-test.mjs sheaves` (161/161 at the time of the commit).

Figures are now: 1 explain edge values (existing), 2 holonomy and random rotation sheaves (new),
3 Cech complex of a cover (existing, was Figure 2), 4 obstruction cocycle (new), 5 refinement
ladder on a 4 x 4 grid (new).

Words (math spans counted as one word): prose 1348 -> 853, captions 251 + 166 -> 49, 50, 49,
49, 50 (417 -> 247). Total 1765 -> 1100, a 38% cut.

| claim | verdict | source or derivation | note |
|---|---|---|---|
| On a cycle with invertible maps, H^0 = ker(I - Hol) and H^1 = coker(I - Hol) | derived, computed | Walk round from vertex 0: each edge fixes the next vertex, x_{k+1} = F_v^{-1}(F_u x_k + b_k), so b is explained iff x_0 = Hol x_0 + c(b) is solvable, iff c in im(I - Hol); c ranges over all of R^d as b varies. Check: d - rank(I - Hol) equals dim H^1 from the full 6d x 6d coboundary, exact and float, d = 1..4 | |
| "A loop carries one dimension of obstruction for each direction it brings back unchanged" | derived | I - Hol is square, so dim coker = dim ker = dim of the fixed space of Hol | |
| Rotation in odd dimension has eigenvalue 1 | derived | Real orthogonal eigenvalues lie on the unit circle in conjugate pairs; odd d leaves an odd number of real ones (each +1 or -1) whose product is det = 1, so one is +1 | standard |
| Random rotation sheaves: dim H^1 = 1 for odd d, 0 for even d | computed | 480 samples (20 seeds x 6 dims x 4), every one; page default (batch 0, 40 per d) 40/40 in every row | even-d part is generic, not a theorem; with A entries in -2..2 two of 60 d = 2 samples had H^1 = 2 (holonomy exactly I), which is why the page draws A from -20..20 |
| Maps are exactly rational rotations (Cayley transforms) | computed | Q = (I - A)(I + A)^-1, A skew-symmetric integer; check num^T num = den^2 I over the integers | det(I + A) > 0 for skew A |
| With reflections the holonomy's determinant is a fair coin | derived | each map's determinant is -1 with probability 1/2 independently (first row negated); det Hol is the product of 12 such signs | |
| With reflections, an obstruction exactly when det Hol = (-1)^(d+1) | derived (one way), computed (both) | det = (-1)^(d+1) forces eigenvalue 1 by the pairing argument; the converse is generic. 480 samples, every one (246 with H^1 = 0, 234 with H^1 = 1) | page default rows: 14, 27, 20, 18, 21, 16 of 40 |
| Fig 2 dimensions are exact | computed | fraction-free (Bareiss) rank of den I - num over BigInt; checked against rational elimination on 300 random low-rank integer matrices | eigenvalue plot is float (Faddeev-LeVerrier + Durand-Kerner), display only; the h1 nearest to 1 are drawn at exactly 1 |
| Every arc of a cover has an exact local potential (solution of delta y = b on the piece) | computed | arcs are trees with invertible maps; least-squares residual < 1e-9 for both sheaves on all four covers, 5 seeds | |
| The cocycle's Cech class is the class of b | derived | Standard zig-zag through the double complex of the cover: two local potentials differ by a section over the piece, so y^j - y^i lies in F(U_ij); changing the potentials by sections changes the cocycle by d^0 of them | |
| Going once round, the jumps add up to the loop total, before and after the shift | computed | walkJumps on three, two, four arcs, three seeds, raw and shifted: sum = Sigma b to 1e-9 (sign by orientation; the page shows prev - next) | |
| After the least-squares shift the k jumps are equal, each Sigma b / k | computed | three, two, four, wide arcs, check to 1e-9 | caption says "spreads them evenly" |
| The cocycle is a coboundary when Sigma b = 0, and always for the twisted sheaf | computed | residual norm < 1e-9 in both cases, all covers | matches H^1 = 0 for the twisted hexagon |
| Least-squares residual norm / (|Sigma b|/sqrt 6) is fixed per cover: sqrt 6, 3, sqrt 7.5, sqrt 18 | computed | three, two, four, wide; ratio constant over 5 seeds | ledger only; for three arcs the norm is exactly |Sigma b| (overlaps of 3 cells, pieces of 7) |
| For a cover by open stars of blocks partitioning the vertices: dim H^1 = dim Cech H^1 + sum_i dim H^1(U_i) | derived, computed | Overlaps are sets of bare edges (acyclic, F = edge stalks), an edge lies in at most two stars so there are no triple overlaps, and H^2 = 0 on a graph; the Cech-to-derived spectral sequence has E2^{0,1} = sum H^1(U_i) and E2^{2,0} = 0, so dimensions add. Checked at 960 levels (20 refinement chains x 16 levels x 3 sheaves) on the 4 x 4 grid, all ranks exact | |
| H^1 of an open set U: complex with the vertices of U and the edges of U with no endpoint in U in degree 0, edges with both endpoints in U in degree 1 | derived, computed | Derived functor of the limit over the up-set U, from the barycentric complex; an edge with one endpoint in U contributes a cancelling pair. Check: equals cellular H^1 of the induced subgraph for every block of a chain | |
| Cech H^1 never decreases along a refinement chain | derived, computed | Cech H^1 injects into H^1 compatibly with refinement; 960 levels | |
| 4 x 4 grid: H^1 = 9 (constant), 8 (one -1 edge), 8 (random signs, seed 7) | computed | exact rank of delta; also 9 = 24 - 16 + 1 | |
| A block's H^1 is its number of loops, less one when a loop is odd; a one-loop odd block has H^1 = 0 | derived, computed | rank-nullity on the connected block with h^0 = 0 exactly when some loop has an odd number of -1 edges; checked on every block of 20 chains for the twisted and random sheaves, and a one-loop odd block occurs | prose: "a block whose only loop runs through it has H^1 = 0" |
| Fig 5 default (constant, chain seed 1, 4 blocks): Cech R^4 -> R^10, Cech H^1 = 7, pieces hide 1 + 1, no piece has H^1 from 6 blocks on | computed | headless readout | |
| Fig 3 (was Fig 2) readouts for all ten cover/sheaf pairs | verified | exact Cech (`cechExact`) agrees with the figure's float `Sheaf.cech` on c0, c1, c2, h0, h1 for all ten; headless audit of every readout before and after "Make them agree" | no bug |
| Fig 1 readouts on all six graph/sheaf pairs | verified | headless audit; constant hexagon residual equals the mean of b on every edge, twisted hexagon and both trees explained exactly, twisted theta H^1 = 1 on loop ADEF | no bug |
| Closing sentence: "What cannot be dealt with locally is a loop whose data comes back changed, and H^1 is the name for the ways that can happen" | fixed (wrong) | For scalar sheaves H^1 is nonzero exactly when the loop brings its data back unchanged (constant hexagon H^1 = R, twisted H^1 = 0); a loop whose data comes back changed is the obstruction to H^0, not H^1 | replaced by the holonomy section (H^1 = coker(I - Hol)) |
| Subtitle: "when the restriction maps are invertible it only ever lives on loops" | changed | replaced by "it comes out the same when the pieces of the cover have no cohomology of their own", which Fig 5 measures | the old clause was true but is no longer argued at length |
| Prose on twisted theta (AB, BC, CD zero arrows; E, F copying D), the chord's arrow along the difference of loops, the wide cover's triple overlap, the cut-open hexagon cell order | cut from prose | still shown by Figures 1 and 3 and their readouts; existing LEDGER rows stand | |
| Mayer-Vietoris essay link | moved | to the footer references | |

#### Ideas tried and dropped

- Random local sections and how often they glue (seed). Over R a random family glues with
  probability 0; over F_q the probability is exactly q^-(rank d^0), a closed form with nothing to
  discover. Kept the stalk-dimension axis and asked instead how often a random sheaf has H^1,
  which gave the parity figure.
- H^1 staying put as a Leray cover refines (seed). True but a flat line. Built the refinement
  from one block, so the coarse covers fail Leray and the figure shows exactly where the
  missing classes sit.
- Small Cayley entries (-2..2): coincidences make the holonomy exactly I in some even-d
  samples, which muddies a generic statement. Entries now -20..20, exact integer arithmetic
  keeps it fast (about 0.25 s in node for the 240 samples of one family, computed one dimension per tick).
- A third family of arbitrary invertible maps in Fig 2: its eigenvalues are not on the unit
  circle and spread over many orders of magnitude, so the eigenvalue panel stopped being
  readable. Dropped.
- The one-piece cover in Fig 4: the whole hexagon has no exact local potential, so there is no
  cocycle to draw; the failure is Fig 5's subject instead.

### 03 enrichment

Commit 81a2be2.

Two new computed figures (Figure 3, the radius against the distance to the nearest section; Figure 5,
fusion when several motes fail), the old heatmap renumbered to Figure 4, prose cut 2210 to 1411
words and captions 428 to 245 (words counted in the rendered page, KaTeX counted once, h2 and
subtitle included). Helper `docs/sheaves/lib/03-fusion.js` (global SH03): 6 checks that run in
`scripts/series-test.mjs`, plus 6 checks on the lab numbers that run whenever `INTEL_LAB` is loaded
(the page, or node with the data file required first); all 12 pass. Scratch scripts for the seed
sweeps (b2.cjs, b3.cjs) live in the session scratchpad, not the repo.

| claim | verdict | source or derivation | note |
|---|---|---|---|
| With edge values at the midpoints, D(a, s) >= c/K for every global section s (sharper than Robinson's c/(1 + K)) | derived, computed | at the worst edge, F_v s_v = F_u s_u, so abs((delta x)_e) <= K abs(x_u - s_u) + K abs(x_v - s_v) <= 2KD, and c = abs((delta x)_e)/2. SH03 check on the Figure 1 sheaf: 6000 random (assignment, section) pairs, none below, smallest D K / c = 1.005 | new prose and Fig 1 readout |
| Fig 1 default: D = 0.15 above c/K = 0.14 (Robinson's c/(1+K) = 0.07) | computed | headless readout | readout changed to show both floors |
| Constant sheaf, vertex readings, midpoint edges: the sup-nearest global section is the midrange, at D = (max - min)/2; least squares is the mean | derived, computed | each vertex term forces D >= half the range, and every midpoint lies inside [min, max]; SH03 checks supDistance on 300 random assignments and a grid of 201 constants | new prose |
| c <= D_mid <= hops c, and D_mid <= D_mean <= 2 D_mid (hops: graph distance from the coldest to the hottest mote) | derived, computed | each edge gap <= 2c along a shortest path; the mean lies in [min, max]; 300 random checks | prose: "between c and c times the diameter, the least-squares one below twice that" |
| Lab graph diameter 11 edges, with or without mote 18 | computed | SH03.diameter, data check | |
| With mote 18 withheld, D_mid / c runs 1.41 to 3.62 over all 144 half hours; with all motes it falls to 1.009 (Tuesday, 18 stuck) | computed | SH03 data check | prose "1.4 to 3.6", "1.01 c" |
| Tue 21:00: radius 49.83, sup-nearest section 71.66, mean 24.66, mean with 18 withheld 22.71 C | computed | SH03 data check; headless Fig 3 readout | prose "71.7", "24.7", "22.7", "50 C"; replaces the cut "drags the mean by about two degrees" |
| Fig 5 set-up: the 15 half hours Sun 00:00 to 07:00 (50 or 51 motes reporting); per half hour 20 random orders of the reporting motes (mulberry32, seed 1), faulty set = first k; each faulty mote reads +delta, filled gaps move with it through the fill map; error = abs(fused - least-squares section of the clean filled readings) | computed (simulated faults on real readings) | page code and SH03.breakdown | caption says simulated; one sign of fault on purpose (see dropped ideas) |
| Least squares moves by about k delta / 51 | derived, computed | exact when no faulty mote neighbours a gap; median at k = 10 is 50/51 to 1e-9, 90th percentile 1.01 because a fill moves with a faulty neighbour | "exactly" in the first draft was false and was changed to "about" |
| Defaults (delta 5, eps 1), k = 10: least squares 0.98, median 0.25, consensus 0.04 C; ratio median/consensus 6.1 | computed | SH03 data check, headless readout | prose "five to six times": across 20 master seeds the ratio is 4.9 to 6.1 (20 of 20) |
| Median and consensus both break (median error > delta/2) at k = 26; the consensus 90th percentile breaks at 22; at k = 25 the largest piece keeps 13 to 14 motes | computed | SH03 data check (seed 1). 20 master seeds: median at 26 in 20/20; consensus at 26 in 19/20 (25 once); 90th percentile at 22 in 19/20 (21 once); kept 13 to 14 in 20/20 | prose "26", "22", "about thirteen" |
| delta = 2 C (under 4 c0): consensus within 0.02 C of least squares at k = 10 | computed | data check; identical (diff 0.000) in 20 of 20 master seeds | prose "barely cut" |
| eps = 0.3 C with no fault: the consensus piece keeps 47 of 51 | computed | data check; no randomness at k = 0 | |
| Existing: Sunday night radius 0.56 to 0.76; Mon 07:00 to 12:00 radius about 4 with 21 to 31 edges >= 1 C; Mon 03:00 worst edge 14-18 (1.63) with every other threshold <= 0.63; mote 18 63.8 C at Tue 00:00, about 122 C from 05:30 | rechecked, computed | node with the page's fill (audit.cjs) | all agree with the prose |
| Existing: Fig 4 (was Fig 3) 70% at abs(delta) = 3 c0 and 8% at 2 c0 for eps = 1.05 c0; 3994 trials | rechecked | headless readouts | unchanged |
| Robinson 2020 Sec. 9 (larger radius on unions of stars), Example 4 (circumcentre), mote 18's 01:30 to 05:00 silence sentence, "seven or eight other motes", "mean dragged about two degrees" | cut | | prose cut; Sec. 9 and Example 4 dropped from the footer references; the silence is still drawn (hatching) and named in the Fig 2 caption |

No existing claim was found wrong. Small fixes: Fig 1's readout quoted only the loose floor c/(1+K);
code comments still called the heatmap Figure 3; at 390 px Figures 1 and 2 were 863 and 918 px tall
and are now 823 and 859 (graph panel and strip shortened).

Ideas tried and dropped:

- Fusion error as sensors are added to the cover: the lab has no ground truth, so it would need
  simulated readings, and on the made-up Figure 1 scene it only shows averaging noise down.
- Mean against median alone as faults increase: textbook breakdown points (1/n and 1/2); kept only
  as baselines for the consensus rule, which is the sheaf's own contribution.
- The radius over time against the nearest section's distance, as a time series: Figure 2's strip
  already plots the radius over time, so it became the (c, D) scatter, which shows the floors.
- Faults of random sign: they partly cancel in the mean and blur the comparison; all faults read high.
- All 42 Sunday half hours for Figure 5: daytime radii up to 2.3 C mean one eps cuts the room's
  gradient by day and not by night, so the figure uses the 15 quiet half hours.

### 04 enrichment

Commit 2e5596b.

Article: `docs/sheaves/04-sheaf-laplacian.html`. Helper: `docs/sheaves/lib/04-laplacian.js` (global `SH04`,
15 checks in `node scripts/series-test.mjs sheaves`). Two new figures: Figure 4 (time to agreement on six
graph families, measured by RK4 against the bound ln(1/eps)/lambda) and Figure 6 (median synchronization
error by neighbours and corrupted share, 20 layouts per cell, linked to Figure 5). The old Figure 4
(synchronization) is now Figure 5 and gained a neighbours control. Nothing in the page is fetched; all data is
simulated and labelled so. No scripts were needed.

Prose (paragraphs outside figures, KaTeX text included, counted headlessly): 1579 to 1029 words (-35%).
Captions: 552 to 299 words (213, 149, 89, 101 before; 50, 49, 50, 50, 50, 50 after).

| claim | verdict | source or derivation | note |
|---|---|---|---|
| Fig 1 default splits {A, C, F, H} from {B, D, E, G}; AB flip gives lambda_min 0.276, cycle B-A-C; census 1 / 13 / 39 / 11 classes; AB 0.276, CG 0.354 | computed, rechecked | headless readouts this session | unchanged, all agree with the earlier ledger rows |
| Fig 3 at 90 deg: 0.06815 (n = 6), 0.01711 (n = 12) | computed, rechecked | headless readouts | unchanged |
| Fig 5 (old Fig 4) default: 182 edges, mean degree 9.1, median 9.5 deg, worst 39.0 deg; 60% corrupted median 67.5 deg | computed, rechecked | headless readout; SH04 check "Fig 5 default"; node audit with the page's generator | unchanged; the generator moved into `SH04.syncLayout` and draws the same numbers in the same order |
| Relative gap averages 0.86 / 0.32 / 0.14 with mean median error 3.0 / 10.4 / 32.4 deg (30 layouts, 10 deg noise); default layout 0.04 at 50%, 0.19 at 60% | computed, rechecked | node rerun with the page's generator and Sheaf.symEig | prose kept, shortened; the raw-gap sentence (0.64 to 0.41) cut for length, its ledger row stands |
| Singer recovers n = 400 angles from a full set of offsets of which 90% are outliers | sourced | arXiv:0905.3174 abstract, opened this session | the 1/sqrt(n) threshold in the old ledger row 22 could not be read in the PDF this session (no text extraction); it is not stated on the page |
| Fig 4: smallest nonzero eigenvalue is 2 - 2cos(pi/n) (path), 2 - 2cos(2pi/n) (cycle), 2 - 2cos(pi/n) (cycle with one -1 edge), 2 - 2cos(pi/s) (s x s grid), n (K_n) | derived, computed | path P_n spectrum 2 - 2cos(pi k/n); signed cycle with holonomy -1 is the phase-pi magnetic cycle, 2 - 2cos((2k + 1)pi/n); grid = P_s box P_s; SH04 check: closed forms match Sheaf.symEig to 1.6e-13 at every drawn size | |
| The cycle with one enemy edge has H^0 = 0 and drains at exactly the path's rate | derived, computed | lambda_min = 2 - 2cos(pi/n) = path lambda_2 (above); SH04 check at n = 64; measured 2148 vs 2151 at 0.1% | |
| Fig 4 measured time never exceeds ln(1/eps)/lambda; equals it on K_n | derived, computed | ||x(t) - x_inf|| <= e^{-lambda t} ||x(0) - x_inf|| from the eigen-sum; on K_n every nonzero eigenvalue is n, so it is an equality. SH04 check: 153 of 153 (3 eps x 51 graphs) within 1e-3 of or under the bound; K_n within 1.4e-4 (RK4 step error) | RK4 step h = 0.25 / max degree; a first try at h = 1 / max degree overshot the bound by up to 8% (integrator error, not physics) |
| RK4 time agrees with the eigendecomposition | computed | SH04 check: path on 64, spike start, 2151.213 both ways (bisection on Sheaf.heat) | |
| Fig 4 readout at 0.1%: 16 to 64 vertices multiplies the time by 14 (path, bound 16), 14 (cycle), 3.4 (grid, bound 3.8), 1.3 (random 4-regular), 0.25 (K_n) | computed | SH04 check (14.02, 13.89, 3.44, 1.26, 0.25); headless readout | at 1e-6 the path factor is 15.1 against 16: the dots close in on the lines as eps shrinks (ratio 0.75 at 0.1%, 0.88 at 1e-6 for the path on 64) |
| Random 4-regular graphs (seeded pairing model, n = 6 to 64): simple, connected; lambda_2 0.80 to 1.05 for n = 16 to 64 | computed | SH04 checks | small n are not expanders (n = 6 is K_6 minus a matching, lambda_2 = 4); prose says "hardly at all", which is the n = 16 to 64 range the readout quotes |
| "The path and the cycle slow down like n^2, the grid like n, ... the complete graph speeds up" | derived, computed | closed forms above: 1/lambda ~ n^2/pi^2, n^2/(4pi^2), n/pi^2, 1/n | |
| Complex inverse iteration (`SH04.bottomPhases`) gives the same estimate as Sheaf.symEig on the real 80 x 80 form | computed | SH04 check on five settings: per-vertex errors agree to 1.6e-6 deg; offline over all 1400 instances of the page's 10 deg table (K = 4 to 39, 0 to 90%; scratch val6.cjs): per-layout median errors agree to 0.011 deg, cells to 0.0004 deg | used for Fig 6 because symEig takes 21 ms per instance; the page computes a 1400-instance table in under 1 s in Chromium |
| Fig 6 at 10 deg noise: seven neighbours reach a 45 deg median at 70% corrupted (40.6 at 60%, 49.3 at 70%); all 39 neighbours at 90% (13.5, 27.1, 61.4 at 70, 80, 90%) | computed | SH04 check (medians over seeds 1 to 20 of each layout's median error); headless readout "60% with 4 or 5; 70% with 7 or 10; 80% with 14 or 20; 90% with all 39" | these are medians over 20 layouts; individual layouts scatter (readout gives the middle half, e.g. K = 10 at 60%: 24.2 to 35.3 deg) |
| Fig 6: noise 0 and 10 deg give identical 45 deg steps; at 30 deg only the 14-neighbour row moves, by one column (80% to 70%) | computed | headless readouts at all three noise levels | prose: "moves where a row crosses 45 deg by at most one column" |
| Fig 6: seven neighbours, nothing corrupted: 2.5 deg at 10 deg noise, 7.9 deg at 30 deg | computed | SH04 check | not on the page after the prose cut; kept as a check |
| "More neighbours hold out longer, then fail more abruptly" | computed | 10 deg table: all 39 go 13.5 to 61.4 between 70% and 90%; seven go 12.0 to 49.3 between 30% and 70%; four go 15.4 to 50.5 between 20% and 60% | qualitative, from the table the page computes |
| A random guess scores about 75 deg (median error after the best rotation) | computed | SH04 check: median of 2000 draws of 40 uniform truths and guesses, 75.2 deg | the 90% column reads 61 to 74 deg |
| K = 3 dropped from Fig 6 | computed | 4 of 20 K = 3 layouts are disconnected, so the bottom eigenvector is not unique and the error is meaningless there | rows are K = 4, 5, 7, 10, 14, 20, 39 (mean degree 5.0 to 39) |
| Fig 5 "on a regular graph the two methods agree exactly" | derived | L = D - H with D = dI; unchanged from the earlier ledger | true of the K = 39 setting now offered |

Ideas tried and dropped:

- Seed 2, the spectrum against one edge's rotation angle: on a cycle this is the existing Figure 3 (holonomy is the twist on one edge). On a graph with more loops the picture is the same chart with different data, and the location effect (a bridge's twist gauges away, rim vs chord) repeats the census's point in Figure 1.
- Seed 1 as a scatter of measured rate against lambda across a zoo of sheaves: the dots lie on y = x by construction, which shows nothing a reader would not expect. Time against n by family, with the bound as lines, carries the same check and shows the exponents.
- Random starts for Figure 4: one start per graph made the path's time jump around (36.7 at n = 12 against 36.9 at n = 8) because the start's weight on the slowest mode varies; a knocked vertex is deterministic and gives a smooth ratio of 0.75 to 1.
- Singer's 1 - 1/sqrt(n) threshold drawn on the complete-graph row: not read in the primary source this session, so not drawn.
- Precomputing Figure 6: unnecessary once the complex Hermitian inverse iteration replaced the 80 x 80 Jacobi solver (about 0.6 ms per estimate in Chromium).

### 05 enrichment

Commit 3c743c3.

File: `docs/sheaves/05-discourse-sheaves.html`. Helper: `docs/sheaves/lib/05-discourse.js` (global `SH05`, 13 checks in `node scripts/series-test.mjs sheaves`). Precompute: `scripts/sh-05-learned-lies.mjs` writes `docs/sheaves/data/05-learned-lies.js`. No external data and no new sources: the karate club graph is the NetworkX copy the page already used (now held once, in the helper), and every new number is computed in the page or by the committed script and re-derived by `SH05.runChecks()`.

New figures: Figure 3 (how many stubborn members decide the club: exact dim H^0(G, U; F) against the number pinned, four kinds of order, d = 1 to 4 topics) and Figure 6 (the joint opinion-and-map flow on the whole club: strip plots of lies and changed minds over alpha/beta, 24 simulated starts per column, with the selected run rerun in the page and drawn on the club). Old Figures 3 and 4 are now 4 and 5; their readouts were renumbered.

Words (body paragraphs, excluding captions, readouts, subtitle and footer): prose 2643 to 1542 (-42%); captions 649 to 303 (four existing captions 116, 208, 135, 190 cut to 50, 48, 49, 50 without the "Figure N." label; new ones 46 and 48).

| claim | verdict | source or derivation | note |
|---|---|---|---|
| dim H^0(G, U; F) = 0 iff the stubborn set decides everyone's final opinion (harmonic extension unique) | sourced, derived | Hansen and Ghrist 2021 Thm 5.1 and the existing ledger row ("unique iff H^0(G, U; F) = 0") | Figure 3's y axis |
| Fig 3 maps: each member R^d, each friendship R, every map a row of d nonzero integers in [-99, 99] from mulberry32(1) | computed | `SH05.intMaps` | labelled "random integer weights" in the caption; footer says seeded |
| Fig 3 ranks are exact | computed | fraction-free (Bareiss) elimination in BigInt, columns ordered so one pass gives every prefix rank (`SH05.relCurve`); matches `Sheaf.relativeH0` (float, tol 1e-9) at d = 3 for 0, 5, 20, 30 pinned: 24, 19, 13, 5 | check |
| The curves do not depend on the draw of the weights | computed | most-connected-first and least-connected-first curves identical for 20 of 20 map seeds at each d = 1 to 4 (explA.cjs in the scratch dir) | with weights in [-9, 9] only 17 to 19 of 20 agreed, so the page uses [-99, 99] |
| d = 1 (generic weights): H^0 = 0 with nobody stubborn, so the plain flow goes to silence and any stubborn set decides the rest | computed, derived | check; generic scalar maps on a graph with cycles have holonomy != 1 | readout only |
| Nobody stubborn: 24 undecided at d = 3 and 58 at d = 4, = d 34 - 78 | computed | relCurve at k = 0; equals the generic count dim C^0 - dim C^1 when positive | readout prints the subtraction |
| A member with fewer friendships than topics has directions nobody hears and must be stubborn | derived | the joint kernel of deg(v) row maps in R^d has dimension >= d - deg(v); a vector there, zero elsewhere, is a global section vanishing off v, so it lies in H^0(G, U; F) unless v is in U. Same mechanism as Fig 1's unexpressed directions | so #{deg < d} is a lower bound on any deciding set |
| Members with fewer friends than topics: 1 at d = 2 (member 12), 12 at d = 3, 18 at d = 4 | computed | degree histogram of the club (deg 1: 1, deg 2: 11, deg 3: 6) | check |
| Most connected first needs all 34 for d = 2, 3, 4; the last member pinned is member 12 (one friend) | computed | check; ties broken by member number, member 12 is the only degree-1 member | prose: "until the very last member is pinned: member 12" |
| Least connected first needs 1, 16, 22 at d = 2, 3, 4 | computed | check | readout |
| Greedy (pin whichever member cuts the undecided dimension most) needs 1, 15, 22; at d = 3 that is 3 more than the 12 forced | computed | search by rank mod 67108859, then the curve recomputed exactly by relCurve; check | prose "a greedy search needs only 3 more"; greedy is a heuristic, so 15 is an upper bound on the minimum, 12 a lower bound |
| 20 random orders need 29 to 34 at d = 3 (1 to 33 at d = 2, 31 to 34 at d = 4) | computed | page readout, shuffles from mulberry32(1..20) | prose "Random choices need nearly everyone" (d = 3) |
| Fig 6 dynamics: eq. 9.1 with scalar stalks, x' = -alpha delta^T delta x, Fu' = beta g x_u, Fv' = -beta g x_v, every map starting at 1 | derived | same field as `Sheaf.jointFlow`; `SH05.learn` agrees with it on the club to t = 5 (max diff 0) | check |
| alpha sum_e F_ve^2 - beta x_v^2 is conserved at every member on the network | derived, computed | proof of their Thm 9.3 (diagonal block of alpha delta^T delta - beta x x^T); RK4 drift 2e-7 at h = 0.01 to t = 40 | check; at h = 0.05 the drift is 1.5e-4 (RK4 does not conserve quadratics exactly) |
| Doubling every opinion is the same as quartering alpha/beta | derived, computed | x -> s x leaves x' = -alpha delta^T delta x homogeneous and scales the map equation by s^2, so beta -> beta s^2; check: identical runs to 1e-15 | ledger only |
| Fig 6 grid: 2 starting modes x 21 ratios alpha/beta in [0, 1] x 24 seeds = 1008 runs to t = 4000, RK4 h = 0.05; 'club' start: sign by the club each member joined, size uniform [0.2, 1]; 'random': uniform [-1, 1] | computed | `scripts/sh-05-learned-lies.mjs` | simulated starts, labelled so in the caption and footer |
| The grid is converged at the resolution shown | computed | 0 of 96 sampled cells (every 4th ratio, seeds 1 to 8, both modes) change lies or changed-mind counts at h = 0.025, t = 8000 | an earlier probe at t = 2000 vs 4000 changed 6 of 264, all near alpha/beta = 0.4 to 0.5, hence t = 4000 |
| Clicking a dot reruns that cell in the page and gets the same counts | computed | headless: 5 cells clicked or stepped by keyboard, both modes, all "the same counts" | readout states it per run |
| Up to alpha/beta = 0.05, all 24 club-start runs end with exactly 11 lies, one on each of the 11 crossing friendships, and nobody changes their mind | computed | grid: 24/24 at 0 and 0.05; 23/24 at 0.10 to 0.15, 22/24 at 0.20, 14/24 at 0.35 | prose |
| With maps alone each lie is told by the member with the stronger opinion | derived, computed | per edge (opinions fixed) F_u ends at x_v (x_u + x_v)/(x_u^2 + x_v^2), negative iff the signs differ and abs(x_u) > abs(x_v); 264 of 264 crossing lies at alpha = 0 (liar.cjs); not claimed for alpha > 0 (251/264 at 0.05, 202/258 at 0.2) | prose says "with maps alone" |
| From alpha/beta = 0.8 on, every club-start run ends with one whole club (17 members) changing its mind and no lies | computed | grid: 24/24 converted, 0 lies at 0.80 to 1.00 (23/24 at 0.65 to 0.75) | prose |
| Around 0.5 runs land on either side or partway | computed | grid at 0.40 to 0.60: lies 0 to 12, changed minds 0 to 17, 1 to 21 conversions of 24 | prose |
| No friendship ends with both ends lying, in any of the 1008 runs | computed | script tally 0 | an observation on these runs, not a theorem for networks (on one edge it is the derived row in LEDGER.md) |
| Every member who changed their mind had alpha deg_v >= beta x_v(0)^2 | derived, computed | per-member conserved quantity with maps starting at 1: x_v = 0 needs alpha sum F^2 = alpha deg - beta x0^2 >= 0; holds in all 1008 runs | ledger only, not in the prose |
| Random start, alpha = 0: 32 to 46 lies of 156 maps | computed | grid | readout only; about one per disagreeing friendship |
| Fig 5 readout "ends with u learns to lie" | wrong grammar, fixed | readout now "...: u learns to lie." | also renumbered Figure 3 to 4 in Fig 5's readouts |
| RETIRED: "Released from the leaders' harmonic extension, that mean is -0.02" | cut | sentence cut for length; the Fig 2 readout still shows it | |
| RETIRED: "the discord never reaches zero ... some friendship always carries a difference"; "member 3 is nearly undecided at +0.02"; "nobody ends more extreme than the two leaders"; asymptote "approached ever more slowly" paragraph text | cut | prose cut; Fig 4 readout still reports the slow asymptote run | |

Existing figures audited headlessly (all presets and buttons): Fig 1 dim H^0 6/6/6/5, stances 0.46, 0.77; Fig 2 discord 15.76, 33 of 34 (not 9), polite discord 0, released polite club +-1.00; Fig 4 Ex 8.2 maps (-0.176, 0.706), Ex 9.5 u at -3.88 says 0.56, mild 0.20, alpha 0.3 v believes 0.84 says -0.12; asymptotes 0.0016 apart at t = 312. All agree with LEDGER.md; the only bug was the Fig 5 readout grammar.

Dropped ideas:
- Time to consensus against the spectral gap across topologies: on the constant sheaf it is log(1/eps)/lambda_2 by construction, so the plot is a straight line the reader can predict; essay 4 already plots log energy against lambda_min.
- Stubborn agents as a count of members pulled to one side (zealot curves): on the constant sheaf this is centrality, guessable; the relative-cohomology version (Fig 3) is the sheaf-specific question Thm 6.1 asks.
- Gap between private and expressed opinion as a distribution: near the transition maps sit close to 0 and the gap is dominated by slowly decaying near-silent edges; counts of sign changes (lies, changed minds) were stable under h/2 and 2T, so Fig 6 uses those.
- An exact minimum deciding set at d = 3, 4: only bounds are shown (12 <= min <= 15 at d = 3, 18 <= min <= 22 at d = 4); the page calls the 15 "greedy", not minimal.

Not verified: Figure 4 (unchanged from before) stacks to 933 px at 390 px wide, over the 800 px guide; left as it was.

### 06 enrichment

Commit 0db5840.

New Figure 6 (stalk width against number of classes, chosen and learned maps, on seeded synthetic
graphs), all six captions cut to 50 words or fewer, prose cut 40%, and `lib/nsd.js`'s series-test
failure fixed. Helper `docs/sheaves/lib/06-stalks.js` (global `SH06`, 7 checks); learned half of
Figure 6 precomputed by `scripts/sh-06-stalks.mjs` into `docs/sheaves/data/06-stalks.js`
(about 8 minutes in node; 600 training runs). Paper source read this session: arXiv:2202.04579v4
LaTeX (Sec. 6 "Synthetic experiments", App. F two-dimensional synthetic experiment).

Word counts (paragraph text outside figures; a math span counts as one word): prose 2652 -> 1590,
captions 638 -> 287 (145, 97, 150, 128, 118 -> 48, 46, 49, 49, 48, and 47 for the new one).

| claim | verdict | source or derivation | note |
|---|---|---|---|
| Synthetic graphs: k classes of 20 nodes, spanning tree across classes then extra edges to 2n edges, 20% within a class; features at radius 1 on the ray at angle 2 pi c / k plus unit Gaussian noise; split 80/20 | computed | `SH06.instance`; check "100 instances: connected, 2n edges, homophily 0.2" over k = 2..6, seeds 1..20 | labelled synthetic in caption and prose |
| O(2) sheaf (F = R(-2 pi c / k)) puts class c on one ray in the limit, for any k | derived + computed | gauge-equivalent to the constant R^2 sheaf (turn class c's stalk by 2 pi c / k); check: 4000 steps leave every node within 6.4e-16 rad of its class ray, k = 3, 5; O(2) diffusion equals plain diffusion in the rotated frame to 6.7e-16 | |
| 32 steps, chosen O(2): 100.0% test accuracy at every k = 2..6 | computed | `SH06` check and Figure 6 readout in Chromium | |
| 32 steps, O(1) signs (sign (-1)^c): 100.0, 63.7, 35.0, 33.0, 20.4% for k = 2..6; features alone 80.6, 60.4, 56.3, 44.8, 37.1% | computed | `SH06` check (k = 2, 3, 6) and node table `scratchpad/sh-06/fixed.txt`; same in the page readout | 20 seeds per k |
| Prop. 13's 2d = 4 class bound "does not show" because it counts one-vs-rest hyperplanes while a softmax layer cuts the plane into sectors | derived + computed | k rays from the origin are separated by argmax of w_c . x with w_c along each ray; k = 5, 6 give 100.0% | Def. 7 is hyperplane separation of each class from the rest (paper Sec. 3); App. F says beyond C = 4 classes are "not guaranteed ... linearly separable in 2D. However, they are still well separated" |
| Plain diffusion ends below chance, near guessing the largest training class (below 1/k because classes are balanced overall) | computed | 32 steps plain: 31.3, 28.7 (node 28.8), 13.1, 13.5, 12.1%; largest-training-class guess 35.6, 20.4, 11.6, 9.8, 8.8% | first tried explanation ("nodes look like their other-class neighbours") was tested and rejected: wrong predictions name a neighbour's class at the random rate (0.65 vs 0.68 at k = 4) |
| Plain k = 3 at 32 steps is 28.7% in Chromium, 28.8% in node | computed | one test node in one seed flips between engines (a borderline fit); no quoted number depends on it | |
| 32 steps learned: rotations 63.1, 37.1, 29.7, 28.3, 17.3%; scalars 79.4, 50.0, 44.4, 31.3, 27.3% | computed (precomputed) | `scripts/sh-06-stalks.mjs`, `data/06-stalks.js`; check recomputes 4 runs and matches their stored counts | |
| Learned rotations beat the features alone on 6 of 100 graphs at 32 steps, learned scalars on 22 | computed | per-seed comparison of `data/06-stalks.js` with `SH06.fixedRow('none')` (2 steps: 9 and 26; 8 steps: 4 and 27) | the 20-seed rule: the "learned below features" claim holds on 94 and 78 of 100 graphs |
| Both learned kinds average below the features alone at every k and depth except scalars on two classes at 2 and 8 steps (81.9, 85.6 vs 80.6%) | computed | `data/06-stalks.js` means against the fixed table | |
| Learned scalars on two classes at 2 steps: median transport -0.995 across classes, -0.517 within | computed | `SH06_LEARNED.scalar[2][0]` (median over all edges of the 20 graphs) | paper Sec. 6 reports negative transport on all edges of its bipartite experiment; here it is negative within classes too |
| With k >= 3 and 8 or 32 steps the learned scalars' median transport is within 0.05 of zero | computed | `SH06_LEARNED.scalar[8]`, `[32]`, rows k = 3..6: largest magnitude 0.044 | matches the WebKB collapse of Figure 5 |
| Learned rotations disagree with the paper's App. F ordering: there the 2-D bundle beat the 1-D sheaf on 3 classes; here learned rotations score below learned scalars at every k and depth | computed | `data/06-stalks.js` | reported as found; not tuned. Two variants checked at k = 3, 8 steps, 10 seeds: 1000 epochs at lr 0.02 (43.3% test, same as default) and 4x larger initial V (35.0%) |
| Learned maps: Phi(x_v, x_u) from the input features, held fixed over the steps; Adam lr 0.05, 300 epochs, no weight decay, no dropout, test accuracy at the last epoch; fixed maps use the same linear layer and recipe | design | `SH06.learned`, `SH06.fit` | paper Sec. 6: "we learn a sheaf at t=0 as a function of X(0), and we keep the sheaf constant over time" |
| Figure 4 caption: "about half a minute" per graph | verified (kept as "about 30 s") | ledger row 153 (25 to 38 s) | |
| Figures 1 to 5 readouts and every number kept in the prose | re-verified | headless runs at 1200 and 390 px, light, dark, reduced motion: F1 16 -> 12 / 20, c = 0.226, lambda_1 0.151; F2 separable at 65 not 64, class 1 only at 180; F3 all Texas/Cornell/Wisconsin percentages; F4 Texas 83.0 / 60.3 / 81.6 / 70.0 and full layer 83.0 / 80.0 / 79.7 / 83.8; F5 50/13, 103/54 deg | no errors found in existing figures |
| Cornell and Wisconsin per-model means (73.8/46.5/74.3/56.8; 84.9/61.6/83.9/72.9) | cut from prose | still in LEDGER.md row 100 and in the Figure 4 readout | prose now says "the same order" |
| "At 120 deg the classes are evenly spaced, as in Proposition 13" | cut | | |

#### nsd.js

`runChecks` read `Sheaf` at call time, but `scripts/series-test.mjs` runs each library's checks right
after loading it and `nsd.js` sorts before `sheaf-math.js`, so it threw. It now falls back to a dense
coboundary Laplacian (delta^T delta built in the check, independent of `applyDelta`) when `Sheaf` is
absent, and names which one it used. In the page and in `tests/sheaves.html` it still uses
`sheaf-math.js`. Also exported more autodiff pieces in `NSD._ops` for the helper. Nothing the page
computes changed: Figure 4 and 5 readouts identical before and after.

#### Tried and dropped

- Learned NSD (the page's Figure 4 models, input network, dropout, early stopping) on small synthetic graphs (40 to 80 nodes): test sets of 16 to 32 nodes made the means too noisy to read a trend.
- Oversmoothing as Dirichlet energy against depth: each operator drives its own energy to zero, so the curves only restate the spectral gap. Depth is instead the control of Figure 6, where plain diffusion's fall below chance and the O(2) sheaf's rise to 100% show it.
- An "ideal" d = 1 sheaf for k > 2 other than signs by class parity: no canonical choice; O(1) maps are exactly signs, so parity is the natural O(1) bundle.

### 07 enrichment

Commit 158ff96.

Two new figures on the three-valued function w with w^3 - 3w = z (helper
`docs/sheaves/lib/07-branching.js`, global `SH07`, 10 checks), one readout bug
fixed, the three tallest figures shrunk at phone width, prose cut 40% and
every caption brought to 50 words or fewer. Figures are renumbered: old 1 to
3 keep their numbers, new 4 (radius per germ) and 5 (loops permute the
germs), old 4 (cover and nerve) is now 6.

Word counts (prose: body paragraphs outside figures, header and footer; each
inline formula counts as one word): prose 2722 before, 1631 after; captions
103, 153, 159, 161 (576) before, 50, 49, 49, 47, 49, 49 (293) after.

| claim | verdict | source or derivation | note |
|---|---|---|---|
| Fig 2 readout after two cube-root loops printed "e^(22πi/3) × the principal value" | fixed | string built as 'e^(' + m + '2πi/3)'; now 'e^(4πi/3)' for m = 2 | readout checked over http after the fix |
| w^3 - 3w = z has a double root exactly at z = -2 (w = 1, 1, -2) and z = 2 (w = -1, -1, 2) | derived | 3w^2 - 3 = 0 gives w = +-1; w^3 - 3w + 2 = (w - 1)^2 (w + 2), w^3 - 3w - 2 = (w + 1)^2 (w - 2) | |
| A branch point is a singularity only of the two germs that meet there | derived | the third root is simple there, so the implicit function theorem continues it analytically | |
| Germ series by reverting s = p1 u + p2 u^2 + u^3 (p1 = 3(w0^2 - 1), p2 = 3 w0) | computed | `SH07.runChecks`: a_1..a_11 at c = -1 + 0.5i agree with the Cauchy integral of the Newton-tracked root (256 points, radius half the true radius) to 2.4e-16 for all three germs | independent of the series |
| True radius = distance to the nearest branch point where the germ's own sheet is singular | computed | `trueRadius` follows the root along the straight segment with Newton steps shrinking quadratically to 1/400^2 short of the point, and asks whether it reaches the double root | radius of convergence = distance to the nearest singularity of the analytic continuation on the disk (standard, Cauchy-Hadamard); no series used |
| Fig 4 default -1 + 0.5i: two germs (w = 1.55 + 0.12i, 0.33 - 0.19i) reach -2 at 1.118, the third (w = -1.88 + 0.07i) reaches +2 at 3.041; fit gives 1.117, 1.117, 3.040 | computed | runChecks entry; readout over http at 1200 and 390 px | caption states the -2 / +2 split |
| Fit log\|a_k\| = A - k log R + gamma log k over k = 12..47 is within 1% of the true radius wherever one branch point is at least 10% nearer than the other | computed | node sweep on a 0.1 grid over [-3.5, 3.5] x [-2.5, 2.5] excluding 0.15 of the branch points: 10809 germs, worst 0.96% when distances differ by more than 10%; runChecks repeats it on a 0.25 grid (1758 germs, worst 0.85%) | |
| Where both branch points are equally far (imaginary axis, the germ singular at both), the fit can miss by up to 10% | computed | same sweep: 35 germs over 2%, all with distance ratio <= 1.046, worst 9.6% (at c = 0, the odd germ w = 0, where even coefficients nearly cancel); runChecks bound "within 10% anywhere" | prose says "up to 10%" |
| gamma near -3/2, the signature of a square-root branch point | computed; derived from memory | default point gamma = -1.53, -1.53, -1.52; 0.1 grid 1st to 99th percentile -1.59 to -1.40. (1 - z/p)^(1/2) has coefficients ~ k^(-3/2) p^(-k) / (-2 sqrt pi) (singularity analysis, Flajolet and Sedgewick, from memory) | |
| Loop a (round -2, based at 0, counterclockwise) swaps the germs sqrt 3 and 0 and fixes -sqrt 3; b (round +2) swaps 0 and -sqrt 3 | computed | `continueWord`, 96 steps per loop, every value a root to 1e-13; runChecks | readout over http |
| ab and ba are the two different 3-cycles; aa and (ab)^3 return every germ | computed | runChecks; Fig 5 readouts for each preset | |
| The commutator a b a^-1 b^-1 winds 0 times round each branch point and is a 3-cycle (sqrt 3 -> 0 -> -sqrt 3 -> sqrt 3) | computed | runChecks (winding by summed angle increments; permutation by nearest base root); default of Fig 5 | |
| Continuing along a word gives the product of its letters' permutations | computed | 20 seeded random 6-letter words at 64 steps per loop | |
| The two loops generate all six permutations, so the three germs lie in one component and the Riemann surface is connected | computed, derived | BFS closure of the two transpositions has 6 elements; transitivity gives one component | |
| With two branch points winding numbers do not decide the outcome; the homotopy class does | derived, computed | monodromy theorem (background); the commutator is the counterexample computed above | qualifies the earlier sentence "with one branch point, the outcome depends only on how many times the path winds round it", which stays |
| Re-expansion's coefficients reach about 4 x 10^18 on the far side of 0 (was "4.4e18 at -1") | computed | `Germs.circuit(sqrt, n, 'reexpand')` peak 4.0e18 to 4.4e18 for n = 6..480 | rounded to cover the readout's 4.0e18 at the default 21 steps |
| Fig 2, 3, 6 heights at 390 px were 954, 896, 976 px | fixed | plane and nerve capped at 260 / 230 px and the surface canvas at 0.7 of its width when stacked, Fig 3 panels 210 px tall: now 837, 816, 862 | desktop unchanged |
| History cut to one paragraph: Leray's 1945 course (Thm 12, constant coefficients, finite closed covers), "faisceau" in the 1946 note on closed sets, Thm 49.2 in 1950 for closed covers, Cartan's exposé of 9 April 1951 (local homeomorphism, credited to Lazard, connected component = analytic function on its domain of existence), Weierstrass / Weyl as the standard account | kept, sourced as before | LEDGER.md 07 rows (Gallica scans, Numdam PDF, Miller 2000) | the Weierstrass / Weyl line remains unsourced and says so on the page |
| Cut: Leray's motive (keeping his mechanics from the German war effort), the CRAS announcement sentence, Cartan's "Hausdorff by analytic continuation" remark, "That is Figure 2 in two sentences", the directions-not-taken paragraph (Curry, Kashiwara-Schapira, Abramsky-Brandenburger) and their references, the intro's Weierstrass sentence, the "off by 2" exact-arithmetic sentence, the "fractional powers" sentence, the second-essay one-piece-cover cross-reference | cut | | PROMPT.md's 07 paragraph still names the directions-not-taken and needs the new figures |

#### Tried and dropped

- Seed: radius of convergence along a path for z^(1/n) and log z against the
  distance to the singularity. Dull: the only singularity is 0, and the page's
  coefficients come from the differential equation with radius |c| built in,
  so the measurement would return what was put in. Moved to w^3 - 3w = z,
  where the radius depends on which germ, not only on the point.
- Seed: monodromy counted, sheet index or helix after k loops for z^(1/n) and
  log z. Figure 2 already shows the sheets (and the log helix) and Figure 6
  multiplies the maps to the same monodromy; it would repeat both. The
  non-abelian loops of Figure 5 are the step the article lacked.
- Seed: gluing on a cover of an annulus where local germs agree on overlaps
  and no global section exists. That is the existing cover figure (now Fig 6).
- A pole on one sheet only, f = 1/(w - w_1) over the existing three functions:
  makes the same point as Fig 4 with an invented function.
- Envelope fits (running maximum of |a_k| over a window of 3 to 7) for the
  radius: worse than the plain fit (median error 0.2 to 1% against 0.04%).
