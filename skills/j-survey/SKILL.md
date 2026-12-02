---
name: j-survey
description: Survey the child threads a coordinator launched or took over, ask the owner about every open item, then settle, resume or clean up as they answer. Use when asked to survey or settle child threads, or before a coordinator hands off or stops.
---

# Survey

A child's thread status says what its last run did, not whether its work is done: a run cancelled by a host restart can leave a thread settled with an unpushed commit, an open issue and no report. The survey reads each child's live state and its work, then acts only where the evidence or the owner's answer allows.

j-launch owns the rules this skill applies: reports and settling in its [step 5](../j-launch/SKILL.md), cloud reports and worktree removal in its [Lifecycle](../j-launch/references/lifecycle.md) reference.

## 1. List the children

A child is a top-level thread that this thread launched or took over from an earlier launcher. Launched threads usually carry no parent link, so find them by their first message:

- List threads updated since this thread started, or since the launcher it took over from started (T3 Code: `t3_thread_list` with `allProjects`, newest first, paging until update times are older than that).
- Read each candidate's first message (T3 Code: `t3_thread_read` with `afterPosition: -1`, `limit: 1`). Keep it when the sender is this thread or a launcher it took over from, or when the message names this thread as the report target.
- Add the ids this thread recorded, the senders of reports in this thread's history, and the threads a handoff to this thread named.
- Keep top-level threads only. Subagent and delegated-task threads (a parent link with relationship `subagent`) return their result inside their parent's turn, and the surveying thread is not its own child.

Done when every candidate has a recorded sender and each child has a note of how it was found.

## 2. Read each child

For each child, run every check in [What to check](references/checks.md) and record each result. A cloud child has no thread here: read its state and final report from its PR ([Lifecycle](../j-launch/references/lifecycle.md#reports-from-the-cloud)).

Done when every check has a result, or the reason it could not run, for every child.

## 3. Sort

Put each child in exactly one group:

- **Finished:** every check in step 2 came back clean.
- **Running:** a run is active and making progress, and nothing waits on the owner.
- **Open:** everything else. Name the open item: a cancelled or stalled run, uncommitted or unpushed work, files the removal checks send to the owner, a pending question or approval, a PR waiting on the owner, a missing final report, a leftover folder.

For a read-only survey or a dry run, stop here and report the table from step 6 with the action you would propose for each child.

## 4. Ask

Send the background first through the host's mid-turn message (T3 Code: `send_to_user`, parts under 4,000 characters, each one confirmed sent): one line per open item with the child's link and the evidence. Then, in a separate later call, ask about every open item with the host's question tool (Claude Code: `AskUserQuestion`): at most 4 questions per call, each naming its child and readable on its own, with the recommended option first. Ask further rounds until every open item has an answer.

A child's pending question goes into the round with its own wording and options, so the answer passes through unchanged (T3 Code: `t3_pending_request` `read`, then `respond`). A pending permission approval can only be answered in the child's own thread: tell the owner where. A PR waiting on the owner's review or merge is a question about the PR, not about the child.

An open item changes only after its answer arrives. Finished children need no question.

## 5. Act

- **Finished:** settle it if it is not settled (T3 Code: `t3_thread_organize` with `settle`), then remove its worktree by Lifecycle's [worktree removal](../j-launch/references/lifecycle.md#worktree-removal) step.
- **Resume:** unsettle it, then send it a brief with the state the survey found (the unpushed commits, the open ticket, what its last run was doing when it stopped), what to do next, and where to report (T3 Code: `t3_thread_send`, mode `auto`). A cloud child gets the brief through Lifecycle's [answer route](../j-launch/references/lifecycle.md#reports-from-the-cloud).
- **Answer a pending question:** respond with the owner's selections verbatim.
- **Settle or clean up:** settle it, and remove only what the owner approved: a worktree by Lifecycle's removal step, a folder that is not a worktree by deleting that folder.

Merging, approving permissions and deploying stay with the owner.

## 6. Report

One row per child: its link, how it was found, its group, the evidence that put it there, and what was done. Then the owner's next steps as a numbered list, or "Nothing needed from you".
