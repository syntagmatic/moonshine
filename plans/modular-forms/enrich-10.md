# Enrichment 2026-10-21: 10 The Modularity Theorem and Elliptic Curves

Page: `docs/modular-forms/10-modularity-theorem.html`. Helpers: `docs/modular-forms/lib/10-traces.js` (`MF10`,
14 checks) on top of `lib/09-modular-curves.js` (`MF09`, point counts and the curve list, see enrich-09.md).
Sources opened this session: LMFDB 11.a2, 37.a1, 389.a1, 5077.a1, 32.a (class) and 32.a3; Barnet-Lamb,
Geraghty, Harris, Taylor, Publ. RIMS 47 (2011) 29-98 (abstract, ems.press); Sheth, arXiv 2312.05236 (abstract).
Earlier ledger rows for 10 still stand except where a row below supersedes or cuts them.

Figures before: the curve builder (grid and table) and an a_p bar chart of the same 15 numbers as the table.
After: (1) the builder, kept and made shorter; (2) a Hasse scatter for the builder's curve to p = 5000, replacing
the bar chart; (3) a Sato-Tate histogram, 11a1 against y^2 = x^3 - x; (4) the Birch-Swinnerton-Dyer product
for curves of rank 0 to 3.

Prose words 950 to 748; caption words 124 to 181 (two captions to four, each at most 48 words). Same counter as
enrich-09.md.

| claim | verdict | source or derivation | note |
|---|---|---|---|
| Old Fig 2 caption: grey bad-prime bars are counts "on this singular model" that "need not match the newform" | wrong, fixed | For p >= 5 the short model is minimal (p^4 does not divide A for A != 0 in range); at p = 3 v3(Delta) <= 5 < 12; at 2 v2(Delta) < 12 except (A, B) = (+-4, 0), which LMFDB lists as 32.a4 and 64.a3, both additive at 2. On a minimal model the count with the singular point gives a_p = 1, -1, 0 for split, non-split, additive reduction, which are the newform's a(p). Short Weierstrass mod 2 always gives 3 points (a_2 = 0), and the reduction there is a cusp. runChecks: bad-prime counts in range are only -1, 0, 1 | intro and Fig 1 caption now say the table's a(p) are the newform's, bad primes included |
| Old intro: "reproduce the coloured bars, the primes of good reduction" | superseded | as above | |
| Old builder caption 64 words, bar-chart caption 60 | cut | caption budget | |
| Hasse: \|a_p\| < 2 sqrt p for all 118 nonsingular curves in range, good p <= 3000; closest 0.9999 at (A, B) = (0, -5), p = 2551 | computed | runChecks | Fig 2 readout computes it per curve to 5000 |
| y^2 = x^3 - x: a_p = 0 exactly when p = 3 (mod 4), p <= 5000 (339 of 668 good primes) | computed | runChecks | Fig 2 caption, default state |
| y^2 = x^3 + 1: a_p = 0 exactly when p = 2 (mod 3), p <= 5000 | computed | runChecks | the other CM preset |
| "a mark of complex multiplication" | sourced | LMFDB 32.a3: CM discriminant -4, Sato-Tate group N(U(1)) | |
| Sato-Tate for curves over Q without CM, proved by Barnet-Lamb, Geraghty, Harris, Taylor (2011) | sourced | Publ. RIMS 47 (2011) 29-98 abstract: Sato-Tate for non-CM newforms of weight > 1; with modularity this covers non-CM E/Q | earlier HSBT (Annals 171, 2010) covers nonintegral j; not on the page |
| CM law: half the a_p zero, the rest density 1/(pi sqrt(1 - x^2)) | from memory + derived + computed | equidistribution of the Hecke angle for CM curves (Deuring, Hecke) from memory; the density of cos theta for theta uniform is derived; page measures 1136 of 2261 zero for p <= 20000 | from memory: the equidistribution theorem itself |
| Semicircle (2/pi) sqrt(1 - x^2): second moment 1/4, fourth 1/8; CM law: 1/4 and 3/16 | derived + computed | E[cos^2] under (2/pi) sin^2: 1/4; E[cos^4]: 1/8; CM: (1/2)(1/2) = 1/4, (1/2)(3/8) = 3/16; runChecks integrates numerically | Fig 3 caption |
| 11a1, good p <= 20000: 2261 primes, moments 0.246 and 0.122 | computed | runChecks | Fig 3 default readout |
| 32a2, good p <= 20000: 1136 zeros of 2261, fourth moment 0.185 | computed | runChecks | |
| Euler factor at s = 1 for a good prime is p/#E(F_p) | derived | 1/(1 - a_p/p + 1/p) = p/(p + 1 - a_p) | |
| Original BSD: prod_{p <= x} N_p/p ~ C (log x)^r | sourced (second-hand for BSD 1965) | Sheth, arXiv 2312.05236, abstract states it as the original form of the conjecture; Birch and Swinnerton-Dyer, J. reine angew. Math. 218 (1965) not opened | |
| Goldfeld (1982) showed it would imply ord_{s=1} L = r | sourced | Sheth abstract: Goldfeld 1982 showed it implies RH for L(E, s) and the rank formulation | page states only the second half |
| Curves 11a1, 37a1, 389a1, 5077a1 have rank 0, 1, 2, 3 | sourced | LMFDB curve pages (rank and analytic rank) | equations and a_n against LMFDB in MF09 checks |
| Fitted slopes, 100 <= p <= 20000: 0.01, 1.05, 2.09, 3.44 | computed | runChecks, least squares of log P against log log p, every prime a point | Fig 4 default readout |
| "At every cut-off the four slopes come out in rank order"; rank-3 slope from 2.9 to 5.0 as the cut-off moves from 500 to 20 000 | computed | runChecks over the slider's 101 positions | |
| "Counts computed in the page when the figure scrolls into view" | computed | Figs 3 and 4 share one chunked job (five curves, primes to 20000) started by Motion.onVisible | |
| History, conductor and Fermat paragraphs | shortened, no new claims | rows of the 2026-09 ledger | |
| Cut: Kausler (1802) and Legendre (1823); Euler's gap | cut | | true per 2026-09 rows; "Euler (1770) gave 3" kept |
| Cut: Khare-Wintenberger 2009 parenthesis; "epsilon conjecture" name; "a 358-year-old problem" was already gone | cut | | |
| Cut: "#E(F_p) = p + 1 - a_p(f) at every prime of good reduction" restatement | cut | | redundant with the theorem |
| Cut: "Shimura... building on Deuring's description of their L-functions as Hecke L-functions" | cut | | 2026-09 row still sources the 1971 result |

Layout fixes to the existing builder: the a_p table is 170px tall (112px on a phone) and the phone grid 140px,
so the figure is 814px tall at 1440x900 (was 949) and 824px at 390 wide (was 1115); the sentence under the
grid that repeated the caption is gone.

## Ideas tried and dropped

- The eta product of level 11 against point counts: built in Part 9 instead (Fig 3 there), where the form is
  constructed; this article refers back to it.
- A Sato-Tate histogram for the builder's own curve: most presets are CM (A = 0 or B = 0), so the comparison is
  clearer with two fixed curves; Fig 2 shows the builder curve's zeros directly.
- Counting to 10^5 for Figs 3 and 4: about 4 s per curve in node, too slow for the page. 20 000 takes well under
  a second per curve; precomputing was not needed.
- BSD's constant C and the sqrt 2 correction associated with Goldfeld's theorem: could not open a source in
  session, so the page says nothing about C.
