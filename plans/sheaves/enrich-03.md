# Enrichment 2026-10-21: sheaves 03, sensor fusion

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
