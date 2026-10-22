# Enrichment 2026-10-21: 13 Vertex Operators and the Moonshine Module

Page: `docs/modular-forms/13-vertex-operators-and-moonshine-module.html`. Helper:
`docs/modular-forms/lib/13-orbifold.js` (MF13, 21 checks in `node scripts/series-test.mjs
modular-forms`). Sources opened this session: Cheng, Duncan and Harvey, "Umbral moonshine and
the Niemeier lattices", arXiv 1307.5793 (PDF text, sec. 1 and sec. 2.2 eqs. 2.8 to 2.10,
Table 2); OEIS A008408 and A000521 (as in the 2026-09-25 ledger rows, rechecked in MF13).

Figures before: dictionary table (computes nothing), grade decomposition browser (a lookup
of the lib's tabulated McKay sums, the same content as Part 12's first figure), graded
dimensions of four VOAs. After: graded dimensions (kept, rewired to MF13, the V-natural
stacked split replaced by J as the target), the Niemeier lattices (new), what the orbifold
keeps, drops and adds (new).

Words (text of `p` and `li` outside figures): prose 1681 to 1081 (-36%); captions 118 to 133
(three captions; the 87-word graded-dimension caption cut to 36).

| claim | verdict | source or derivation | note |
|---|---|---|---|
| Dictionary table (q-power = grade, coefficient = dim, J = gdim, T_g = graded trace) | cut | | figure removed; the prose keeps "for g = 1 the traces are dimensions" |
| Grade decomposition browser (c(1..3) as sums of irreps) | cut | | duplicated Part 12 Fig 1; prose now points to Part 12 |
| Graded-dimension figure: V-natural bars split untwisted/twisted in proportion on a log axis | cut | | misleading on a log axis (flagged 2026-09-25); the split now lives in the trade figure on a linear axis; the fourth button shows J itself |
| Graded-dimension readouts: p(k) 1,1,2,3,5,7,11,15,22; 24 bosons 1,24,324,3200,25650; Leech VOA 1,24,196884,21493760 = j - 720 | computed | MF13.series (BigInt products); checks "one boson", "24 bosons", "Leech VOA weights 0..3" | unchanged values, now from the helper |
| "The Leech lattice VOA matches J from weight 2 on but has 24 states at weight 1" (caption) | computed | Theta/eta^24 = j - 720 vs J = j - 744; MF13 J and leech arrays agree at k >= 2 | |
| Niemeier classified the even unimodular rank-24 lattices in 1973; there are 24; only Leech has no roots | sourced | CDH 1307.5793 sec. 1 ("In 1973 Niemeier classified ... There are 24 of them ... Leech lattice is the unique ... with no root vectors") | |
| The 23 Niemeier root systems (A1^24 ... E8^3) | sourced | CDH eqs. 2.8 to 2.10; Coxeter numbers from Table 2 | MF13.niemeier; check: each has rank 24 and a single Coxeter number h |
| Root counts N2 = 24h: 0, 48, 72, ..., 1104 | computed | roots of A_n n(n+1), D_n 2n(n-1), E6/E7/E8 72/126/240 (standard); summed per component in MF13.lattice; check equals 24h for all 23 | |
| Theta of an even unimodular rank-24 lattice is in M_12 = span(E4^3, Delta), so Theta_L = E4^3 + (N2 - 720) Delta | derived | M_12 is 2-dimensional (Part 5); constant term 1, q^1 coefficient N2; E4^3 = 1 + 720q + ... | equation math-niemeier |
| Theta_L / eta^24 = j - 720 + N2: weight-1 space 24 + N2, weight-2 space 196884 for every lattice | derived and computed | j = E4^3/Delta; check "weight 2" for all 24 | prose "every lattice VOA gets 24 + N2 states at weight 1 but exactly 196884 at weight 2" |
| "Every root costs 24 vectors of norm 4": N4 = 196560 - 24 N2 | derived and computed | Delta's q^2 coefficient is -24; check for all 24 lattices; D24 gives 170064 | |
| Shell counts differ from Leech's by N2 tau(n) (caption: for A1^24, 48 times 1, -24, 252, -1472) | derived and computed | Theta_L - Theta_Leech = N2 Delta; bars drawn from MF13.lattice theta minus Leech's | default selection A1^24 |
| Readout for A1^24: Theta = 1 + 48q + 195408q^2 + 16785216q^3; 72 states at weight 1 | computed | MF13.lattice; 196560 - 1152 = 195408; 16773120 + 48*252 = 16785216 | |
| theta lifts with -1 on oscillators, e^a to +-e^-a; twisted sector with 2^12 ground states at weight 3/2 | sourced (2026-09-25 rows) | Gannon 2004 sec. 4.2; FLM | wording condensed, content unchanged |
| Momentum-0 states: kept = (p24 + b24)/2 with b24 = prod (1 + q^n)^-24 the trace of theta | derived | theta = -1 on each oscillator, so its trace on the Fock space is prod (1 + q^n)^-24 | |
| Shell states: theta swaps e^a and e^-a, so exactly half of each shell's N x p24(k - m) states are fixed | derived | the fixed space of a swap of two equal-dimensional spaces is half their sum, whatever the signs | independent of the lift's sign convention |
| Weight 2: 300 oscillator states + 98280 = 196560/2 kept, 98304 = 2^12 x 24 added, total 196884 | computed | MF13 check "weight 2"; 300 = 24 x 25/2 | |
| Weight 1: 24 oscillators dropped, nothing kept or added | computed | MF13 check "weight 1" | |
| Weight 3: kept 10745856, added 10747904, total 21493760 = c(2) | computed | MF13 check "weight 3" | kept matches the 2026-09-25 plus-part row |
| Dropped equals added at every weight 2..8 (caption: both 98304 at weight 2) | computed | MF13 check; readout states it per weight | |
| "Because V_Leech already had the right dimensions there: j - 720 differs from J only in the constant term" | derived | kept + dropped = c(k-1) = kept + added for k >= 2 | the prose claims it from weight 2 on; checked to weight 8 and implied in general by FLM's gdim(V-natural) = J |
| kept + added = J coefficient at weights 0..8 | computed | MF13 check against A000521 | |
| Aut(V-natural) = M; Griess algebra; Tits 1983-84; 2^24.Co1, 2^{1+24}.Co1 = 2B centraliser | sourced (2026-09-25 rows) | as before | wording condensed only |

## Tried and dropped

- Fock space states of one boson listed as partitions: the partition counts are already in the
  equation and the first figure; listing the partitions themselves adds nothing to the argument.
- Leech theta from E12 and Delta: Part 5 already shows E12 = f0 + (65520/691) f1 with f0 the
  Leech theta series; the Niemeier figure covers the same space with a parameter.
- A Schellekens-style list of other c = 24 orbifolds: no primary source opened this session.
