# Enrichment ledger: lithium-ion 03, Aging and Failure (2026-10-21)

Two new figures (Figure 2, electrode alignment after lithium and active-material loss; Figure 4,
the Sandia 18650 cycling data), the DLA figure rebuilt on a corrected model, the old Figures 2 and 3
renumbered 3 and 5. Prose 1,483 to 959 words (-35%), captions 384 to 238 words (counted over `<p>`
and headings outside figures, and over `.figure-caption`, with
`scratchpad/li-03/wc.py`). New helper `docs/lithium-ion/lib/03-aging.js` (`LI03`, 15 checks);
data `docs/lithium-ion/data/03-sandia-fade.json` from `scripts/li-03-sandia-fade.py`.

| claim | verdict | source or derivation | note |
|---|---|---|---|
| Schmalstieg et al. 2014 calendar factor exp(-6976/T), about 58 kJ/mol (open FACT-CHECK item) | second-hand, still unverified; no longer named on the page | ScienceDirect returns 403; Semantic Scholar and Unpaywall list no open copy, abstract elided | Prose now says "published fits put E_a roughly between 35 and 60 kJ/mol; this page uses 50". The range rests on Waldmann 2014 (37 kJ/mol, also paywalled, second-hand) and Schmalstieg (58, second-hand). A human with journal access should confirm both numbers |
| 10 °C warmer multiplies k by 1.9 | derived | exp(50000/8.31446 (1/298.15 - 1/308.15)) = 1.924 | replaces "roughly doubles"; 20 °C (3.55) dropped from the prose |
| Figure 1: k set so the layer reaches 20 nm in a year at 25 °C, 80% SOC | computed | Li.aging.seiThickness(1 yr, 298.15, 0.8) = 20.02 nm | model choice, said so in the caption |
| Figure 1: 10 °C warmer adds only about 40% to thickness | derived | sqrt(1.924) = 1.387 | |
| Figure 1 status "ΔR +x mΩ·cm²" (nm x 0.5) | cut | no source for the SEI resistivity; the shared lib's own comment (5e5 Ω per m, "20 nm ≈ 10 mΩ·cm²") is off by 10^4 against its arithmetic (0.01 Ω·m² = 100 Ω·cm²) | readout removed; "capacity" relabelled "model capacity" |
| Stored cells follow √t (Keil et al. 2016) | sourced | Keil et al., J. Electrochem. Soc. 163, A1872 (2016), opened: "the overall trend exhibits a square-root-of-time behavior" | they also find calendar fade rises in steps with SOC, not smoothly; the page's exp(4(SOC-0.8)) is a model |
| SEI a few to a few tens of nm thick | from memory, carried over | series PROMPT states it | |
| "Below roughly 0.8 V vs Li/Li⁺ the electrolyte is unstable" | cut | no source opened | now "at the potential of a charged graphite anode" |
| Figure 2 model: N:P 1.1, cyclable lithium 0.95 of cathode capacity, window 3.0 to 4.2 V, graphite from Chen et al. 2020 fit, NMC from the series' hand-drawn curve | model choices | LI03.align | fresh anode is 14% full at 3.0 V (shared cell window uses 0.14) and 77% full at 4.2 V (shared window uses 0.895; Part 1's 1:1 electrodes have no spare anode) |
| 10% lithium lost takes 8% of the window | computed | LI03.alignRel({lli: 0.1}).rel = 0.920 | check in runChecks |
| The 8% (not 10%) is because the discharge end also slides down | computed | align: top of charge moves from q 0.852 to 0.757 (0.095), bottom from 0.159 to 0.119 (0.040); at the fresh bottom graphite reads 0.27 V and NMC 3.27 V, so neither curve is a hard wall | reconciles with Part 1's Fig 3 (measured NMC811, 2.5 V floor set by graphite running out), where 10 more points of lost lithium take 9.8 points (0.9224 to 0.8243 at the LG M50 values, per li-01), about one for one |
| 10% graphite lost costs nothing (window +1.1%) | computed | alignRel({lamNE: 0.1}).rel = 1.011 | the low-voltage end is set by graphite's rise, so a smaller anode shifts it slightly |
| 10% cathode lost takes 6.6% | computed | alignRel({lamPE: 0.1}).rel = 0.934 | readout only |
| Past about 23% graphite loss the anode is full before 4.2 V | computed | LI03.lamNEToFill({}) = 0.226; with 10% LLI, 0.312 | at 30% the anode fills at 4.11 V |
| Graphite loss beyond the spare capacity leads to plating; a route to the knee | sourced | Attia et al., J. Electrochem. Soc. 169, 060517 (2022), opened: if NE active material is lost "rate-independent lithium plating will occur"; knee pathways include plating and electrode saturation | |
| Calendar fade 69% to 96% of the five-year total across presets (Figure 3) | computed | Li.aging.duty: EV 69.3, phone 71.1, phoenix 76.6, grid 78.4, cabin 96.3 | existing caption claim, rechecked |
| Sandia cycled 86 commercial 18650 cells of three chemistries and published every cycle | sourced | Preger et al., J. Electrochem. Soc. 167, 120532 (2020), opened; batteryarchive.org cell list has 86 SNL cells | one cell (NMC 25 °C 20-80% 3C b) is skipped in the JSON: its record starts at cycle 415, so it has no reference cycles |
| Figure 4 data reduction | computed | scripts/li-03-sandia-fade.py: EFC = cumulative discharge Ah / rated Ah; capacity = discharge Ah / median of cycles 1-3; full-depth cells binned (80 bins, median) after dropping rows outside 0.4-1.3x rated (two-cycles-in-one rows, end-of-test near-zero rows); partial-window cells read at their periodic full-depth check cycles | "below for good" is the last downward crossing, interpolated |
| LFP: every 35 °C cell below 90% within about 1,850 EFC; no 25 °C cell by the end of its test | computed | crossings 1,421 to 1,840 (6 of 6); 25 °C 0 of 6 (tests end at 2,784 to 3,603 EFC) | |
| NMC below 80% after a median of 119 EFC at 15 °C, 476 at 25 °C, 623 at 35 °C | computed | 4 of 4, 5 of 6 and 4 of 6 cells reached it; two 35 °C cells ended at 652 EFC above 80% | Preger et al.: fade rate "increased with increasing temperature for LFP cells but decreased for NMC cells"; NCA "did not exhibit a strong temperature dependence" (page shows NCA medians 462, 397, 337 at 80% and 109, 122, 183 at 90%, mixed) |
| Preger et al. cite earlier work finding lithium plating dominant below 25 °C | sourced | Preger 2020 text, citing Waldmann et al.: "Below 25 °C, the dominant aging mechanism was Li plating" | the page does not claim the Sandia cells plated |
| Full-depth NMC reached 80% after about 450 EFC; neither 40-60% NMC cell had by the end of its test, after at least 1,880 EFC and 9,000 cycles | computed | 0-100% at 0.5C: 437 and 471; 40-60%: ended at 2,306 EFC / 11,148 cycles and 1,883 / 9,120, at 80.7% and 82.8% | replaces the unsourced "500 full-depth cycles ... several thousand at 30% DOD" |
| DLA introduced by Witten and Sander (1981) | sourced | Phys. Rev. Lett. 47, 1400 (1981), APS abstract opened ("a model of random aggregates ... a limit of a model of dendritic growth") | the lattice detail is no longer claimed |
| D_f ≈ 1.71 for 2-D off-lattice DLA (Tolman and Meakin 1989) | sourced | Phys. Rev. A 40, 428 (1989), abstract opened: 1.715 ± 0.004 | settles the FACT-CHECK item; Meakin 1983 no longer named |
| Cryo-EM shows Li deposited from carbonate electrolytes as faceted single-crystal nanowires (Li et al. 2017) | sourced | Science 358, 506 (2017), Europe PMC abstract opened | settles the FACT-CHECK item; "mossy deposits" dropped (not in the abstract) |
| "EVs are often set to stop at 80 or 90% for daily use" | cut | Tesla manual returns 403; no OEM source opened | settles the FACT-CHECK item by removal |
| An iPhone can cap its charge at 80% | sourced | support.apple.com/en-us/108055, opened: "choose a charge limit between 80 percent and 100 percent"; Optimized Battery Charging delays charging past 80% | replaces "phones pause at 80% on long plug-ins" |
| Figure 5: at stickiness 1 the deposit shorts a 100-row gap with 1,256 walkers, a flat layer 9% of the gap | computed | LI03.growToShort(140, 120, 110, 100, 1, 0, seed 20240611) | one seeded run; check in runChecks |
| At stickiness 0.05 shorting takes three times the lithium | computed | 4,025 / 1,256 = 3.2 | |
| A uniform drift fills hollows too | computed | drift 0.3: 3,614 walkers (26% of the gap) | the old text said bias gives "straight, forest-like dendrites" and no bias "mossy": wrong for this model, cut |
| "Shorts in milliseconds" | cut | no source | |
| Cold slows exchange current and solid diffusion | carried over | Part 2's Arrhenius kinetics | |
| Particles crack and expose fresh graphite that grows SEI; some lose contact | from memory, carried over | | |

## Bugs found in the existing figures

- Forced dark mode never reached the figures: `motion.js` loaded after `battery-math.js`, so
  `Li.theme`'s `matchMedia` was the unpatched one and every JS colour stayed light on a dark page.
  Moved `motion.js` first in `<head>`. Parts 02 and 04 have the same order.
- DLA, gap slider: the old range ran to 120 rows on a grid whose anode surface sits at row 110, so
  any gap above 110 put the separator off the grid and the growth could never short.
- DLA, stickiness: a walker that failed its sticking roll was discarded instead of walking on, so
  stickiness only wasted walkers and did not change the shape.
- DLA, bias: the downward bias was taken out of the rightward step, so every walker also drifted
  left by bias/2 per step and the deposit leaned.
- DLA, seeds: the cluster grew from six point seeds on the bottom grid row, 10 rows inside the
  drawn anode, rather than from a flat anode surface; the reported height counted those rows.
- The new model (`LI03.dla`) fixes all four: flat anode, stick-or-keep-walking, symmetric
  horizontal steps, gap 40 to 100 rows. Walkers launch four rows above the front, which in a
  periodic strip fed from far above is equivalent and fast.

## Audit of the DLA figure (FACT-CHECK request)

Stickiness is a fair qualitative stand-in for the ratio of surface reaction rate to diffusion
(low sticking lets walkers reach the hollows, so deposits are denser), once rejected walkers keep
walking. The bias is not a fair stand-in for the applied field: a real field obeys Laplace's
equation and crowds at tips, while a uniform drift smooths the deposit. The slider is renamed
"drift" and the prose says what it does and what it cannot say. The caption now opens "A lattice
toy model, not a cell".

## Tried and dropped

- Severson et al. 2019 (124 LFP cells, data.matr.io): batch files are several GB of MATLAB
  structs; the Sandia set on batteryarchive.org has a public query API returning one row per
  cycle, covers three chemistries, temperature and SOC window, and needed no binary parsing.
- A separate Arrhenius figure: the one number it would check (1.9 per 10 °C) is a one-line
  derivation, and the Sandia figure tests the temperature claim against data instead.
- A two-mechanism knee model: Figure 2 shows the threshold (anode fills) directly from the
  shared curves, and one Sandia NCA cell (25 °C, 0.5C b) shows a measured knee near cycle 420.
