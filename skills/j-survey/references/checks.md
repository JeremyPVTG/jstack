# What to check for each child

A child is finished only when every check below comes back clean. Record each result.

## The thread

T3 Code: `t3_thread_read` returns most of these in one call.

- **Runs.** The status of the last runs, not only the thread's status. A **cancelled** last run stopped mid-task. A run marked running whose last activity is long past, with no pending request or background task to explain the wait, is stalled.
- **Settled**, and when. Not settled yet is clean; step 5 settles it. A settled time equal to a cancelled run's end time means the stop settled it, not the work.
- **Pending questions** (T3 Code: `t3_pending_request` `list`, then `read` each one). The list leaves out permission approvals: a thread whose status is waiting with no listed request is waiting on an approval.
- **Background tasks and watched PRs** (T3 Code: `pendingBackgroundTasks`, and `pullRequests[].watching` in the thread read or listing).
- **Final report.** The child's final report to this thread (search this thread's history for messages from the child), or for a cloud child, its final PR comment. Everything the report named as still open must have cleared.

## The work

Use the worktree path and branch the thread records. Run git with `-C <worktree>`, after `git -C <worktree> fetch --prune`.

- **Worktree.** Gone: run the remaining checks on the branch and its PR. Present but not a git checkout (a scratch folder): list what it holds, and leave its removal to the owner.
- **Files:** Lifecycle's [worktree removal](../../j-launch/references/lifecycle.md#worktree-removal) check 3 (`status --porcelain --ignored`).
- **On GitHub:** Lifecycle's check 4. A quick first look is `git -C <worktree> log --oneline HEAD --not --remotes`, but a squash-merged branch that was deleted shows there too, so check 4 decides. A commit the child named in a report that is no longer on its branch: find it with `git -C <worktree> branch -a --contains <sha>` before calling it lost.
- **Processes:** `lsof +D <worktree>`. For a finished child, a process other than its own idle session blocks removal.
- **PRs:** `gh pr list --head <branch> --state all --json number,state,isDraft,mergeable,reviewDecision` in the work's repository. Name what an open PR waits on: the owner's review or merge, CI, a review thread.
- **Tickets** the brief or the reports name: open or closed (`gh issue view <n> --json state`, or the project's tracker).
