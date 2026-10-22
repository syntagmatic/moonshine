# 06 Reinforcement learning: enrichment ledger (2026-10-21)

File: `docs/algorithms-ml/06-reinforcement-learning.html`. Helper: `docs/algorithms-ml/lib/06-rl.js` (global `ML06`, 14 checks in `node scripts/series-test.mjs algorithms-ml`). Source opened this session: Sutton and Barto, *Reinforcement Learning: An Introduction*, 2nd ed., PDF `incompleteideas.net/book/RLbook2020.pdf`, text extracted from the content streams (Greek letters and minus signs are lost in that extraction): Section 4.4 "Value Iteration", Section 6.7 Example 6.7 "Maximization Bias Example" and the Figure 6.5 caption.

New figures: Figure 3 (value iteration, grid of values per sweep plus log-scale error against the gamma^k bound, slip and gamma controls), Figure 5 (Q-learning sweep: 8 epsilons x 6 step sizes x 20 seeds x 300 episodes, two heat tables), Figure 7 (maximization bias, Q-learning against double Q-learning, 1,000 seeded runs, number of actions from B). Old Figures 3 and 4 are now 4 and 6. `motion.js` moved to the top of `<head>`.

Words (body paragraphs, excluding captions, readouts and subtitle): prose 1082 to 906 (-16%); captions 268 to 325 (four existing captions 268 to 184: Fig 1 64 to 48, Fig 2 105 to 50, Fig 3 (now 4) 62 to 49, Fig 4 (now 6) 37; three new ones 49, 50, 42).

| claim | verdict | source or derivation | note |
|---|---|---|---|
| Value iteration applies the same backup to every cell with the known model | sourced | S&B Section 4.4 | |
| "Each sweep carries value one cell farther, so the values are exact after 12 sweeps" | derived, computed | deterministic moves: V_k is the best k-step truncated return, equal to V* for every cell within k steps; the farthest cell (the start) is 12 steps out. Check: error 0 at sweep 12, 3.14 at sweep 11 (gamma 0.9) | the readout shows "exact at sweep 12" |
| "The general guarantee, an error shrinking by a factor gamma per sweep" | derived | the Bellman optimality backup is a gamma-contraction in the max norm: abs(max_a f - max_a g) <= max_a abs(f - g) <= gamma times the max-norm distance of the two value functions. Check: no sweep exceeds gamma^k e0 for slip 0 to 0.3, gamma 0.5 to 0.99 | |
| "is loose because episodes end" | computed | slip 0.1, gamma 0.9: error below 1e-6 from sweep 28, the bound only from sweep 153 | terminal states absorb probability, so the effective contraction is faster than gamma |
| "Even the exact values are positive only within seven steps of the goal" | derived, computed | V*(d) = -10 + 20 x 0.9^(d-1) > 0 iff d <= 7; check: exactly the 31 non-terminal cells within 7 steps are positive | the old "green reaches only about seven steps out" sentence, now shown |
| V*(start) = -3.72 | derived, computed | -10 + 20 x 0.9^11 = -3.7238 (check) | readout |
| Fig 5: "With alpha of at least 0.1 and epsilon up to 0.5, every seed settles on the 12-step route within 300 episodes" | computed | check over 24 cells x 20 seeds | "settles" = the greedy route is 12 steps from that episode through episode 300; a few cells at alpha 0.05 settle only at episode 298 to 300 |
| "How soon depends mostly on alpha" | computed | for epsilon <= 0.5 and alpha >= 0.1, the smallest range of median settling episode across a row (alpha) is 188, the largest across a column (epsilon) 39.5 | |
| "reward falls steeply with epsilon at every alpha" | computed | median reward per episode drops by 20.3 to 37.5 from epsilon 0.01 to 0.9 in every column | |
| "Since moves and rewards here are deterministic, alpha = 1 is fastest" | computed, derived | alpha = 1 has the smallest median settling episode in every row (33 to 61); with no noise in the target, a partial step only slows the update | |
| Fig 5 readout at the default cell (epsilon 0.1, alpha 0.2): 20 of 20 settle, episodes 103 to 143, reward -10.0 to -8.1 | computed | page | |
| Fig 4 settings (alpha 0.2, epsilon 0.1 and 0.5): both settle in 20/20 seeds; the larger epsilon earns less in every seed | computed | check: median -9.0 against -19.3 per episode | supports "Both greedy paths settle at 12 steps, yet the agent with the larger epsilon keeps collecting less reward" (also 200/200 seeds in LEDGER) |
| Example 6.7: right from A ends with reward 0; left goes to B; every action from B ends with a reward from a normal with mean -0.1, variance 1 | sourced | S&B Example 6.7 (text read; the minus sign of -0.1 is lost in extraction, but the text says left "is always a mistake" with expected return -0.1) | S&B say "many possible actions" from B and do not give the number in the text; the page's default of 10 is a choice, not a quote |
| Fig 7 parameters epsilon 0.1, alpha 0.1, gamma 1, zero initial values, ties broken at random | sourced | S&B Figure 6.5 caption and text ("our parameter settings") | the page averages 1,000 seeded runs; S&B averaged 10,000 |
| "the dotted line at 5% is what epsilon-greedy exploration alone would produce" | sourced, derived | S&B Figure 6.5 caption, "the 5% minimum probability enforced by epsilon-greedy action selection"; epsilon/2 with two actions | |
| Double Q-learning keeps two tables, picks the action with one and evaluates with the other | sourced | S&B Section 6.7 and its Double Q-learning box | |
| Fig 7 at 10 actions: Q-learning goes left in up to 95.7% of runs (episode 19); double Q never above 51.2%; over episodes 251 to 300, 12.7% against 7.1% | computed | check and readout | 95.7% exceeds the 95% greedy ceiling by sampling noise over 1,000 runs |
| Fig 7 at 1 action: neither learner goes left more than 52% of runs | computed | check | nothing to maximize over; double Q lags slightly because each table gets half the updates |
| Fig 2 caption: alpha 0.2, gamma 0.9, epsilon 0.15 | computed | page constants | added to the caption |
| Fig 1 caption: "Every other move costs -1, so the 12-step shortest route totals 11 x (-1) + 10 = -1" | computed | LEDGER | reworded, same claim |
| "Steps last ep ... keeps varying around 12 ... shorter when a random move lands in a pit" | cut | | caption cut to "includes the random moves, so it keeps varying" |
| "dark cell beside a pit is one the agent rarely visited" | cut | | sentence cut for length; the claim stands in LEDGER |

## Tried and dropped

- Learning curves with median and band over seeds for chosen epsilon and alpha: the same chart type and nearly the same data as Figure 4's reward curves; the heat tables cover the whole parameter space instead, with the per-cell spread in the readout.
- Plotting value-iteration error only against gamma^k on the deterministic grid: the curve simply stops at sweep 12, so the slip control was added to show the geometric regime.
- Using 10,000 runs for Figure 7 as the book does: about 10 s at 100 actions in the page; 1,000 runs keep it under a second and the curves' shape is the same.
