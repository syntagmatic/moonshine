# Enrichment ledger: lithium-ion 05, From Cell to Pack (2026-10-21)

Two new figures (Fig 2 parallel group, Fig 4 groups first against strings first), an audit of
the four existing ones (now Figs 1, 3, 5, 6), prose cut from 1,966 to 1,253 words (-36%) and
captions from 399 to 294 words (every caption 50 or fewer). Word counts are `<p>` text outside
figures, subtitle included, and `.figure-caption` text. Models live in
`docs/lithium-ion/lib/05-pack.js` (`LI05`), whose `runChecks()` covers the numbers below
(`node scripts/series-test.mjs lithium-ion`, 22 checks).

| claim | verdict | source or derivation | note |
|---|---|---|---|
| NMC cell reads 4.19 V full, 2.88 V empty | computed | `Li.cell.ocvSoc(1/0, 'NMC')` = 4.192, 2.880 | Was "2.9 V"; now uses the page's own 2.88 in the 40 A example too |
| (4.2 - 2.88)/0.03 is over 40 A | derived | 1.32 / 0.03 = 44 A | |
| CC to CV switch at 83% (1C) and 54% (3C) at 30 mΩ; total 82 to 53 min; CV tail 32 to 43 min | computed, checked | `Li.charge.cccv`: 82.9%, 53.7%; 82.1 and 53.2 min; 32.4 and 42.5 min | Unchanged, verified |
| At 60 mΩ a 3C charge takes 83 min, under four minutes faster than 2C | computed, checked | 83.1 vs 86.7 min | Was "four minutes faster"; 3.6 min, so "under four" |
| 13S5P of 3.6 V, 2.9 Ah cells: 47 V, 14.5 Ah, about 680 Wh | derived | 46.8 V x 14.5 Ah = 679 Wh | |
| Fig 2 default (NMC, R_B = 2 R_A = 40 mΩ, 10 A): B starts with 33% of the current and ends with 55% | computed | `LI05.parallel`; shares 33.3%, 55.3% | Ohmic model, labelled as a model |
| Fig 2 default: SOC gap never above 10 points | computed | peak gap 9.7 points | |
| Fig 2 default: after the load stops B pushes about 2 A into A until they level | computed | circulating current at first rest sample 2.2 A (readout); 2.07 A at the cut instant; both cells 1.3% after 30 min | |
| Fig 2 default: group delivers 99% of its charge | computed (readout) | 98.7% | Cutoff is OCV(0) - I R_par, where a matched pair is exactly empty |
| Fig 2 LFP, same R ratio: gap grows to 36 points, A empties with B still at 30%, pair delivers 87%, still 8 points apart after 30 min | computed | gap 36.1; B at 30.2% at the cutoff; 86.5%; 9.7% and 17.3% after 30 min | A dips to -2.6% SOC on the model's curve continued below the cell window (x down to 0.12 below X_EMPTY); stated in the helper, visible on the SOC axis |
| Passive balancing at 100 mA takes 2.5 h to remove 5% of a 5 Ah cell | derived | 0.25 Ah / 0.1 A | Old "bleed currents are typically 50 to 200 mA" cut (from memory) |
| Expected minimum of n normals: about 1, 1.6, 2.5 sd for 4, 12, 96 | computed | `LI05.expectedMin`: -1.029, -1.629, -2.493 | |
| Top balancing, 2% spread: 4-cell string loses 2%, 96-cell 5% | computed, checked | `Li.string.usableMC`: 98.04%, 94.97% | |
| 3% SOC spread without balancing more than triples the loss | computed, checked | none vs top: 6.7/2.0 (3.4x), 10.7/3.2 (3.4x), 16.5/5.0 (3.3x) at 4, 12, 96 | Was "roughly triples" |
| 96 cells of 3.6 V make about 350 V | derived | 345.6 V | Replaces the Model 3 96S46P, 350 V, 75-80 kWh sentence (from memory, cut) |
| Groups first: group spread shrinks by sqrt(m) | derived | sd of a mean of m iid draws | |
| Fig 4 default (96 x 4, 2%): groups first keeps 97.5%, strings first 95.0% | computed | `LI05.arrange`, 200 packs, seed 41; runChecks 300 packs agree with 1 - 2.493 sd / sqrt(m) and 1 - 2.493 sd | Strings first assumes each string is switched out at its own weakest cell (stated in caption) |
| Strings-first loss does not shrink with m; at 46 per group groups first loses under 1% | computed | m = 46: 99.3% vs 95.0% | |
| Coulomb counting with a 1%-of-1C bias gains a point of SOC per hour | derived | 0.01 C x 1 h = 0.01 of capacity | |
| On LFP's plateau a millivolt spans 2 to 6 points of SOC | sourced from Part 1's ledger | LEDGER.md row for 01: 2.2 to 6.2 %SOC per mV | |
| EKF is a correct two-state EKF for the stated model | checked | `Li.bms.estimate`: F = diag(1, a), H = [dOCV/dSOC, -1], P H^T, S, K and Joseph-free P update all match the textbook form; measurement model matches the truth model with measured current | The display equation is the SOC-only form, now introduced as "written for SOC alone" |
| NMC default: guess 15 points off pulled onto the truth at the first update, then within half a point | computed | error under 1 pt at the first logged sample; worst after 5 min 0.29 pt (seeds 3-6: 0.29-0.40) | |
| NMC default: the ±2σ band misses the truth about half the time | computed (readout) | 46% (seeds 3-6: 46-63%) | NEW: the old prose implied only a 2% LFP bias escaped the band. The filter's q0 is white noise per step, so a constant bias is unmodelled |
| LFP: filter drifts across grey plateau spans, corrected near empty, near full and at the mid-curve step | computed | grey spans SOC 0.95-0.71 and 0.54-0.36; slope 3.7 mV/% near 0.6; LFP default EKF worst 5.6 pt; 2% bias 11.3 pt and 53% outside the band | |
| Voltage lookup on NMC off by several points (old prose "up to about ten") | cut | readout 10.8 pts at default | The sentence went in the prose cut; the readout shows it |
| Plett (2004) EKF for vehicle packs | from memory | G. L. Plett, J. Power Sources 134 (2004) 252-292, parts 1-3 | Not reopened |
| Semenov 1928 thermal explosion criterion | from memory | N. N. Semenov, Z. Phys. 48, 571 (1928) | Not reopened |
| Runaway chain: SEI decomposes, separator melts, cathode releases oxygen | from memory | | The old temperatures (90, 130, 165, 200 C; 600-900 C peak) were from memory and are cut |
| Ea 151 kJ/mol, 0.02 K/min at 100 C, 30 kJ, 45 g, about 670 C | computed, labelled chosen | 18200 K x R = 151.3 kJ/mol; self-heating 0.0205 K/min; 30000/45 = 667 K | Prose now says "chosen, not fitted" |
| 0.02 K/min is the onset rate ARC looks for | from memory | | Standard ARC detection threshold; not reopened |
| Default stack: front advances a cell every 18 s | computed | tRun gaps 18.0-18.3 s (first 20.8); last at 198.5 s | |
| Thin band where the front stalls after one to three more cells | computed, FIXED | 1-hour map at 100% SOC: 6 of 196 points partial, counts 2 to 4 | BUG: the old map ran 900 s, and 9 of its 14 "partial" points at 100% (6 of 10 at 50%) were slow fronts still moving, all reaching 12 cells by 1,100 to 2,500 s. Map now counts runaways within an hour via `LI05.thermalCount` (same model, early stop; matches `Li.thermal` at 900 s on 40 settings) |
| At 50% SOC the burning region shrinks to under a quarter | computed | full-propagation points 126 to 28 (22%); including partial 132 to 32 (24%) | Was "shrinks sharply" |
| At 30% nothing on the map spreads | computed | 0 of 196 | |
| Lithium-ion batteries shipped alone by air must be at no more than 30% SOC | second-hand | Search summaries of IATA PI 965 / ICAO guidance (UN 3480, from 1 April 2016); the primary PDFs (ICAO, CAAS, CAD HK) returned 404 | Needs a human check against the current IATA DGR |
| Insulating sheets lower G, cold plates raise h | reasoning | | Old "mica or aerogel" and "vents steer hot gas" cut |
| Old protection-limits paragraph (2.7-4.2 V NMC, 2.5-3.65 V LFP, no charging below 0 C, derating before 60 C) | cut | from memory | |
| Old "drill pack has ten" | cut | from memory | |
| Old "capacity varies by a percent or two in a well-sorted batch" | cut | from memory | |
| Old Tesla Model 3 Long Range 96S46P, ~350 V, 75-80 kWh | cut | from memory | 46 kept only as a slider option |

Other fixes, not claims:

- The page loaded `motion.js` after `battery-math.js`, which caches `matchMedia` at load, so with the
  dark toggle forced every d3 colour stayed light (white rest band, near-white runaway map). `motion.js`
  now loads first in `<head>`. Articles 01 to 04 have the same order.
- The runaway map ran 196 simulations synchronously at load (1.4 s blocking). It now builds one column
  per tick, only once the figure is within 300 px of view.
- Fig 3 (string) on a phone was 817 px tall; its narrow height is now 510 units.

Ideas tried and dropped:

- Balancing over repeated cycles (passive against active, SOC spread against cycle count): the
  equilibrium is a ratio of self-discharge spread to bleed time and needed made-up self-discharge
  rates. It said less than the wiring figure.
- A first-cell-empty stop for the parallel group: a group has no per-cell monitor, and it made LFP
  look worse for a reason the BMS cannot act on. The group stops on voltage instead.
- A fixed cutoff at OCV(0): on LFP's flat curve the 10 A IR drop stopped even a matched pair at 17%,
  hiding the mismatch effect. Replaced by the IR-compensated cutoff where a matched pair is exactly empty.
- A third Fig 4 row, strings first with the whole pack stopping at the first empty cell: string
  currents then depend on string voltages, which needs the full parallel model per pack; left out.
