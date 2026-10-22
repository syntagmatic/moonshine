# Enrichment ledger: 03 The Attention Mechanism (2026-10-21)

Two new computed figures (3: why divide by the square root of d; 6: word order without positions),
the model moved from inline code into `docs/algorithms-ml/lib/03-attention.js` (ML03, 13 checks),
motion.js moved to the top of `<head>`, prose and captions cut. The moved model is bit-identical
to the old inline one: 400 steps from seed 1 give the same parameters (JSON-equal), so every
existing figure and number is unchanged.

Primary sources opened this session: Vaswani et al. 2017 (arXiv 1706.03762v7 PDF: section 3.2.1
and footnote 4, section 3.2.2 "d_k = d_v = d_model/h = 64", section 3.5 positional encodings).
Words: prose 1221 to 983, captions 312 to 285 (six captions now 46, 45, 47, 48, 50, 49; before
76, 66, 75, 95 for four). Total 1533 to 1268 (-17%).

| claim | verdict | source or derivation | note |
|---|---|---|---|
| If q and k have independent entries with mean 0 and variance 1, q.k has variance d_k | sourced | Vaswani et al. 2017, footnote 4 | also measured: Fig 3 readout, sd 8.0 at d = 64, 31.5 at 1024 (check "sd grows like sqrt(d)") |
| Vaswani et al. suspected large dot products push softmax into regions with tiny gradients, and scaled by 1/sqrt(d_k) | sourced | Vaswani 2017 section 3.2.1: "We suspect that for large values of d_k ... extremely small gradients" | wording kept as "suspected" |
| d = 64 is the size of each head in the transformer paper | sourced | Vaswani 2017 section 3.2.2, d_k = d_v = 64 | |
| Fig 3: with 8 keys at d = 64, raw scores put most of a row's weight on one word and the softmax passes back well under half the gradient | computed | ML03.scaleStudy, 400 queries per d, seed 5: largest weight 0.89, gradient ratio 0.38 | 20 seeds: largest weight 0.854 to 0.891, ratio 0.359 to 0.465; held 20/20. With 32 keys the ratio at 64 is 0.83, so the prose names 8 keys |
| Fig 3: divided by sqrt(d), both curves stay flat | computed | checks "scaled score sd near 1 at every d", "scaled curves flat for d >= 4 within 10%" | at d = 1 and 2 the scaled curve is a little lower (product of normals is heavy-tailed); visible, not claimed |
| Fig 3 readout numbers (sd, largest weight, gradient size, ratio) | computed | in page, ML03.scaleStudy | gradient size = Frobenius norm of diag(p) - p p^T, averaged over rows |
| Without positions, shuffling the words only moves each word's output | derived and computed | attention scores, softmax and weighted sums treat every pair alike, so the layer is permutation-equivariant; check: max difference 1.1e-16 (untrained), page readout 4e-16 (trained) | with positions the page reports 3.77 for the same shuffle |
| Transformers add a position signal to every input because attention alone cannot use order | sourced | Vaswani 2017 section 3.5 | |
| Without positions, both "the"s get the same column and the same answers, so one must be wrong | derived and computed | equivariance plus identical tokens; Fig 6 default shows first "the" attaches to "mat" (wrong) and second "the" follows "the" (wrong) | |
| No order-blind model can name the attached word more than 11/14 (78.6%) of the time | computed (exact) | ML03.orderBlindCeiling: all 5184 grammar sentences, integer weights (no adjective 3, each adjective 1), BigInt counts; best answer per (bag of words, word) | 64152/81648 = 11/14 |
| ... or the previous word more than 17/24 (70.8%) | computed (exact) | same | 57834/81648 = 17/24 |
| The ceilings come from repeated words and determiners swapped between halves looking identical | derived | a bag of words fixes the sentence except which determiner and adjective sit in which half, and repeated tokens share an output | |
| Fig 6 readout: position-free model 78.6% attached, 70.1% previous; positional model 100.0% and 100.0% (over all 5184 sentences, weighted) | computed | ML03.exactAccuracy in page; check "below both ceilings" | |
| Trained from 20 random starts, the position-free model reached the first bound every time and came within 0.7 points of the second | computed | seeds 1 to 20: attached 78.6% all 20; previous 70.1 to 70.8% | positional model 100% on both for all 20 seeds |
| Fig 3 is labelled simulated | n/a | random vectors, not a trained model | |
| Bahdanau et al. "suspected this vector was a bottleneck, since such models got worse on longer sentences" | unchanged claim, reworded | sourced in LEDGER.md (2026-09-25) | not reopened this session |
| Heatmap and multi-head statements ("sat" ends on "cat"; first "The" looks at itself in head 1; first retrain swaps roles) | recomputed | node rerun of the page model, seeds 1 and 3 | unchanged and still true |

Existing figures audited (headless, 1200 and 390 px, light and dark, reduced motion, every
control): no bugs found. Caption changes only: Fig 1 dropped the narrow-screen note, Fig 2 the
click instruction (the control label says it), Fig 4 (old 3) and Fig 5 (old 4) trimmed to 50 or
fewer words. Removed prose: the "Parts 1 and 2" bridge, "Every word plays all three roles", the
series-colors sentence, the step text that Figure 3 now shows.

Ideas tried and dropped:
- Head ablation (zero one head, measure each question's accuracy): would need a third grouped
  bar chart and more prose; dropped to keep the cut.
- Showing the positional model "following" the new order after a shuffle: on shuffled,
  ungrammatical sentences it names the right previous word only 2 to 4 times in 6 (node test,
  8 shuffles), so the contrast is not clean. The figure reports only the output change.
- Softmax entropy as the y-axis of Fig 3: largest weight reads more directly and the
  gradient panel carries Vaswani's actual argument.
