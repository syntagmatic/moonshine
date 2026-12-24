# Claims: Quasicrystals series

No full fact-check of this series yet. The first table records the leads from
`plans/FACT-CHECK.md` that were settled on 2026-09-27; the Enrichment section
holds a claims block per article from 2026-10-21. Verdicts in the first
table: fine / wrong, fixed / unverifiable.

| page | claim | verdict | source or derivation | fix |
|---|---|---|---|---|
| 02 | "In 1974 Roger Penrose published a small set of tiles ...", then describes the thick and thin rhombs as that set | wrong, fixed | The 1974 paper (Penrose, "The role of aesthetics in pure and applied mathematical research", Bull. Inst. Math. Appl. 10, 1974) gave the six-tile pentagon set (P1). Kites and darts (P2) followed and reached a wide audience through Gardner's Scientific American column of January 1977; the rhombs (P3) came after and appear in Penrose's "Pentaplexity" (Eureka, 1978; Math. Intelligencer, 1979). Wikipedia "Penrose tiling"; Senechal, "What is... Penrose's tiles?" | Now: 1974 set "built from pentagons"; "He soon cut the set down to two shapes, first a kite and a dart and later a pair of rhombs. The rhomb version has unit sides ..." No year given for the rhombs, since sources give 1978 or 1979 |
| 04 | Levine-Steinhardt paper "five weeks" after Shechtman et al. | wrong, fixed | Shechtman, Blech, Gratias, Cahn, PRL 53, 1951, published 12 Nov 1984; Levine and Steinhardt, PRL 53, 2477, published 24 Dec 1984. The gap is 42 days, exactly six weeks. | "Five weeks later" changed to "Six weeks later" |

## Enrichment 2026-10-21

Four articles enriched in one day, one agent each (commits 1c7271c, f2e64a1 and 32e0328,
ccf4058, 2acca59). Each block keeps that agent's claims table and what it tried and dropped;
the commit messages give the figure-by-figure summary. Numbers marked computed come from the
article's helper in `docs/quasicrystals/lib/` (run by `node scripts/series-test.mjs
quasicrystals`, 89 checks) or from the page's own readout, as each row's note says.

### 01 enrichment

Helper `lib/01-words.js` (global `QC01`), 18 checks. The first draft ran two of them (the
comparisons with `QC`) in the browser only; series-test now loads `qc.js` as the browser does,
so all 18 run in node. Words: prose (`<p>` and `<h2>` outside figures, header and footer, KaTeX
rendered) 1,210 to 875; captions 192 to 296 (new captions 49 and 45).

| claim | verdict | source or derivation | note |
|---|---|---|---|
| Fig 1 readout, golden slope at 0.6x and 1.6x window: "2 tile lengths" | wrong, fixed | Tile lengths were classed from the ~25 tiles in view only; over the ~100-tile row a rare third length appears (computed sweep: at the golden slope every width from 0.60x to 1.60x in steps of 0.01 gives 3 lengths except 0.62x and 1.00x) | Readout now classes lengths over the longer row and says "Over N tiles" |
| Fig 1 readout at golden slope, 1.6x window: "Repeats every 13 tiles in this view" | wrong, fixed | The period test accepted a period that repeated 3 times in 42 letters. Golden-slope Sturmian words contain cubes but no fourth powers (critical exponent 2 + phi, Mignosi and Pirillo 1992: from memory) | Test now runs on the ~100-tile row and requires 4 repeats; reports "No period of N tiles or fewer" otherwise. Slope 5/8 button now reads "Repeats every 13 tiles" (it read "No repeat") |
| Fig 1 caption "Try a wider window: a third length appears" | partly wrong, fixed | Narrower windows also give three; at 0.62x there are two (computed sweep above); slope 1/2 gives two at every width | Now "At the golden slope, most other widths add a third length" |
| Fig 1 caption "At that width there are always exactly two tile lengths" | computed | Sweep of slopes 0.30 to 1.20 at 1.00x: always 2 | unchanged |
| Slope 3/5: period 8, five long and three short | computed | Fig 1 readout "Repeats every 8 tiles"; `approxWord(8)` has 5 L | prose shortened |
| Old Fig 3 (now Fig 5) slider range -1 to 1, readout "flipped pairs have swapped LS for SL" | wrong, fixed | A leaving point and its replacement differ by 1/phi in x*. Adjacent chain points differ by 1/phi or 1 in x*, so for gamma above 1/phi two neighbors can cross together and LLS becomes SLL (computed within x in [-60, 60]: 1 adjacent pair at 0.62, 5 at 0.7, 20 at 1) | Slider now -0.6 to 0.6; check `|gamma| <= 0.6: each point that leaves is replaced 1/phi away, neighbors fixed` (1,327 crossings, browser) |
| Old Fig 3 caption "Every red mark in internal space is one swapped pair" | wrong, fixed | Each swap has two red marks, one leaving, one entering (readout: 7 left, 7 entered at gamma = 0.12) | "Red marks come in pairs, one leaving and one entering, and each pair is one swapped LS" |
| Prose "A point leaving at the top edge is always replaced by a point entering at the bottom edge" | wrong for gamma > 0, fixed | Window moving up loses points at its bottom edge: (a, b) with x* in [-1/phi, -1/phi + gamma) is replaced by (a - 1, b + 1), x* + phi, x - 1/phi. For gamma < 0 the roles swap | "A point leaving at one edge is replaced by one entering at the other whose lattice coordinates differ by +-(1, -1)" |
| Captions with gaps where math should be | not a bug | The outline script reads raw HTML; all 57 `data-tex` spans render in the browser | Found instead: `.figure svg { height: auto }` in style.css flattens KaTeX's radical svgs inside figures. Fixed in-page with `.figure .katex svg { height: inherit; }` |
| Fig 2 look-ahead colors in dark mode | fixed | `#475569` slate was near-invisible on the dark figure background | Dark-aware palette; L and S still use the series tokens |
| N_L - n/phi = -x*_n/phi, inside (-1/phi, 1/phi^2] | derived, computed | x*_n = (n - N_L) - N_L/phi = n - N_L phi; window [-1/phi, 1) | Checks: identity along 2,000 tiles; band holds for n <= 20,000 (min -0.6180, max 0.3820) |
| Share of long tiles tends to 1/phi | derived | From the band above, divided by n | Fig 2 readout 0.619 at 160 points |
| Approximant drift per tile: slope 3/5 +0.0070, 5/8 -0.0026, 8/13 +0.0010, 13/21 -0.0004 | derived, computed | Long-tile share F(m-1)/F(m) minus 1/phi; readout, and check that slope 3/5 ends at 13.93 at n = 2,000 | Approximant built in exact integers: window [-F(m-2), F(m-1)), steps -F(m-2) and +F(m-1) |
| Random walk model curve sqrt(n/phi^3) | derived, model | Binomial variance n p(1 - p) with p = 1/phi, and p(1 - p) = 1/phi^3 | Labeled a model curve; random letters seeded (mulberry32, seed 1, button increments) |
| Random seed 1 to n = 2,000 ranges -12.66 to +7.25 | computed | Fig 3 readout | not quoted in prose |
| Chain has k + 1 distinct words of length k | computed | `wordStats` on 5,000 tiles, k <= 30 | Fig 4; prose derives it from the k + 1 intervals |
| Slope 5/8 approximant stops at 13 words | computed | min(k + 1, 13) for k <= 20 | Fig 4 caption |
| Random letters give 2^k words until the sample runs out | computed | 256 at k = 8 in 5,000; 512 at k = 9 in 20,000 | Fig 4 caption |
| R(k) between 2.6k and 3.6k at every sample size | computed | k <= 30, samples 1,000, 5,000, 20,000, 50,000: min 2.65k (k = 20), max 3.57k (k = 21); R matches a brute-force definition for k <= 6 | Fig 4 caption; R(k) = shortest stretch of the sample containing every length-k word that occurs in it |
| Morse and Hedlund: k or fewer words of some length k implies eventually periodic | from memory | Morse and Hedlund, "Symbolic dynamics", Amer. J. Math. 60 (1938); Lothaire 2002 ch. 2 (in the page's references) | Human check wanted |
| Sturmian = exactly k + 1 words of every length k | from memory | Lothaire 2002 ch. 2 | unchanged in substance |
| Window [-1, 1/phi) from the origin gives the substitution word | computed | Check over 377 letters | unchanged |
| Chain from the origin begins L S L S L L S L S L L S L L S | computed | Check; the sentence was cut from the prose | cut |
| "Physicists use the word phason for ... atoms hop between nearby sites" | cut | No source opened | Article 02 to 04 unaffected |

#### Tried and dropped

- Rational approximant defect map (rows of mismatches against the chain as the period
  grows): the mismatches come from the same frequency error Figure 3 already shows as
  drift, so it would have been a second picture of one fact.
- Repetitivity on its own: a periodic row is also linearly repetitive (R(k) = k + 12 for
  the period-13 row), so it only separates the chain from the approximant when shown next
  to the word counts. Merged into Figure 4 as its second panel.

### 02 enrichment

Helper `lib/02-windows.js` (global `QC02`), 21 checks. Words: prose (paragraphs outside
figures, math spans counted as one word) 989 to 739; captions 226 to 288 (old captions 74, 82,
71 to 48, 48, 50; new 50, 50, 45). The first commit reported 991 to 723 from a counter that
skipped the opening paragraph; the true figure there was 805, so the follow-up (32e0328) cut 66
more words.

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
| Every patch of one Penrose tiling occurs in every other ("the plane's version of" 01 Fig 4, per qc-01: 01 Fig 4 is distinct words and R(k) for the chain) | derived; theorem second-hand | a radius-r patch is a positive-area cell of the windows, and any tiling's internal images are dense in its windows (model-set argument, Baake and Grimm ch. 7, not opened this session) | Fig 5 computes it for r up to 6 in four tilings B |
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

#### Tried and dropped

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

### 03 enrichment

Helper `lib/03-inflation.js` (global `QC03`), 23 checks. Words (KaTeX spans counted as one
word; prose is every `<p>` outside figures, subtitle included, footer and references excluded):
prose 921 to 736; captions 190 over three figures (69, 52, 69) to 220 over five (48, 42, 40,
43, 47).

| claim | verdict | source or derivation | note |
|---|---|---|---|
| Fig 5 (was Fig 3): carried-over (red) vertices fill the window of their own panel, flipped and shrunk by phi | wrong, fixed | Computed: at 5 steps, 80 of 191 red vertices lay outside the dashed shape drawn (-W_k/phi in panel k), and 70 new vertices lay strictly inside it; from 3 steps on the figure visibly disagreed with its caption | Multiplying by phi changes the index. Dashed shape in panel k is now -W_{2k mod 5}/phi; readout counts red vertices outside it (0 at every step 1 to 7) and other vertices strictly inside it (0) |
| phi e_j = -(e_{j+2} + e_{j-2}), so multiplication by phi sends index j to -2j mod 5 (1->3, 2->1, 3->4, 4->2) | derived, computed | e_{j+2} + e_{j-2} = 2 cos 144 deg e_j = -phi e_j; the entries of K sum to -2 times the old sum. Checked numerically in QC03.runChecks and by matching each red vertex to its parent (all 1->3, 2->1, 3->4, 4->2, steps 1 to 7) | |
| For indices 1 and 4 the shrunk copy is the whole window, so from two steps on those vertices are all old | derived, computed | -W_2/phi = W_1 and -W_3/phi = W_4 (window circumradii phi and 1, vertex angles 180 and -144 deg). Counted: steps 2 to 7 have no new vertex of index 1 or 4; at step 1 there are 5 new index-1 vertices, on the window edge | step 1 is the ambiguous case where two center indices fit |
| Center index: the walk gives indices only relative to the center's; exactly one of five choices fits from two steps on | computed | Out-of-window counts per choice, steps 2 to 7, have exactly one zero; step 1 has two | The old wording said the walk fixes K "up to adding the same integer to every entry", which changes the index by a multiple of 5 and so does not explain the freedom; reworded to what the code does |
| Fig 5 readout: 890 halves (550 thick, 340 thin) at 5 steps | computed | Counted in the page; QC03 check from the count matrix [[2,1],[1,1]] applied to (0 thick, 10 thin) | |
| At t = 2 only points whose conjugate lies in the half of the window nearest 0 survive | wrong, fixed | 2x* in [-1/phi, 1) iff x* in [-1/(2 phi), 1/2), the window halved toward 0, not its "middle half" (window midpoint is 0.19). Page: 27 of 56 (48%) | |
| Fig 2: only phi and phi^2 reach 100% | computed (unchanged) | Stem list recomputed in node: 251 stems; 1.618 and 2.618 at 56/56; next 2.000 (48%), 2.236 (43%), 3.000 (32%) | |
| t - t* = a sqrt5 forces a = 1, then b in {0, 1} | derived (unchanged) | t* = b - a/phi, so t - t* = a(phi + 1/phi) = a sqrt5; t in (1,3) and |t*| < 1 give 0 < a sqrt5 < 4 | |
| Window [-1/phi, 1) flipped and shrunk is (-1/phi, 1/phi^2] | derived (unchanged) | x* -> -x*/phi maps -1/phi to 1/phi^2 and 1 to -1/phi | |
| Deflation (LS -> L, lone L -> S) of a Fibonacci chain gives a chain of bigger tiles whose conjugates are the old ones times -phi | derived | Kept points are the block starts, conjugate in [0, 1) (a point with x* in [-1/phi, 0) is the middle of an LS). Rescaled by 1/phi their conjugates are multiplied by -phi and fill (-phi, 0], a window of length phi | the window moves; the claim does not name it |
| Fig 3: the 2,584-letter Fibonacci chain deflates 14 times with no failure, ending at 1 letter, every level legal (no SS, no LLL) | computed | QC03.runChecks and page readout | chain starts 600 tiles from the origin, window [-1/phi, 1) |
| Fig 3: a swap of LS to SL moves the point between them outside the window by delta = x* + 1/phi | derived | The swap changes (a, b) to (a - 1, b + 1), so x* grows by 1/phi + 1 = phi; x* + phi - 1 = x* + 1/phi | |
| Fig 3: every caught swap is caught at step floor(log_phi(1/delta)); 305 of 305 in letters 900 to 1,700, 1 not caught (delta = 0.00045 needs 16 steps, the chain allows 14) | computed | QC03.runChecks; page readout recomputes the count | The heuristic (each step multiplies the violation by phi) is in the prose; the exact floor is measured, not proved |
| Fig 3: 306 single swaps in letters 900 to 1,700 | computed | flips(ch, 900, 1700).length | caption number |
| Fig 3 default: swap at letters 1277, 1278, delta = 0.0806, caught at step 5 | computed | QC03 check | |
| Fig 3: periodic chain LSLSLLSL repeated (slope 3/5, the same word as article 01's period-8 approximant) has period 8, 5, 3, 2, 1 after 0 to 4 steps, is all S after 5 and fails at step 6 | computed, derived | QC03 checks and page readout | |
| Fig 3: random chains (P(L) = 1/phi, seeded mulberry32) fail at step 1 (seed 1); seeds 1 to 50 all fail by step 2 | computed | QC03 checks | random button reseeds; readout names the seed |
| Count matrix [[1,1],[1,0]] has eigenvalues phi and -1/phi; frequency of L is 1/phi, L:S = phi | derived, computed | characteristic polynomial x^2 - x - 1 | |
| Fig 4: Fibonacci deviation (#a - N/phi over prefixes of the fixed point) stays in (-1/phi^2, 1/phi], spread 1.000 at generation 21 (28,657 letters) | derived, computed | d = #L - N/phi = -x*/phi with x* in Figure 1's window [-1, 1/phi) | caption: "fill the window of Figure 1, scaled by -1/phi" |
| Fig 4: silver rule a -> aab, b -> a: lambda_2 = 1 - sqrt2, spread 1.000 at generation 11 | computed | QC03 check | |
| Fig 4: period doubling a -> ab, b -> aa: lambda = 2, -1; spread grows by exactly 1/3 per generation from generation 3 (4.667 at 14) | computed | QC03 check | prose: "by a fixed step" |
| Fig 4: a -> ab, b -> aaa: lambda = (1 +- sqrt13)/2 = 2.303, -1.303; spread 22.90 at generation 12, x1.320 over the last generation | computed | QC03 check (ratio within 0.05 of 1.303) | prose: "by a factor near abs(lambda_2)" |
| Unbounded deviation means no strip of fixed width through the square grid holds the chain | derived | The prefix count vectors (#a, #b) are the lattice path; a strip parallel to the frequency direction bounds the deviation | Claim limited to strips through Z^2; it does not say such rules have no model-set description in any internal space (period doubling has a 2-adic one, from memory, not stated) |
| Hat: Smith, Myers, Kaplan, Goodman-Strauss 2023; clusters (metatiles) obey substitution rules; every hat tiling is hierarchical | sourced | arXiv:2303.10798 abstract, opened 2026-10-21: "can form clusters called metatiles, for which substitution rules can be defined", "the hat must form hierarchical, and hence aperiodic, tilings" | wording kept from before |
| "Penrose found his tilings this way, and much of the early theory ... was written in this language" | cut | no ledger row, not needed | |

#### Tried and dropped

- Penrose rhomb counts as their own figure (seed 2): article 02 is adding rhomb frequencies,
  so the counts went into Figure 5's readout instead (thick and thin halves per step).
- Count vectors iterated in the plane converging onto the eigenvector (seed 1): the error is
  exactly (-1/phi)^n, which one sentence says; Figure 4 shows the same eigenvalue doing
  something less guessable.
- Thue-Morse in Figure 4: lambda_2 = 0 and bounded deviation, but it is not a model set, so it
  would have made "bounded spread is the window" misleading. Article 04 already uses it.
- Conway worms or Ammann bars (seed 5): not computable from the existing Robinson code without
  decorating the triangles; skipped for time.
- A discrepancy-against-length plot: article 01 is adding one for the Fibonacci chain, so
  Figure 4 is drawn per generation as histogram strips over four rules instead.

### 04 enrichment

Helper `lib/04-diffraction.js` (global `QC04`), 27 checks. Words, counted on the rendered page
(article text minus figures, references and footer; KaTeX counted once): prose 1,249 to 931;
captions 180 over three figures to 268 over six, each 50 or fewer (Figure 2 66 to 49, Figure 5,
the old Figure 3, 67 to 46).

Sources opened this session: Royal Swedish Academy of Sciences, "Scientific background on the
Nobel Prize in Chemistry 2011" (PDF, nobelprize.org); NIST, "The Nobel Moment: Dan Shechtman"
(nist.gov/node/1109896); M. Baake, "A glimpse at mathematical diffraction theory", arXiv
math-ph/0203006.

| claim | verdict | source or derivation | note |
|---|---|---|---|
| Fibonacci peaks at k = (m + n phi)/sqrt5 with height sinc^2(pi k* phi), k* = (m + n(1 - phi))/(-sqrt5) | fine, derived | With x = a phi + b, x* = b - a/phi: k x + k* x* = m + n for (a, b) = (1, 0) and n for (0, 1), so exp(-2 pi i k x) = exp(2 pi i k* x*) and the normalized sum tends to (1/phi) times the window's transform. Check: k x + k* x* within 3e-13 of an integer on 2,000 points | existing formula, now checked |
| Fig 2: 11 predicted peaks above 0.02, computed heights within 0.001 at N = 400 | fine, computed | readout | existing figure, no bug found |
| Fig 3: 43 peaks with 0 < k <= 3.2 and abs(k*) <= 3, every direct-sum height over 3,000 points within 0.0001 of the window curve | computed | `fibPeaks`, `amp`; check | 7 above 0.1, 24 below 0.01, one below 1e-4 (drawn hollow at the floor) |
| The middles of LS pairs are exactly the points with x* in [-1/phi, 0); share 1/phi^2 (1,146 of 3,000) | derived, computed | x* >= 0 steps by L (x* - 1/phi), x* < 0 by S (x* + 1); x* in [-1/phi, 0) is followed by S and can only be reached by an L step | check 0.382 |
| A flip LS -> SL moves the middle point by (a, b) -> (a - 1, b + 1): x down by 1/phi, x* up by phi, out of the window | derived | x: -phi + 1; x*: 1 + 1/phi = phi. Agrees with 01's "lattice coordinates differ by +-(1, -1)" | |
| Flipped peak height = abs((1/phi)[int_W e^{iwy} + p int_{-1/phi}^0 (e^{iw(y+phi)} - e^{iwy})])^2, w = 2 pi k* | derived, computed | expectation over independent flips (LS pairs never share a letter, so flips are independent); direct sums within 0.0031 (p = 0.25) and 0.0021 (p = 0.5), seed 4 | |
| At p = 1 the window is [0, phi) and every peak returns | derived, computed | [0, 1) plus [-1/phi, 0) + phi = [0, phi); max gap 0.0001 | |
| At p = 1/2, peaks near k* = 0 hardly move, peaks near abs(k*) = 0.8 nearly vanish | computed | peak (2, 3), k* = -0.065: 98.4% kept; (3, 2), k* = -0.789: 0.2% kept | prose |
| Background between peaks 0.026/N unflipped, 0.167/N at p = 0.25, 0.222/N at 0.5, back to 0.026/N at 1 | computed | mean over 300 wave numbers more than 0.01 from any listed peak above 1e-3 | readout |
| On a peak abs(S_N)^2 grows like N^2, diffuse like N | derived, computed | Fig 4 slopes for N 64 to 4,096: Fibonacci 2.00 at (1, 1), 2.03 at the default (-1, 4); random chains 1.01 at (1, 1) | random is the mean of 16 seeded chains |
| Fig 4 default (15th brightest of 36 peaks with I >= 1e-3, (-1, 4), I = 0.016) starts below the random chains and stays above from N = 60 | computed | check; I N^2 = D N gives N = 65 with D measured at N = 4,096 | caption |
| Faintest ranks give slopes above 2 (2.09 at rank 31, 2.21 at rank 36) | computed | finite-size: the bounded discrepancy term is comparable to sqrt(I) N at these N | shown as computed, not tuned |
| Thue-Morse chain: pairs LS and SL each span phi^2, so it has peaks at multiples of 1/phi^2 | derived, computed | TM = image of TM under L -> LS, S -> SL, so tiles pair up; x_{2j} = j phi^2. Weak peak at 1/phi^2: I = 0.0172 at N = 1,024 and 4,096 | |
| At k = 7/(3 phi^2) its squared sum over 2^{m+1} tiles grows like 3^m, i.e. like N^{log2 3} = N^1.585 | derived, computed | S = (1 + alpha) sum_j e^{-2 pi i k phi^2 j} + beta sum_j t_j e^{-2 pi i k phi^2 j}, t_j = +-1 Thue-Morse, abs(beta) = abs(sin(pi k (phi - 1))) = 0.987; at k phi^2 = 7/3 the +-1 sum over 2^m terms is prod (1 - e^{2 pi i 2^j / 3}), squared 3^m exactly (checked m = 1..10); abs(S)^2 / 3^11 = 0.976 vs beta^2 = 0.974; fitted slope 1.59 | |
| Growth between N and N^2 is the signature of singular continuous diffraction; Thue-Morse-type combs have it | sourced, derived | Baake 2002: purely singular continuous spectra "based upon substitution rules of Thue-Morse type"; the chain's non-lattice part is beta times that comb | |
| Thue-Morse is not a model set | derived | regular model sets have pure point diffraction (Hof, Schlottmann via Baake 2002); the N^1.585 growth shows a non-point part | |
| Hof proved the peak formula in 1995 for polytope windows, Schlottmann in general | sourced | Baake 2002: "first proved by Hof for Euclidean internal spaces with polytopal windows ... finally proved in full generality by Schlottmann" | replaces "for every model set with a reasonable window" |
| Fig 5 (old 3): 1,704 Penrose points ("about 1,700"); correlation at 36 degrees 0.88 (Penrose), 1.00 at 90 degrees (square), near 0 (random) | fine, computed | readout | existing figure, no bug found |
| Fig 6: Z^6 with P, P_perp from the six five-fold axes and their phi -> -1/phi conjugates, scaled to orthonormal rows; peaks at P m with height from the window transform at P_perp m | derived, computed | [P; P_perp] is orthogonal, so k.x + k_perp.x_perp = m.n is an integer (check: max error 2.2e-16) | first draft scaled P_perp with P's factor; the check caught it |
| Window: P_perp of the unit 6-cube, a rhombic triacontahedron, tiled by C(6,3) = 20 parallelepipeds, so its Fourier transform is exact | derived, computed | zonotope with no three generators coplanar; Monte Carlo (40,000 points): no overlaps; current check output: union volume 4.3962 vs 4.3525, transform within 0.0089 (the first draft of this row gave 1.038 vs 1.028 and 0.005) | 30 rhombic faces = 2 C(6,2) |
| "the simplest icosahedral model set" | from memory | the canonical P-type cut of Z^6 (vertex set of the 3D Penrose tiling) | wording |
| Zone patterns: two-fold axis 2-fold, five-fold 10-fold, three-fold 6-fold | computed | `symmetryOrder` on spots within the slice, match >= 97% of weight | prose and caption |
| Tilt about x passes axes at 0, atan(1/phi) = 31.72, atan(phi^2) = 69.09 and 90 degrees, so they sit 31.72, 37.38 and 20.91 degrees apart | derived | icosahedron (0, +-1, +-phi) cyclic: edge midpoint (0, 0, phi), vertex (0, 1, phi), face centre (0, phi^2, 1), edge midpoint (0, phi, 0) | button labels |
| Shechtman tilted the sample and found further five-fold, three-fold and two-fold axes at icosahedral angles | sourced | Nobel background p. 4 | |
| 8 April 1982, exposure 1725, notebook "10 Fold ???" | sourced | Nobel background p. 3 | |
| Visiting NBS (now NIST) from the Technion | sourced | NIST page: two-year appointment, back to Technion in 1983 | |
| Rapidly cooled aluminum-manganese alloy | sourced | Nobel background ("rapidly solidified alloys of Al with 10-14% Mn"); NIST gives 86% Al, 14% Mn | composition not stated, per PROMPT |
| Twinning as the usual explanation; more than two years persuading colleagues | sourced | Nobel background p. 4 | |
| First paper with Blech rejected by the Journal of Applied Physics | sourced | NIST page | |
| PRL 12 November 1984; Levine and Steinhardt six weeks later, named them quasicrystals | fine | LEDGER.md row (42 days); Nobel background says "christened" | the Nobel background's own "five weeks" is wrong by the dates |
| IUCr 1992 definition "any solid having an essentially discrete diffraction diagram" | sourced | Nobel background quotes the definition; footnote 2 dates the old one "[prior to 1992]" | year read from the footnote |
| Icosahedrite found in 2009 in a sample from Chukotka, Russia | second-hand | Nobel background p. 11 (refs 40, 41); 2009 is the year of Bindi et al., Science 324, in the references, not opened | |
| Mackay 1982 optical diffraction of Penrose vertices showed discrete spots | sourced | Nobel background p. 8 | |
| "For seventy years" sharp spots meant periodicity | wrong, fixed 2026-12-24 | See 04 fixes below | |
| Pauling proposed twinning explanations until his death in 1994 | cut | from memory; NIST page only quotes a remark | prose cut |
| Cahn's first reaction was twins | cut | NIST page supports it | prose cut, not wrong |
| Many Penrose spots sit on rings whose radii differ by phi | cut | not computed or shown by the figure | |
| The icosahedral alloy is a slice of Z^6 with a 3D window | changed | now "Figure 6 ... a computed icosahedral model set"; the alloy itself is not claimed to be one | |

#### Tried and dropped

- Window-width slider for Figure 3 (three tile lengths, sinc^2 of the new width): true but
  duller than phason flips, which show that disorder acts in internal space.
- One random chain in Figure 4: its squared sum is a random walk's squared distance and gave a
  fitted slope of 0.55 over N 64 to 4,096. The mean of 16 seeded chains gives 1.01.
- A ball-shaped window for the icosahedral model (common approximation): replaced by the exact
  triacontahedron transform through the 20-parallelepiped tiling.
- A digitised Shechtman diffraction pattern: no primary data source; the published figures are
  images, so Figure 6 is a labelled model instead.

## Audit fixes 2026-12-24

From `plans/audit/quasicrystals.md`. The series now has 95 library checks.

### 01 fixes

| claim | verdict | source or derivation | note |
|---|---|---|---|
| The [-1, 1/phi) chain matches the substitution word "read from the origin"; "Article three explains why" | computed | 20,000 letters agree; the [-1/phi, 1) chain agrees on the first 3 only | 03 now carries the argument |
| Fig 3: the chain never leaves the shaded band | computed; mark could not be seen | The band is 1 unit on a 45-unit axis, under the chain's own line | A strip below draws the chain's last 100 tiles at a scale where the band fills it |
| After Fig 5: every finite stretch of one chain appears in the other | derived; condition removed | A word's points fill a half-open interval of positive length in the window, at every offset | The text tied this to small offsets; only the sparse flips need one |
| Figs 2 and 5 at 390px | fixed | Both drew at 560px and scrolled, hiding half of each | Drawn at the figure's own width; Fig 2 shows 16 tiles on a phone, 34 on a desktop |

### 02 fixes

| claim | verdict | source or derivation | note |
|---|---|---|---|
| "Nothing repeats, because the grids never line up again" | not an argument, replaced | A period takes vertex to vertex, so it is P(n) for some n in Z^5 and moves every internal image by P*(n). P and P* have the same kernel on Z^5, the multiples of (1,1,1,1,1), so P*(n) is not 0; repeated, it leaves the bounded window | New paragraph after the window is introduced |
| Without edge marks either rhomb alone covers the plane in a repeating pattern | derived | Any parallelogram tiles by translation | The page did not say its figures leave the marks off |
| Fig 2 opens with a row of hexagons flipped | computed | Shift (0, 0.06): 59 tiles are not in Figure 1's tiling, in one row across the patch and a short one at the rim; each of the 14 new vertices within radius 12 has exactly 3 tiles around it, all new | It opened with 0 red tiles; check `Fig 2 opening`; the button returns to Figure 1's tiling |
| Fig 3: each type fills its own polygonal pieces | computed, now drawn | `pieceEdges`: `typeAreas` cells, outlined where the type changes; the outlines enclose each type's area to 2e-15 | Only dots were drawn before |
| Fig 5: outside the circle the tilings differ | mark could not be seen, fixed | Surrounding tiles were at 16% opacity | Now 36% |

### 03 fixes

| claim | verdict | source or derivation | note |
|---|---|---|---|
| "The points the scaled copy misses are the ones substitution adds", said of the window [-1/phi, 1) | wrong, cut | With L -> LS the added points phi x + phi have conjugates in (-1 - 1/phi^3, -1/phi], outside that window: 8,290 of 21,708 substituted points are not in the chain. It would hold for L -> SL | Found while settling the next row |
| Why the [-1, 1/phi) chain is the substitution word | derived, computed | Long tiles start where x* >= -1/phi^2. Points phi x have conjugates in (-1/phi^2, 1/phi], the added phi x + phi in (-1, -1/phi^2]; together (-1, 1/phi]. The end values belong only to x = -1 and x = -phi. So the word right of the origin is fixed by the rule and starts with L | New paragraph; four checks in `QC03.runChecks`, over 4,181 letters and for both windows |
| Hat: every tiling uses both the hat and its mirror image; the Spectre tiles without reflections and never periodically | sourced | arXiv:2305.17743 abstract, opened 2026-12-24: the hat "mixes unreflected and reflected tiles in every tiling it admits"; Spectres "admit only chiral non-periodic tilings"; same four authors | The page left the reflections out |
| Fig 4: each row is a histogram | fixed | Rows were strips shaded by count and ran together from generation 9 | Bars on each row's own baseline, scaled to its tallest bar, 60 bins; caption gives the interval (-1/phi^2, 1/phi] |
| Fig 1 at 390px | fixed | It drew at 560px and scrolled | Drawn at the figure's own width; the scroll rule is gone from `style.css` |

### 04 fixes

| claim | verdict | source or derivation | note |
|---|---|---|---|
| "For seventy years sharp spots were taken as proof of periodicity" | wrong, fixed | Nobel scientific background, p. 5, opened 2026-12-24: 3-dimensional periodicity "had already been challenged by the discovery of incommensurately modulated structures", treated in superspace by de Wolff (Acta Cryst. A 30, 1974) and Janner and Janssen; "their point-group symmetries allow 3-dimensional periodicity" | Now names the exception and what stayed forbidden, the symmetry |
| Mackay: "the calculation came before the alloy" | unsupported, fixed | Physica A 114, August 1982 (Crossref), is after 8 April 1982, and an optical transform is not a calculation. The alloy was announced on 12 November 1984 | Now "in print two years before the alloy" |
| Fig 5: Penrose rotated by 36 degrees reads 0.88 | computed, explained | At exactly rotated wave vectors (no interpolation) the match is 0.86 over all intensities and 0.99 with everything below 10^-3 clamped to 10^-3; a patch of 6,820 vertices gives 0.90 | Caption says the faint background of the finite patch keeps it below 1 |
| Fig 5 slider label | fixed | It printed a superscript minus and a full-size digit | Now 10 with a true superscript |
