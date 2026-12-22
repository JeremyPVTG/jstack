---
name: j-survey
description: Survey the child threads a coordinator launched or took over, or every open thread, ask the owner about every open item, then settle, resume or clean up as they answer. Use when asked to survey or settle child threads or all open threads, or before a coordinator hands off or stops.
---

# Survey

A child's thread status says what its last run did, not whether its work is done: a run cancelled by a host restart can leave a thread settled with an unpushed commit, an open issue and no report. The survey reads each thread's live state and its work, then acts only where the evidence or the owner's answer allows.

j-launch owns the rules this skill applies: reports and settling in its [Closing](../j-launch/references/closing.md) reference, cloud reports, worktree and scratch folder removal in [Lifecycle](../j-launch/references/lifecycle.md).

## 1. List the threads

Pick the scope from the request. **Children** is the default; **all open threads** applies when the owner asks to survey every open or unsettled thread.

**Children.** A child is a top-level thread that this thread launched or took over from an earlier launcher. Launched threads usually carry no parent link, so find them by their first message:

- List threads updated since this thread started, or since the launcher it took over from started (T3 Code: `t3_thread_list` with `allProjects`, newest first, paging until update times are older than that).
- Read each candidate's first message (T3 Code: `t3_thread_read` with `afterPosition: -1`, `limit: 1`). Keep it when the sender is this thread or a launcher it took over from, or when the message names this thread as the report target.
- Add the ids this thread recorded, the senders of reports in this thread's history, and the threads a handoff to this thread named.
- Keep top-level threads only. Subagent and delegated-task threads (a parent link with relationship `subagent`) return their result inside their parent's turn, and the surveying thread is not its own child.

**All open threads.** Every unsettled thread in every project (T3 Code: `t3_thread_list` with `allProjects: true`, `settled: false`, paging to the end), except this one. Give each an owner by [Whose thread it is](references/checks.md#whose-thread-it-is): this thread's child, another coordinator's child, the owner's own thread, or a subagent record.

Done when every listed thread has a recorded owner and a note of how it was found.

## 2. Read each thread

For each child, run every check in [What to check](references/checks.md) and record each result. Threads this thread does not own get the same checks, with reads only. A cloud child has no thread here: read its state and final report from its PR ([Lifecycle](../j-launch/references/lifecycle.md#reports-from-the-cloud)).

Done when every check has a result, or the reason it could not run, for every thread.

## 3. Sort

Put each thread except subagent records in exactly one group:

- **Finished:** every check in step 2 came back clean.
- **Running:** a run is active and making progress, or the thread waits on its own background task or watched PR, and nothing waits on the owner; or the owner is driving the thread live ([Whose thread it is](references/checks.md#whose-thread-it-is)).
- **Open:** everything else. Name the open item: a cancelled or stalled run, uncommitted or unpushed work, files the removal checks send to the owner, a pending question or approval, a PR waiting on the owner, a missing final report, a leftover worktree or scratch folder.

For a read-only survey or a dry run, stop here and report the table from step 6 with the action you would propose for each thread.

## 4. Ask

Send the background first through the host's mid-turn message (T3 Code: `send_to_user`, parts under 4,000 characters, each one confirmed sent): one line per open item with the thread's link and the evidence. Then, in a separate later call, ask about every open item with the host's question tool (Claude Code: `AskUserQuestion`): at most 4 questions per call, each naming its thread and readable on its own, with the recommended option first. Ask further rounds until every open item has an answer.

A child's pending question goes into the round with its own wording and options, so the answer passes through unchanged (T3 Code: `t3_pending_request` `read`, then `respond`). A pending permission approval can only be answered in the child's own thread: tell the owner where. A PR waiting on the owner's review or merge is a question about the PR, not about the child.

An open item changes only after its answer arrives. Finished children and running threads need no question.

## 5. Act

A thread this thread does not own gets only what the owner's answer names for it; the actions below are for this thread's children, plus the rule for subagent records.

- **Finished:** settle it if it is not settled (T3 Code: `t3_thread_organize` with `settle`), then remove its worktree by Lifecycle's [worktree removal](../j-launch/references/lifecycle.md#worktree-removal) step.
- **Resume:** unsettle it, then send it a brief with the state the survey found (the unpushed commits, the open ticket, what its last run was doing when it stopped), what to do next, and where to report (T3 Code: `t3_thread_send`, mode `auto`). A cloud child gets the brief through Lifecycle's [answer route](../j-launch/references/lifecycle.md#reports-from-the-cloud).
- **Answer a pending question:** respond with the owner's selections verbatim.
- **Settle or clean up:** settle it, and remove only what the owner approved: a worktree by Lifecycle's removal step, a scratch folder by its [scratch folder](../j-launch/references/lifecycle.md#scratch-folders) step.
- **Subagent record**, whoever owns its parent: settle it when its parent is settled or sorted Finished and has no pending background task; leave it otherwise, and never remove the worktree it records.

Merging, approving permissions and deploying stay with the owner.

## 6. Report

One row per thread: its link, whose it is and how that was found, its group, the evidence that put it there, and what was done. Subagent records left alone can share one row per parent. Then the owner's next steps as a numbered list, or "Nothing needed from you".
