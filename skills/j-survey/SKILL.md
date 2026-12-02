---
name: j-survey
description: Survey every child thread this thread launched or took over, check each one's work and not just its status, ask the owner about everything still open in one round of questions, then settle, resume or clean up as they answer. Use when asked to survey, check on or settle child threads, "settle what can be settled", or before a coordinator hands off or stops.
---

# Survey

A child's thread status says what its last run did, not whether its work is done. A run cancelled by a host restart can leave a thread marked settled with an unpushed commit, an open issue and no report. The survey reads each child's live state and its work, sorts it, and changes nothing that is open until the owner answers.

The rules for reports, settling and worktree removal live in j-launch's [Lifecycle](../j-launch/references/lifecycle.md); this skill applies them and does not restate them.

## 1. List the children

A child is a thread whose first message this thread sent, a thread this thread took over from an earlier launcher (its handoff names them, or they report here), or a delegated task this thread started. Launched threads usually carry no parent link, so find them by sender:

- List threads created since this thread started, or since the launcher it took over from started (T3 Code: `t3_thread_list` with `allProjects`, newest first, paging until the update times are older than that).
- Read each candidate's first message (T3 Code: `t3_thread_read` with `afterPosition: -1`, `limit: 1`) and keep it when the sender is this thread or a launcher it took over from.
- Add the ids this thread recorded and the senders of reports in this thread's own history.
- Leave out the surveying thread itself and the subagents of a child (they are the child's).

Done when every candidate has a recorded sender and the list names how each child was found.

## 2. Read each child

For each child, read its thread, its last runs and the work it left: [What to check](references/checks.md). Record each check's result, not a summary. A cloud child reports through its PR ([Lifecycle](../j-launch/references/lifecycle.md#reports-from-the-cloud)), so its PR is where the survey reads its state and final report.

Done when every check in the reference has a result, or a reason it could not run, for every child.

## 3. Sort

Put each child in exactly one group:

- **Finished:** it sent its final report, nothing it named as open is still open, its PRs are merged or closed, its tickets are closed, and its work is on GitHub.
- **Running:** a run is active and making progress, with no question waiting on the owner.
- **Open:** anything else, including a cancelled or stalled run, unpushed or uncommitted work, a question waiting on the owner, a PR waiting on the owner, a finished child with no final report, and a cleanup the lifecycle rules send to the owner (files git does not track, a folder that is not a worktree).

When asked for a read-only survey or a dry run, stop here and report the table from step 6 with the actions you would have proposed.

## 4. Ask

Send the background first through the host's mid-turn message (T3 Code: `send_to_user`, parts under 4,000 characters, each one confirmed sent): one line per open item with the child's link and the evidence. Then, in a separate later call, ask about every open item with the host's question tool (AskUserQuestion): at most 4 questions per call, each one naming its child and readable on its own, the recommended option first and marked "(Recommended)". Ask further rounds until every open item has an answer.

A child's pending question goes into the round with its own wording and options, so the answer can pass through unchanged (T3 Code: `t3_pending_request` `read`, then `respond`). A PR waiting on the owner's merge is a question about the PR, not about the child.

Settle nothing, resume nothing and remove nothing that is open before its answer arrives. Finished children need no question: settle them in step 5.

## 5. Act

- **Finished:** settle it if it is not settled (T3 Code: `t3_thread_organize` with `settle`), then remove its local worktree under the lifecycle's [worktree removal](../j-launch/references/lifecycle.md#worktree-removal) checks.
- **Resume** (the owner's answer): unsettle it, then send it a brief with the state the survey found (the unpushed commits, the open ticket, what its last run was doing when it stopped), what to do next, and where to report (T3 Code: `t3_thread_send`, mode `auto`).
- **Answer** (a pending question): respond with the owner's selections verbatim.
- **Settle or clean up** (the owner's answer): settle it, and remove only what the owner approved.

Merging, approving permissions and deploying stay with the owner.

## 6. Report

One row per child: its link, how it was found, its group, the evidence that put it there, and what was done. Then the owner's next steps as a numbered list, or "Nothing needed from you".
