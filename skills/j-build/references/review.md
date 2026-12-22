# Review stage

Three lenses on every task. Small work gets one fresh reviewer covering all three; Standard and Risky work get one per lens. If the diff turns out not to be Small, size it again and run all three. Each reviewer runs j-review in assess mode and sees only the diff, the brief and the build file's path:

- **Correctness:** wrong results, crashes, leaks, races, error paths that leave state behind, contract mismatches with callers (read the caller's code). A rerun, retry or redelivery of the same event is a repeated write, and two runs close together are a race; trace a forced interleaving of each.
- **Repo rules:** the repository's AGENTS.md, principles and build file review rules; decisions the change contradicts without a new decision record.
- **Tests:** new behaviour no test exercises, tests that pass for the wrong reason, timing races, fakes that diverge from what they stand in for. Code that can replay an event or interleave two runs needs a test that forces it against the real store; a test that compares generated SQL or call order does not count.

Before the lenses start, open the review checklist AGENTS.md or the build file links, take every rule that can be checked against a diff, and give those rules to the correctness and tests reviewers as questions to answer; naming the file leaves them unread. Small work's single reviewer gets the same questions.

Report only defects with a concrete failure path. No style or formatting notes; hooks handle those. An empty list is a valid result; an empty diff is not. If the diff, the staged and unstaged changes and the untracked files are all empty, the base or the branch is wrong: fix that before starting the lenses.

Reviewers share one checkout, so none of them edits it; one that tests by changing code works in its own copy outside it. Write every path and command in their prompts literally, with no `~` or shell variables: a permission prompt those trigger stops a subagent, which cannot answer it.

## Refute, merge, fix

1. **Merge by root cause.** Lenses often report one defect in different words or places; group findings that one fix would resolve, keep the most severe wording.
2. **Refute each group independently.** A refuter (j-review in confirm mode) reads the code itself and refutes the finding unless it can trace the failure path; out-of-diff findings are refuted. For Small or docs-only work you may refute the findings yourself, reading the code for each; say so in the report.
3. **Fix only confirmed findings,** smallest change each, with a test where practical; re-run the checks.
4. **Confirm a fix that added or replaced a mechanism.** A fresh reviewer (j-review in confirm mode) reads the fix itself, committed or not, and answers both questions: is each finding resolved, and does the fix bring a new defect. A fix that only changed the lines the finding cited needs no second pass. A pass that fails, returns nothing or finds a defect gives FINDINGS.
5. **Verdict:** end with `VERDICT: CLEAN` (every lens ran, every finding was refuted or fixed, every fix that added or replaced a mechanism was confirmed, and the checks pass) or `VERDICT: FINDINGS` (anything confirmed or unchecked is still open, a lens, refuter or confirm pass failed to run or saw no changed files, or after a fix a check failed or was not run). With nothing to fix the code is unchanged; Verify runs the checks. A prose review without the verdict line does not count as clean.

## Running it

- **Claude Code with the Workflow tool** (when the user has asked for a workflow): `Workflow({scriptPath: "<this skill>/references/workflow.js", args: {goal, base, buildFile, size, checks: [...], questions: [...]}})`, with `size: 'small'` for Small work, `base` and `checks` from the build file, `buildFile` its path and `questions` the checklist's rules. Keep `goal` to one neutral sentence; your conclusions go nowhere near the reviewers. The result has `verdict`, `failedLenses`, `confirmed`, `refuted`, `unverified`, `fix` and `confirmedFix`; FINDINGS with `failedLenses` or `unverified` entries means the review did not finish: re-run those lenses, or check those findings yourself.
- **Elsewhere:** three subagents, or one for Small work (the host's native agent tool, or `delegate_task` in T3), each told to use j-review in assess mode, one refuter per merged finding told to use j-review in confirm mode, then fix what survives yourself (j-review fix mode) and start one more confirm-mode subagent on a fix that added or replaced a mechanism.
