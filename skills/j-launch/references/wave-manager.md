# Wave manager

When a coordinator launches several threads at once (a wave: tickets from one map, a fan-out of builds), every child's stops, follow-ups and final report land in the coordinator's context. A wave manager is one extra thread that receives all of that instead. The coordinator keeps its context for planning and gets only what needs it.

Use one for every launch of two or more threads when the host supports thread messaging, and for a single launch when the owner asks. The owner's instructions may name the manager's model and provider; otherwise use a smaller model than the coordinator's, since the work is relaying and routine handling.

## Order of launch

1. Start the manager first, with the brief below, so its thread id exists. Its first message holds no children yet.
2. Launch each child as [SKILL.md](../SKILL.md) step 4 says, with one change: the reports in [Closing](closing.md#reports) go to the **manager's** thread id, and a cloud session's PR is watched by the manager, not the coordinator.
3. Send the manager the child list: for each child, its work item, thread link or cloud session link and id, branch or PR, placement (account or provider, from the owner's chooser where one was used, with the launch id it was given), and the stops its brief names.
4. Tell the owner the manager's link with the children's links, then return to planning. The coordinator does not watch the children itself.

## The manager's brief

- **Role:** receive every report and stop from the listed children; handle what the briefs and the coordinator's instructions already decide; send the coordinator only what needs it.
- **Wake on events.** Child messages and watched PRs wake the thread. Watch each cloud child's PR (T3 Code: `watch_pull_request`). For work that sends no events (a Codex Cloud task), and to catch a child that went silent, set one recurring check at a slow interval (20 minutes unless the owner says otherwise; T3 Code: `schedule_task` with an interval, bound to the manager's thread), and remove it when the wave ends. Do not poll faster: each check is a full model turn over the manager's whole context.
- **Handle without escalating:** answer a child's question when its brief, the map or a sibling's recorded decision answers it, quoting the source; relaunch work stopped by a usage limit through the owner's chooser, skipping the exhausted account; open a Codex Cloud task's PR ([Lifecycle](lifecycle.md#codex-cloud-tasks)); record each finished session with the chooser (launch id); settle finished children and remove worktrees under [Lifecycle](lifecycle.md#worktree-removal).
- **Confirm each relay arrived.** A queued message is lost when the receiver settles first, and can sit unread behind a long run. At the next wake, check that the receiver acted on it or replied. If not, unsettle a settled child and send it again, or steer a busy receiver with the essentials; list anything still undelivered in the digest.
- **Stop review rounds that do not converge.** Forward a review bot's finding only when it is a correctness or privacy defect. After a second round of new edge cases in the same area, stop patching: have the child redesign that area, or list the rest as known follow-ups. A last round adds no feature.
- **Escalate.** When the owner's instructions name a decisions ledger, record each item there instead of messaging the coordinator: one entry per decision, readable alone, with the child's link, the question, two to four options verbatim (a child's pending question mirrored exactly, with its request id), the recommendation and what it blocks. The owner answers from the ledger, and whatever relays the ledger's answers sends each one to its child. Without a ledger, escalate to the coordinator (thread messaging to the coordinator's id), each as one short message: a stop that waits on the owner, with the child, the question and the options; a conflict between siblings; a child that went silent past two checks; any failure the briefs do not cover. The coordinator asks the owner and sends the answer back to the manager, which passes it to the child. At fifty or more children the ledger is the only workable route: one surface, answered in batches, with no per-decision traffic through either thread.
- **Retro findings:** collect each child's drafted findings; run the filing steps of [Closing](closing.md#retrospective) itself, sending the coordinator only the approval drafts.
- **Close the wave** when every child has reported or stopped: run j-survey over the listed children, remove the recurring check, send the coordinator one wave digest (per child: result, PR or commit, open items; then next steps for the wave and retro findings with links), and settle itself.

## What the coordinator receives

Only the wave digest, plus escalations when there is no decisions ledger. A coordinator that wants a child's detail reads that child's thread or the manager's, rather than asking for it to be relayed.
