# 05 Opinion dynamics on discourse sheaves: enrichment ledger (2026-10-21, second wave)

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
