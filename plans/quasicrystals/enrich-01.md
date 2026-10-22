# Enrichment 2026-10-21: 01 The Fibonacci Chain

Audit of the three existing figures, two new computed figures (Figure 3, counting
error; Figure 4, word counts and repetitivity), prose cut from 1,210 to 875 words
(-28%; `<p>` and `<h2>` outside figures, header and footer, KaTeX rendered).
Captions 192 to 296 words (two new captions of 49 and 45). New helper
`docs/quasicrystals/lib/01-words.js` (QC01) with 18 checks, 16 of which run in node
(the two that compare against `QC` run in the browser only, because `qc.js` exports
to `module.exports` rather than a global in the test sandbox).

| claim | verdict | source or derivation | note |
|---|---|---|---|
| Fig 1 readout, golden slope at 0.6x and 1.6x window: "2 tile lengths" | wrong, fixed | Tile lengths were classed from the ~25 tiles in view only; over the ~100-tile row a rare third length appears (computed sweep: at the golden slope every width from 0.60x to 1.60x in steps of 0.01 gives 3 lengths except 0.62x and 1.00x) | Readout now classes lengths over the longer row and says "Over N tiles" |
| Fig 1 readout at golden slope, 1.6x window: "Repeats every 13 tiles in this view" | wrong, fixed | The period test accepted a period that repeated 3 times in 42 letters. Golden-slope Sturmian words contain cubes but no fourth powers (critical exponent 2 + phi, Mignosi and Pirillo 1992: from memory) | Test now runs on the ~100-tile row and requires 4 repeats; reports "No period of N tiles or fewer" otherwise. Slope 5/8 button now reads "Repeats every 13 tiles" (it read "No repeat") |
| Fig 1 caption "Try a wider window: a third length appears" | partly wrong, fixed | Narrower windows also give three; at 0.62x there are two (computed sweep above); slope 1/2 gives two at every width | Now "At the golden slope, most other widths add a third length" |
| Fig 1 caption "At that width there are always exactly two tile lengths" | computed | Sweep of slopes 0.30 to 1.20 at 1.00x: always 2 | unchanged |
| Slope 3/5: period 8, five long and three short | computed | Fig 1 readout "Repeats every 8 tiles"; `approxWord(8)` has 5 L | prose shortened |
| Old Fig 3 (now Fig 5) slider range -1 to 1, readout "flipped pairs have swapped LS for SL" | wrong, fixed | A leaving point and its replacement differ by 1/phi in x*. Adjacent chain points differ by 1/phi or 1 in x*, so for gamma above 1/phi two neighbors can cross together and LLS becomes SLL (computed within x in [-60, 60]: 1 adjacent pair at 0.62, 5 at 0.7, 20 at 1) | Slider now -0.6 to 0.6; check `|gamma| <= 0.6: each point that leaves is replaced 1/phi away, neighbors fixed` (1,327 crossings, browser) |
| Old Fig 3 caption "Every red mark in internal space is one swapped pair" | wrong, fixed | Each swap has two red marks, one leaving, one entering (readout: 7 left, 7 entered at gamma = 0.12) | "Red marks come in pairs, one leaving and one entering, and each pair is one swapped LS" |
| Prose "A point leaving at the top edge is always replaced by a point entering at the bottom edge" | wrong for gamma > 0, fixed | Window moving up loses points at its bottom edge: (a, b) with x* in [-1/phi, -1/phi + gamma) is replaced by (a - 1, b + 1), x* + phi, x - 1/phi. For gamma < 0 the roles swap | "A point leaving at one edge is replaced by one entering at the other whose lattice coordinates differ by +-(1, -1)" |
| Captions with gaps where math should be | not a bug | The outline script reads raw HTML; all 57 `data-tex` spans render in the browser | Found instead: `.figure svg { height: auto }` in style.css flattens KaTeX's radical svgs inside figures. Fixed in-page with `.figure .katex svg { height: inherit; }` |
| Fig 2 look-ahead colors in dark mode | fixed | `#475569` slate was near-invisible on the dark figure background | Dark-aware palette; L and S still use the series tokens |
| N_L - n/phi = -x*_n/phi, inside (-1/phi, 1/phi^2] | derived, computed | x*_n = (n - N_L) - N_L/phi = n - N_L phi; window [-1/phi, 1) | Checks: identity along 2,000 tiles; band holds for n <= 20,000 (min -0.6180, max 0.3820) |
| Share of long tiles tends to 1/phi | derived | From the band above, divided by n | Fig 2 readout 0.619 at 160 points |
| Approximant drift per tile: slope 3/5 +0.0070, 5/8 -0.0026, 8/13 +0.0010, 13/21 -0.0004 | derived, computed | Long-tile share F(m-1)/F(m) minus 1/phi; readout, and check that slope 3/5 ends at 13.93 at n = 2,000 | Approximant built in exact integers: window [-F(m-2), F(m-1)), steps -F(m-2) and +F(m-1) |
| Random walk model curve sqrt(n/phi^3) | derived, model | Binomial variance n p(1 - p) with p = 1/phi, and p(1 - p) = 1/phi^3 | Labeled a model curve; random letters seeded (mulberry32, seed 1, button increments) |
| Random seed 1 to n = 2,000 ranges -12.66 to +7.25 | computed | Fig 3 readout | not quoted in prose |
| Chain has k + 1 distinct words of length k | computed | `wordStats` on 5,000 tiles, k <= 30 | Fig 4; prose derives it from the k + 1 intervals |
| Slope 5/8 approximant stops at 13 words | computed | min(k + 1, 13) for k <= 20 | Fig 4 caption |
| Random letters give 2^k words until the sample runs out | computed | 256 at k = 8 in 5,000; 512 at k = 9 in 20,000 | Fig 4 caption |
| R(k) between 2.6k and 3.6k at every sample size | computed | k <= 30, samples 1,000, 5,000, 20,000, 50,000: min 2.65k (k = 20), max 3.57k (k = 21); R matches a brute-force definition for k <= 6 | Fig 4 caption; R(k) = shortest stretch of the sample containing every length-k word that occurs in it |
| Morse and Hedlund: k or fewer words of some length k implies eventually periodic | from memory | Morse and Hedlund, "Symbolic dynamics", Amer. J. Math. 60 (1938); Lothaire 2002 ch. 2 (in the page's references) | Human check wanted |
| Sturmian = exactly k + 1 words of every length k | from memory | Lothaire 2002 ch. 2 | unchanged in substance |
| Window [-1, 1/phi) from the origin gives the substitution word | computed | Check over 377 letters | unchanged |
| Chain from the origin begins L S L S L L S L S L L S L L S | computed | Check; the sentence was cut from the prose | cut |
| "Physicists use the word phason for ... atoms hop between nearby sites" | cut | No source opened | Article 02 to 04 unaffected |

## Tried and dropped

- Rational approximant defect map (rows of mismatches against the chain as the period
  grows): the mismatches come from the same frequency error Figure 3 already shows as
  drift, so it would have been a second picture of one fact.
- Repetitivity on its own: a periodic row is also linearly repetitive (R(k) = k + 12 for
  the period-13 row), so it only separates the chain from the approximant when shown next
  to the word counts. Merged into Figure 4 as its second panel.
