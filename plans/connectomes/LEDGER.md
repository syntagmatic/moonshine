# Connectomes ledger

Every checkable claim in the series, and how we know it. D = derived (working in the
article or here), C = computed (by a figure at runtime, or by a node check on the shipped
data), S = sourced (read in the named primary source this session). "Open" means not yet
checked; it must be checked or cut before the article ships.

The deep-research report in `research/REPORT.md` is not a source; see
`research/check/README.md`.

## Data

| File | Source | Fetched by |
|---|---|---|
| `docs/connectomes/shared/data/worm-varshney.json` | WormAtlas `NeuronConnect.xls` (edges; rows S and Sp give the 2,194 directed chemical pairs, 6,394 synapses; EJ rows give 514 gap-junction pairs, 887 junctions) and `NeuronType.xls` (279 neurons, soma position 0 to 1 along the body), both from Varshney et al. 2011; 3D cell-body positions from OpenWorm `c302_A_Full.net.nml`; roles (s/i/m) from NemaNode `/api/cells` (AVH, AVK, RID are "n" only there and are set to interneuron). Fetched 2026-10-01. | `scripts/connectomes/fetch-worm.py` |
| `docs/connectomes/shared/data/worm-anchors.json` | WormAtlas `NeuronFixedPoints.xls` (Chen, Hall & Chklovskii 2006): 650 rows `Neuron, Landmark, Landmark Position, Weight`; VC06 (not among the 279) dropped, leaving 649 anchors on 199 neurons; landmarks "Sensory"/"SensoryNB" are sensory endings (weight 1), the rest body-wall muscles plus MANAL (weights are the M_il of Chen et al. Eq. 3, some fractional). Fetched 2026-10-01. | `scripts/connectomes/fetch-wire.py` |
| `docs/connectomes/shared/data/macaque-fln.json` | FLNe: Markov et al. 2014 Cereb Cortex supplementary table (`Cercor_2012 Table.xls`, core-nets.org via the Internet Archive, 1,989 rows, 39 injections, 29 targets); distances: Markov et al. 2014 J Comp Neurol Table 2 (`JCN_2013 Table.xls`, 628 pathways into 11 targets). Nine area spellings mapped (8L, ENTORHINAL, PERIRHINAL, PIRIFORM, SUBICULUM, TEMPORAL_POLE, INSULA, Parainsula, CORE); after mapping every distance pathway has FLNe and vice versa. Repeat injections (V1 5, V2 3, V4 2) averaged with 0 for an unlabelled injection (16 pathways affected). Same fit as the INM-6 multi-area-model CSV copy. | `scripts/connectomes/fetch-wire.py` |
| `docs/connectomes/shared/data/larva-winding.json` | Winding et al. 2023 (Science 379, eadd9330), Europe PMC author manuscript PMC7614541 (CC BY): Data S1 `ad_connectivity_matrix.csv` (axon to dendrite, 2,952 neurons, rows presynaptic; 63,545 connections, 234,958 synapses) as a delta-encoded CSR, and Data S2 cell types. Seed sets: the authors' CATMAID meta-annotations `mw olfactory` ... `mw respiratory` (public L1 CNS project), asserted equal to S2's modality labels. Output flags from `mw dVNC`, `mw dSEZ`, `mw RGN` (182, 184, 54 in the matrix; 20 of the DN-SEZ are typed CN, LHN, MBON or MB-FBN in S2). Fetched 2026-10-02. | `scripts/connectomes/fetch-larva.py` |
| `docs/connectomes/shared/data/fly-mushroom.json` | Zheng et al. 2022 (Curr Biol 32, 3334), repository bocklab/pn_kc (MIT): claw table `STable_201001_bouton_claw_table.csv` and `tables/200704-bouton_table` (revision 2f7414a), synapse records `data/pre_post_info/pn_all_kc` (master 96fb0de). 6,468 rows (6,466 claw ids; two claws list two PNs each), 54 glomeruli in Zheng's Fig. 3B order, KC class from `kc_names`, claw position = centroid of that KC's synapses from that PN (k-means split for the 241 pairs with several claws). FAFB names VC3l, VC3m, VC5 renamed VC3, VC5, VM6 (hemibrain_olf_data README; lineages adPN/lvPN agree). Odours: Hallem & Carlson 2006 via drosolf (commit 2ff3591) `Hallem_Carlson_2006.csv` and `hc_data.csv` (chemical classes); Or33b dropped. Fetched 2026-10-03; byte-identical to the 2026-10-01 cache. | `scripts/connectomes/fetch-mushroom.py` |
| `docs/connectomes/shared/data/worm-witvliet.json` | Witvliet et al. 2021 (Nature 596, 257): chemical edge lists of datasets 1 to 8 from NemaNode `download-connectivity?datasetId=witvliet_2020_N` (same content as WormWiring's xlsx), ages from NemaNode `/api/datasets` (`time`: 0, 5, 8, 16, 23, 27, 50, 50 h), connection classes from Supplementary Table 6 (MOESM8: 829 stable, 1,995 variable, 278 strengthened, 20 weakened, 554 post-embryonic; exactly the union of the eight edge lists, 3,676 connections); cell classes and types from NemaNode `/api/cells` (223 cells: 87 s, 63 i, 30 m, 32 body-wall muscles, 11 other). No licence stated. Fetched 2026-10-04 (cache of 2026-10-01). | `scripts/connectomes/fetch-variation.py` |
| `docs/connectomes/shared/data/worm-sexes.json` | Cook et al. 2019 (Nature 571, 63), Nature ESM: Supplementary Information 8 (MOESM12; left/right: 1,285 chemical, 705 gap-junction rows with sd and Z) and 9 (MOESM13; sexes by cell class). Chemical: the all-pairs sheet, 1,823 rows less two exact duplicates (AVG to VD13, AVG to DA09) = 1,821. Gap junctions: the all-pairs sheet equals the H>M sheet, so the union of both direction sheets (355 + 176) less three pairs listed in both with contradictory weights (ALM-PVR, ALA-RID, ALM-AVM) = 525. Flags from cell fills under the sheets' flag columns: 6 confirmed by Cook ('this work'), 5 by Oren-Suissa et al. 2016 (header spelt 'Oren-Suisse'), 33 chemical and 10 gap pairs involving remodelled neurons. Weights are EM serial sections. No licence stated. Fetched 2026-10-04. | `scripts/connectomes/fetch-variation.py` |
| `docs/connectomes/shared/data/worm-peptide.json` | Ripoll-Sanchez et al. 2023 (Neuron 111, 3570; CC BY), repository LidiaRipollSanchez/Neuropeptide-Connectome (MIT) at commit 6689619: `01022024_neuropeptide_connectome_{short,mid,long}_range_model.csv` (the 2024-02-02 update; 302 x 302, rows sending; nonzero 31,417 / 40,425 / 53,558 including 171 diagonal) and `072022_anatomical_class.csv` (11 groups); synapses from Cook et al. 2019 SI 5 corrected July 2020 (wormwiring.org), hermaphrodite chemical among the same 302 neurons: 3,671 ordered pairs (CANL/R send none). Roles from NemaNode. Fetched 2026-10-04 (matrices byte-identical to the 2026-10-01 cache). | `scripts/connectomes/fetch-variation.py` |
| `docs/connectomes/shared/data/mouse-visp.json` | Allen Mouse Brain Connectivity Atlas API (Oh et al. 2014): the 33 wild-type C57BL/6J injections with primary structure VISp (of 283 VISp injections), `ProjectionStructureUnionize` rows for the nine higher visual areas in the injected hemisphere (`projection_density`, `normalized_projection_volume`); Knox et al. 2019 regional matrices (`normalized_connection_density`, `normalized_connection_strength`, VISp row, ipsilateral) from download.alleninstitute.org; Trinkle et al. 2021 `Connectivity matrices.zip` (UChicago Knowledge, doi 10.6082/uchicago.3310, MIT; md5 d0a52551...), VISp-I row of `tract_endpoints_rawcounts_n1..5_w.csv` and the dense variant; MICrONS minnie65 static materialization v1507 (`synapses_with_axon_proofreading`, `aibs_cell_info_merged`, `nucleus_functional_area_assignment_merged`, `proofreading_status_and_strategy_merged`): per proofread V1 axon, synapses by the area of the nearest nucleus, and for every proofread axon the number of connections with k synapses onto segments with one cell body or none. Allen data: Allen Institute terms of use (noncommercial, citation). MICrONS: paper CC BY, no licence string on the dumps. Fetched 2026-10-01, built 2026-10-13. | `scripts/connectomes/fetch-scale.py` |
| `docs/connectomes/shared/data/h01-strengths.json` | Shapson-Coe et al. 2024 (Science 384, eadk4858), public bucket `h01_paper_public_files/csa_10000e_or_i_axons...`: `all_counts_total_*.json` (axon-to-target pairs by synapse count, per layer, excitatory or inhibitory) and `all_counts_gp_*.json` (one entry per axon at its strongest partner), trimmed to nonzero bins. Presynaptic segments are "pure axon fragments" per the authors' `connection_strengths_analysis.py`. CC BY 4.0. Fetched 2026-10-01. | `scripts/connectomes/fetch-scale.py` |

## Article 1: What Gets Counted

| Claim | How | Evidence |
|---|---|---|
| Sporns, Tononi and Kötter 2005 proposed the name for "a comprehensive structural description of the network of elements and connections forming the human brain" | S | PLoS Comput Biol 1, e42, abstract and introduction (Europe PMC full text, quote checked) |
| White et al. 1986 traced the hermaphrodite's 302 neurons from serial-section electron micrographs | S | cited as in articles 3, 5, 6 (Varshney 2011 "built on White et al."; 302 in Cook 2019, see article 8) |
| Worm graph: 279 of 302 neurons (20 pharyngeal, three without synapses), 2,194 connections, 6,394 chemical synapses, 514 gap-junction pairs; neuromuscular junctions not in it | C, S | `dataChecks`; article 3 rows; article 6 row on VD and DD output to muscle |
| Chemical synapses are directed and seen as vesicles facing a cleft; gap junctions pass current both ways and are harder to see | D | textbook; the series' own convention (PROMPT "What to get right") |
| Allen atlas: recombinant AAV expressing EGFP as an anterograde tracer; 469 injections in the 2014 report; the matrix contains passing-fibre signal | S | Oh et al. 2014: "Recombinant adeno-associated virus (AAV), serotype 1, expressing EGFP ... chosen as the anterograde tracer to map axonal projections"; "469 image sets"; "the connectivity matrix contains passing fibre signals within grey matter" (PMC5102064 via E-utilities) |
| Retrograde tracing and FLNe (a share of labelled cells) in part 4 | S | article 4 rows (Markov 2014) |
| Diffusion tractography is undirected | S | Trinkle 2021: "tractography graphs are derived from symmetric diffusion data and inherently produce undirected graphs" |
| Diffusion MRI is the only one of the three usable on a living brain | D | tracers need injection and histology, EM needs fixed tissue |
| 33 wild-type injections into V1; two readings, projection density (fraction of the target with signal) and normalised projection volume (projection volume over injection volume) | C, S | fetch script asserts 33; field meanings from the Allen API (research/check/data-mouse.md) |
| Knox model fitted to 428 injections | S | Knox 2019: "The data consist of 428 anterograde tracing experiments in wild type C57BL/6J mice" |
| Five brains scanned after death; weights are streamline counts over the product of the two region volumes | S | Trinkle 2021 Methods ("Five adult mice ... sacrificed"); file description in research/check/data-mouse.md |
| LM strongest and A weakest by diffusion MRI, both tracer readings and both model readings | C | `scaleChecks` |
| Of the three rulers only EM sees synapses; the MICrONS block's automatic detection has an estimated precision of 96% and recall of 89% against 8,611 manually identified synapses (partner assignment 98%) | S | MICrONS Consortium 2025 (PMC11981939): "We manually identified synapses in 70 small subvolumes (n = 8,611 synapses) ... giving the automated detection an estimated precision of 96% and recall of 89%"; read 2026-12-24. Replaces "counts synapses exactly" |
| Figure 1 opens on ranks with RL selected; the band in ranks is the area's own rank in each brain (RL 3rd to 5th) and the middle half of its ranks over the injections | C | node on `mouse-visp.json`, 2026-12-24: RL ranks 4, 5, 3, 4, 4 in the five brains, 1st to 9th over the 33 injections by density |
| Rank correlation over nine areas: diffusion MRI against tracer density 0.70, against tracer volume 0.65, against the model 0.78 (density) and 0.75 (strength); tracer against the model 0.95 either way | C | `scaleChecks`, figure 1 readout; python 0.700, 0.650, 0.783, 0.750, 0.950 |
| A correlation of 0.7 on nine points is compatible with roughly 0.1 to 0.9 | D | Fisher z: atanh(0.7) = 0.867, se 1/sqrt(6) = 0.408, 95% interval 0.07 to 0.93 (approximate for a rank correlation) |
| The two tracer readings correlate at 0.43 across the nine areas | C | `scaleChecks` (0.433); the two Knox readings also 0.43 |
| RL: 4th by diffusion MRI, 7th by density, 2nd by volume; LI: 2nd by density, 7th by volume | C | figure 1 readout stepped through all nine areas, both readings (2026-10-13 headless run) |
| Pairs of brains agree at a median rank correlation of 0.88 (range 0.65 to 0.93); pairs of injections at 0.55 by density (0.57 by volume), some pairs near -0.7 | C | `scaleChecks`, figure 1 readout; python: minimum -0.66 (density), -0.78 (volume) |
| Injection volumes 0.04 to 1.08 mm3 (median 0.24); LM is the top target in 18 of 33 injections by density (21 by volume) | C | python on the shipped file |
| Tractography underestimates long connections relative to tracers | S | Trinkle 2021 abstract: "Tractography underestimates weights at long distances compared to neural tracers" |
| Strongest over weakest: 4.6-fold by streamlines, 21-fold by tracer density (11-fold by volume) | C | python on the summaries |
| MICrONS block 1.3 x 0.87 x 0.82 mm; more than 200,000 cells, half a billion synapses; spans V1 and RL, AL, LM | S | MICrONS Consortium 2025: "in vivo dimensions 1.3 x 0.87 x 0.82 mm3"; "more than 200,000 cells and 0.5 billion synapses"; "primary visual cortex (VISp) and higher visual areas (VISrl, VISal and VISlm)" |
| Cell bodies: V1 63.0%, RL 21.9%, AL 14.5%, LM 0.6% | C | `scaleChecks` (nuclei by area: 90,765 / 31,622 / 20,859 / 874) |
| 1,872 proofread V1 axons (1,564 excitatory, 308 inhibitory), 1,809,220 synapses, 66,425 (3.7%) in a higher area: RL 54,693, AL 10,107, LM 1,625 | C | `scaleChecks`, figure 1 readout; same totals as the 2026-10-01 check (1,562 + 307 by subtype; three cells with an unsure subtype are placed by broad type here) |
| 826 of 1,564 excitatory axons have no synapse in a higher area; inhibitory axons place 1.1%, excitatory 7.0%; the 18 interareal axons 18.3% | C | `scaleChecks`; figure 1 histogram labels |
| H01: 1 mm3 of human temporal cortex, 5,019 sections, 0.170 mm thick, 61-beam microscope, 326 days of imaging, 1.4 petabytes; 104 neurons proofread for the error-rate comparison | S | Shapson-Coe 2024: "5019 sections ... for a total sample thickness of 0.170 millimeters"; "uses 61 beams"; "The total imaging time for the 1 mm3 sample was 326 days"; abstract (PMC11718559 via E-utilities) |
| H01 table: 112,230,370 axon-to-target pairs, 98.8% with one synapse, largest 46; at least two keeps 1.19% of pairs and 2.53% of synapses; 79,827,652 axon fragments, 1.4 targets each | C | `scaleChecks`; figure 2 readout |
| Worm: 46.5% of connections single, largest 37, mean 2.9; at least two keeps 53.5% of connections and 84.0% of synapses | C | `scaleChecks`; figure 2 readout |
| Two synapses or more: 3.1% of the connections onto fragments, 1.2% in H01 | C | `keptByThreshold` on the shipped counts: 0.03085 and 0.0119 |
| MICrONS proofread axons: 1,001,942 connections onto segments with one cell body, 73.6% single (excitatory 87.5%, inhibitory 57.3%), mean 1.6; 269,130 onto segments with none, 96.9% single | C | `scaleChecks`; figure 2 readout. Self-contacts and segments holding more than one cell body are left out |
| Shapson-Coe: 96.49% of inputs with one synapse, 2.99% two, 0.35% three, 0.092% four or more; rare inputs of up to about 50 synapses | S | Shapson-Coe 2024, "Synaptic connectivity" text and abstract |
| Cook's worm data count EM sections, Varshney's count synapses | S | article 8 rows |
| A mouse brain is about 500 mm3, so about 450 years at H01's rate | D | Knox 2019: about 2.5 x 10^5 source voxels of 100 micrometres in one hemisphere = 250 mm3; 500 x 326 days = 446 years |
| Whole-brain synapse-level maps exist for the worm and the fly | S | Dorkenwald et al. 2024 (Nature 634, 124), cited in the MICrONS paper's reference list; series articles 6 to 8 |

## Article 3: Surprising Compared to What?

| Claim | Type | How we know |
|---|---|---|
| 279 neurons, 6,394 chemical synapses on 2,194 ordered pairs; gap junctions on 514 pairs | C | `GraphLib.dataChecks` (node and `tests/connectomes.html`) on the shipped file; same counts as the 2026-09-30 check of OpenWorm's `NeuronConnectFormatted.xlsx` |
| 1,961 undirected connected pairs; 14 partners per neuron on average (2 x 1961 / 279 = 14.06) | C | `dataChecks`; arithmetic |
| C = 0.320, L = 2.57 for the undirected chemical graph | C | figure 1 at runtime; `dataChecks` pins 0.32030 and 2.56953, equal to networkx 3 `average_clustering` and `average_shortest_path_length` |
| 38,781 pairs of neurons | D | 279 x 278 / 2 |
| AVAR has 85 partners; command interneurons AVA, AVB, AVD, AVE, PVC have 42 to 85 | C | node check on the shipped file (AVDL 42, AVAR 85) |
| Index about 6 (random), 5 (distance), 2.3 (degree), 2.2 (both) at 20 bins; C about 0.05, 0.06, 0.13 | C | figure 1 default (seed 1, 30 graphs): 5.99, 5.07, 2.34, 2.18; same within 0.1 in a Python/networkx prototype with independent null code (5.93, 5.03, 2.39, 2.14) and in the 2026-09-30 check with 2D positions |
| Random graphs' C is the density | D | E[C] of G(n, m) = p = 1961 / 38781 = 0.0506 |
| Newman's estimate (transitivity) gives 0.123 from the worm's degrees; rewired graphs 0.11; worm 0.20 | C | computed live (`#newman-val`, `#trans-null` from 10 swap graphs, `#trans-obs`); worm transitivity pinned in `dataChecks` to networkx 0.19874. The formula estimates transitivity, not average local C (critique finding) |
| About half the worm's triangle closure is implied by its degrees | D | 0.108 / 0.199 = 0.54 |
| The estimate lets hubs join more than once | D | configuration-model derivation counts stub pairings including multi-edges; expected multi-edges are not negligible when k_max exceeds sqrt(2m) = 63 (AVAR 85) |
| With one bin the distance null is the random graph | D | one bin holds every pair; checked at runtime: 5.98 vs 5.92 |
| Distance alone leaves the index near 5 at any bin count | C | node sweep, 1 to 200 bins: 5.4, 5.1, 5.1, 5.0, 5.0, 5.1 (2, 10, 20, 50, 100, 200 bins) |
| Degree and distance falls to about 1.7 at 200 bins and keeps about 40% of real edges; swaps hit the 2,000-attempts-per-edge cap there; four times the swaps keep about 36%, index still below 2 | C | figure 1 readout at 200 bins (1.71 to 1.75 across seeds, 41 to 44% kept); node check with iters 10 vs 40: sigma 1.74 / 1.78, kept 0.415 / 0.357, cap reached in all 6 graphs both times; 18% at 20 bins, 12% degree only, 5% random |
| Gap junctions lower each index by a tenth or less and change none of the order | C | figure 1 with the toggle: 5.50, 4.56, 2.26, 2.11 vs 5.99, 5.07, 2.34, 2.18 (largest drop 10%) |
| 233 reciprocal pairs, 466 connections | C | `dataChecks`; figure 2 readout |
| Degree-preserving rewiring leaves about 60 reciprocal pairs; nearly four times | C | figure 2 readout: 62 (100 graphs), ratio 3.8 |
| Triad census values | C | `dataChecks` equals networkx `triadic_census` for all 16 classes; `runChecks` compares with brute force and pins MAN orientation (021D out-star, 111D one-way edge into the pair) |
| 111D, 111U, 201 enriched against degrees, depleted against degrees and reciprocal pairs | C | figure 2 default: +7/+9/+8 to about -20/-30/-25 |
| Most classes with a reciprocal pair look enriched against degrees alone | C | 7 of the 8 such classes have z > 2 at default (120C about 2) |
| Against reciprocal pairs every open class (021D, 021U, 021C, 111D, 111U, 201) is depleted; 5 of 7 closed enriched; 120C at chance; 030C depleted under both | C | figure 2 default (and the Python prototype): 021C about -5, the others below -19; 030T, 120D, 120U, 210, 300 above +12; 120C about 0; 030C about -9 and -6 (audit 2026-10-13: the page reads -8.6 and -6.0; the earlier -7 and -11 were from the prototype) |
| Feedforward loop z about 2 and above 15 | C | figure 2 default: 2.2 and 16.6; 14.6 in the Python prototype (30 graphs) |
| At 3+ synapses: 745 connections, 29 reciprocal pairs, more than three times expected; same three classes go from about zero to depleted; FFL z near 7 and 10 | C | figure 2 at k = 3: 745, 29, 3.3x, FFL 7.0 and 10.2; 111D/111U/201 about +2 to about -5 to -8 |
| Rich club: 11 neurons with degree >= 44 (chemical plus gap) are Towlson's | C | `dataChecks` |
| 46 of 55 pairs among them joined; degree-preserving graphs give about 34; a random graph about 3 | C | node check: phi 0.836 (46/55) vs 0.617 +/- 0.053 over 50 swap graphs (33.9 pairs); G(n, m) density 2287 / 38781 = 0.059, x 55 = 3.2 |
| Watts and Strogatz 1998: 282 neurons, C 0.28 vs 0.05, L 2.65 vs 2.25; compared with film actors and the western US power grid; edges undirected, synapse or gap junction | S | Nature 393, 440 (Table 1 and text; data from Achacoso and Yamamoto 1992), read 2026-10-01 |
| Humphries and Gurney 2008 index | S | PLoS ONE 3, e0002051: S = (C/C_rand)/(L/L_rand), C mainly as transitivity, random graph with same n and m. Page notes the S / transitivity difference |
| Maslov and Sneppen 2002 swap procedure | S | Science 296, 910: A-B, C-D to A-D, C-B, rejecting swaps that duplicate an edge |
| Betzel and Bassett 2018 degree and edge-length preserving null on interareal connectomes | S | PNAS 115, E4880. (Roberts et al. 2016 was cited first; its null is weighted and does not keep degree, so it was replaced) |
| Newman 2003 configuration-model clustering formula | S | SIAM Rev 45, 167: C = (z/n)[(<k^2> - <k>)/<k>^2]^2, equal to the page's form; for transitivity |
| Milo et al. 2002: motifs; worm FFL z = 3.7 (125 vs 90 +/- 10); null keeps each node's in, out and mutual counts; 252 nodes, 509 edges, connections of 5+ synapses | S | Science 298, 824 and SOM. Our graph at the 5-synapse threshold: FFL z 4.3 and 4.7 (C, figure 2) |
| Batagelj and Mrvar 2001 triad census | S | Social Networks 23, 237 |
| Song et al. 2005: thick-tufted layer 5, rat visual cortex, about 4 times | S | PLoS Biol 3, e68: p = 0.116 (931 / 8,050), 218 of 4,025 pairs bidirectional vs about 54 expected |
| Towlson et al. 2013: 11 rich-club neurons, degree >= 44, degree-preserving null | S | J Neurosci 33, 6380: 279 neurons, undirected binary, M = 2,287 (equals our chemical plus gap pairs), normalised against 1,000 double-edge-swap networks |
| Varshney 2011: 279 = 302 - 20 pharyngeal - CANL, CANR, VC06; built on White et al. | S | PLoS Comput Biol 7, e1001066. Paper text says 6,393 chemical synapses and 890 gap junctions; the released tables sum to 6,394 and 887 (page uses the tables) |
| Synapses made en passant along processes, nerve ring neuropil without cell bodies | S | White et al. 1986, Phil Trans R Soc B 314, 1. Page wording "often far from either cell body" is a paraphrase, not a quote |
| c302 is MIT licensed | S | GitHub openworm/c302 LICENSE on master |

Source detail with quotes and URLs: `research/check/sources-03.md` (verification pass of 2026-10-01).

## Article 4: The Cost of Wire

Data: `worm-varshney.json`, `worm-anchors.json`, `macaque-fln.json`. Library additions in `shared/graph.js`: `linfit`, `cholSolve`, `placement` (quadratic solve, IRLS with backtracking for other exponents), `pinPrice`, `wireCost`; `runChecks` covers them (chain between anchors, golden-section search, vanishing gradient at zeta 1.5 and 3, linfit by hand) and `wireChecks` pins the shipped data to numpy and scipy (`tests/connectomes.html`, 57/57).

| Claim | Type | How we know |
|---|---|---|
| Cost function: (1/alpha) sum A_ij \|x_i - x_j\|^zeta + sum S_ik \|x_i - s_k\|^zeta + (1/alpha) sum M_il \|x_i - m_l\|^zeta; A both directions, chemical and gap alike, sign and polarity ignored; sensory not divided by alpha | S | Chen et al. 2006 PNAS 103, 4723, Eqs. 1 to 3 and text (PMC1550972; equation images read) |
| alpha = 29.3: 58.6 en passant synapses and NMJs per neuron over two neurites | S | Chen 2006, text after Eq. 3 |
| Worm more than ten times longer than wide; 1D model | S | Chen 2006: "The length of the worm is >10 times greater than its diameter" |
| zeta = 2 solution: each x_i the weighted average of partners and anchors | D | gradient of the quadratic set to zero; equals Chen's Eq. 5, x = Q^-1 [S s + M m / alpha] |
| Mean deviation 9.7%, median 5.2% (2011 wiring, gap junctions included, alpha 29.3) | C | `wireChecks` 0.09689 / 0.05203 equal to numpy `linalg.solve`; figure 1 readout |
| Published 9.71% mean, 5.10% median; random 34.6% | S | Chen 2006, "Comparison" section |
| Random layout misses by about 35% | D | E\|U - a\| = (a^2 + (1 - a)^2)/2 averaged over the 279 cell bodies = 0.3453; readout shows 34.5% |
| Anchored neurons 7.7%, the 80 unanchored 14.7%; 56 of those 80 are interneurons (12 sensory, 12 motor) | C | node check on the shipped files |
| zeta 1.5 and 3 at alpha 29.3: 10.6% and 10.5% ("about 10.5%"); 1.25 gives 12.0% | C | `wireChecks` against scipy L-BFGS-B (0.10578, 0.10470); figure readout at 1.25 (12.0%; numpy IRLS 0.1197) |
| Best near zeta 2 at alpha 29.3 (1.5: 10.6%; 3: 10.5%); with alpha refit the exponent matters less: zeta 1.5 at alpha 15 gives mean 9.69%, median 4.71% (zeta 2 at 29.3: 9.69%, 5.20%); zeta 3 at alpha 70: 10.2% | C | numpy IRLS sweep over alpha in {5, 10, 20, 29.3, 40, 60, 100} (1.5: 9.9% at alpha 20; 3: 10.2% at 60); the alpha 15 point, which that sweep skipped, from `placement` in node, audit 2026-10-13 |
| Chen's search: best near alpha 27, zeta 2, mean 9.71% | S | Chen 2006, "Robustness" section |
| alpha = 1: predicted positions spread less than half as widely as the real ones | C | node: SD of model positions 0.112 vs 0.260 for cell bodies |
| Real layout 4.2 times the optimum; internal 5.8, external 1.4; random about 16 | C | `wireChecks` 4.1765, 5.8455, 1.3606; readout random 16 (20 seeded layouts; numpy 15.7 over 200) |
| Chen's 1:4:16, internal 6.24, external 0.93, internal 91.7% of real cost | S | Chen 2006, "Comparison" section |
| AVG: cell body 0.22, model 0.71; pioneer of the right ventral cord during development | C, S | figure 1 side panel; Chen 2006 "Distribution of Synapse Locations" (citing Durbin 1987 thesis) |
| AVG's one fixed point is a sensory ending at the tail (position 1.0); without it the model puts AVG at 0.47 | C | `worm-anchors.json` row for AVG; `placement` in node with that anchor removed, audit 2026-10-13 |
| PVP and PVQ: tail pioneers growing forward; every known ventral-cord pioneer is an outlier | S | Chen 2006: "This group of neurons includes all developmental pioneers of the ventral cord currently known in C. elegans: AVG, PVPL/R, and PVQL/R"; "all pioneers are outliers" |
| Price formula (a_i - x_i)^2 / (Q^-1)_ii | D, C | minimising a quadratic with one coordinate fixed leaves a parabola of curvature 1/(Q^-1)_ii (Schur complement); `wireChecks` equals a direct pinned solve to 1e-9 |
| Costliest: AVAR 17.7%, AVAL 17.5%, PVCR 17.4%, PVCL 16.9%, DVA 13.4%, then DVC 13.0, PVQR 12.7, PVPR 10.8, AVG 10.7, PVQL 10.0 | C | `pinPrice` (node) equal to numpy (Q^-1 diagonal) to 0.1 |
| AVA, PVC, DVA among the most connected | C | strength chemical plus gap: AVAL 493, AVAR 478 (top two), PVCL 188 and PVCR 186 (6th, 7th), DVA 184 (9th) |
| Command interneurons have mostly inputs near the cell body | S | Chen 2006, "Directionality of Synapses": 12 neurons with >75% postsynaptic near the soma include all command interneurons but PVCR |
| Ten costliest pinned: 2.46 times the optimum, nearly half of the way to 4.2; the other 269 go from 8.4% to 9.3% | C | `wireChecks` 2.4592; figure readout (numpy 2.46, 0.0934 vs 0.0844); (2.46 - 1)/(4.18 - 1) = 0.46 |
| AVA's synapses lie along its process next to the cord motor neurons | C | article 5 ledger: about four fifths of AVA's output synapses onto cord motor neurons |
| Shared-wire model, cell body at the centre of mass of the neuron's synapses: 10.6% (connections equal) or 10.7% (weighted), "no better than the dedicated-wire model" (9.71%); 9.41% only with separate rules for command interneurons (cell body at the end nearest their inputs) and pioneers (at the end farthest from their synapses) | S | Chen 2006, "Wiring Optimization Using the Shared-Wire Model", read in the CSHL repository PDF (eprint 22772), 2026-12-24 |
| Why command interneurons are misplaced is a hypothesis: different connection costs for inputs and outputs, left to physiology | S | Chen 2006: "we hypothesize that the directionality of synapses might be important"; the asymmetry "suggests that the distance between cell bodies and pre- vs. postsynaptic terminals invokes different connection costs"; "Physiological study will be necessary". Synapses at cell bodies is not a sufficient explanation, since the plain shared-wire model did no better |
| Markov: 29 injected of 91 areas; FLNe = share of labelled neurons outside the injected area; spans about 5 orders of magnitude | S | Markov et al. 2014 Cereb Cortex 24, 17, abstract ("5 log units"); data 9.3e-7 to 0.76 over the 628 |
| Distances through white matter between area centres in a 3D atlas (M132) | S | Markov et al. 2014 J Comp Neurol 522, 225 (PMC4255240), methods quoted in `research/check/data-other.md` |
| Pooled lambda 0.16 per mm; e-fold 6.3 mm; tenfold 14 mm; R^2 26% | C | `wireChecks` 0.15955, 0.26408 equal to numpy `polyfit`; 1/0.1595 = 6.27; ln 10/0.1595 = 14.4 |
| 0.188 per mm, from the neuron-count distribution over distance; name "exponential distance rule" | S | Horvat et al. 2016 PLoS Biol 14, e1002512, Table 1 (macaque white matter 0.188) and text (p(d) of labelled neurons; credits Ercsey-Ravasz et al. 2013 Neuron 80, 184) |
| Residual SD 1.07 decades, log FLNe SD 1.24; height per target 32%; line per target 37% | C | figure 2 readout; numpy 1.07, 1.24, 0.325 (prints 32% in the page), 0.370 |
| Per-target lambda: MT 0.30, V2 0.28, TEO 0.25; 8l 0.082, 7A 0.085 (decay length about 12 mm) | C | figure 2 forest plot; numpy per-target polyfit |
| Residual against SLN (r = -0.42 with \|SLN - 0.5\|) not used | note | weak pathways have few labelled neurons and so extreme SLN by chance; confounded |

Source detail: `research/check/sources-04.md` (verification pass of 2026-10-02).

## Article 5: Reading the Matrix

Data: the same `worm-varshney.json`. Library additions in `shared/graph.js`: `eigh` (JAMA tred2/tql2), `fiedler`, `edgeSpan`, `avgControl`, `pearson`, `spearman`; `runChecks` covers them (path-graph Laplacian spectrum, A V = V L, Gramian summed directly, the T = 2 identity), and `dataChecks` pins the worm values against numpy 2.0.

| Claim | Type | How we know |
|---|---|---|
| Random order: two ends of a connection (n + 1)/3 = 93.3 rows apart on average | D | E\|i - j\| for distinct uniform positions in 1..n is (n + 1)/3; 50 seeded shuffles average 93.3 (node) |
| Edge spans: alphabetical 71, degree 80, cell type 65, body position 62, spectral 33 | C | figure 1 at runtime; node check with the same orders (71.0, 79.9, 65.4, 62.1, 33.0); numpy prototype 33.0 for the spectral order. Body and type orders break ties by name, so span depends slightly on tie order |
| Spectral order from the unweighted undirected Laplacian; lambda2 0.8847 | C | `dataChecks` against numpy `eigh` (0.88470, span 33.023) |
| Rank correlation with body position about 0.78 | C | `dataChecks` 0.7759 (scipy `spearmanr` 0.7759) |
| Ends of the spectral order: SIBDL, OLQVL, IL1VL, URAVL ... VB09, VD10, VD09 | C | node check, first and last ten |
| Sensory earlier, motor later on average; head motor classes RME, RMD, SIA, SIB near the head end, ahead of almost all interneurons | C | mean spectral rank sensory 95, inter 142, motor 179; within the head (ap < 0.25) sensory 71, motor 85, inter 120; each of the four classes' mean rank is ahead of 95 to 96% of interneurons |
| ALN and PLN: cell bodies in the tail, all chemical synapses with head neurons; spectral order puts them among head neurons | C | ap 0.82 to 0.83; 19 of 19 and 22 of 22 synapses (in plus out) with neurons of ap < 0.25; 85 to 100% of their ten neighbours on each side in spectral order have ap < 0.25. PLM was cut: PLML lands among head neurons, PLMR at rank 207 |
| AVA cell body in the head, placed toward the ventral cord; about four fifths of its synapses onto cord motor neurons | C | ap 0.13; spectral rank 196 and 212 of 279; output synapses onto VA/DA/VB/DB/VD/DD/AS: 121 of 143 (AVAL), 120 of 153 (AVAR) |
| Weighted Laplacian Fiedler vector localises; rank correlation with body position about 0; normalised brings it back | C | numpy prototype: weighted unnormalised rho 0.008, span 45.7, low end PLML, HSNL, VC05, ASJL; normalised rho -0.75 (sign arbitrary), span 33.1 |
| T = 1: every node scores 1; T = 2: 1 plus scaled squared weights, so exactly degree's ranks when unweighted | D | Gramian term t = 0 is e_i e_i^T (trace 1); t = 1 is A e_i e_i^T A^T (trace sum_j A_ji^2); `runChecks` T = 2 identity; figure 2 readout 1.00 (scores rounded to 10 digits before ranking) |
| Default network (weighted, chemical both ways plus gap junctions) over the grid (T 2 to infinite, eigenvalue 0.5 to 0.999 plus Gu's): rank correlation 0.62 to 0.91, Pearson 0.81 to 0.93; unweighted both above 0.74 | C | node sweep of all four network variants: weighted+gap rho 0.619 to 0.905, r 0.808 to 0.928; weighted chem rho 0.660 to 0.900, r 0.773 to 0.922; binary+gap rho 0.739 to 0.999, r 0.899 to 1.000; binary chem rho 0.742 to 0.999, r 0.880 to 1.000 |
| Default setting (Gu scaling, T infinite): r 0.82, rho 0.73; top scores AVAL, AVAR, PVCR, PVCL, AVDL, AVDR | C | `dataChecks` 0.8220 / 0.7339 equal to numpy; node top six |
| Gu scaling puts the largest eigenvalue at 0.991 for this network | C | xi = 115.2, xi/(1 + xi) = 0.9914 (0.963 unweighted) |
| Near-1 eigenvalue and infinite horizon: score becomes squared leading eigenvector entry (eigenvector centrality) | D, C | term 1/(1 - l^2) of the leading eigenvalue dominates as l -> 1; node check at c = 0.001: rank correlation with v1^2 1.000 for all four variants |
| Ring of m k-cliques: merging adjacent pairs raises Q when m > k(k - 1) + 2; 22 for k = 5 | D | with l = k(k-1)/2 and L = m(l + 1): Q_single = l/(l+1) - 1/m, Q_pairs = (2l+1)/(2(l+1)) - 2/m; difference positive iff m > 2l + 2. Diagram computes Q both ways (tie at 22: 0.86364) |
| sqrt(2 x 1961) = 62.6 | D | arithmetic |
| Ten mutually connected neurons make 45 edges | D | 10 x 9 / 2 |
| Gu et al. 2015: x(t+1) = Ax(t) + Bu(t); average controllability = trace of the infinite-horizon Gramian; 234 regions, 8 people x 3 DSI scans; r = 0.91 with strength between subject-averaged ranks; degree link derived in their supplement from (I - A^2)^-1 ~ I + A^2 | S | Nat Commun 6, 8414, Eq. 3, Results and Fig. 2b, Supp. Methods pp. 3-4. The paper normalises by the mean edge weight; A/(1 + lambda_max) is Tu et al.'s description and nctpy's default, so the page attributes it to later papers and the standard code |
| Tu et al. 2018: randomised networks give the same controllability-degree relation; rank-fit R^2 0.75 to 0.92 on four human datasets | S | NeuroImage 176, 83, abstract and Table 2. Wu-Yan et al. (J Nonlinear Sci 30, 2020) reports no correlation with degree and defines average controllability as Trace(W^-1); cut from the page |
| Fiedler 1973 (Czech Math J 23, 298); Atkins, Boman and Hendrickson 1998: minimise sum f_ij (x_i - x_j)^2 with sum x = 0, sum x^2 = 1 | S | SIAM J Comput 28, 297, Eq. 1 |
| Varshney 2011 drew the worm with normalised Laplacian eigenvector 2 as an axis (Fig. 2a, against processing depth) | S | PLoS Comput Biol 7, e1001066, Fig. 2; the axis separates head and neck neurons from ventral cord motor neurons |
| Newman and Girvan 2004 modularity; Fortunato and Barthelemy 2007: pairs of cliques beat single cliques iff (number) > (size)(size - 1) + 2, Eq. 20; sqrt(2L) bound, Eq. 21 | S | Phys Rev E 69, 026113; PNAS 104, 36 (paper writes n cliques of m nodes; the page uses m cliques of k nodes) |
| The limit depends on network size and on the edges between modules; two modules joined by one edge merge below about sqrt(L/2) internal edges each (Eq. 17), and a module found with fewer than about sqrt(2L) may be a combination (Eq. 21) | S | Fortunato and Barthelemy, abstract (PMC1765466) "depends on the total size of the network and on the degree of interconnectedness of the modules"; arXiv physics/0607100, Eqs. 17 and 21, read 2026-12-24 |
| Worm, L = 1,961: sqrt(L/2) = 31, sqrt(2L) = 63; two 8-cliques (28 edges) joined by one edge merge | D | merging raises Q iff edges between > d1 d2/(2L); with one shared edge and up to five others leaving each, 62 x 62 / 3,922 = 0.98 < 1. Two 10-cliques (45 edges) joined by one edge do not merge: 91 x 91 / 3,922 = 2.1 |

Source detail with quotes and URLs: `research/check/sources-05.md` (verification pass of 2026-10-02).


## Article 6: Which Way Signals Flow

Data: `worm-varshney.json`, `larva-winding.json`. Library additions in `shared/graph.js`: `springRank` (conjugate gradient), `flowStats`, `randomDirections`, `cascade`, `decodeCSR`, `firstHop`; `runChecks` covers them (path graph, dense solve, undirected = both directions, pair totals kept, p = 1 cascade = BFS with stop nodes, one-connection crossing probability, first hop, CSR decode) and `flowChecks` pins the shipped data against numpy (`tests/connectomes.html`, 73/73).

| Claim | Type | How we know |
|---|---|---|
| 233 reciprocal pairs, about four times what the degrees produce | C | article 3 ledger (62 under degree-preserving rewiring, ratio 3.8) |
| SpringRank energy, Eq. 3 and 5, alpha as a spring to the origin, alpha matters less as networks get denser; sparse solvers handle millions of edges in seconds | S | De Bacco et al. 2018 Sci Adv 4, eaar8260 (`research/check/sources-06.md`) |
| Direction-shuffling null keeps A_ij + A_ji | S | same, "Statistical significance" section |
| 89% of synapses run down; energy 0.198 (alpha 0, chemical) | C | `flowChecks` 0.8896, 0.1976 equal to numpy; figure 1 readout |
| Shuffled: 58% down, energy 0.48 | C | node, 100 graphs: 0.5803 +/- 0.0049, 0.4784 +/- 0.0018; figure readout over 20 graphs 58.0%, 0.478 |
| 101 sensory, 73 inter, 105 motor neurons | C | node count of NemaNode roles in the shipped file |
| 3 of 105 motor neurons above the median interneuron; interneuron outranks motor neuron 93% of the time; sensory outranks inter 71%; 12 of 73 interneurons above the median sensory neuron | C | node: AUC 0.935, 0.710 (pairwise comparison), counts 3 and 12 |
| AIN and AIM near the top with almost no chemical input | C | AINL 0 input synapses (rank 5), AINR 2 (11), AIML 4 (12), AIMR 2 (8) |
| AVA, AVB, AVE rank 171st to 187th of 279 | C | AVAL 187, AVAR 183, AVBL 171, AVBR 182, AVEL 176, AVER 173 |
| Head motor RMD, SIA, SIB lower still, with the cord motor neurons | C | class mean ranks RMD 210, SIA 199, SIB 222; VB 214, DB 223, VA 227 (AVA 185) |
| Spectral order of part 5 put them with head neurons | C | article 5 ledger |
| VD and DD at the bottom; 95% of their input synapses from cord motor neurons (VA, VB, VC, DA, DB, AS, VD, DD); most output in NMJs listed separately | C | class mean ranks VD 252, DD 272; 974 of 1,027 input synapses, 108 of them from VC, which the earlier 84% left out; WormAtlas NeuronConnect.xls has 153 NMJ rows (VD09 28, DD03 32 NMJs; DD05 1) not in the chemical graph |
| 11% of synapses run up (706 of 6,394; 438 of 2,194 connections) | C | node |
| Heaviest up: AVAL -> PVCL 10 (also AVAR -> PVCL 7, AVAL -> PVCR 6), SMD and RMD -> RIA; RIA sends SMD/RMD 174 synapses, gets 46 | C | node list of upward edges by weight; class sums |
| PLML: one chemical synapse, no inputs, three gap junctions; rank 1 at alpha 0, 21 at alpha 1, 85 at alpha 3, 80 with gap junctions | C | node and figure readout |
| Large alpha: s -> (d_out - d_in) / alpha; that order sends 77% down; rank correlation with the alpha = 0 order about 0.6 | D, C | Eq. 5 with alpha dominant; node: 0.7740 (limit), 0.777 at alpha 1000; Spearman 0.595 at alpha 1000, 0.580 at 1e5 (numpy 0.573 with ties in d_out - d_in) |
| Gap junctions: range 4.2 to 3.1, 88% down; DVB 71st to 138th | C | node: 4.196 vs 3.064; 0.8833 (`flowChecks`); DVB ranks |
| Gap junction both ways = level-pulling spring | D | (s_i - s_j - 1)^2 + (s_j - s_i - 1)^2 = 2(s_i - s_j)^2 + 2 |
| 3,016 neurons (480 input, 2,536 brain), about 548,000 synapses | S | Winding et al. 2023 |
| Released matrix 2,952 neurons; a-d 63,545 connections, 234,958 synapses; a-d is most of the network | C, S | `flowChecks`; all-all has 110,677 connections and 352,611 synapses (`research/check/datasets.md`); paper: "dominant synaptic network" |
| Cascade definition: p = 0.05 per synapse, each neuron active once, outputs stop, 1,000 runs, 8 hops, reached in most runs; a-d graph | S | paper methods and code (`sources-06.md`) |
| Brain is ten times larger than the worm's 279 | D | 3,016 / 279 = 10.8 |
| Olfactory and external gustatory reach more than 450 brain neurons within two hops; mean hop 3.4 and 3.3 | C | figure default (seeds k + 1): 471 and 475; 3.39 and 3.33 (numpy 3.382, 3.332) |
| Proprioceptive, mechano II/III, respiratory last at about 6 hops | C | 6.03, 6.09, 6.02 (numpy 6.052, 6.085, 6.009) |
| Median hop to DN-VNC 4 for smell and taste, 6 for proprioception and respiration | C | figure readout; equal in numpy |
| Paper: shortest paths for olfaction and gustation, longest for ascending somatosensory; DN-VNC in 3 to 6 hops, rarely more than 8 | S | Winding et al. 2023 |
| Paper 12% unimodal (8 hops); page 11.7% | S, C | paper text; `flowChecks` (numpy 11.8%). Their pipeline uses pair averaging and UpSet exclusions; ours is "exactly one modality" without pairing |
| p 0.025: 23.6%; p 0.1: 5.4%; threshold 0.75: 17.3%; 0.25: 6.2%; grid range 3.1% to 23.9%; olfactory mean hop 2.8 to 3.9 | C | node runs of the page's cascade at each setting (seeds k + 1); figure readout at p 0.1 gives 5.4% |
| Olfactory and both gustatory the three shallowest at all nine settings; respiratory, proprio, mechano II/III always among the four deepest | C | node: mean hop of reached brain neurons per modality, p in {0.025, 0.05, 0.1} x threshold in {0.25, 0.5, 0.75} |
| Paper's lowest-order layering: 545 (21%) 2nd, 1,410 (56%) 3rd, 377 (15%) 4th, 16 (<1%) 5th; none more than 4 hops | S | Winding et al. 2023 results |
| At published settings some neurons are first reached only at hop 7 or 8 | C | earliest hop over modalities, default: 13 at hop 7, 4 at hop 8 |
| Five-hop pathway shown functional; no 6- to 8-hop pathway tested | S | Winding et al. 2023 |
| Independent cascade model: Goldenberg, Libai & Muller 2001 | S | Winding et al. ref. 120 |

Source detail with quotes: `research/check/sources-06.md` (verification pass of 2026-10-02).


## Article 7: Random by Design?

Data: `fly-mushroom.json`. Library additions in `shared/graph.js`: `clawIndex`, `condInput`, `permuteWithin`, `permuteLabels`, `condNull`, `kmeans`, `cellGroups`, `kcTags`, `tagOverlap`; `runChecks` covers them (hand-worked conditional input, shuffles keep label counts overall and per cell, k-means splits two blobs, kept share, tags and random tie-breaking) and `mushroomChecks` pins the shipped data (`tests/connectomes.html`, 88/88 when written, 115/115 for the series on 2026-12-24). Numpy prototypes in the session scratchpad (z2 to z6, h1, h2) were written independently from the raw repository files.

| Claim | Type | How we know |
|---|---|---|
| About fifty input channels (ORN types / glomeruli); about 2,200 KCs per side; claws each wrap one PN bouton; KC needs several coactive inputs | S | Zheng et al. 2022 introduction (51 glomeruli, ~2,200 KCs); Dasgupta et al. 2017 (50 ORN types) |
| ORNs express, with few exceptions, one odorant receptor | S | standard; Or33b's co-expression with Or47a and Or85a is the exception in this data (data-fly.md, DoOR mappings) |
| Caron et al. 2013: 200 KCs one per fly; 2 to 11 claws, 7 on average; no organisation by tuning, anatomy or origin; pairs no more frequent than the shuffle keeping inputs per KC | S | Caron, Ruta, Abbott & Axel 2013 (PMC4148081): abstract; "average = 7, n = 200"; "consistent with expectations from the shuffled data set" |
| Caron: about three inputs identified per KC | S | 665 connections in 200 KCs (their methods); "on average 3 glomerular inputs were identified per KC" |
| Dasgupta et al.: 50 PNs to 2,000 KCs, each summing about 6 random PNs; APL leaves the top 5%; locality-sensitive hashing; random projections in LSH | S | Dasgupta, Stevens & Navlakha 2017, bioRxiv 180471 v1 text |
| Zheng: KCs sampled at random in the pedunculus, all claws traced, 1,356 KCs, 7,102 claws, ~62% of right-side claws, 5.2 claws per KC; ~9% of claws from non-uniglomerular or unidentified input excluded | S | Zheng et al. 2022 results and methods (PMC9413950) |
| Released table: 6,468 inputs, 54 glomeruli, 1,354 KCs, 4.8 per KC | C | `mushroomChecks`; 6468 / 1354 = 4.78 |
| Conditional input definition (row given, minus one claw per KC on the diagonal) | S | Zheng methods and `get_raw_inputs` in bocklab/pn_kc `mushroom_2to3/detect_community.py` |
| Whole-calyx label shuffle = Caron's shuffle = Zheng's random claw model | S | Caron methods (permuted list of 665 glomeruli, drawn per KC); Zheng `shuffle_glom_kc_iterate` |
| Core community: DM1, DM2, DM3, DM4, DL2v, DP1m, VA2, VA4, VM2, VM3; all "Food" in their categories | S | bouton table `community` and `significance` columns (Zheng Table S1/S2 via repo); caption of Fig. 3B |
| 1,916 claws from core glomeruli | C, S | `mushroomChecks`; Zheng Fig. 3C caption 1,916 |
| Core block mean z 2.95 against the whole-calyx shuffle | C | `mushroomChecks` (1,000 shuffles); numpy 2.95 from the raw files |
| z spread 1.46 over 2,862 off-diagonal pairs; Zheng 1.47 | C, S | page/node 1.46, numpy 1.47; random bouton model 2.10 (numpy). Zheng Fig. 4D text lists "-0.044 +/- 2.11 vs -0.058 +/- 1.47" after naming random claw first; our computation of both shows 1.47 is the random claw (whole-calyx) shuffle, so the text lists them in the other order |
| Cruder null (glomerulus drawn in proportion to boutons): core block z above 6 | C | numpy 6.18 (1,000 runs, bouton counts from the bouton table); core-claw count 1,407.5 +/- 33.7 vs paper 1,421.7 +/- 35.7 (paper's bouton weights differ slightly; not quoted) |
| Caron's sample too small; Zheng subsampled their data to that size and lost the community | S | Zheng "Comparison with other PN-to-KC datasets" |
| αβ and α′β′ KCs take 36 to 40% of claws from core glomeruli, γ 19% | C | node: α′β′ 0.359, αβ 0.402, γ 0.186 |
| Within one class the core block mean z is 1.2 to 1.6 | C | figure readout: γ 1.19, α′β′ 1.55, αβ 1.32 (node same) |
| Li et al. 2020 found dependence on KC class in the hemibrain | S | Li et al. 2020 eLife (PMC7909955) Fig. 13 text |
| The block's excess survives the local shuffles: conditional input summed over its 90 pairs 3,189, against a shuffle mean of 2,018 (whole calyx), 2,408 (10 cells), 2,730 (50), 2,828 (100), 3,050 (400); maxima of 1,000 shuffles 2,181, 2,603, 2,971, 3,024, 3,161 | C | `condNull` draws and `blockSum`, pinned at 50 cells in `mushroomChecks`; figure 1 readout. Three other k-means seeds give 16 to 18% above the mean at 50 cells and 13 to 15% at 100, none reached in 300 shuffles; an independent python run with its own k-means gives 16% and 15%, 0 of 400 |
| In the shuffles the block's mean z has a standard deviation of 0.13 (0.130 at 50 cells, 0.129 at 100; maxima 0.54 and 0.46) | C | node, 1,000 shuffles, 2026-12-24. A mean over 90 pairs is not a z-score, so "about 1.0" is not chance |
| Shuffling within cell and Kenyon cell class lowers the 17% to 14% | C | node: mean 2,786, maximum 2,954 (at 100 cells 11%, maximum 3,031) |
| 10 cells: median 8.2 µm from cell centre, core z about 1.8; 50 cells about 1.0; 100 about 0.8 | C | figure readouts at the page's seeds: 1.78, 1.02, 0.77; five other k-means seeds give 1.68 to 2.12, 0.95 to 1.11, 0.72 to 0.97; numpy on the page's own cells 1.77 and 1.00 |
| Kept share: whole calyx 2.4%, 50 cells 16%, 100 cells 25%, 400 cells 72% | C | `cellGroups` expected share: 2.43, 15.93, 25.3, 71.8; numpy 0.1593 on the same 50 cells |
| Zheng's local random: each claw to one of its five nearest boutons | S | Zheng results and methods (their code excludes the observed bouton, the text includes it) |
| Rebuilt local null: core block near 1, a quarter of claws on their own glomerulus | C | numpy approximation with bouton centroids from k-means of each PN's synapses into its bouton count: core z 1.04, 25.9% kept, core claws 1,845 vs paper 1,890.6 |
| Li: shuffle within radius r, data = model at r = 0; effects noticeable beyond about 10 µm; modest effect on dimension; might matter for specific odour categories | S | Li et al. 2020, Fig. 14 text |
| Core PN axons clustered; αβ/α′β′ dendrites in those territories; four KC clusters consistent with four neuroblasts | S | Zheng "Spatial structure of the PN-to-KC network", Fig. 6 |
| Hallem & Carlson: 24 receptors, 110 odours, 10^-2 dilution, change from spontaneous | S, C | drosolf table (checked: 1,426 CAS-matched values of 62 odours across all 23 receptors equal DoOR's `Hallem.2006.EN` minus the spontaneous rate, which also matches); H&C abstract (over 100 odours, inhibition widespread) |
| 23 receptors on 23 glomeruli in Zheng's data; 31 unrecorded glomeruli | C | `mushroomChecks`; 54 - 23 |
| 154 of 1,354 KCs have no claw on a recorded glomerulus; never in a real-wiring tag; every odour drives at least 68 KCs above zero | C | node |
| Multiplying all of an odour's responses by one factor leaves its tag unchanged | D | top-k of c x d equals top-k of d for c > 0 |
| The antennal lobe's normalisation is not one factor: PN = Rmax ORN^1.5 / (ORN^1.5 + s^1.5 + sigma^1.5) with s = m (sum of ORN) / 190, Rmax 165, sigma 12, m 10.63, negative responses set to zero | S | Olsen, Bhandawat and Wilson 2010 (Neuron 66, 287; PMC2866644), Eqs. 2, 5, 6 and "Simulating PN responses", read 2026-12-24 |
| With that formula a tag keeps 78% of its cells; pairs below r 0.2 share 24% (raw 12%), 21.5% with shuffled claws and 21% uniform; rank correlation 0.83 real, 0.84 shuffled, 0.85 uniform | C | node over the 23 receptors, 5 real tie-breaks and 20 wirings each (77.8, 23.6, 21.5, 20.7; similarity still the correlation of receptor responses). With DL5's m of 4.19, 68% kept and 30.5 against 27.7 |
| r > 0.8: about two thirds shared (68%); r < 0.2: 12% (11.6%); chance 5%; rank correlation 0.88 | C | figure readout; `mushroomChecks` 0.880 / numpy 0.881 |
| Ethyl acetate / methyl acetate r 0.76, 62%; methanol / ethanol r 0.94, 76% (52 of 68 cells in the page; 77% in the first node run) | C | node (real wiring, deterministic apart from ties) |
| Shuffled 0.88, uniform 0.87; r < 0.2: 9.6% and 9.1% (node over 30: 9.6, 9.0) | C | figure readout over 20 wirings each |
| Zheng: discrimination worse than random unless signal through overconvergent PNs | S | Zheng Fig. 7 text |
| Pairs both > 50% of positive response in core glomeruli: +4.5 points over shuffled; at least one odour < 20%: about +2 | C | node, 10 real tie-breaks vs 150 shuffles (66 pairs +4.5; 2,755 pairs +2.1). The 2,755 were once described as both < 20%; that set is 406 pairs and gains 3.5 |
| Ethyl acetate / acetic acid 40% real, 26% over 20 shuffles | C | figure readout (node over 30 shuffles: 27%) |

Source detail: `research/check/sources-07.md` (verification pass of 2026-10-03).

## Article 8: Same Genes, Different Wiring

Data: `worm-witvliet.json`, `worm-sexes.json`, `worm-peptide.json`. Library additions in `shared/graph.js`: `lrVariance`, `sexZ`, `lrBetween`, `decodeDense`, `denseDegree`; `runChecks` covers them (constant pairs, a fixed spread, the variance multiplier, decoding) and `variationChecks` pins the shipped data (`tests/connectomes.html`, 101/101). Python and node prototypes in the session scratchpad (`nums8.js`, `fly8.py`) were written from the raw files. Source detail: `research/check/sources-08.md`.

| Claim | Type | How we know |
|---|---|---|
| Cook: no EM series covers an entire animal; data from several series combined, gaps filled from the other sex and by extrapolation; "should be considered a conceptualization" | S | Cook et al. 2019 main text and Methods |
| Witvliet: eight isogenic hermaphrodites, brain = nerve ring and ventral ganglion; ages 0, 5, 8, 16 (L1), 23 (L2), 27 (L3), 50, 50 (adult) h | S, C | Witvliet text; NemaNode `time`; `dataset_info.py`; asserted in the fetch script |
| 223 cells incl. 32 body-wall (head) muscles | C | fetch script; NemaNode type `b` |
| Chemical synapses 1,296 at hatching, 7,467 and 7,970 in the adults; about six-fold (paper: ~1,300 to ~8,000, 6-fold) | C, S | `variationChecks`; Witvliet text |
| Body length ~250 to ~1,150 µm, about five-fold | S | Witvliet text |
| Connections 775 at hatching, 2,202 and 2,186 in the adults | C | node (nums8) |
| Of the 775 newborn connections, 583 in both adults; those 583 go from 1,073 synapses to 3,934 and 4,256 (mean 4,095); all 775 go from 1,296 to 4,010 and 4,343 (mean 4,177) | C | node (nums8); recomputed from the shipped file in the 2026-10-13 audit, which found the page had given the 775's totals for the 583 |
| Classification method: L/R pooled; developmentally dynamic = significant change (Spearman, BH) and at least 5-fold birth to adult, normalised per dataset; stable = present in at least 7 of 8; variable otherwise; post-embryonic cells separate | S | Witvliet Methods "Connection classification"; `classify_edges.py` |
| Adults: 43% stable, 43% variable, 14% developmentally dynamic by connections; 72% / 16% / 12% by synapses (paper ~43, ~43, ~14; ~72%) | C, S | `variationChecks` (42.6, 43.2, 13.6; 72.3, 16.1), excluding post-embryonic connections as the classifier does; Witvliet text |
| Variable 1.4, stable 6.4 synapses per connection in adults (paper 1.4 +/- 1.0 vs 6.6 +/- 5.8) | C | python (1.40 and 6.38 over datasets 7 and 8) |
| 1,097 of the 1,995 variable connections in exactly one worm | C | node (nums8) |
| Variable synapses in polyadic configurations with stable ones 78% vs 93%; most variable connections at contacts existing at birth | S | Witvliet Extended Data Fig. 6d; main text |
| Threshold 3: variable share 43% to 8%, a quarter of stable connections and a fifth of synapses lost; threshold 5: variable 3%, nearly half the stable lost | C | figure 1 readout; node (k 3: 0.079/0.081, stable lost 0.252/0.247, synapses kept 0.79/0.80; k 5: 0.029, 0.474/0.439) |
| 28 variable connections reach 5 or more synapses in some worm | C | node (nums8) |
| 270 of 278 strengthening connections absent from datasets 1 and 2 | C | node |
| AVAL: 44 input connections, 16 stable, 21 variable; no outputs in the reconstructed brain | C | figure 1 readout |
| Witvliet: well-connected cells at birth gain inputs disproportionately, not outputs; interneuron connections most stable; modulatory neurons most variable outputs | S | Witvliet text and Extended Data Figs 1, 6j, 7 |
| Hermaphrodite 302, male 385 neurons; 294 shared; 8 and 91 sex-specific; male copulation network 85 male-specific + 64 shared | S | Cook et al. 2019 text |
| In the male, 62 of 93 shared classes (67%) get input from sex-specific neurons, 16% of their input | S | Cook text |
| Cook's sex comparison: z = difference over variance from left/right homologues, LOESS of (X - Y)^2 against 0.5(X + Y), tricube, 100 pairs | S | Cook Methods |
| The smoother is local constant with width at the 100th nearest pair; reproduces every sd in SI 8 and every Z in SI 9 (chemical and gap) to 1e-6 | C | `variationChecks`; python search over degree and width (max error 0.0 for degree 0, k 100) |
| z = (h - m) / sqrt(g (v(h/g) + v(m/g))) | C | SI 9 columns reproduce Z exactly with this form |
| 949 chemical class pairs above 3 sections; 181 (19.1%) beyond \|z\| 2 (93 herm, 88 male); 10.4% beyond 2.5 | C | `variationChecks`; figure readout |
| Left vs right in one hermaphrodite: 2.6% of 541 comparisons above 3 sections beyond \|z\| 2 | C | node (nums8); figure readout |
| Cook: 10 to 30% of substantial (> 3 sections) connections may differ between the sexes | S | Cook text |
| Six chemical differences tested with fluorescence, all confirmed; RIA to RIB 3 vs 79, ADL to AVA 22 vs 0, AIB to RIM z 1.6 | S, C | Cook text and Fig. 5; SI 9 fills ('this work': RIA-RIB, ADL-AVA, ASI-AFD, IL2-RIB, IL1-RIB, AIB-RIM) |
| Against zero, a two-cell class needs 12 sections to pass \|z\| 2 (10: 1.72, 11: 1.84, 12: 2.12) | C | node (nums8) |
| 75 of 181 flagged pairs absent in one sex; 1 of those with 10 sections or fewer in the other | C | node; figure readout |
| Cook: the left/right variance is a minimum | S | SI 9 legend; Cook text |
| Witvliet's two adults: animal-to-animal vs left/right variance 1.28 overall; about 1.0 below 4 synapses, 1.79 above 8 | C | `lrBetween` in `variationChecks`; python (1.2816) |
| Flagged share 14.6% at x1.28, 8.5% at x1.79: the lower part of Cook's 10 to 30% or just below it | C | node (nums8), rerun 2026-12-24; figure readout |
| Figure 1 opens at a threshold of 3 synapses, each class at full width with the part below the threshold pale | C | page default; numbers as in the threshold row above |
| Re-annotation of N2U (Cook 2019) added 1,109 connections; "suggests the use of different annotation criteria" | S | Witvliet Extended Data Fig. 9b legend |
| Gap junctions: 278 pairs above 3 sections, 94 of them (33.8%) beyond \|z\| 2 at x1, left/right 4.4% | C | figure readout (not in prose); reread in the 2026-10-13 audit, the earlier 28% was wrong |
| Fly: 7,205 isomorphic, 114 dimorphic, 262 male-specific, 69 female-specific types | S | Berg et al. abstract (PMC12636603) |
| Fly edge test: t of male-female difference over L/R sd; 11% (72.2k) of edges between two isomorphic types flagged; review of 500 types changed < 5 labels; differences traced to segmentation and inconsistent types; set to isomorphic | S | Berg text and Methods "Definition of dimorphic edges" |
| 6.3% of male and 1.3% of female central-brain edges dimorphic | S | Berg text |
| 13 of 305 clusters hold 300 of 413 (72%) non-isomorphic types; the other 113 types spread over 64 clusters, "highly integrated into the isomorphic subgraph" | S | Berg text |
| Released edge table does not reproduce the flag counts (179k at p <= 0.1 vs 381k): fly kept to prose | C | python (`fly8.py`) on `mcns_fw_edge_comp.feather` |
| Neuropeptide network built from CeNGEN (threshold 4) and Beets et al. 2023 (92 couples, EC50 <= 500 nM); short = same bundle, mid = same body region, long = anywhere; weight = number of couples | S | Ripoll-Sanchez text, Fig. 3 legend, README |
| Densities 0.3437 / 0.4428 / 0.5873 (paper 0.3437 short, 0.4429 mid) | C, S | `variationChecks`; Ripoll-Sanchez text |
| Synaptic density among the same 302: 4.0% (Cook hermaphrodite chemical, 3,671 pairs); paper's synaptic network 0.0251 (Varshney plus pharynx) | C, S | figure readout; Ripoll-Sanchez text and Methods |
| 35% of short-range links have one couple; PQR-AVDL 19 couples (paper: AVD-PQR 18 in the original matrices) | C, S | node (nums8); Ripoll-Sanchez text |
| 157 neurons with peptide degree > 200; 17 with synaptic degree > 50 | C | node (nums8); paper "more than half" |
| All 11 synaptic rich-club neurons in the top 25 by short-range peptide degree (ranks 5 to 24) | C, S | node; Ripoll-Sanchez text |
| Degree correlation 0.58 (paper 0.53 / 0.54 on its synaptic network) | C, S | `variationChecks`; Ripoll-Sanchez text |
| Top peptide degree PVR, PVQL/R, PVT, then DVA, AVKL/R; only four outrank every rich-club neuron in the 2024 matrices (paper: six incl. AVKL/R) | C, S | `variationChecks`; Ripoll-Sanchez text |
| AVK, PVT, BDU, RID express no classical neurotransmitter; PVQ rich in dense-core vesicles | S | Ripoll-Sanchez text |
| CANL/R send no chemical synapses (they receive ALA's); peptide degree 10 short, 254 mid | C, S | node; Cook SI 5; Ripoll-Sanchez text |
| Pharynx joins in the mid-range model: 1,682 of 1,850 incoming pharyngeal links from outside (91%); 1 synaptic link outside | C, S | node; Ripoll-Sanchez ("90% or more") |
| 65% of synaptic pairs also peptide-linked (short), against 34% density; mid 65% vs 44%, long 66% vs 59% | C | figure readout; node |

