# What to check for each child

Read the thread first, then the work. A status, a settled flag or a final-sounding message is a claim about the work; the checks below are the evidence.

## The thread

T3 Code: `t3_thread_read` returns most of these in one call.

- **Status and runs.** The thread's status, and the status of its last runs. A thread whose last run was **cancelled** stopped mid-task, whatever its thread status or settled flag says. A run marked running whose last activity is long past, with no pending request or background task to explain the wait, is stalled.
- **Settled or not**, and when it was settled. A settled time equal to a cancelled run's end time means the thread was settled by the stop, not by finishing.
- **Pending requests** (T3 Code: `t3_pending_request` `list`, then `read` each one).
- **Pending background tasks** and **watched PRs.** A watch or a background task is something the child left open.
- **Its reports.** The stops and the final report the child sent to this thread (search this thread's history for messages from the child), or for a cloud child, the PR comments. A child with no final report has not finished, even when settled.

## The work

Use the worktree path and branch from the thread. Run git with `-C <worktree>` and fetch first (`git -C <worktree> fetch --prune`).

- **Worktree present.** If the path is gone, the remaining git checks use the branch in the main checkout. If the path exists but is not a git checkout (a scratch folder), list what it holds; removing it is the owner's decision.
- **Uncommitted changes:** `git -C <worktree> status --porcelain`.
- **Unpushed commits:** `git -C <worktree> log --oneline HEAD --not --remotes`. A commit the child named in a report but that is no longer on its branch: find it with `git -C <worktree> branch -a --contains <sha>` before calling it lost.
- **Processes using the worktree:** `lsof +D <worktree>`. A running child's own session shows here; for a finished child, any process here blocks removal.
- **PRs:** `gh pr list --head <branch> --state all --json number,state,isDraft,mergeable,reviewDecision` in the work's repository. An open PR is open work: name what it waits on (the owner's review or merge, CI, a review thread).
- **Tickets** the brief or the reports name: open or closed (`gh issue view <n> --json state`, or the project's tracker).

