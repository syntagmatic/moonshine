# Enrichment 2026-10-21: quasicrystals 04, Diffraction

Three new computed figures (3, 4, 6; the old Figure 3 is now Figure 5), prose cut and the
Shechtman section rewritten against the Nobel scientific background and NIST's account. Helper:
`docs/quasicrystals/lib/04-diffraction.js` (global `QC04`, 27 checks in
`node scripts/series-test.mjs quasicrystals`).

Words, counted on the rendered page (article text minus figures, references and footer; KaTeX
counted once): prose 1,249 to 931 (down 25%); captions 180 (3 figures) to 268 (6 figures),
every caption at 50 words or fewer (Figure 2 66 to 49, Figure 5, the old Figure 3, 67 to 46).

Sources opened this session: Royal Swedish Academy of Sciences, "Scientific background on the
Nobel Prize in Chemistry 2011" (PDF, nobelprize.org); NIST, "The Nobel Moment: Dan Shechtman"
(nist.gov/node/1109896); M. Baake, "A glimpse at mathematical diffraction theory",
arXiv math-ph/0203006.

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
| Window: P_perp of the unit 6-cube, a rhombic triacontahedron, tiled by C(6,3) = 20 parallelepipeds, so its Fourier transform is exact | derived, computed | zonotope with no three generators coplanar; Monte Carlo (40,000 points): no overlaps, volume 1.038 vs 1.028, transform within 0.005 at two test vectors | 30 rhombic faces = 2 C(6,2) |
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
| "For seventy years" sharp spots meant periodicity | from memory | Laue's X-ray diffraction, 1912, to 1982 | existing claim |
| Pauling proposed twinning explanations until his death in 1994 | cut | from memory; NIST page only quotes a remark | prose cut |
| Cahn's first reaction was twins | cut | NIST page supports it | prose cut, not wrong |
| Many Penrose spots sit on rings whose radii differ by phi | cut | not computed or shown by the figure | |
| The icosahedral alloy is a slice of Z^6 with a 3D window | changed | now "Figure 6 ... a computed icosahedral model set"; the alloy itself is not claimed to be one | |

## Tried and dropped

- Window-width slider for Figure 3 (three tile lengths, sinc^2 of the new width): true but
  duller than phason flips, which show that disorder acts in internal space.
- One random chain in Figure 4: its squared sum is a random walk's squared distance and gave a
  fitted slope of 0.55 over N 64 to 4,096. The mean of 16 seeded chains gives 1.01.
- A ball-shaped window for the icosahedral model (common approximation): replaced by the exact
  triacontahedron transform through the 20-parallelepiped tiling.
- A digitised Shechtman diffraction pattern: no primary data source; the published figures are
  images, so Figure 6 is a labelled model instead.
