# Thread lifecycle

Where a launched thread runs, how it reports from the cloud, and how its local worktree is removed. Facts about cloud sessions were checked against Claude Code 2.1.333 on 2026-11-30.

## Placement

The cloud takes code work in a GitHub repository that needs only what is pushed there: no computer use, host preview, desktop apps, local files, local secrets or unpushed commits, and an owner skill the cloud session can load. Everything else gets a local worktree. Local disk is the reason: worktrees left behind by finished threads add up to hundreds of gigabytes. Another provider's cloud agent qualifies when it starts from the pushed base, can open a PR, and the launcher can watch that PR.

**Claude cloud sessions** (Claude Code on the web) start from the launcher's shell, in a clean checkout of the repository:

```
claude --cloud "<brief>"
```

The session clones the checkout's current branch from GitHub, whichever branch that is, so the brief's first instruction is to start a new branch from the pushed base (`git fetch origin <base>` and `git switch -c <branch> origin/<base>`), and the brief names that branch. Record the session id and link the command prints. It works only with:

- a claude.ai sign-in (`claude auth login`); a shell signed in with a long-lived token or an API key gets "Cloud sessions need a claude.ai sign-in" or "Unable to get organization UUID";
- the organization's cloud sessions turned on;
- the Claude GitHub App installed on the repository. Without it, `--cloud` uploads a bundle of the local checkout, uncommitted changes included, even when GitHub is connected through `/web-setup`.

When any of these fails, launch in a local worktree and tell the owner which one blocked the cloud. The Agent tool's `remote` isolation is a subagent, not a thread, and can fall back to a local worktree; it is not a cloud placement.

A cloud session has the repository, its `.claude/` settings and skills, and what the cloud environment's setup script installs. It lacks the owner's installed skills, personal instructions, vault and local MCP servers unless the environment adds them, and its network is limited to package registries and GitHub by default. Check each skill the brief names against that; for a jstack skill it lacks, the brief says to read `https://raw.githubusercontent.com/JeremyPVTG/jstack/main/skills/<name>/SKILL.md` and the files it links. A user-only owner skill the session lacks keeps the work local. Its `gh` reaches GitHub through a proxy that accepts REST calls only, for the session's own repository: `gh pr` and `gh issue` fail, so the brief says to open the PR with `gh api`.

## Reports from the cloud

A cloud session can message the launcher only while Remote Control is connected, so it reports through its PR. The brief tells it to:

1. Push its branch and open a draft PR early, with the session's link and the skills it loaded in the body.
2. At each stop that waits on the owner, push its work, then comment on the PR with what it needs, and wait for the answer in its own session. An idle session can still take an answer until its environment expires.
3. Put the final report in the PR as a comment: the same handoff as step 5, with each retro finding drafted in full (evidence, owning skill, proposed text) instead of filed.

The launcher finds the PR by the branch the brief named (`gh pr list --head <branch>`), checks its body for the loaded skills, and watches it (T3 Code: `watch_pull_request`). It relays each stop and the final report to the owner, answers through the session's link or `claude -p "<answer>" --cloud <session-id>`, and runs the retro filing steps (evidence, search, approval) for the drafted findings itself.

## Worktree removal

The launcher removes a finished child's local worktree; the child cannot do it safely, because its own session still runs in that directory. Remove it only when every check holds:

1. The child's final report has arrived. Anything it named as still open (a watched PR, a question, background work) has cleared.
2. The child's thread is settled.
3. Nothing would be lost: `git -C <worktree> status --porcelain --ignored` lists only rebuildable output (dependencies, build and cache folders). Show the owner anything else it lists, such as env files, data or saved evidence, and keep the worktree until they decide.
4. The work is on GitHub. After `git -C <worktree> fetch --prune`, either `git -C <worktree> branch -r --contains HEAD` lists a branch (pushed, or merged into the base), or the branch's merged PR has HEAD as its head commit (`gh pr list --head <branch> --state merged --json headRefOid`), which covers a squash merge whose branch was deleted.

Then, from the owning repository's main checkout, run `git worktree remove <worktree>` without `--force`. When git refuses, stop and report its reason.

## Backup sweep

A launcher can end or be settled before its children finish. One weekly scheduled task per machine (T3 Code: `schedule_task`; check the existing scheduled tasks before creating one) covers those: across the host's projects, it lists every worktree whose thread is settled and that passes checks 3 and 4, with each check's result, and asks the owner which to remove. It removes only the ones the owner approves, by the step above, and changes nothing else.
