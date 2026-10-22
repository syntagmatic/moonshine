# Enrichment 2026-10-21: 02 Five Grids and the Penrose Tiling

Three new figures (4 neighborhood shares against window areas, 5 nearest copy of a patch in
another tiling, 6 shifts that do not sum to zero), Figure 3 reworked, prose cut. Helper
`docs/quasicrystals/lib/02-windows.js` (global `QC02`); its `runChecks()` covers every number
below marked computed. Prose words (paragraphs outside figures) 991 to 723; caption words 227
to 291 (old captions 74, 82, 71 to 48, 48, 50; new 50, 50, 45).

| claim | verdict | source or derivation | note |
|---|---|---|---|
| Tiling is the grid scaled up by about 5/2 (Fig 1 caption) | fine, derived | P = sum K_j e_j with K_j = x.e_j + gamma_j + O(1), and sum_j e_j e_j^T = (5/2) I | check `sum of e_j e_j^T is 5/2 times the identity` |
| Fig 1 readout "rhomb with corners K = (...) and three neighbors" | unclear, fixed | it printed one corner only | now "one corner at K = (...); the other three add 1 in position r, s or both" |
| Index is 1, 2, 3 or 4 at every vertex (sum zero) | fine, derived and computed | index = sum of (K_j - x.e_j - gamma_j), five numbers in [0,1), plus sum gamma_j = 0 and sum e_j = 0 | check over 6,198 vertices |
| Index-2 pentagon is phi times index-1; area ratio phi^2 | fine, computed | slices of the projected 5-cube (hypersimplex hulls) | check `index-2 window is phi^2 times index-1` |
| "about 2.6 times as many vertices of index 2 as of index 1" | true asymptotically, cut | area ratio phi^2 = 2.618; Figure 2's patch has 241 and 84 (2.87), and no readout showed it | sentence removed with the ratio paragraph |
| Fig 2: every vertex image inside its pentagon | fine, computed | readout "outside: 0 of 648" at start and after drags | |
| Fig 2 handle changes shifts without translating the tiling | fine, derived | gammaFor adds 0.4 (u e'_j + v e'_j); internal image (u, v), physical image 0 | caption no longer says it |
| Flips come in rows of hexagons, many at once, along a ribbon | fine, computed | node scan of u from 0 to 0.3: each flip event moves 10 to 15 vertices, spread 5 to 7 units along a line and 0.25 across, lines perpendicular to an e_j | not in a runChecks (scratch script) |
| Thick to thin is phi | fine; reason replaced, derived | two families of unit-spaced lines at angle theta cross sin theta times per unit area; 5 family pairs at 72 deg, 5 at 144 deg, so sin 72 / sin 36 = 2 cos 36 = phi | old text credited "areas of pieces of the window"; check `sin 72 / sin 36 = phi`; readout counts e.g. 155 to 92 at radius 8 |
| Fig 3: seven neighborhood shapes; pieces never overlap | fine, computed | `typeAreas` cuts each window by its neighbours' shifted edges; the cell predicts every vertex's own type (0 wrong of 6,198 at radius 40) | the literature's "eight" counts Penrose's edge marks (from memory); unmarked rhombs give seven |
| Fig 3 type colours | bug, fixed | colours were light-only hex (indigo on dark background) and assigned by patch count order, with a tie | fixed order by exact share, dark variants from matchMedia |
| A vertex has an edge along e_j iff its image moved by e'_j lies in the next index's window | fine, computed | 12,396 vertex pairs differing by a unit vector, all joined by an edge (radius 40); type predicted correctly for every vertex at c = 0, 0.01, 0.13, 0.3, 0.5, 0.77, 0.99 | |
| Seven shares are phi^-2 (108-108-144), phi^-3 (108-108-36-72-36), phi^-4 (144-144-72), phi^-5 (144-72-72-72), phi^-6 (72x5 and 36-36-72-36-36-72-72), phi^-7 (36-36-72-72-72-72) | computed | exact polygon clipping, shares match powers to 1e-9 | check `the seven shares are phi^-2 ... phi^-7`; in a disc of radius 40 all within 0.0007 |
| Fig 4 readout values (240 vertices at radius 8, etc.) | computed | counted in the page | |
| Every patch of one Penrose tiling occurs in every other | derived; theorem second-hand | a radius-r patch is a positive-area cell of the windows, and any tiling's internal images are dense in its windows (model-set argument, Baake and Grimm ch. 7, not opened this session) | Fig 5 computes it for r up to 6 in four tilings B |
| Tiling B is not a translate of A | derived | translates differ in internal shift by internal(n), n in Z^5, whose y-coordinate is in Z sin 36 + Z sin 72 = sin 36 Z[phi]; B's offsets have rational nonzero y (-0.21, -0.1, 0.45, 0.25) and sin 36 is not in Q(sqrt 5) | |
| Fig 5 numbers: r = 3 gives 35 vertices and a copy 4.98 away; at r = 6 copies 17.32, 30.25, 30.25, 17.32 away; distance never falls as r grows | computed | `findCopy`, exact integer offsets, radius cut at r - 1e-9 so boundary points match in both tilings | checks `Figure 5: ...` |
| Adding c/5 to every shift leaves the windows in place in the P* plane | derived, computed | sum of e'_j = 0 | check `sum shift does not move internal image` |
| With sum c in (0,1) the index runs 1 to 5; windows are slices at k - c, some decagons | derived, computed | index in (c, 5 + c); slices at c = 0.3: 5, 10, 10, 10, 5 sides | |
| Six to nine new neighborhoods for every c strictly between 0 and 1 | computed | sweep of 999 values: 6 new for c < 0.237 or > 0.763, 8 or 9 between | check samples 199 values |
| A star of ten thin rhombs from about 0.24 to 0.76 | computed | present from c = 0.237 to 0.763 in the sweep (near phi^-3 = 0.236 and 1 - phi^-3) | |
| At c = 1/2 the new neighborhoods hold (9 phi - 13)/4, about 39%, of vertices | computed; closed form by search | area share 0.3905764747; integer search over (a + b phi)/d matched (9 phi - 13)/4 to 1e-11; not proven | check to 1e-9 |
| Sum 1 gives the Penrose shares back; only whole-number sums give Penrose tilings | computed; second clause derived from de Bruijn's theorem (second-hand) | at c = 1 the seven shares equal those at c = 0; for 0 < c < 1 shapes outside the seven appear | |
| De Bruijn: every Penrose rhomb tiling comes from shifts summing to zero, or a limit of such | second-hand | de Bruijn 1981 (Indag. Math. 43), not opened this session; also Baake and Grimm ch. 7 | unchanged wording |
| Five-fold symmetry: 72 deg in physical space is 144 deg in internal space, pentagons invariant | fine, derived | e_j -> e_{j+1} sends e'_j -> e'_{j+1}; slices are centred on internal(gamma) (centroids of the hypersimplex images are 0) | |

## Tried and dropped

- Thick/thin ratio against disc radius as its own chart: noisy and slow (1.685 at radius 8,
  1.584 at 20, 1.599 at 40), and close to article 01's discrepancy figure. Kept as a readout in
  Figure 4 with the exact sin 72 / sin 36 derivation in the prose.
- "Eight vertex neighborhoods": unmarked rhombs give seven shapes; signed edge stars in Z^5 give
  fourteen (seven pairs under point reflection). The eight of the literature need Penrose's
  marks (from memory), so the page counts seven.
- A rose chart of the ten orientations of one neighborhood (five-fold symmetry): the equal bars
  are what the reader expects; left as a derived sentence.
- Conway's constant for the distance to the nearest copy: from memory only, so Figure 5 shows
  the computed staircase without a reference line.

## Notes for the shared files

- In `scripts/series-test.mjs`, `qc.js` goes to `module.exports`, not to a global, so a helper
  cannot use `QC` in node. `02-windows.js` carries a copy of the pentagrid pieces it needs and,
  in the browser, checks the copy against `QC.pentagrid`. Exposing `QC` as a global in node
  (or loading `module.exports` into the sandbox) would let the copy go.
