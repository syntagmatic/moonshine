# Enrichment ledger: 02 Voltage Under Load (2026-10-21)

The loss model moved from inline page code to `docs/lithium-ion/lib/02-load.js` (`LI02`, 18 checks in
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
