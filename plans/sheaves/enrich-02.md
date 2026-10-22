# Enrichment 2026-10-21: essay 02, When local sections don't glue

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

## Ideas tried and dropped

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
