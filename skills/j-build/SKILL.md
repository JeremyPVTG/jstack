---
name: j-build
description: Use this skill to take a bug fix or feature in a code repository from brief to a verified change or draft PR, in stages sized to the task (brief, diagnose, decide, build, review, verify, publish, report), stopping at the first point that needs the owner. Use when asked to build, fix or implement something in a repo, to "follow the workflow", or to "diagnose before changing anything", or when a brief hands over a problem plus constraints. Not for open research questions (j-research), scope decisions (j-scope), or visual and creative design iteration.
---

# Build

One task, in stages, each with an exit check. Stop at the first point that needs the owner and report; do not skip ahead to make the result look finished.

Every run, at every size:

1. Read the repository's build file first: the file its AGENTS.md (or CLAUDE.md) names for building, often `docs/agents/build.md`. Its branch base, checks, approval rules and stops override this skill's defaults. If there is none (including when the task is to write the first one), use AGENTS.md in its place everywhere this skill says build file, and say so in the report. [What a build file holds](references/build-file.md).
2. Claim a check passes only from a run in this turn after your last edit, and read its exit status. Do not pipe test output through `tail` or `head` without `set -o pipefail`.
3. End every report with what the owner must do next, as a numbered list, or "Nothing needed from you".

## Size the task

- **Small:** one clear change whose cause is already known, no money, data, auth or gated files. Build, review, verify, publish if the brief asks for a PR, report.
- **Standard:** everything else. All stages.
- **Risky:** touches money, user data, auth, secrets, migrations, or files the build file marks as gated. All stages; ask before building.

If the repo predicts a risk or approval tier from the diff, run that prediction as soon as there is a committed diff (predictors compare commits; on uncommitted work they see nothing) and size again from the result: a one-line config change can make a docs task risky.

If the task grows mid-way (a second cause, a gated file, a new dependency), stop, say so, and step up a size. Visual or creative iteration (layouts, renders, copy tone) is not this skill's job: say so and work with the owner directly.

## Stops

Stop and ask when the work needs a secret or credential, spends money, takes an irreversible or outward action (production deploy, DNS or host change, force-push, deleting data, messaging people), narrows or reverses a recorded decision, or depends on unmerged work; plus every stop the build file or the brief names. Building locally while waiting on an upstream change is fine when the design is settled; stop before pushing.

## Where the build runs

Builds run in a Claude cloud session. Building on this machine is allowed only when the work needs it (computer use, the host's preview, desktop apps, local files or local secrets) or the repository's rules keep a step local; say which in the brief. [Placement and launch](../j-launch/references/lifecycle.md#placement) has the exceptions and the recipe. Inside a cloud session, run every stage there. Running locally on work that can run in the cloud, hand the build off:

1. Run stages 0 to 2 here, read-only.
2. Start a cloud session with `claude --cloud` by that recipe. Its brief holds your stage 0 restatement, the diagnosis with its evidence, the chosen option, the branch name and the build file's path, and tells it to run j-build's stages 3, 5 and 6 (build, verify, draft PR) and report through the PR as [Reports from the cloud](../j-launch/references/lifecycle.md#reports-from-the-cloud) says. If the launch fails, stop and ask the owner; do not build locally instead.
3. Watch the PR (T3 Code: `watch_pull_request`). Relay each stop the session posts there to the owner, and send answers with `claude -p "<answer>" --cloud <session-id>`.
4. When the PR is ready, run stage 4 on its diff. Send confirmed findings to the session the same way, and confirm each fix on the new head.
5. Report (stage 7) with the session link, the PR and its head commit.

## 0. Brief

Before changing anything, restate in a few lines: the goal as done-criteria a user could observe, the stops that apply, what the brief forbids, what the work depends on, the size, and the branch name (a tracker or delivery node's branch wins over one you invent). Name the action, expected result and proof you will return for each changed behaviour. When the task is a node in a delivery plan, read the node first: its gate conditions are stops.

## 1. Diagnose (read-only)

Find the root cause from evidence before forming a theory. Note the source each finding rests on.

- Inside the repo: facts and decision records (a past decision may forbid the obvious fix), the owning README, code search across every app, and history including closed and draft work (`gh pr list --state all --search`, `git log --all -S`). An unmerged draft can already hold the piece you need. Then the trackers and chat tools the build file lists.
- Outside the repo (library or platform behaviour, limits, vendor APIs, prices): use j-research. External sources inform the fix; they never override the repo's recorded facts or decisions.
- Check every prerequisite exists for real, not just in code: artifacts, bindings, variables, secrets by name, trained weights. Say which you could not check and why.

Exit: root cause with file:line evidence, a yes or no on each prerequisite, and the sources. If the obvious fix cannot reach the goal, stop and say exactly what the owner must do.

## 2. Decide

Look for what already exists before proposing new code. Compare at most three options with a recommendation, naming the cost of each and any recorded decision it touches. Check the budgets the change will hit (file length caps, ratchets, bundle sizes) before choosing; they can decide the design. When the scope itself is unsettled, use j-scope. A brief that authorises the build covers the build only; anything it leaves open that hits a stop goes to the owner as a question.

Exit: the owner's go-ahead for small and standard work is the brief itself unless a stop applies; risky work needs it explicitly.

## 3. Build

Branch from the base the build file names; never commit to it. Make the smallest change that reaches the goal, with tests that use stand-ins only where the real thing is unavailable.

Exit: it compiles, lints, and its own tests pass.

## 4. Review

Three fresh reviewers, each told only the diff, the brief and the build file's path, never your conclusions: correctness, the repo's rules, tests. Findings are merged by root cause, then each is refuted independently; only confirmed ones are fixed; the result ends with a verdict, CLEAN or FINDINGS. Each lens is j-review in assess mode; each refutation is j-review in confirm mode. For Small or docs-only work you may check the findings yourself instead of with separate refuters; say so in the report. [How](references/review.md).

Exit: `VERDICT: CLEAN`, meaning every lens ran, every finding was refuted or fixed, and the checks passed after the fixes.

## 5. Verify

Run, before pushing, exactly the checks the build file says the push hook and CI run, scoped to the files you changed. Then check each done-criterion on the entry point users actually run (the repo's verify skill if it has one; pstack's [create-verification-skill](https://github.com/cursor/plugins/blob/6b0300214a09fd6029cfb7077043125758cd1fd2/pstack/skills/create-verification-skill/SKILL.md) makes one), not only tests, and give each a verdict: VERIFIED, NOT VERIFIED, or INCONCLUSIVE when it cannot run here (GPU, credentials). Follow the build file's rules for where heavy work runs. If a hook or check fails for a reason outside the change (a broken local tool), stop and report it; never bypass the hook.

Return inspectable proof of the exact change:

- **UI:** run the changed app locally or in an authorized preview/test environment. Capture screenshots for static visual changes and a short screen recording for interactions, showing the starting state, user action and result. For a form-to-toast change, submit through the form and capture the toast; check the response or saved state too, since a toast alone does not prove the operation succeeded.
- **HTML deliverable:** open and exercise the actual HTML, then return it with the observed result. A recreated mockup or explanatory HTML page is not proof that another app works.
- **Nonvisual change:** return the executed command or request, its output and the check against the expected result. Use the artifact appropriate to the change rather than inventing a UI.

Inspect the captured proof before handing it over. Record its tested revision, environment and steps, keep it after cleanup, and label any mocked boundary. If recording is unavailable, disclose that gap and provide ordered screenshots with the executed steps; mark any behaviour you could not observe INCONCLUSIVE.

Exit: each done-criterion has a verdict and inspectable evidence, or an explicit evidence gap.

## 6. Publish

Use j-deliver: commit and push with hooks on (never skip them), open a draft PR against the build file's base, link it, and dispatch the checks it requires. Follow the build file's approval rules for who approves what; do not approve your own change unless the build file or the owner says so for this change.

## 7. Report

Lead with the answer. For Small work, at most five lines: the answer, what changed, which check ran at which commit and its result, then the next actions. Otherwise: root cause, what changed, what ran where and its result, PR link and head commit, check state, each done-criterion's verdict and its evidence, and the owner's next actions as a numbered list, or "Nothing needed from you".

At every size, show the proof using the host's supported artifact viewer and include links to the HTML, screenshots, recording or command evidence. The Small prose limit does not remove this deliverable. A filename without an accessible artifact is not a handoff.
