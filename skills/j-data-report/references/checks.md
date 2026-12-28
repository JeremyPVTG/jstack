# Checks that catch a wrong result

Run each one that applies, and keep the output. A check that changes the answer goes in the report.

## Contents

- [Comparisons](#comparisons)
- [Models and forecasts](#models-and-forecasts)
- [Samples and surveys](#samples-and-surveys)
- [Prices and costs](#prices-and-costs)
- [Simulations](#simulations)
- [Claims](#claims)

## Comparisons

- **Same rows.** List the units on each side and take the difference of the two lists. It must be empty. A matching count is not enough.
- **Same windows.** If one side skipped hard periods, failed runs or missing values, score both on the periods they share.
- **Same definition.** Check the units, the denominator, and whether the average is over rows, groups or weights.
- **Which average.** Show the median beside the mean. If they disagree, a few units carry the result: say how many units improved, and how many got worse.

## Models and forecasts

- **Selection.** If the winner was picked on the test windows, redo it: at each point in time, choose with only the results already known, then score the next window. Report that figure as the headline.
- **Leakage.** Split by the thing that repeats (person, video, site, device), not by row. Count the overlap with any pretraining data.
- **Baseline.** Confirm from documents or code what the old method really was, and score its own past output if it was kept. Add a simple one such as last year's value, and one standard method applied to everything: a tailored process has to beat both.
- **Interval.** Resample whole units (series, recordings), not rows, because rows within a unit are not independent.
- **What failed.** Name the groups where the new method is worse.

## Samples and surveys

- Use the weights, and match a published total.
- Give the sample size for every subgroup shown.
- A convenience sample describes itself. Say how it was found.

## Prices and costs

- Take several sellers. One retailer is an anecdote, and two chains with identical prices are one observation.
- List prices are not contract prices. Say so where the number appears.
- Compare the difference with something the reader knows, such as a share of the total price. A real difference can be too small to matter.

## Simulations

- Fix the seed, the ranges and the draws in `plan.md` first.
- Draw from observed values where they exist. Otherwise use a flat range that covers every published figure, including the ones from the opposing side.
- A share of draws is not a probability in the world. Say that beside it.
- Show which inputs drive the spread. The largest one is usually the next thing to measure.

## Claims

- For each verb of cause or change (cut, drove, led to), ask what else would explain it. Without a comparison group, describe and do not explain.
- Is it useful to know? If any plausible value leads to the same decision, say so.
