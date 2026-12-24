---
name: j-deliver
description: Use this skill when a check or CI run fails on a pull request or branch and must go green, to work an open pull request through conflicts, review threads and CI until it is ready, to publish a finished change (push the exact commit with hooks on and open or update the PR), to decide whether a PR is ready to merge, or to merge an approved PR or stacked series. Use when a brief says checks failed, CI is red, get it green, fix CI, names a failed run, babysit the PR, address the review comments on PR N, publish, push commit X, test and publish, is PR N ready, merge PR N, land the stack, or hand off PR N.
---

# Deliver a change

Pick the job: **publish**, **watch** an open PR, **fix CI**, **readiness**, or **merge**. The repository's build file (or AGENTS.md) holds its rules: base branch, required checks, preflight, risk tier, who approves, where heavy work and publishing run. The host's instructions hold the rules for linking, watching and waiting on PRs; if the host gives none, report and return rather than polling.

Every run:

1. `git fetch origin` first, then pin the PR, branch, base and head commit. Everything you report is about that head; results for an older head do not count.
2. Never force-push, rebase someone else's branch, push with hooks skipped, or approve your own change. Merge or mark ready only with the owner's say-so for this change or a standing go the owner or build file records. Before you ask for it, [check the base](#merge).
3. Never turn a check green by weakening it (baselines, budgets, workflows, test edits, widened types). Flag it as a decision for the owner.
4. A review verdict covers one head. The owner's authorization stays valid within its stated scope unless the build file requires a fresh approval per head; when it does, batch every fix you know about into one push so the owner approves once.

## Publish

If the branch exists on the remote and its tip is not an ancestor of your commit (`git merge-base --is-ancestor origin/<branch> <sha>`), someone else pushed: merge their tip (never force), re-run the required checks on the merged head, and stop only on a conflict. A new branch skips that check. Push the exact commit with hooks on (`git push origin "${sha}:refs/heads/<branch>"`; keep the braces, since zsh reads `$sha:r` as a modifier even inside quotes) and confirm with `git ls-remote origin refs/heads/<branch>`. A push alone does not prove the hooks or checks passed. Open or update the PR as the build file says, link it, and dispatch the checks it requires once.

If you cannot push from here, use only a route the build file names (a runner, a cloud session); otherwise report the exact attempt and error and the one thing the owner must do.

## Watch

Work an open PR one push wave at a time. After every push (Publish's too) and before calling checks pending, read `mergeable` and list the head commit's workflow runs (`gh run list --commit <sha>`); GitHub Actions runs no `pull_request` workflow on a conflicting PR. With no CI configured, say so instead. On a mergeable PR, start a fix round once every configured reviewer bot has finished on the current head (its review names that commit). Report each run or bot still missing at the host's time limit, or 30 minutes after the push when the host has waiting rules but no limit.

1. **Conflicts:** resolve one only by merging the base when the build file allows it, never by rebasing; otherwise report that CI cannot start until it is resolved.
2. **Review threads:** decide each with j-review's triage mode; fix the fix items in fix mode.
3. **CI:** classify each failure before touching it. [CI rules](references/ci.md).
4. **One push** with every open finding from every reviewer and every CI fix together. Then reply in each thread (fix: the commit; already fixed: the commit or line; dismiss: the disproof), resolve only those, and leave ask threads open. Write reply text to a file and post it from there; never put comment or reply text in a shell command.

Stop after three waves, or when only the owner can move it (an approval, an ask item, a conflict). Owner approval is a wait, not a blocker to fix.

## Fix CI

Read the failing job's log for this head and quote the error. Classify it first ([CI rules](references/ci.md)): a failure in code the diff never touches is the base's (already fixed there, or red there too), so update from the base or report it; never patch code outside the diff on the branch. Otherwise reproduce with the cheapest local command that shows it, within the build file's limits on where heavy work runs. Fix only what the check flags, with a test where it is behaviour, and push it in the next wave.

## Readiness

Ready means, at the current head: no merge conflicts (`gh pr view <n> --json mergeable,mergeStateStatus`), and when the branch is behind a base that touched the same files, a trial merge in your own checkout is clean; the branch is current with the base if the build file requires it; every required check passes, or fails only as the owner's go under Merge allows; the review the build file requires covers this head (a verdict on an older head counts only if the diff since is empty); no unresolved thread the build file treats as blocking; every required approval covers this head, including reviewers a ruleset requires for particular paths; and where the build file requires independent verification, a fresh agent that did not write the change has driven the repo's verify skill on this head and reported a pass, which counts only while the head's patch-id (`git diff origin/<base>...<head> | git patch-id --stable`) matches, as in pstack's [Shipping playbook](https://github.com/cursor/plugins/blob/6b0300214a09fd6029cfb7077043125758cd1fd2/pstack/skills/poteto-mode/playbooks/shipping.md). A green check list or an approving bot is not a verdict by itself.

## Merge

**Before asking for the go,** including a go to merge once the checks pass, read each check's latest completed run on the base (`gh run list --branch <base>`). When one is failing there, compare its error with this PR's: the same error in code the diff does not touch is the base's. When this PR's run has not finished, say the check is expected to fail the same way. Name that check in the question, say the PR did not cause it, and offer merging with it failing as one option beside fixing the base first. When the base's rules require the check, say that merging needs the owner to bypass them. A go to merge with a check failing covers that check with that error, nothing else. A check with no run on the base has an unknown state there: say so.

Only after Readiness passes, with the go item 2 of Every run requires.

1. **Base:** read the base tip in its own call right before merging (`git fetch origin`, then `git rev-parse origin/<base>`) and read it before sending the merge; `--match-head-commit` pins the head, not the base. If the base moved since the approved check, run the required checks on the branch merged with the new base (merge it in, or trial-merge it locally), and tell the owner before merging.
2. **Tracker:** name each ticket the merge will close or move (a closing keyword, or a tracker integration that acts on merge). If the brief or build file gates that change, turn the automation off for that link or get the owner's go first.
3. **Stack:** follow [Merging a stack](references/stack.md).

An auto-merge request is not a merge: read the PR state back.

## Report

Keep it short. Head, what changed or ran (with run ids), each readiness item not met, after a merge each linked ticket's state, and the single decision left for the owner. End with: `PR <full URL>, head <sha>, checks and reviews <state>`.
