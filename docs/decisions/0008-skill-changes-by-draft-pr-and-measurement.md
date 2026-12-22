# 0008: Skill changes from retro findings go to a draft pull request with a dated measurement

Date: 2026-12-21. Status: accepted. Supersedes the gate of [0005](0005-retro-improvement-loop-gate.md) as the route for skill changes.

## Context

[0005](0005-retro-improvement-loop-gate.md) required every skill change from a retro finding to pass a gate on frozen, separately authored cases. The loop worked three findings for about 53 US dollars and accepted no change. The issues' public comments, and a re-read of the saved gate runs, show why:

- **#26** did not reproduce: the incumbent passed 6 of 6 runs.
- **#28:** the finding was a skipped artifact viewer, yet the viewer was opened in every gate run, with the old text and the new. Runs failed on the form of the link, or because the checker could not read the viewer's output, and the test task named the viewer.
- **#32:** all 20 gate runs on the target case, 10 with each text, reported both planted defects. The checker failed 19 of them on wording or on how the reviewers were briefed.

In each case the gate measured the case and its checker, not the failure the finding recorded.

## Decision

- **Draft pull request, owner merges.** A skill change from a retro finding goes to a draft pull request that the owner merges, with a dated plan to measure it (`Evidence: plan <suite> measure_by <date>`, as `README.md` describes). It does not need to pass the frozen-case gate first.
- **The retro loop stays paused.** `scripts/retro_loop.py` and the gate stay in the repository unused.
- **Filing and grouping are unchanged.** The filing bar holds, and findings are still grouped into a few rules rather than one line each.

## Cost

Nothing shows that a change works before it is merged. The evidence comes afterwards, from the dated measurement.

## Rejected

- Repairing the checks and gating every finding: the cases are far smaller than the changes where the failures happened.
- Adding a runner for a second model family (#25, closed).

## Revisit when

- The measurement shows a rule is not working and its wording is disputed.
- A case can reproduce a failure at realistic size.
