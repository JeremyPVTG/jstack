# What to check for each thread

A thread is finished only when every check below comes back clean. Record each result.

## Whose thread it is

In the all-threads scope, read each thread's first message and parent link (T3 Code: the message's `createdBy` and `senderThreadId`, the thread's `parentThreadId` and `relationshipToParent`):

- **This thread's child:** by step 1's children rules.
- **Another coordinator's child:** another thread sent the first message. That sender, or the thread that took over from it, drives it.
- **The owner's own:** the owner sent the first message, or a scheduled task did (T3 Code: `createdBy: user`, or no `senderThreadId`).
- **Subagent record:** a parent link with relationship `subagent`. It returned its result inside its parent's turn, and belongs to whoever owns the parent. It takes no group in step 3; its only action is step 5's. Its status shows idle even while it runs, so read its parent instead: the parent's group and pending background tasks. The worktree it records is its parent's.

Threads this thread does not own are read only: run the checks with reads (skip the `fetch` below and say the refs may be stale), report them, and put each open item to the owner in step 4. Settle, message, resume or clean one up only when the owner's answer names that action for that thread. The one standing exception is step 5's rule for subagent records.

**Driven live:** the owner's latest message in the thread (sent by the owner, not by another thread) came within the last hour. Sort the thread Running and ask nothing about it.

## The thread

T3 Code: `t3_thread_read` returns most of these in one call.

- **Runs.** The status of the last runs, not only the thread's status. A **cancelled** last run stopped mid-task. A run marked running whose last activity is long past, with no pending request or background task to explain the wait, is stalled.
- **Settled**, and when. Not settled yet is clean; step 5 settles it. A settled time equal to a cancelled run's end time means the stop settled it, not the work.
- **Pending questions** (T3 Code: `t3_pending_request` `list`, then `read` each one). The list leaves out permission approvals: a thread whose status is waiting with no listed request and no awaited background task is waiting on an approval.
- **Background tasks and watched PRs** (T3 Code: `pendingBackgroundTasks`, and `pullRequests[].watching` in the thread read or listing).
- **Final report.** A child's final report to the thread it reports to: its launcher, or this thread when this thread took it over (search that thread's history for messages from the child), or for a cloud child, its final PR comment. The owner's own threads and subagent records have none. Everything the report named as still open must have cleared.

## The work

Use the worktree path and branch the thread records. Run git with `-C <worktree>`, after `git -C <worktree> fetch --prune`.

- **Worktree.** Gone: run the remaining checks on the branch and its PR. Present but not the root of a git checkout (a scratch folder: often the path a thread records with no branch, or `git -C <folder> rev-parse --show-prefix` fails or prints a non-empty prefix): the checks below do not apply to it. Once the thread is otherwise finished, the folder is an open item: list what it holds by Lifecycle's [scratch folders](../../j-launch/references/lifecycle.md#scratch-folders) rule.
- **Files:** Lifecycle's [worktree removal](../../j-launch/references/lifecycle.md#worktree-removal) check 3 (`status --porcelain --ignored`).
- **On GitHub:** Lifecycle's check 4. A quick first look is `git -C <worktree> log --oneline HEAD --not --remotes`, but a squash-merged branch that was deleted shows there too, so check 4 decides. A commit the child named in a report that is no longer on its branch: find it with `git -C <worktree> branch -a --contains <sha>` before calling it lost.
- **Processes:** `lsof +D <worktree>`. For a finished child, a process other than its own idle session blocks removal.
- **PRs:** `gh pr list --head <branch> --state all --json number,state,isDraft,mergeable,reviewDecision` in the work's repository. Name what an open PR waits on: the owner's review or merge, CI, a review thread.
- **Tickets** the brief or the reports name: open or closed (`gh issue view <n> --json state`, or the project's tracker).
