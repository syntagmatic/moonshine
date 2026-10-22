# Enrichment ledger: 04 Impedance Spectroscopy (2026-10-21)

New helper `docs/lithium-ion/lib/04-eis.js` (`LI04`, 17 checks in `node scripts/series-test.mjs lithium-ion`):
complex arithmetic, a two-arc cell, Part 2's loss model as a small-signal impedance (needs `LI02`), seeded
synthetic spectra, a Levenberg-Marquardt complex fit, and the linear Kramers-Kronig test. Three figures added
(3 Bode, 5 two circuits, 6 Kramers-Kronig); the aging figure is now Figure 4. Fixes to Figures 2 and 4 below.

Word counts (text in `<p>`/`<li>` outside figures; captions separately): prose 704 → 700, captions 160 → 260
(20, 48, 86 → 20, 49, 46, 49, 47, 42).

## Are Parts 2 and 4 one model?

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
