---
name: j-build
description: Use this skill to take a bug fix or feature in a code repository from brief to a verified change or draft PR, in stages sized to the task (brief, diagnose, decide, build, review, verify, publish, report), stopping at the first point that needs the owner. Use when asked to build, fix or implement something in a repo, to "follow the workflow", or to "diagnose before changing anything", or when a brief hands over a problem plus constraints. Not for open research questions (j-research), scope decisions (j-scope), or visual and creative design iteration.
---

# Build

One task, in stages, each with an exit check. Stop at the first point that needs the owner and report; do not skip ahead to make the result look finished.

Every run, at every size:

1. Read the repository's build file first: the file its AGENTS.md (or CLAUDE.md) names for building, often `docs/agents/build.md`. Its branch base, checks, approval rules and stops override this skill's defaults. If there is none (including when the task is to write the first one), use AGENTS.md in its place everywhere this skill says build file, and say so in the report. [What a build file holds](references/build-file.md).
2. Claim a check passes only from a run in this turn after your last edit, and read its exit status. Do not pipe test output through `tail` or `head` without `set -o pipefail`.
3. Load the skills the brief names for a stage before that stage's first edit. A checklist the brief says to run last runs before Publish, and Verify confirms it ran.
4. End every report with what the owner must do next, as a numbered list, or "Nothing needed from you".

## Size the task

- **Small:** one clear change whose cause is already known, no money, data, auth or gated files, and no code that reads an external API on a schedule or per visitor (section 2 counts its requests). Build, review, verify, publish if the brief asks for a PR, report.
- **Standard:** everything else. All stages.
- **Risky:** touches money, user data, auth, secrets, migrations, or files the build file marks as gated. All stages; ask before building.

If the repo predicts a risk or approval tier from the diff, run that prediction as soon as there is a committed diff (predictors compare commits; on uncommitted work they see nothing) and size again from the result: a one-line config change can make a docs task risky.

If the task grows mid-way (a second cause, a gated file, a new dependency), stop, say so, and step up a size. Visual or creative iteration (layouts, renders, copy tone) is not this skill's job: say so and work with the owner directly.

## Stops

Stop and ask when the work needs a secret or credential, spends money, takes an irreversible or outward action (production deploy, DNS or host change, force-push, deleting data, messaging people), narrows or reverses a recorded decision, or depends on unmerged work; plus every stop the build file or the brief names. Building while waiting on an upstream change is fine when the design is settled; stop before pushing.

## Where the build runs

Builds run in a Claude cloud session. Build on this machine only for an exception j-launch's [placement rules](../j-launch/references/lifecycle.md#placement) list (the work needs this machine, or the repository's rules keep a step local), and name it in the brief. Running here on work the cloud can take, [hand the build off](references/cloud-handoff.md). Inside a cloud session, run the stages the brief that started it names, or every stage when it names none.

## 0. Brief

Before changing anything, restate in a few lines: the goal as done-criteria a user could observe, the stops that apply, what the brief forbids, what the work depends on, the size, and the branch name (a tracker or delivery node's branch wins over one you invent). Name the action, expected result and proof you will return for each changed behaviour. When the task is a node in a delivery plan, read the node first: its gate conditions are stops.

## 1. Diagnose (read-only)

Find the root cause from evidence before forming a theory. Note the source each finding rests on.

- Inside the repo: facts and decision records (a past decision may forbid the obvious fix), the owning README, code search across every app, and history including closed and draft work (`gh pr list --state all --search`, `git log --all -S`). An unmerged draft can already hold the piece you need. Then the trackers and chat tools the build file lists.
- Outside the repo (library or platform behaviour, limits, vendor APIs, prices): use j-research. External sources inform the fix; they never override the repo's recorded facts or decisions.
- Check every prerequisite exists for real, not just in code: artifacts, bindings, variables, secrets by name, trained weights. Say which you could not check and why.

Exit: root cause with file:line evidence, a yes or no on each prerequisite, and the sources. If the obvious fix cannot reach the goal, stop and say exactly what the owner must do.

## 2. Decide

Look for what already exists before proposing new code. Compare at most three options with a recommendation, naming the cost of each and any recorded decision it touches. Check the budgets the change will hit (file length caps, ratchets, bundle sizes) before choosing; they can decide the design. An option that drops a working part names what the rest loses, from the records of runs that used it. For code that reads an external API on a schedule or per visitor, count the requests for one cold read and for an hour of use (every open page, on every host) and compare them with the limits of the API and of the token, which other tools may share. Say what the code does on a rate-limit reply, and put all of this in the pull request's description when you open it. When the scope itself is unsettled, use j-scope. A brief that authorises the build covers the build only; anything it leaves open that hits a stop goes to the owner as a question.

Exit: the owner's go-ahead for small and standard work is the brief itself unless a stop applies; risky work needs it explicitly.

## 3. Build

Branch from the base the build file names; never commit to it. Make the smallest change that reaches the goal, with tests that use stand-ins only where the real thing is unavailable.

Before you move, rename, remove or reshape a path, field or call, search for everything that names it or relies on it: decision records and agent docs, test fakes and eval harnesses, and, for a working part you propose to drop, the run records that show what it gives the other parts. A decision record that names the path means the location is decided: keep it, or stop for the owner and amend the record in the same change. Update every hit that states the present in the same change, and leave history alone.

When the brief names an implementation model for subagents, hand it each slice whose design is settled, that a command can check, and that is more than a quick edit. Write the rest yourself: decisions, integration, short edits, and work iterated with the owner. Give the subagent the files, the change, its limits and the check, and have it report every change, failure, assumption and untested part. One writer per checkout. Read the diff and rerun the check yourself; if one correction fails, finish the slice yourself.

Exit: it compiles, lints, and its own tests pass.

## 4. Review

Three lenses: correctness, the repo's rules, tests. Small work gets one fresh reviewer covering all three; Standard and Risky work get one reviewer per lens. Each is told only the diff, the brief, the build file's path and where your check output is saved, never your conclusions; none runs a heavy suite or stops a process it did not start; the correctness and tests reviewers also get the repository review checklist's checkable rules as questions. Findings are merged by root cause, then each is refuted independently; only confirmed ones are fixed; a fix that added or replaced a mechanism, or changed other instances of the same kind of bug, gets a fresh confirm pass on the fix itself; the result ends with a verdict, CLEAN or FINDINGS. Each reviewer runs j-review in assess mode; each refutation and each confirm pass is j-review in confirm mode. For Small or docs-only work you may check the findings yourself instead of with separate refuters; say so in the report. [How](references/review.md).

Exit: `VERDICT: CLEAN`, meaning every lens ran, every finding was refuted or fixed, every fix that needed a confirm pass passed it, and the checks passed after the fixes.

## 5. Verify

Run, before pushing, exactly the checks the build file says the push hook and CI run, scoped to the files you changed. When the push gate skips an app's end-to-end or browser specs and the change touches that app, run that app's specs where the build file allows, and name in the report the specs the gate skips and any you could not run. Then check each done-criterion on the entry point users actually run (the repo's verify skill if it has one; pstack's [create-verification-skill](https://github.com/cursor/plugins/blob/6b0300214a09fd6029cfb7077043125758cd1fd2/pstack/skills/create-verification-skill/SKILL.md) makes one), not only tests, and give each a verdict: VERIFIED, NOT VERIFIED, or INCONCLUSIVE when it cannot run here (GPU, credentials). Follow the build file's rules for where heavy work runs. If a hook or check fails for a reason outside the change (a broken local tool), stop and report it; never bypass the hook.

A probe uses the same kind of resource, event and permissions the production path will use, even when the endpoint is shared. A failed verification belongs to the change until a probe that measures the failing step shows otherwise; until then its cause is unknown, in reports too.

Return inspectable proof of the exact change, in the form [its kind needs](references/proof.md), and publish it as section 7 requires.

Exit: each done-criterion has a verdict and inspectable evidence, or an explicit evidence gap.

## 6. Publish

Use j-deliver: commit and push with hooks on (never skip them), open a draft PR against the build file's base, link it, and dispatch the checks it requires. Follow the build file's approval rules for who approves what; do not approve your own change unless the build file or the owner says so for this change.

## 7. Report

Lead with the answer. For Small work, at most five lines: the answer, what changed, which check ran at which commit and its result, then the next actions. Otherwise: root cause, what changed, what ran where and its result, PR link and head commit, check state, each done-criterion's verdict and its evidence, and the owner's next actions as a numbered list, or "Nothing needed from you".

Before claiming completion, check that every review the brief or the build file requires has run on the revision being shipped or installed, by an agent that did not write the change. Otherwise run it, or report the work incomplete and name the missing review.

At every size, including Small work with no code change, publish the proof (the commands and their output, the HTML, screenshots or recording) as a page in the host's artifact viewer, and link that page from the report as a Markdown link that opens, not a bare address or a file name. The Small prose limit does not remove this deliverable. There are two exceptions, and the report states which applies: the host has no artifact viewer, or the session runs unattended (a cloud session) where publishing can wait on an approval. Decide before the publish call, since a waiting call does not return; the proof then goes in the report or the pull request itself.
