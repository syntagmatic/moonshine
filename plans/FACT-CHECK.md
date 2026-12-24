# Fact-check

The gallery's one queue for fact-checking. I want every claim a reader can
check to be derived, computed or sourced, and this file tracks how far each
series has got and which suspect claims are still waiting for a look.

- **Status** says which series have been through a full fact-check. A full
  check produces a claims ledger at `plans/<series>/LEDGER.md` (one row per
  claim: verified, wrong or unverifiable, with the source) and a fix pass;
  `plans/algorithms-ml/` is the reference for both.
- **Open leads** are claims someone flagged but didn't fix: during a prose
  sweep, a review, a reader report. One line each: page, the claim, and why
  it looks wrong. Add new ones under their series.
- When a series' fact-check settles a lead (fixed, or checked and fine),
  delete the line here and record the outcome in that series' ledger. This
  file only holds what's still open.

## Status

| Series | Fact-checked | Notes |
|---|---|---|
| algorithms-ml | 778056b | ledger: 205 verified / 39 wrong / 33 unverifiable, all fixed |
| emergence | 5753d65 | ledger: 528 / 91 / 90, all fixed |
| modular-forms | 1670df4 | ledger: 467 / 90 / 44, all fixed; enriched 2026-10-21, with a claims block per article (01 to 14) in its `LEDGER.md`'s Enrichment section |
| japan-earthquakes | a12a28f | ledger: 178 / 11 / 15, all fixed |
| noether | | leads settled 2026-09-27; ledger holds those only |
| parallel-coordinates | | leads settled 2026-09-27; ledger holds those only |
| mathematical-diagrams | | leads settled 2026-09-27; ledger holds those only |
| exceptional-atlas | | leads settled 2026-09-27; ledger holds those only |
| bioinformatics | | leads settled 2026-09-27; ledger holds those only |
| cohomology | | leads settled 2026-09-27 (Claims section); its `LEDGER.md` is a build tracker, not a claims ledger |
| decision-trees | | leads settled 2026-09-27; ledger holds those only |
| lattice-simulation | | leads settled 2026-09-27; ledger holds those only |
| lithium-ion | | leads settled 2026-09-27; enriched 2026-10-21, with a claims block per article (01 to 05) in its `LEDGER.md`'s Enrichment section |
| grateful-dead | | leads settled 2026-09-27; ledger holds those only |
| quasicrystals | | leads settled 2026-09-27; enriched 2026-10-21, with a claims block per article (01 to 04) in its `LEDGER.md`'s Enrichment section |
| foam | | leads settled 2026-09-27 (Claims section); articles 04 to 07, added 2026-10-10, have full claims sections in its `LEDGER.md`; enriched 2026-10-13, with a claims block per article (01 to 07) in the ledger's Enrichment section |
| sph | | Ian's series; ask before touching |

## Open leads

None. A critique of every series on 2026-12-24 was worked the same day,
except sheaves and sph: errors and figure openings fixed one commit per
article, outcomes in each series' `LEDGER.md`. What it left for a source
check is under the series below. The 2026-09-27 hunt's leads (about 95, every series but sph) were
worked the same night, one commit per series (1413b3e..a33b6b0); outcomes
are in each series' `LEDGER.md` (cohomology and foam: the Claims section).
Add new leads here under a `### <series>` heading.

## Needs a human

The earlier 2026-09-27 leads were worked that day; outcomes are in each
series' `LEDGER.md`. What follows is what those checks left for a human.

### emergence

- Three primary sources are paywalled and unverified (see the ledger's
  unverifiable rows).
- Enrichment (2026-10-05): ledger rows marked from memory or second-hand:
  Langton 1990 (Physica D 42) in 01; jam speed from car conservation
  (Lighthill-Whitham) in 03; SK freezing at T = 1 in 05; nu = 4/3
  (den Nijs 1979, Smirnov-Werner 2001) in 06; Manna tau = 1.275 via
  Lubeck 2000 in 07. Check each against its source.
- Enrichment of 08-14 (2026-10-05), from memory or second-hand: the
  stickiness crossover to ordinary DLA and Maritan et al. PRE 53, 1510 (1996)
  in 08; des Cloizeaux 1974 via Ordemann et al. 2001 in 09; the |Q|^mu form
  of Tero et al. 2007 (only mu = 1 checked, via Bonifaci 2012) in 10; Crampin,
  Gaffney and Maini 1999 (frequency doubling, not reproduced at the page's setting) checked from the abstract only in 12; "restitution"
  in 13; the Daido attribution and Strogatz eq. 4.5 in 14.

### foam

- Enrichment (2026-10-13): ledger rows marked second-hand or from memory.
  Check each against its source.
  - 01: Fejes Tóth's 1964 "involve considerable difficulties" is quoted from
    Hales; the Pappus paraphrase and Plateau as a nineteenth-century physicist
    were not re-sourced.
  - 02: one step of Milman and Neeman's proof (moving volume between two
    pieces of a region) rests on Frank Morgan's 2022 summary; Wichiramala's
    planar triple bubble proof was confirmed from metadata only; "four
    bubbles in ordinary space are open" is as of the Milman-Neeman papers.
  - 03: every Matzke number is second-hand (percentages from Raj 2011,
    Tables 1 and 4; 600 bubbles, 13.70 faces and "no Kelvin cell" from
    de Almeida's lecture slides); Plateau's cube is cited through Thomson;
    the statement of Taylor's 1976 theorem is from memory.
  - 04: Kusner and Sullivan's floor formula (27/16)(1+√(3/2))³ was
    reconstructed from garbled PDF text (it evaluates to their printed
    18.5816); Gabbrielli's "approximately 1500 bubbles" was seen only as a
    search snippet; the Water Cube dimensions and the 1994 Weaire-Phelan
    paper were not reopened.
  - 05: the published C15 cost "about 5.324" was read by eye off a chart in
    Kraynik's slides (Kraynik, Reinelt and van Swol is paywalled); the name
    "Z phase" for Zr4Al3 is from memory.
  - 06: Taylor 1976 is cited through Liang (arXiv:1808.09695); Brakke 1991
    was read as an abstract; "nothing comparable is proved for
    four-dimensional lattices" is an absence claim from one search. The page
    says D4 is proved the densest lattice (1870s; the exact year is left out
    because sources give 1877 and an 1872 note was not opened) and that other
    packings are not settled. arXiv:2609.25120 (September 2026) claims a proof,
    but its authors' later version leaves configurations open. Recheck if a
    proof is confirmed.
  - 07: MacPherson and Srolovitz's law was read from a later paper by the
    same authors (Lazar, Mason, MacPherson and Srolovitz), since the Nature
    paper is behind a login; the honeycomb-with-one-film-removed figure
    cites no published study.
- 01: the live numbers in Figures 5 and 6 were checked in Chromium only.
  In Safari, Relax on Figure 5 should read 8 of 64 at 1.868, and Figure 6
  should read 18 and 13 with a mean margin of 0.073.

### noether

- The ledger's Carroll and Eisenbud section numbers were written from
  memory; confirm them.
- 07 and 10 (2026-12-24): Pauli 1926 is described through Giulini
  (arXiv:0802.4341) and Kummer 1844 through Edwards and Lemmermeyer
  (arXiv:1108.6066); neither original was opened.
- Enrichment (2026-09-28): about 20 ledger rows in the "NN enrichment"
  blocks are marked "from memory": Wilson 1974, Hairer-Lubich-Wanner on
  implicit midpoint, the 1918 page range and Klein's publication of the
  Hilbert letters, Hamilton 1834, Landau-Lifshitz precession, Fock 1935,
  Carlitz 1960, Cox (p = a² + 5b², Thm 7.7), Neukirch on ideals above 2,
  Noether's 1916 bound, Herzog 1970, the binary-quartic I, J generation.
  Check each against its source.

### algorithms-ml

Enrichment (2026-10-21): ledger rows marked from memory or second-hand.
Neither is on a page.

- 01 (ledger only): the momentum tuning eta = 4/(sqrt L + sqrt mu)^2,
  beta = ((sqrt kappa - 1)/(sqrt kappa + 1))^2 attributed to Polyak's heavy
  ball from memory.
- 04 (ledger only): the name and 1967 date of the Marchenko-Pastur law
  taken from Benaych-Georges and Nadakuditi's reference list (2011),
  second-hand; the page
  names the law without a date.

### exceptional-atlas

- 09: the dimension-12 kissing lower bound 841 comes from 2026 arXiv
  preprints (2606.18984, 2609.09179), not refereed work; keep it or fall
  back to 840. Confirm the dimension-9 value 306 against Cohn's table.
- 09: the Delsarte LP upper bounds (46.34, 82.63, ... 37974) were
  recomputed with an LP solver, not copied from Odlyzko-Sloane 1979; the
  caption says so. Compare against the printed table.

- 04 (2026-12-24): the contraction step of the diagram argument (Humphreys
  11.4) and Serre's theorem (section 18), and 06's Hurwitz statement (Baez,
  The Octonions, Theorem 1), were cited from memory.

Enrichment (2026-10-21): ledger rows marked from memory or second-hand.
Most are standard results the pages also check by computation; confirm
each citation against its source.

- 01: the published Killing-form multiples (2n tr on sl_n, (n - 2) tr on
  so_n, (2n + 2) tr on sp_2n), that every invariant form on a simple
  algebra is a multiple of the Killing form, and the root-space facts
  cited to Humphreys, Introduction to Lie Algebras 8.1-8.2, from memory;
  Fig 4 computes the multiples. Ledger only: long-root squared length
  1/h-dual.
- 02: |W(E8)| = 696,729,600 checked against Wikipedia ("E8
  (mathematics)"), second-hand; the G2, F4, E6, E7 orders, the alpha-string
  as one irreducible sl2 module (Humphreys 8.4), one orbit per root length
  in an irreducible system (10.4 Lemma C), the stabiliser of a fundamental
  weight as the Weyl group of the diagram minus that node (Reflection
  Groups and Coxeter Groups 1.12), top length = number of positive roots
  (1.8) and Kostant's height theorem, all from memory and all
  cross-checked by computation in the page.
- 03 (ledger only): the root-string rule p - q = sum_j b_j A_ji cited to
  Humphreys 9.4 from memory; the rule itself is checked in the page.
- 04: maximal full-rank subalgebras come from deleting a node of prime
  mark (Borel and de Siebenthal), from memory, not reopened.
- 05: the Perron-Frobenius eigenvalue of a finite ADE graph is 2 cos(pi/h)
  (Humphreys, RGCG, around 3.18) and the Coxeter number is the sum of the
  affine marks (Bourbaki ch. VI), from memory; Fig 6 computes both.
- 06: the published count of 480 octonion multiplication tables from
  Wikipedia ("Octonion"), second-hand; the page computes 480 of 3840.
  "Every normed algebra is alternative" (Baez, The Octonions, sec. 1)
  from memory.
- 07: from memory: the determinant layout (Baez sec. 3.4); OP^2 as
  {X o X = X, tr X = 1}, 16-dimensional, with isometries F4 and
  collineations E6(-26) (Baez 4.3); Jordan, von Neumann and Wigner 1934;
  F4 = Der(h3(O)) and E6 as the reduced structure algebra; the names A2 x
  A1, A4, D5, E6, E7, E8 for the blow-up root lattices and "lines for points
  in general position" (Manin, Cubic Forms ch. IV; Dolgachev ch. 8);
  W(F4) of order 1152 as the 24-cell's symmetry group (Coxeter, Regular
  Polytopes table I); Cayley and Salmon 1849; Gursey, Ramond and Sikivie
  1976 with 27 = 16 + 10 + 1; 56 = 1 + 1 + 27 + 27 and 133 = 78 + 1 + 27 +
  27.
- 08: from memory: the published Weyl orders shown beside prod(m + 1)
  (Humphreys RGCG table 2.4), the H4 exponents 1, 11, 19, 29 (table 3.1),
  conjugacy of Coxeter elements of a tree, Gosset 1900, the icosians and
  golden-field form (SPLAG ch. 8) and the second 600-cell from the odd
  part of the Clifford algebra.
- 09: the LP bound exact only in 1, 2, 8 and 24 past dimension 24
  (Levenshtein; Pfender and Ziegler, Notices AMS 2004, which returned 403);
  the 1953 (Schutte and van der Waerden) and Musin 2003 dates; theta of E8
  = E4 and E8 the only even unimodular lattice in dimension 8 (Serre ch. V,
  VII); the certificate credited to Odlyzko-Sloane and Levenshtein;
  numerical Cohn-Elkies searches "within a hair of 1" (Cohn and Elkies
  2003, not opened, second-hand); densest packings known only in 1, 2, 3,
  8, 24 and Hales 1998; the Leech membership rule behind Construction B
  (SPLAG ch. 4 sec. 11); 24 Niemeier lattices, 23 with roots; Lepowsky and
  Meurman 1982, Turyn 1967; Co1 as a quotient, Co2 and Co3 as stabilisers,
  HS, McL and M24 inside Co0 (ATLAS, SPLAG ch. 10); "from theta functions"
  for Viazovska's psi_I.

### sheaves

Enrichment (2026-10-21): ledger rows marked from memory or not read in the
primary source. The pages compute around each of them.

- 07: gamma near -3/2 as the signature of a square-root branch point rests
  on (1 - z/p)^(1/2) having coefficients ~ k^(-3/2) p^(-k) / (-2 sqrt pi)
  (singularity analysis, Flajolet and Sedgewick, Analytic Combinatorics,
  from memory); Figure 4's fit measures -1.53 at the default point. Radius
  of convergence = distance to the nearest singularity of the continuation
  (Cauchy-Hadamard) is cited as standard.
- 07: Weierstrass and Weyl named as the standard lineage of the space of
  germs and the Riemann surface; unsourced, and the page labels it as
  standard framing that Leray's and Cartan's texts do not state. Source it
  (Weyl, Die Idee der Riemannschen Flache, 1913) or keep the label.
- 04 (ledger only): Singer's 1 - 1/sqrt(n) outlier threshold for angular
  synchronization could not be read in arXiv:0905.3174 (no text
  extraction); only the abstract's 400 angles at 90% outliers is on the
  page. Read the PDF before drawing the threshold.

### mathematical-diagrams

- 03: Aitchison is credited with powering "in that paper and his 1986
  book"; the 1982 paper's power-transformation section wasn't seen.
- 09 (2026-12-24): centrally symmetric triangulations for types B and C and
  the once-punctured polygon for type D are standard results, papers not
  opened. That no surface gives E6, E7 or E8 was checked against the abstract
  of arXiv:0811.1703.
- 11: the Du Bois BSA formula (0.007184 W^0.425 H^0.725) was taken via
  Wikipedia's citation; check it against Du Bois and Du Bois 1916, Arch
  Intern Med 17:863. The Grimes 2008 claim (clinical "nomograms" are mostly
  points charts) rests on the abstract only. Mizuhashi's December 1937
  chart is sourced from the IEEE history wiki (ETHW), not his paper.

### decision-trees

- 04: the Breiman arcing papers (dated loosely 1997-1999) and the claim
  that they read boosting as optimization were written from memory.

### quasicrystals

Enrichment (2026-10-21): ledger rows marked from memory, second-hand or
unproven. Check each against its source.

- 01: Morse and Hedlund (1938), k or fewer words of some length k implies
  eventually periodic, from memory (Lothaire 2002 ch. 2 cited, not opened).
- 01: Sturmian means exactly k + 1 words of every length k, from memory
  (Lothaire 2002 ch. 2).
- 01: the golden Sturmian word has cubes but no fourth powers (critical
  exponent 2 + phi, Mignosi and Pirillo 1992), from memory; it justifies
  the period test's four-repeat rule.
- 02: de Bruijn 1981 (Indag. Math. 43), every Penrose rhomb tiling comes
  from shifts summing to zero or a limit of such, second-hand; the page's
  "only whole-number sums give Penrose tilings" rests on it.
- 02: every patch of one Penrose tiling occurs in every other (local
  isomorphism), argued via Baake and Grimm ch. 7, not opened.
- 02: the 39.1% share at c = 1/2 is (9 phi - 13)/4 by integer search to
  1e-11, not proven.
- 02: the literature's "eight" vertex neighborhoods count Penrose's edge
  marks, from memory (the page counts seven unmarked shapes).
- 03: a swapped pair is caught at step floor(log_phi(1/delta)) for all 305
  caught swaps measured; the exact floor is not proved.
- 04: icosahedrite found 2009 in a sample from Chukotka, second-hand via
  the Nobel background's reference list (Bindi et al., Science 324, not
  opened).
- 04: the IUCr redefinition of "crystal" dated 1992 from the Nobel
  background's footnote 2 ("[prior to 1992]"), not from the IUCr.
- 04: "the simplest icosahedral model set" (the canonical P-type cut of
  Z^6), wording from memory.

### modular-forms

Enrichment (2026-10-21): ledger rows marked from memory, second-hand or
unproven. Check each against its source.

- 01: area of a geodesic triangle is π minus its angle sum (Gauss-Bonnet),
  stated from memory; the page shows the two computations agree.
- 02: the tree formed by the images of the arc from i to ρ credited to
  Serre's Trees (I.4), from memory.
- 03 (ledger only): the Lévy constant π²/(12 ln φ) per digit for
  nearest-integer continued fractions, from memory; only the fitted slope
  0.65 is on the page.
- 04 (ledger only): the bound on cusp-form coefficients attributed to Hecke
  from memory; the page gives the argument without a name.
- 05: Rankin and Swinnerton-Dyer (Bull. LMS 2, 1970), all zeros of E_k in F
  on the arc and the remainder below 2 for k >= 12, second-hand via
  Shigezumi (arXiv math/0607409); original not opened.
- 06: the disc limit G2 - π/y of the weight-2 lattice sum (the
  non-holomorphic G2*), from memory; matched by the page's partial sums.
- 06: the Lipschitz formula, from memory (Serre, A Course in Arithmetic
  VII.4); rows checked against the q-series to 1e-15.
- 07: the prime-power congruences for τ(n) mod 2^11 to 2^14, 3^6, 3^7, 5^3
  and 7^2, second-hand via Wikipedia (Kolberg 1962, Ashworth 1968, Lahivi
  and D. H. Lehmer, cited without references); checked for n <= 2000.
- 07: τ(p) ≡ 0 mod 23 at non-residues, second-hand via Wikipedia (Wilton
  1930, Swinnerton-Dyer 1973); extended to all n by derivation and checked
  for n <= 2000.
- 08: "a modular form of weight k is a function of lattices" and the
  correspondence of index-p sublattices with (a b; 0 d), from memory
  (Serre, A Course in Arithmetic VII.2 and VII.5.1, not reread).
- 10: equidistribution of the Hecke angle for CM curves (Deuring, Hecke),
  behind the CM law in Fig 3, from memory.
- 10: the original Birch-Swinnerton-Dyer product statement, second-hand via
  Sheth's abstract (arXiv 2312.05236); BSD 1965 not opened. Goldfeld 1982
  also rests on that abstract.
- 11: Lehner's 1949 congruences at 2, 3, 5 and 7, second-hand via the
  introduction of Andersen and Jenkins (arXiv 1106.1188); Lehner's papers
  not opened.
- 11: conjugates of j(τ) at the reduced forms and K(j(τ)) as the Hilbert
  class field, from memory (Cox, Primes of the form x² + ny², Thm 11.1,
  not opened); flagged SPECIALIST in the 2026-09-25 ledger too.
- 12: the eta quotients for the 2A, 2B, 3A, 3B and 3C series, from memory;
  coefficients match OEIS.
- 12: supersingular j as images of the roots of the Hasse polynomial in
  Legendre form, from memory (Silverman, AEC V.4.1, not opened); the
  Eichler-Deuring count it is checked against is also from memory.
- 12: the definition of supersingular (no points of order p over the
  algebraic closure), from memory (Silverman, AEC V.3.1).
- 13: the theta lift, the twisted sector's 2^12 ground states, Aut(V♮) = M
  and the centraliser 2^{1+24}.Co1 rest on the 2026-09-25 rows (Gannon
  2004, FLM, Tits), condensed without reopening.
- 14: Borcherds 1992, Carnahan, Gannon 2004 and the later moonshines (Mathieu,
  umbral, O'Nan, Thompson) rest on the 2026-09-25 rows, condensed without
  reopening.

### lattice-simulation

- 05: Williamson's Strouhal fit (1988), behind the 0.17 for an open flow at
  Re 120, was taken from later papers that quote it.

### lithium-ion

Enrichment (2026-10-21) settled the DLA credit (Tolman and Meakin 1989,
D_f 1.715) and the cryo-EM claim (Li et al. 2017, single-crystal nanowires)
from opened sources, and cut the EV charge-limit sentence. What is left:
ledger rows marked second-hand or from memory. Check each against its source.

- 01: the LG M50 half-cell data and the graphite and NMC811 fits come from
  PyBaMM's copy of Chen et al. 2020, not the paper's supplementary files.
  So do the parameters behind N/P 1.04 and 5.4% lost lithium. Since the
  NMC swap of 2026-10-22 the whole series runs on these: the shared NMC
  curve is the Chen NMC811 fit and every part's NMC cell is the M50 balance
  (graphite fill 0.026 to 0.911, 2.5 to 4.2 V), so a wrong coefficient
  here moves numbers in 01, 02, 03, 04 and 05.
- 01: LG M50 rated 5.0 Ah: taken from PyBaMM's parameter set; 02's ledger
  says the paper gives 5 Ah over 2.5 to 4.2 V. Confirm in the paper.
- 01: LFP cutoffs 2.0 and 3.6 V, from PyBaMM's Prada2013 set.
- 01: LFP plateau near 3.42 V vs lithium; graphite layers open about 10%
  (3.35 to 3.70 Å) when lithiated; the ideal stage sequence 4, 3, 2, 1. All
  from memory.
- 02: C_dl = 0.2 F/m^2 (behind R_ct C_dl = 8.6 ms) is PyBaMM's Chen2020
  value and is not in the paper.
- 02: the constant-flux sphere kernel is cited to Crank, The Mathematics of
  Diffusion, from memory; the page's checks confirm the series numerically.
- 03: the 35 to 60 kJ/mol range rests on Schmalstieg et al. 2014
  (exp(-6976/T), about 58 kJ/mol) and Waldmann et al. 2014 (0.38 eV, about
  37 kJ/mol), both read through secondary sources; the papers were paywalled.
- 03: SEI a few to a few tens of nanometres thick; particles crack and
  expose fresh graphite that grows SEI. Both from memory.
- 04: the linear Kramers-Kronig test (Schönleber et al. 2014) is described
  from the KIT Lin-KK page and impedance.py docs (paper paywalled); Boukamp
  1995 and the Kramers-Kronig conditions are from memory.
- 04: "real cells often show a small high-frequency SEI arc ahead of the
  charge-transfer arc", kept from the earlier page, not re-sourced.
- 04: the 21-minute sweep assumes 3 cycles or 1 s per point at 8 points per
  decade; called typical of single-sine EIS from memory.
- 05: LG's charge limits for the M50 (0.3C to 25 °C, 0.7C to 50 °C) come from
  a reseller's copy of the 2016 tentative specification; no LG-hosted copy was
  found. Gao et al. 2026 (doi 10.1038/s44286-026-00465-1) quote nearly the same
  for the M50T.
- 05: Plett 2004 (EKF for vehicle packs, J. Power Sources 134) and Semenov
  1928 (thermal explosion, Z. Phys. 48) cited from memory.
- 05: 0.02 K/min as the ARC onset threshold, and the runaway chain (SEI
  decomposes, separator melts, cathode releases oxygen): from memory.
- 05: the runaway model is one first-order Arrhenius reaction per cell
  (Ea 151 kJ/mol, 30 kJ), labelled chosen, not fitted; worth a look against
  published ARC data if the page ever claims more than the shape.

### japan-earthquakes

- Translator review: 03 `p3` and 06 `caption_fault_types` changed in both
  English and Japanese.
- Translator review (hunt fixes): 07 `p8` heading and body (2局以上),
  07 `caption_simulation`, 07 timeline aria text and label (2地点で検出),
  02 `p13` last sentences (uses the catalog's M7.8; JMA gives M8.1).
- Translator review (2026-12-24): changed Japanese in 01, 02 (`cap_C`,
  cross-section text), 04 (`p14`, `p15b`), 05 (`caption_complete`), 06 (most
  captions, `p3`, `p7`), 07 (subtitle, `p1`, `caption_simulation`,
  `caption_blind`) and the index card.

## Other open issues

Not claims, but found during checks and not yet fixed.

- japan-earthquakes 02: at desktop width the "Suruga Trough" label overlaps
  "Osaka"; the Japan Trench fix raised boundary labels above the dots, which
  may make it more visible. 02 wasn't screenshotted at phone width.
- noether 13: Fig 2 still draws the cone upright along z; the caption says
  so, but a redraw on the true axis (x = y, z = 0) would be better.
- grateful-dead 03: doesn't mention the 1980 acoustic sets (the format
  claims don't depend on them).
- grateful-dead 02: 124 venues were geocoded from the 2023 Census
  Gazetteer; places it lacks are plotted at the containing or nearest place
  (listed in a code comment). One US show has no city and stays off the map.
- algorithms-ml 05 (from the first `/critique` trial run, 2026-09-27; its
  six recomputed claims all held):
  - Figs 2-4 are all the same Beta-curve chart; Fig 2 could show
    prior x likelihood = posterior instead.
  - Colors collide across figures (red, amber, and the cyan/blue for
    "posterior").
  - The ledger's post-fix state lives in AUDIT.md, not LEDGER.md.
