# Enrichment 2026-10-21: lithium-ion 01, The Voltage at Rest

Figures before: staging lattice, three-curve OCV overlay (cathode at 1 - x), per-electrode dV/dx.
Figures after: (1) staging lattice, kept; (2) lattice-gas model, new; (3) electrode balance on a
shared lithium axis, new, absorbs the old overlay; (4) cell slope split into cathode and graphite
parts, rebuilt from the old dV/dx figure. Helper `docs/lithium-ion/lib/01-rest.js` (`LI01`, 36
checks). Measured data `docs/lithium-ion/data/01-chen2020-ocp.json`, written by
`scripts/li-01-chen-ocp.mjs` from PyBaMM's copy of the Chen et al. (2020) LG M50 half-cell OCP
data (pinned commit 1495fe3f). Prose 1018 to 692 words (my count: visible `<p>`/`<h2>` text
outside figures, header included); captions 359 to 177 (142, 111, 106 to 49, 42, 43, 43, without
the "Figure N." labels).

## Curve audit (what each figure draws)

| curve | where | status before | status after |
|---|---|---|---|
| Graphite, `Li.ocv.graphite` | all figures | Chen et al. (2020) fit, caption said so | Same fit. Coefficients match PyBaMM's `graphite_LGM50_ocp_Chen2020` exactly. Against the measured rows: rms 10 mV, worst 0.10 V (at low x where the curve is steep). Plateaus 0.217 to 0.221 V (x 0.18 to 0.21), 0.133 V (x 0.40 to 0.55), 0.092 V (x 0.68 to 0.83) in both fit and data; the measured curve falls to 0.085 V by its last row (x 0.901). Never below 0 V. Figure 3 draws the measured rows as dots |
| NMC, `Li.ocv.NMC` | old Fig 2, old Fig 3 | hand-drawn, caption said so; runs 4.40 V (x 0) to 3.00 V (x 1) | No longer used in 01. Against the measured LG M50 NMC811 it is 0.14 V low at sto 0.3, 0.24 V low at 0.6 and 0.46 V low at 0.9 |
| NMC811, `LI01.nmc811` | Figs 3, 4 | (new) | Chen et al. (2020) positive-electrode fit as transcribed in PyBaMM `nmc_LGM50_ocp_Chen2020`; rms 3 mV, worst 9.5 mV against the measured rows. Used only inside the measured window sto 0.26615 to 0.90593 (4.294 to 3.567 V), plus up to sto 0.2488 at the top of charge (the 4.2 V cutoff is reached at 0.4% of the window past its end). Caption: measured dots, defaults from Chen et al. |
| LFP, `Li.ocv.LFP` | old Figs 2, 3 | hand-drawn, caption said so | **Bug (shared lib, not fixed there):** the lithium-rich corner term has the wrong sign, so the curve turns up at the end that should fall: 3.408 V at x 0.95, 3.424 at 0.98, 3.431 at 0.999. 01 uses `LI01.lfp`, identical except that one sign, so it falls to 3.353 V at 0.999. Plateau 3.42 V, unchanged. 02 and 05 only use x 0.105 to 0.86 of the cathode through `Li.cell.ocvSoc`, so the bump never shows there. Caption of Fig 3 says the LFP curve is hand-drawn |
| Full cell, `Li.ocv.cell` | old Fig 2 | "schematic": cathode at 1 - x over the whole x range, so at x near 0 the cell dropped to about 1.2 V, below the 2.8 V axis floor, with no clip path | Replaced by `LI01.balance` (Fig 3) |

## Claims

| claim | verdict | source or derivation | note |
|---|---|---|---|
| Graphite plateaus near 0.21, 0.13 and 0.09 V (old Fig 1, 2 captions) | sourced, second-hand host | Measured rows in PyBaMM's Chen2020 CSV; see curve audit | Caption now says the plateaus sit near, not on, the ideal stage boundaries |
| Fig 1 filled sites match x | partly wrong, shared lib | `Li.staging.config`: dilute phase fills round(25x)/25, so x = 0.02 shows 10/240 = 0.042 filled; 0.1 to 1 match to within 0.004 | Not fixed (battery-math.js is shared). Status line shows it |
| Opening a gallery pushes the sheets about 10% apart; few-ångström gaps | from memory | Graphite interlayer 3.35 A, LiC6 3.70 A, +10.4% | Kept from the existing text |
| Stage sequence 4, 3, 2, 1 | from memory, labelled ideal | Rudorff-Hofmann ideal sequence; real graphite has 2L between 3 and 2 | Caption says "ideal stage sequence" |
| V = -(1/F) dG/dx | derived | Existing equation | |
| Lattice gas G/RT = x ln x + (1-x) ln(1-x) + (Omega/RT) x(1-x); V = V0 - (RT/F) ln(x/(1-x)) + (Omega/F)(2x - 1) | derived | dG/dx = RT ln(x/(1-x)) + Omega(1 - 2x); V = -(1/F) dG/dx. **The seed formula's interaction term had the opposite sign**, -(Omega/F)(2x - 1), which never folds for Omega > 0 | `LI01.rs` |
| Folds once Omega > 2RT | derived, computed | dV/dx = (RT/F)(2w - 1/(x(1-x))) > 0 at x = 1/2 iff w > 2; check at w = 2 and spinodal at w = 3 | |
| Common tangent horizontal, plateau at V0 | derived | Symmetric g; equal mu at binodal, mu(1/2) = 0; check g(xa) = g(xb) | |
| At w = 3 the phases are x = 0.071 and 0.929, plateau 86% of the range (status line) | computed | Bisection on ln(x/(1-x)) = w(2x - 1) | Check |
| A 90% plateau needs Omega = 3.3 RT, about 8 kJ/mol | computed | w = ln(a/(1-a))/(2a - 1), a = 0.05: 3.27; x RT at 298.15 K = 8.11 kJ/mol | Check. Not a claim about real LFP's Omega |
| Plateau of Fig 2 set at 3.42 V | chosen | Matches the page's LFP plateau | Labelled "set at" |
| LFP plateau near 3.42 V vs Li | from memory | Commonly quoted 3.42 to 3.45 V; the page's hand-drawn curve is built on 3.42 | Primary source not opened |
| NMC811 in an LG M50 slopes 4.29 to 3.57 V over the range it uses | sourced, second-hand host | First and last measured rows: 4.2936 V at sto 0.26615, 3.5672 V at 0.90593 | Check on the fit endpoints |
| LG M50 defaults N/P 1.04, 5.4% lithium lost | derived from second-hand parameters | PyBaMM Chen2020 set: c_max 33133 / 63104 mol/m3, active fractions 0.75 / 0.665, thicknesses 85.2 / 75.6 um. Graphite sites 2.117 mol/m2; NMC window (0.26615 to 0.90593 of 3.1725 mol/m2) 2.030 mol/m2; N/P = 1.043. 100% SOC state c_n 29866, c_p 17038: graphite holds 0.9014 x 2.117 / 2.030 = 0.940 window units, cathode y = (0.2700 - 0.26615)/0.63978 = 0.006, inventory 0.946, so 5.4% of the window's lithium is missing | Defining the cathode's capacity as its measured window is my convention, said in the figure's units |
| 92.2% of cathode capacity usable at 2.5 to 4.2 V; 5.15 Ah over the LG M50's electrode area, rated 5.0 Ah | computed; rating second-hand | `LI01.balance`; Ah = share x window capacity 2.030 mol/m2 x F x 0.065 x 1.58 m2 = 5.587 Ah per unit. Rated 5.0 Ah is PyBaMM's "Nominal cell capacity" | Both labelled in the readout. The resting-voltage window is larger than a rated discharge, which has losses |
| Mean 3.72 V; graphite 91% full at 4.2 V; 8% of the cathode unfilled at 2.5 V | computed | Readout and check at the slider defaults (1.04, 5.4%) | |
| Ten more points of lost lithium take ten points off the window | computed | 0.9224 - 0.8243 = 0.098 at the exact LG M50 values (check); discharge ends where the graphite runs out (cutoff hit at z = 0.026), so only the top moves | 03's new Fig 2 reports "10% gone takes 8%" from the hand-drawn NMC with a 3.0 V cutoff; told li-03 |
| Below N/P = 0.95 the graphite fills before 4.2 V | computed | Scan of N/P at the default loss: first value not anode-limited 0.950 | Check |
| Charging to 4.1 V shrinks the window from 92% to 84% | computed | 0.9224 to 0.8422 | Check |
| LFP cell at defaults: mean 3.23 V (2.0 to 3.6 V cutoffs) | computed | Cutoffs from PyBaMM's Prada2013 LFP set (second-hand); LFP curve hand-drawn | Readout only; charge ends when the hand-drawn LFP runs out of lithium, before 3.6 V |
| NMC cell: cathode part 5 to 10 mV per % from 20% to 80% | computed | `slopeProfile`, 4.80 to 9.63 | Check |
| LFP cell: cathode part 0.15 to 0.45 mV per % from 10% to 90% | computed | 0.150 to 0.44 | Check |
| 94% of the LFP cell's voltage gain from 10% to 95% comes from the graphite | computed | Sum of graphite part over sum of total, 0.940 | Check |
| One millivolt moves the LFP estimate by nearly 5% where both electrodes are flat | computed | 1 / min total (0.21 mV per %) = 4.8% | Check. Supersedes LEDGER row "2 to 6 percent of SOC on the LFP plateau", which was per half-cell |
| Between 20% and 96% only the graphite transitions near 29% and 67% rise above 5 mV per % | computed | Segments above 5: 0.255 to 0.324, 0.652 to 0.676, 0.966 up | Check; the last is the hand-drawn LFP corner |
| 5 mV per % line: a 5 mV error is more than 1% SOC below it | derived | dSOC = dV / slope | Threshold is the page's choice, as before |
| "NMC full cell falls from about 4.2 to 2.9 V" (prose) | cut | Was true of `Li.cell.ocvSoc` | Superseded by the computed window |
| Olivine's thermal stability and low strain give LFP its safety and cycle life | cut | Unsourced | Paragraph removed |
| Old Fig 3 x axis "x (state of charge)" for all three curves | wrong, fixed by rebuild | Graphite's x rises with SOC, a cathode's falls; the figure plotted each against its own lithium fraction | Fig 4 now plots the cell's slope against cell SOC |
| Forced dark mode drew light-theme colours | wrong, fixed in 01 | battery-math.js reads matchMedia at load, and motion.js loaded after it | 01 loads motion.js first. 02, 03, 04 have the same order (told li-0204 and li-03) |

## Tried and dropped

- Specific energy per chemistry from the area under V(Q) beside published cell values: the
  page's LFP is hand-drawn and I could not open a primary source for cell-level Wh/kg, so the
  comparison would have rested on memory. Figure 3's readout keeps the mean voltage instead.
- Incremental capacity dQ/dV: the reciprocal of Figure 4's quantity, so it would repeat it.
- Keeping the old three-curve overlay beside the balance figure: both drew cathode, graphite and
  cell; the balance figure shows the same shapes with real data and real alignment.
- The Afshar et al. (2017) LFP fit from PyBaMM's Prada2013 set: it slopes 60 mV across its
  plateau and dives to 2.5 V at x = 1, and it is a fit to a model cell (arXiv preprint), so it
  did not improve on a labelled hand-drawn shape.
