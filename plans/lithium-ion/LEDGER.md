# Claims ledger: lithium-ion

Two passes: settled fact-check leads (2026-09-27), then a per-article enrichment
(2026-10-21) that rebuilt figures, recomputed every number and cut what it could not
source. Where an enrichment row supersedes an earlier one, the enrichment row says so.

## Settled leads 2026-09-27

From plans/FACT-CHECK.md.

| page | claim | verdict | source or derivation | fix |
|---|---|---|---|---|
| 03 | SEI activation energy "reported in the 40-60 kJ/mol range" (uncited); code uses 50 kJ/mol | unverifiable as worded, fixed with sources | Waldmann et al., J. Power Sources 262, 129 (2014): Ea = 0.38 eV (about 37 kJ/mol) for cycle aging of NMC/graphite 18650s above 25 C. Schmalstieg et al., J. Power Sources 257, 325 (2014): calendar fade factor proportional to exp(-6976/T), i.e. Ea about 58 kJ/mol. 50 kJ/mol sits inside that span | Parenthetical now cites both and says the page uses 50 |
| 03 | 25 to 45 C "multiplies k by about 4", "about four times sooner", caption "roughly quadruples" | wrong, fixed | exp(50000/8.314 (1/298.15 - 1/318.15)) = 3.55; 25 to 35 C gives 1.92 ("roughly doubles" is fine); sqrt(3.55) = 1.88 | Prose now "about 3.5" and "about 3.5 times sooner"; Figure 1 caption now "multiplies it by about 3.5" and thickness "about 1.4x and 1.9x" |
| 03 | A grid battery doing hundreds of full-depth cycles "is cycle-dominated" | wrong against the page's own model, fixed | Ran Li.aging.duty in node: Grid-tied preset (25 °C, 50% SOC, 0.4 DOD, 365/yr) gives 3.69% calendar vs 1.02% cycle at year 5, 78% calendar; full depth 365/yr gives 48% calendar, level | Sentence now says the Grid-tied preset still loses about three quarters of its fade to the calendar and a full-depth daily cycle only brings cycle fade level |
| 02 | At low current η_ct dominates "because Butler-Volmer is already steep near i ≈ i0" | wrong reason, fixed | Near i0 Butler-Volmer is linear: R_ct = RT/(F i0) = 0.02569/0.6 = 43 mΩ·m² at 25 °C with the page's I0_REF, vs R_OHM = 18 mΩ·m²; η_diff's linear resistance RT/(F i_lim) is under 2 mΩ·m² | Now says the interface acts as a 43 mΩ·m² resistor, more than twice the ohmic 18 |
| 02 | η_ct "settles on the double-layer RC in about a second" | wrong, fixed | Part 4's default Randles values R_ct = 0.15, C_dl = 10^-1.3 = 0.05 give R_ct C_dl = 7.5 ms | "in milliseconds (R_ct C_dl = 7.5 ms with Part 4's default Randles values)" |
| 01 | On a plateau "a millivolt of noise can move the estimate by tens of percent of SOC" | overstated, fixed | Ran Li.ocv.dVdx.LFP over x = 0.1..0.9: 0.16 to 0.44 mV per %SOC, so 2.2 to 6.2 %SOC per mV (full-cell LFP plateau similar, up to 6.1) | "a single millivolt ... moves the estimate by 2 to 6 percent of SOC on the LFP plateau, and a few millivolts of error is worth tens of percent" |
| 01 | NMC full cell is "a gentle S-curve from 4.2 to 3.3 V" | inconsistent with the series, fixed | Li.cell.ocvSoc for NMC gives 4.19 V at SOC 1 and 2.88 V at SOC 0 (X_EMPTY 0.14, X_FULL 0.895) | "falls from about 4.2 to 2.9 V across the cell's usable window" |
| 03 | Df ≈ 1.71 "for 2-D off-lattice clusters, the Witten-Sander result, consistent with the branched morphology seen in cryo-EM of plated lithium" | wrong attribution and wrong morphology claim, fixed (from memory of the literature, not re-fetched) | Witten and Sander, PRL 47, 1400 (1981) simulated DLA on a square lattice; about 1.71 is the off-lattice value from Meakin (PRA 27, 1495, 1983) and later large runs (Tolman and Meakin, PRA 40, 428, 1989: 1.715). Li et al., Science 358, 506 (2017) cryo-EM shows plated Li as single-crystal nanowires (whiskers), not fractal clusters | Credits Witten and Sander with the lattice model and 1.71 to later off-lattice simulations; says cryo-EM shows whiskers and mossy deposits, so DLA captures the tip instability, not the shape |
| 03 | "EVs are often set to stop at 70%" | wrong, fixed (from general knowledge of OEM defaults) | Common daily charge-limit guidance is 80 to 90% (e.g. Tesla's app defaults and recommends a daily limit up to 90%; many OEMs suggest 80%) | "80 or 90% for daily use" |

## Enrichment 2026-10-21

Each article was enriched separately, with its own helper in `docs/lithium-ion/lib/`
(`LI01` to `LI05`, run by `node scripts/series-test.mjs lithium-ion`). At integration the
shared `battery-math.js` got the `ocvLFP` sign fix and three comment fixes (`resistanceRise`
off by 10^4, calendar fade's 3% is the 80% SOC value, the EKF's process noise is white per
step), and Part 5's millivolt sentence was aligned with Part 1.

### 01 enrichment

Figures before: staging lattice, three-curve OCV overlay (cathode at 1 - x), per-electrode dV/dx.
Figures after: (1) staging lattice, kept; (2) lattice-gas model, new; (3) electrode balance on a
shared lithium axis, new, absorbs the old overlay; (4) cell slope split into cathode and graphite
parts, rebuilt from the old dV/dx figure. Helper `docs/lithium-ion/lib/01-rest.js` (`LI01`, 36
checks; 35 after integration, which dropped the check that asserted the shared LFP bug). Measured data `docs/lithium-ion/data/01-chen2020-ocp.json`, written by
`scripts/li-01-chen-ocp.mjs` from PyBaMM's copy of the Chen et al. (2020) LG M50 half-cell OCP
data (pinned commit 1495fe3f). Prose 1018 to 692 words (my count: visible `<p>`/`<h2>` text
outside figures, header included); captions 359 to 177 (142, 111, 106 to 49, 42, 43, 43, without
the "Figure N." labels).

#### Curve audit (what each figure draws)

| curve | where | status before | status after |
|---|---|---|---|
| Graphite, `Li.ocv.graphite` | all figures | Chen et al. (2020) fit, caption said so | Same fit. Coefficients match PyBaMM's `graphite_LGM50_ocp_Chen2020` exactly. Against the measured rows: rms 10 mV, worst 0.10 V (at low x where the curve is steep). Plateaus 0.217 to 0.221 V (x 0.18 to 0.21), 0.133 V (x 0.40 to 0.55), 0.092 V (x 0.68 to 0.83) in both fit and data; the measured curve falls to 0.085 V by its last row (x 0.901). Never below 0 V. Figure 3 draws the measured rows as dots |
| NMC, `Li.ocv.NMC` | old Fig 2, old Fig 3 | hand-drawn, caption said so; runs 4.40 V (x 0) to 3.00 V (x 1) | No longer used in 01. Against the measured LG M50 NMC811 it is 0.14 V low at sto 0.3, 0.24 V low at 0.6 and 0.46 V low at 0.9 |
| NMC811, `LI01.nmc811` | Figs 3, 4 | (new) | Chen et al. (2020) positive-electrode fit as transcribed in PyBaMM `nmc_LGM50_ocp_Chen2020`; rms 3 mV, worst 9.5 mV against the measured rows. Used only inside the measured window sto 0.26615 to 0.90593 (4.294 to 3.567 V), plus up to sto 0.2488 at the top of charge (the 4.2 V cutoff is reached at 0.4% of the window past its end). Caption: measured dots, defaults from Chen et al. |
| LFP, `Li.ocv.LFP` | old Figs 2, 3; Figs 3, 4 | hand-drawn, caption said so | **Bug, fixed in the shared lib at integration:** the lithium-rich corner term had the wrong sign, so the curve turned up at the end that should fall: 3.408 V at x 0.95, 3.424 at 0.98, 3.431 at 0.999. Now falls to 3.353 V at 0.999. 01 first used a corrected copy (`LI01.lfp`); after the fix the two agree to 4e-16 and 01 uses `Li.ocv.LFP`. Plateau 3.42 V, unchanged. 02 and 05 use cathode x 0.105 to 0.86 through `Li.cell.ocvSoc` (05's parallel group can reach 0.95), and every caller there changes by under 1e-8; every figure readout at defaults in 01 to 05 is unchanged. Caption of Fig 3 says the LFP curve is hand-drawn |
| Full cell, `Li.ocv.cell` | old Fig 2 | "schematic": cathode at 1 - x over the whole x range, so at x near 0 the cell dropped to about 1.2 V, below the 2.8 V axis floor, with no clip path | Replaced by `LI01.balance` (Fig 3) |

#### Claims

| claim | verdict | source or derivation | note |
|---|---|---|---|
| Graphite plateaus near 0.21, 0.13 and 0.09 V (old Fig 1, 2 captions) | sourced, second-hand host | Measured rows in PyBaMM's Chen2020 CSV; see curve audit | Caption now says the plateaus sit near, not on, the ideal stage boundaries |
| Fig 1 filled sites match x | partly wrong, shared lib, still open | `Li.staging.config`: dilute phase fills round(25x)/25, so x = 0.02 shows 10/240 = 0.042 filled; 0.1 to 1 match to within 0.004 | Not fixed (battery-math.js is shared). Status line shows it |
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
| Forced dark mode drew light-theme colours | wrong, fixed in 01 | battery-math.js reads matchMedia at load, and motion.js loaded after it | 01 loads motion.js first. 02 to 05 and the series index now do too |

#### Tried and dropped

- Specific energy per chemistry from the area under V(Q) beside published cell values: the
  page's LFP is hand-drawn and I could not open a primary source for cell-level Wh/kg, so the
  comparison would have rested on memory. Figure 3's readout keeps the mean voltage instead.
- Incremental capacity dQ/dV: the reciprocal of Figure 4's quantity, so it would repeat it.
- Keeping the old three-curve overlay beside the balance figure: both drew cathode, graphite and
  cell; the balance figure shows the same shapes with real data and real alignment.
- The Afshar et al. (2017) LFP fit from PyBaMM's Prada2013 set: it slopes 60 mV across its
  plateau and dives to 2.5 V at x = 1, and it is a fit to a model cell (arXiv preprint), so it
  did not improve on a labelled hand-drawn shape.

### 02 enrichment

The loss model moved from inline page code to `docs/lithium-ion/lib/02-load.js` (`LI02`, 17 checks in
`node scripts/series-test.mjs lithium-ion`). Its stylised constants are unchanged (1 C = 3 A/m², i₀ = 0.6 A/m²,
Ea = 40 kJ/mol, R_Ω = 18 mΩ·m², i_lim = 15 A/m² × SOC factor). Three bugs were fixed and two figures added
(Figure 3, current laws; Figure 4, current pulse). The old Figure 3 (ternary) is now Figure 5.

Word counts (text in `<p>`/`<li>` outside figures; captions separately): prose 608 → 601, captions 317 → 253
(81, 90, 125 → 48, 45, 49, 48, 47).

| claim | verdict | source or derivation | note |
|---|---|---|---|
| η_diff in Figures 2, 3 (ternary) "diverges at end of discharge" | wrong, fixed | The page clamped i/i_lim at 0.999, so η_diff sat at −(RT/F) ln 0.001 = 177 mV whenever i > i_lim. With the page's i_lim that happened below graphite x ≈ 0.24 at 1 C, below x ≈ 0.5 at 2.4 C and at every SOC at 5 C (i_lim at x = 1 is 14.9 A/m² < 15). The bands showed a flat 177 mV shelf, and the ternary C-rate path past 2.4 C and SOC path past x ≈ 0.45 were clamp artefacts ("moves toward IR" came from the frozen η_diff) | Discharge now ends where V_cell reaches 2.5 V (`LI02.cutoffSoc`, `cLimit`); bands, cursor and sweep stop there; paths end at the cutoff |
| Figure 2 x-axis "state of charge" | wrong, fixed | The page passed SOC straight to `Li.ocv.cell` as graphite x over 0..1, so OCV fell to 1.72 V (NMC) at the end; Parts 1 and 5 use `Li.cell.ocvSoc`, SOC mapped onto x = 0.14..0.895 (2.88 V NMC empty) | Now `Li.cell.ocvSoc`; i_lim uses the mapped x |
| Figure 1 left panel: particle concentration profile | wrong, fixed | The parabola used c_centre = avg + 0.4·dip, c_surf = avg − 0.6·dip, whose volume average is avg − 0.2·dip, not avg; surface went negative above 4.2 C (dip = 0.18·C); unrelated to the model's η_diff | Now c/c_avg = 1 + r(1.5 − 2.5ρ²), r = i/i_lim: volume average exactly 1, surface 1 − r, the ratio the Nernst term reads. Disk dropped on phones (height 1150 → 860 px) |
| Lower cutoff 2.5 V | sourced | Chen et al., J. Electrochem. Soc. 167, 080534 (2020), opened: "voltage window was also 2.5–4.2V"; rated 5 Ah between 2.5 and 4.2 V | |
| 1 C discharge stops at SOC 0.12 (88% delivered); 3 C at 0.63; NMC and LFP stop at the same SOC | computed | `cutoffSoc` (check). At the cutoff η_diff is diverging, so the OCV curve barely matters (NMC and LFP agree to 1e-4) | prose: "η_diff always reaches it first" |
| Fig 3: small-current resistances 18, 43, 3.5 mΩ·m² at SOC 0.5, 25 °C | computed | R_Ω; R_ct = RT/(F i₀) = 0.02569/0.6 = 42.8; R_diff = RT/(F i_lim), i_lim(x = 0.518) = 7.43 A/m² → 3.46 | check |
| Fig 3 caption and prose: IR passes η_ct at 2.35 C at half charge; cutoff (wall) at 2.47 C | computed | `crossover`, `cLimit` (checks) | Replaces "At high C-rate IR gains ground" |
| Figure 4: R_ct C_dl = 8.6 ms | computed | 0.0428 Ω·m² × 0.2 F/m² = 8.56 ms | C_dl = 0.2 F/m² is PyBaMM's value in its Chen2020 parameter set (packages/pybamm/.../Chen2020.py, opened); not in the paper: second-hand |
| "7.5 ms in Part 4's default circuit" | computed | Part 4 defaults R_ct = 0.15 Ω, C_dl = 10^−1.3 F: 7.5 ms | The two articles' resistances are not one cell: see 04 ledger. Earlier the 02 prose quoted only 04's value |
| Fig 4 pulse resistance after 1 ms, 0.1 s, 10 s: 22.7, 46.3, 47.0 mΩ·m² (1 C, SOC 0.5, 25 °C) | computed | `LI02.pulse`: backward-Euler double layer with Butler-Volmer, Duhamel sum of the sphere kernel driven by the faradaic current; at 10⁴ s it equals the static stack to 0.2 mV (check) | Nonlinear η_ct at 1 C is 85 mV, so the 0.1 s value is below R_Ω + R_ct = 61 |
| Fig 4: η_diff grows as √t (log-log slope 0.50 between 0.1 and 10 s) | computed | check | caption |
| Slowest diffusion mode 4.8 min | derived | τ₁ = R_p²/(4.4934² D), D = 5.9e-15 m²/s, R_p = 5.86 µm → 289 s | marker on Figure 4 |
| Implied solid diffusivity D = 5.9e-15 m²/s at SOC 0.5 | derived | i_lim = 5 F D c_avg / R_p (steady spherical depletion reaching zero at the surface), c_max = 29583 mol/m³ and R_p = 5.86 µm from Chen et al. 2020 Table VII (opened); their fitted graphite D is 1.74e-15 m²/s, so the page's is 3.4× larger; their GITT apparent D spans 1e-14 to 1e-20 m²/s | Ledger only. PyBaMM's Chen2020 set uses 3.3e-14 and 33133 mol/m³, which disagree with the paper's table |
| Sphere kernel | derived | c_avg − c_s = (jR/D)[1/5 − 2Σ exp(−λ²τ)/λ²], tan λ = λ (Crank, Mathematics of Diffusion, constant-flux sphere; from memory, verified in the checks: series and short-time expansion 10√(τ/π) − 10τ + (20/3√π)τ^{3/2} agree to 1.3e-4 at τ = 5e-4..4e-3; first root 4.49341) | |
| 4 C at half charge: the surface empties after about two minutes | computed | `pulse` tEmpty 129 s (36 points/decade), 133 s on the figure's 24/decade grid | prose "about two minutes" |
| A minute after a 100 s, 1 C discharge: 2.2 mV below OCV, read as 11 SOC points on LFP | computed | `at(off, 60 s)` = 2.23 mV; `socError` inverts `Li.cell.ocvSoc` for LFP at SOC 0.5 → 11.0 points (check) | |
| Tafel slope 118 mV/decade at α = 0.5, 25 °C | derived | 2.303 RT/(αF) = 2.303 × 0.02569 / 0.5 = 118.3 | unchanged claim, caption shortened |
| Exchange current i₀ = 0.6 A/m² and Ea = 40 kJ/mol | stylised, unchanged | Chen et al. 2020 Table VI: graphite-SiOx j₀ = 2.95e-2 mA/cm² = 0.295 A/m² at 25 °C (opened). PyBaMM's Chen2020 uses Ea = 35 kJ/mol for the graphite exchange current (second-hand) | Not stated on the page |

Dropped ideas:
- GITT read of D from the √t slope: in this model the voltage factor is the Nernst RT/(F c), not the OCV slope a real GITT uses, so a fitted D would only invert the page's own formula; the slope is also about 0.7 mV/√s under 140 mV of IR and η_ct. Figure 4 shows the √t law instead.
- Ragone curve: delivered capacity is set almost entirely by the diffusion wall (NMC and LFP identical; 0 °C changes 1 C delivery by 1 point because the page's i_lim barely depends on temperature), so energy against power would restate the cutoff readout of Figure 2.
- Separate temperature figure: Figures 1, 2, 3, 4 and 5 already take temperature.

### 03 enrichment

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
| Figure 1 status "ΔR +x mΩ·cm²" (nm x 0.5) | cut | no source for the SEI resistivity; the shared lib's own comment (5e5 Ω per m, "20 nm ≈ 10 mΩ·cm²") is off by 10^4 against its arithmetic (0.01 Ω·m² = 100 Ω·cm²) | readout removed; "capacity" relabelled "model capacity". The shared lib's comment was corrected at integration (20 nm gives 0.01 Ω·m², 100 Ω·cm²; no page reads `resistanceRise`) |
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

#### Bugs found in the existing figures

- Forced dark mode never reached the figures: `motion.js` loaded after `battery-math.js`, so
  `Li.theme`'s `matchMedia` was the unpatched one and every JS colour stayed light on a dark page.
  Moved `motion.js` first in `<head>`. Parts 02 and 04 had the same order (fixed the same day).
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

#### Audit of the DLA figure (FACT-CHECK request)

Stickiness is a fair qualitative stand-in for the ratio of surface reaction rate to diffusion
(low sticking lets walkers reach the hollows, so deposits are denser), once rejected walkers keep
walking. The bias is not a fair stand-in for the applied field: a real field obeys Laplace's
equation and crowds at tips, while a uniform drift smooths the deposit. The slider is renamed
"drift" and the prose says what it does and what it cannot say. The caption now opens "A lattice
toy model, not a cell".

#### Tried and dropped

- Severson et al. 2019 (124 LFP cells, data.matr.io): batch files are several GB of MATLAB
  structs; the Sandia set on batteryarchive.org has a public query API returning one row per
  cycle, covers three chemistries, temperature and SOC window, and needed no binary parsing.
- A separate Arrhenius figure: the one number it would check (1.9 per 10 °C) is a one-line
  derivation, and the Sandia figure tests the temperature claim against data instead.
- A two-mechanism knee model: Figure 2 shows the threshold (anode fills) directly from the
  shared curves, and one Sandia NCA cell (25 °C, 0.5C b) shows a measured knee near cycle 420.

### 04 enrichment

New helper `docs/lithium-ion/lib/04-eis.js` (`LI04`, 16 checks in `node scripts/series-test.mjs lithium-ion`):
complex arithmetic, a two-arc cell, Part 2's loss model as a small-signal impedance (needs `LI02`), seeded
synthetic spectra, a Levenberg-Marquardt complex fit, and the linear Kramers-Kronig test. Three figures added
(3 Bode, 5 two circuits, 6 Kramers-Kronig); the aging figure is now Figure 4. Fixes to Figures 2 and 4 below.

Word counts (text in `<p>`/`<li>` outside figures; captions separately): prose 704 → 700, captions 160 → 260
(20, 48, 86 → 20, 49, 46, 49, 47, 42).

#### Are Parts 2 and 4 one model?

No. They share the circuit structure, not the values. Part 2's model, linearised (`LI04.part2Z`) and divided by
0.9 m² of particle surface so its R_s is 0.020 Ω like Part 4's default: R_ct = 42.8/0.9 = 47.6 mΩ (Part 4: 150),
R_ct·C_dl = 8.6 ms (Part 4: 7.5 ms), and its spherical diffusion (D = 5.9e-15 m²/s, R_p = 5.86 µm) only shows
below about 1 mHz: −Z'' at 10 mHz is 0.63 mΩ, against 0.319 Ω for Part 4's σ_W = 0.08 Ω·s^−½. Part 4's tail is
roughly 500 times Part 2's at 10 mHz. The page now says this in the paragraph above Figure 3 and draws Part 2's
cell dashed on the Bode plot. Part 2's prose quotes both time constants.

| claim | verdict | source or derivation | note |
|---|---|---|---|
| Figures 2 and 4: Nyquist axes | wrong, fixed | x and y scaled independently; at defaults 596 px/Ω across and 326 px/Ω up, so a true 45° line drew at 28.7° and the arc as a flattened ellipse that looked like a CPE depression | `equalAspect`: one ohm the same length on both axes |
| Figure 2: arc marker "ω = 1/RctCdl" placed on the curve as the arc peak; prose "apex at ω_peak = 1/(R_ct·C_dl)" | wrong at defaults, fixed | With φ = 0.92 and the Warburg in series the local maximum of −Z'' is at 28.6 Hz (ω = 180 rad/s), not 21.2 Hz (133 rad/s) (`arcApex`, check) | Marker now sits on the computed apex and is labelled with its frequency; prose says "near" |
| Sweep "ω = 10⁻² to 10⁶ rad/s" | changed | Now f = 10 mHz to 1 MHz (still eight decades). The old floor, 1.6 mHz, put the tail at 0.80 Ω beside a 0.15 Ω arc, which on equal axes would leave the arc a few pixels wide | Fig 2 caption updated; colour key added (none before) |
| Figure 4 bars | bug, fixed | σ_W = 0 made the σ_W bar width 0/0 = NaN (console error); value labels clipped at the right on desktop | width guarded; bars 110 px |
| Phone labels in Fig 2 ("Rs+Rct" under a tick label, band label over a y tick, y-axis title clipped) | fixed | headless text-box overlap check | |
| Figure 3: phase minimum −47.0° at about 100 Hz | computed | `phaseMin` (check: 100.9 Hz, −47.00°) | caption |
| Figure 3: phase heads back toward −45° at low frequency | computed | −11.4° at 1 Hz, −20.8° at 0.1 Hz, −33.2° at 10 mHz; semi-infinite Warburg gives −45° as f → 0 | caption "turns back toward −45°" |
| Part 2's cell: DC 71.4 mΩ, 1 MHz 20.0 mΩ, phase minimum −32.9° at 34 Hz | computed | `part2Z` with Z_d = (RT/(F²c̄))(R_p/D)[1/(√s coth√s − 1) − 3/s], s = jωR_p²/D, whose step response is `LI02`'s sphere kernel; DC limit equals (R_Ω + R_ct + R_diff)/A (check) | derivation: Laplace transform of the constant-flux sphere; the −3/s term removes the average-concentration (SOC) part, as Part 2's η_diff does |
| "R_ct is 48 mΩ against 150 here and its time constant 8.6 ms against 7.5" | computed | above | prose |
| "under 1 mΩ of tail at 10 mHz, against 0.32 Ω here" | computed | 0.63 mΩ and 0.319 Ω (checks) | prose |
| Figure 5: one-arc fit R_ct = 0.150 Ω, χ²/ν 1.15, no residual past 3σ; two-arc fit splits 0.057 + 0.094 Ω, χ²/ν 1.08; true 0.030 + 0.120 | computed | synthetic two-arc cell (R_s 0.02, R_SEI 0.03, R_ct 0.12, C_dl 0.05 F, σ_W 0.08, ideal capacitors, SEI arc 1.25 times faster), 0.2% relative Gaussian noise from seed 7, 65 frequencies; LM on log-parameters with modulus weighting; two-arc fit takes the best of 8 starts (checks) | Simulated, labelled; not a real cell |
| "within about 25% of each other" both circuits fit to the noise | computed | at K = 1.25 above; at K = 1.5 the one-arc χ²/ν is 1.53, at 2 it is 3.8 with 18 points past 3σ, at 3 it is 14.7 while the two-arc fit recovers 0.030 + 0.120 (checks for 1.25 and 3) | |
| Real cells often show a small high-frequency SEI arc ahead of the charge-transfer arc | kept from the old text | not re-sourced in this pass | from memory (the earlier page's claim) |
| Sweep from 1 MHz to 10 mHz takes about 21 minutes | derived (page's choice) | 3 cycles or 1 s per point, whichever is longer, 8 points per decade: 1241 s | dwell rule is the page's assumption, typical of single-sine EIS (from memory) |
| Figure 6: 1.5 °C of cooling leaves 9 of 130 residuals past 3σ, largest 1.05% at 13 mHz, 13.8 min in; 0.5 °C and 0 °C leave none | computed | R_s, R_ct and σ_W scaled by one Arrhenius factor, Ea = 40 kJ/mol (Part 2's value for i₀), cell temperature falling linearly through the sweep; linear KK test with 40 Voigt elements, τ log-spaced from 1/ω_max to 1/ω_min plus a series capacitance, joint real and imaginary least squares, 1/|Z| weighting (checks) | Applying 40 kJ/mol to R_s and σ_W too is the page's simplification |
| Lin-KK method bias on noise-free data under 0.2% | computed | 0.165% at 13 mHz with 40 elements (0.31% with 32, 0.04% with 64; more elements also absorb more of the drift: 1.5 °C gives 12, 9 and 3 points past 3σ for 32, 40 and 64) | element count fixed at 40; Schönleber et al. choose it adaptively with their μ criterion |
| Linear KK test of Boukamp (1995) and Schönleber et al. (2014) | second-hand | Schönleber, Klotz, Ivers-Tiffée, Electrochim. Acta 131, 20 (2014), doi 10.1016/j.electacta.2014.01.034: paper not opened (publisher 403); method as described by the KIT Lin-KK page and the impedance.py docs (fixed log-spaced RC time constants, only resistances fitted, μ criterion). Boukamp, J. Electrochem. Soc. 142, 1885 (1995): from memory | |
| Kramers-Kronig relations hold for linear, causal, stationary impedances | from memory | standard result | |
| Default σ_W tail, aging multipliers 3×, 6×, 4× | unchanged, labelled chosen | | Fig 4 caption cut from 86 to 49 words |
| Removed: "Extrapolated back, the tail hits the real axis at R_s + R_ct − 2σ_W²C_dl"; "φ_CPE ≈ 0.8 is typical"; "Onboard impedance measurement is an active research area" | cut for length | the first is still in battery-math.js's comment | |

Dropped ideas:
- Real part computed from the imaginary part alone (the variant of the linear KK test that fits only Z''): with time constants spanning only the measured window, the Warburg tail below 10 mHz leaves the real part under-determined, and the residual was 2 to 5% with no drift at all; extending the time-constant range made it ill-posed (residuals of hundreds of percent). The joint fit is the established form and is what Figure 6 uses.
- Drift in R_ct alone: the arc is measured in the first minute of a high-to-low sweep, so even 2 °C barely registers (2 points past 3σ). Drifting all three elements is what the low-frequency points see.
- Randles with a CPE against two RC pairs as the non-uniqueness example: the two-arc SEI case ties to Part 3's aging story and to the old prose's remark about two arcs, which this replaces.

Follow-up (same day): motion.js now loads first in `<head>` in 02 and 04. battery-math.js reads the dark-mode query
when it loads, so with motion.js after it a forced dark theme drew every figure in light colours (found by li-05 and
li-01; verified fixed by reading text fills under forced dark on a light OS). Nyquist: leader lines stop short of
their labels, "Rs+Rct" sits above the axis clear of the tick labels, and the guide's own "45° Warburg" label shows
only when the chapter labels are hidden. Figure 6's top axis uses 0.5, 1, 2, 10 minutes on phones (5 and 10 touched);
Figure 5 shows its noise-band legend on phones too. Figure 4's axes stay fixed at the age-1 extent on purpose, so
growth is visible; at age 0 the curve fills the lower left.

### 05 enrichment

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
| On LFP's plateau a millivolt can span nearly 5 points of SOC (Part 1) | computed in Part 1, corrected at integration | Part 1's Fig 4: where both electrodes are flat, 1 / 0.21 mV per % = 4.8% per mV. The prose had said "2 to 6 points", from the 2026-09-27 row for 01, which Part 1's enrichment superseded (that range was per half-cell). Part 5's own cell model gives up to 6.1 % per mV on the plateau | |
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
  now loads first in `<head>`. Articles 01 to 04 had the same order (fixed the same day).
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

### NMC swap 2026-10-22

The shared `Li.ocv.NMC` (battery-math.js) was a hand-made S-curve and the NMC cell a fixed
schematic window (graphite x 0.14 to 0.895, cathode at 1 - x) reading 2.88 V empty and 4.19 V
full. Both are replaced. `Li.ocv.NMC(y)` is the Chen et al. (2020) LG M50 NMC811 fit
(`Li.ocv.nmc811(sto)`) with y = 0..1 mapped onto the measured window sto 0.26615 to 0.90593,
clamped at y = 1 and, at the top of charge, at `Li.ocv.nmcYMin` (sto 0.2488, PyBaMM's padded 4.40 V
point), the allowance Part 1 already used. The NMC cell is now the LG M50 balance that Part 1
computes: `Li.cell.m50` (np 1.043, loss 0.0537, derived from PyBaMM's Chen2020 parameters, moved
from 01-rest.js, which now reads it), `ocvCell(x, 'NMC')` puts the cathode at 1 - loss - np x, and
cell SOC 0..1 maps onto graphite x 0.0263 to 0.9106, where the cell reads 2.5 and 4.2 V
(`Li.cell.window`, `Li.cell.xOfSoc`). LFP is unchanged (0.14 to 0.895, cathode at 1 - x). Part 2's
diffusion limit now takes graphite fill from the same window (`LI02.xOfSoc(soc, chem)`, NMC when no
chem is given, which Part 4's Part 2 circuit inherits). Part 3's alignment model starts from the
same cell (was np 1.1, L0 0.95, 3.0 to 4.2 V). Parts 1, 2, 3 and 5 now all use one cell, 2.5 V
empty and 4.2 V full. Series checks: 105 before, 116 after.

Old is the value before the swap; new is the committed value.

| claim | old | new | where | source or derivation |
|---|---|---|---|---|
| NMC cathode curve | hand-made, 4.40 V (x 0) to 3.00 V (x 1) | Chen 2020 fit, 4.29 to 3.56 V over the measured window | battery-math.js; 02, 03, 05 | **second-hand**: Chen et al., J. Electrochem. Soc. 167, 080534 (2020), coefficients as transcribed in PyBaMM `nmc_LGM50_ocp_Chen2020` (the publisher's page was blocked); identical to Part 1's copy, which matched PyBaMM's measured rows to rms 3 mV |
| NMC cell at rest, empty / full | 2.88 / 4.19 V | 2.5 / 4.2 V | 05 prose; 02, 03 figures | `Li.cell.ocvSoc(0 / 1, 'NMC')`; LI05 check |
| NMC cell window, graphite fill | 0.14 to 0.895 | 0.0263 to 0.9106 | battery-math.js, 02, 03, 05 | bisection of the M50 balance at 2.5 and 4.2 V; LI03 check |
| 02: 1 C discharge reaches the 2.5 V cutoff at | SOC 0.12 (NMC and LFP alike) | 0.23 (NMC), 0.12 (LFP) | 02 Fig 2 caption, prose | `LI02.cutoffSoc`; both stop at graphite fill 0.232, where i = i_lim; LI02 checks |
| 02: wall at half charge (C-rate limit) | 2.47 C | 2.22 C | 02 Fig 3 caption, prose | `LI02.cLimit(0.5, 25, 'NMC')` |
| 02: IR = eta_ct at half charge | 2.35 C, "just short of the diffusion wall" | 2.35 C, now past the wall ("would catch up") | 02 prose | `LI02.crossover`, unchanged; the wall moved below it |
| 02: 4 C pulse at half charge empties the surface after | 129 s ("about two minutes") | 94 s ("about a minute and a half") | 02 prose | `LI02.pulse` |
| 02: 60 s after a 100 s 1 C pulse | 2.2 mV, 11 points of SOC on LFP | 2.5 mV, 12 points | 02 prose | `LI02.pulse`, `socError` |
| 02: R_diff at SOC 0.5 | 3.5 mOhm m^2 | 3.9 | LI02 check, Fig 3 readout | RT/(F i_lim) at x 0.4685 (was 0.5175) |
| 02: implied D at SOC 0.5 | 5.9e-15 m^2/s | 5.8e-15 | LI02 check | `LI02.diffusion` |
| 04: Part 2 circuit DC limit | 71.4 mOhm | 71.9 | LI04 check only; 04 prose (48 mOhm R_ct, 8.6 ms, under 1 mOhm at 10 mHz, now 0.70) unchanged | `part2Z` |
| 03: fresh cell | np 1.1, L0 0.95, 3.0 to 4.2 V, "10% spare anode" | the LG M50: np 1.043, L0 0.946, 2.5 to 4.2 V, graphite 91% full at 4.2 V | 03 Fig 2 caption, edge label, readout | `Li.cell.m50`; fresh capacity 0.922, as Part 1 |
| 03: fresh anode fill at top / bottom | 77% / 14% | 91% / 3% | 03 readout, LI03 check | `LI03.align({})` |
| 03: 10% lost lithium costs | 8.0% ("almost one for one", "discharge end ... also slides down") | 10.1% ("one for one") | 03 prose, LI03 check | `alignRel({ lli: 0.1 })`; the charge ends on the cathode's steep top, the discharge end on graphite's rise, which barely moves |
| 03: 10% lost graphite | gains 1.1% | fills the anode, costs 0.9% | LI03 check | `alignRel({ lamNE: 0.1 })` |
| 03: 10% lost cathode costs | 6.6% | 2.1% | LI03 check | `alignRel({ lamPE: 0.1 })` |
| 03: lost graphite at which the anode fills before 4.2 V | 22.6% ("about 23%") | 8.9% ("about 9%") | 03 prose, LI03 check | `LI03.lamNEToFill({})` |
| 03: same with 10% lost lithium | 31.2% | 18.0% | LI03 check | `lamNEToFill({ lli: 0.1 })` |
| 03: 30% lost graphite, top of charge | 4.110 V | 4.006 V | LI03 check | `align({ lamNE: 0.3 }).vTop` |
| 05: inrush from empty straight to 4.2 V through 30 mOhm | over 40 A | 57 A | 05 prose | (4.2 - 2.5) / 0.03 |
| 05: CCCV switch at 30 mOhm, 1C / 3C | 83% / 54% SOC | 81% / 50% | 05 prose | `Li.charge.cccv`; LI05 check |
| 05: CCCV total at 30 mOhm, 1C / 3C | 82 / 53 min | 73 / 45 min | 05 prose | same |
| 05: CV tail at 30 mOhm, 1C / 3C | 32 / 43 min | 25 / 35 min | 05 prose | same |
| 05: 3C at 60 mOhm | 83 min, under four faster than 2C (87) | reaches CV after 2 min at 10%, 76 min, about two faster than 2C (78) | 05 prose | same |
| 05: parallel pair (R_B = 2 R_A) B's end share | 55% | 58% | 05 prose, readout, LI05 | `LI05.parallel` |
| 05: same, peak SOC gap | 9.7 points ("never more than 10") | 11.4 ("at most 11") | 05 prose | same |
| 05: same, share delivered | 98.7% (check only) | 99.9% ("nearly all") | 05 prose, LI05 | same |
| 05: same, current B pushes into A at rest | about 2 A (2.15) | about 2 A (2.01) | 05 prose, LI05 | same |
| 05: EKF on NMC, 15-point guess after the first update | -0.05 points ("onto the truth") | -6.3 ("to 6") | 05 prose, LI05 | `Li.bms.estimate` seed 3, bias +1%, init -15 |
| 05: EKF half-point bound | throughout | from the 14th minute; within a point after 11 | 05 prose, LI05 | same; the cell starts near SOC 0.9, where the curve slope falls to 2 mV per point |
| 05: EKF worst error after 5 min (readout) | 0.3 points | 3.6 | 05 readout | same |
| 05: EKF band misses the truth after 5 min | 45.6% ("about half") | 75.1% ("about three quarters") | 05 prose, readout, LI05 | same; 71% after the 15th minute |
| 05: voltage-lookup worst error after 5 min | 10.8 points | 12.4 | 05 readout only | same |
| Axes | 05 Fig 1 and Fig 3 floors 2.8 V; 03 Fig 2 cathode axis 2.9 V | 2.4 V; 3.4 V | 05, 03 | the cell now reaches 2.5 V; the measured cathode stops at 3.56 V |

Qualitative claims that changed:

- 02: "NMC and LFP stop at the same SOC" no longer holds. Both stop at the same graphite fill, where
  the diffusion wall is; the LG M50 runs its graphite nearer empty, so the NMC cell stops at 0.23 and
  the LFP cell at 0.12 at 1 C. And IR no longer overtakes eta_ct short of the wall: the wall at half
  charge (2.22 C) now comes before 2.35 C.
- 03: lost lithium is one for one (see the row); "10% spare anode" is now the M50's real balance,
  so lost graphite fills the anode after 9%, not 23%. Caption no longer calls the NMC curve hand-drawn.
- 05: the NMC Kalman filter no longer lands on the truth at its first update; it needs about 11
  minutes, and its band misses more often.
- Each article names the cell once: 02 prose, 03 Fig 2 caption, 05 prose (LG M50, NMC811).

LFP labelling: the LFP curve stays hand-made (`Li.ocv.LFP`). Each page that draws it says once that
it is a stylised plateau, not measured data: 01 Fig 3 caption (was "a hand-drawn shape, not a
fit"), 02 prose before Fig 2, 05 prose after Fig 2. 03 draws no LFP curve (its LFP is the Sandia
measured cells) and 04 none.

### Audit fixes 2026-12-24

From plans/audit/lithium-ion.md. Checks are in `node scripts/series-test.mjs lithium-ion` (122) unless noted.
Rows here supersede earlier ones on the same claim.

| page | claim | verdict | source or derivation | fix |
|---|---|---|---|---|
| 01 | The cathode alone keeps the NMC slope "between 5 and 10 mV per percent" from 20% to 80% | slightly wrong, fixed | `slopeProfile`: 4.80 to 9.63 | "between about 5 and 10" |
| 01 | Figure 1 opened at x = 0.25, a pure stage 4, before the lever-rule domains its caption describes | opening state, fixed | x = 0.75 is an even mix of stages 2 and 1 | opens at 0.75 |
| 01, 03 | The measured data loads when the page is opened as a file | wrong, fixed | `fetch` and `d3.json` are blocked on file://; 01 lost its measured dots without a message | data now ships as scripts, `data/01-chen2020-ocp.js` and `data/03-sandia-fade.js`; both generators write them |
| 02 | Figure 1: the Butler-Volmer curve ran flat past i/i₀ = 3 | wrong, fixed | values were clamped to the axis; i/i₀ is 18.5 at 150 mV (α 0.5, 25 °C) | the axis fits the curve, ±20 at the defaults |
| 02 | Tafel slope 118 mV per decade | derived | ln(10) RT/(0.5 F) = 118.3 mV at 25 °C | caption states α and T |
| 02 | "Fast-charging protocols stay away from the η_diff corner, where lithium plating begins" | wrong, fixed | the model is a discharge; at i = i_lim the graphite surface is empty, while plating needs it full enough to fall to 0 V vs Li | says every path is a discharge and that charging is not modelled |
| 03 | Figure 2 opened on a fresh cell with nothing lost | opening state, fixed | `alignRel({ lamNE: 0.15 })`: anode full at 4.108 V, 93.6% of capacity | opens at 15% graphite lost; "fresh cell" returns to zero |
| 03 | Figure 3: "the calendar wins for every preset" | true of the coefficients only, now said | cycle term at 25 °C after 300 full-depth cycles 1.1%; Sandia median at 300 EFC (interpolated, all 6 cells of each) LFP 1.2%, NMC 17.0%. Scaled 14.9 times to match the NMC cells, cycle/calendar is 6.6, 4.1, 6.1, 4.6 for EV, grid, phone, Phoenix and 0.58 for the cabin | prose and caption say the coefficients are chosen and that the order depends on the cell. Not refitted: the Sandia chemistries differ more than tenfold, and the NMC ones fade slower when warm, which this model cannot do |
| 04 | Figure 2 caption: labels and shading described as if always shown | wrong, fixed | shading is off at load; labels are off at load on phones | caption says the buttons toggle them; button reads "label the regions" |
| 05 | LG M50 maximum charge current: 0.3C (1,455 mA) at 0 to 25 °C, 0.7C (3,395 mA) at 25 to 50 °C | sourced, reseller's copy | LG Chem product specification INR21700 M50 18.20Wh, 2016-08-23, marked Tentative, section 2.6, text extracted and read; hosted by dnkpower.com. No LG-hosted copy found | new. The spec's C is 4.85 A, the page's 5 A |
| 05 | LG M50T: maker recommends 0.3C at 0 to 25 °C and 0.7C at 25 to 45 °C | sourced | Gao et al., "Mapping safety zones as lithium-ion batteries degrade to improve safety", Nature Chemical Engineering (2026), doi 10.1038/s44286-026-00465-1, PMC13792947 full text read | new, named as the M50T |
| 05 | Figure 1 offered 0.25C to 3C and opened at 1C with no limit stated | misleading, fixed | above | opens at 0.7C, rates above it shaded and flagged in the readout; prose says the model has no plating and is no guide to charging this cell |
| 05 | 0.7C at 30 mΩ: CV from 89%, 95 min | computed | `Li.charge.cccv`: 89.2%, 94.8 min | new |
| 05 | "That half point is the 1% sensor bias" | wrong, fixed | seed 3: with bias 0 the worst error after 14 min is 0.68 point, against 0.50 with +1% | sentence cut |
| 05 | Why the band is too narrow | computed | share outside ±2σ after 5 min, seed 3: 75% as drawn; 34% with no bias; 41% with no guess error; 0% with neither. Seeds 4 to 8 agree in kind: 5 to 51% with no bias, 48 to 67% with bias only, 0% with neither | prose gives both causes |
| 05 | "the cell starts near 90%" | wrong, fixed | the drive starts at 95% (10.3 mV per point); it is at 90% after 5 min, where the slope is 2.2, and 84% after 11 | says the cell passes through 90% in that time |
| 05 | Runaway at 30% charge | misleading, fixed | `E()` is 30 kJ times SOC, the only place charge enters; no vented gas in the model | prose and caption state both and say this is no evidence that 30% is safe |
| 05 | Lithium-ion batteries shipped alone by air: at most 30% SOC | sourced by the audit | IATA Lithium Battery Guidance Document, 2026 revision, pp. 4 and 16 (read by the audit, not reopened here); a higher charge needs State approval | supersedes the second-hand row |

Layout: 04 Figure 1's C_dl value sits above its wire; 05 Figure 3's "average cell" label reads leftward from its
line and the balancing key moved to the empty lower left, so neither is cut off or drawn over on a phone.
