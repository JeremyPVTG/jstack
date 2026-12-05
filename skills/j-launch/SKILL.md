---
name: j-launch
description: Start a piece of work in a new T3 thread with the right skills from each installed collection (mattpocock, pstack, jstack) loaded or named, a brief that carries what only this conversation knows, and a check that the skills actually loaded. Use when asked to start, launch or hand off work "in a new thread", or for "j-launch".
---

# Launch

A new thread starts cold: it reads its project's files and its own memory, and nothing else from this conversation. The launch decides which skills drive it and hands over what this conversation learned that no file records yet. Everything the thread gets from you is its first message.

## 1. Pin the work

- Name the work item and its done line: a ticket, a map, a PR, a question. Read its state from the tracker immediately before you launch, the item itself included (open or closed, claimed by whom, which PRs are merged, what merged on the base since you last looked). Other sessions move the same tracker while you prepare; a brief written from an earlier read sends the thread after work that is already finished.
- Find the base: the trunk the project's instruction file names. Whatever the work depends on must already be on that base, or the brief names its branch or PR. An unmerged dependency is the usual reason a cold thread cannot find a decision; when one is ready, ask the owner whether to merge it first.

## 2. Pick the skills

Before selecting the owner or launching, evaluate **all three collections**: mattpocock, pstack, and jstack. Put a selection record in the launch brief with exactly one row per collection: candidates considered, skills selected with their role, or a task-specific reason for selecting none. An unavailable collection is recorded as unavailable, never silently skipped. Consideration is mandatory; using a skill from every collection is not.

This is a launch gate: do not call the launch tool until all three rows are complete and project-required workflows are accounted for. Resolve conflicts through the project's instructions, and choose one owner rather than stacking competing end-to-end workflows.

- Name one **owner** skill: the workflow that runs the work end to end. Add the helpers it calls or the work needs, and the skill that ships the result. When two selected skills each have a review stage (j-build and a separate review skill), the record says which one runs review, or that both run. [Routing](references/routing.md) lists the usual pairings.
- Pick from this session's skill catalog, not from memory: each name must exist and its description must fit the work. The project's instruction file wins: when it names a workflow for this kind of work, or restricts a skill, follow it.
- Read each chosen skill's frontmatter. `disable-model-invocation: true` marks a **user-only** skill: no agent can load it, but a message that starts with its slash command does. Every other skill loads when the brief names it ("use j-deliver to merge the PR").
- One slash command can lead a message. When the work needs a second user-only skill, launch with the owner and tell the owner the second command to type in that thread.

## 3. Write the brief

- With a user-only owner, the message is `/<skill> <brief>`: the command, then the brief as its arguments. Otherwise the message is the brief.
- The brief includes the three-collection selection record and the closing requirements from step 5 (retrospective, reports, settling), naming j-launch so the thread loads them from their source. It also gives the id the reports in step 5 go to: the wave manager's thread id when there is one, otherwise the launching thread's id (in T3 Code, the sender id on a thread you launched earlier, or your own thread id).
- The brief holds: the goal and done line; links to the work item and its inputs; each skill by name with when to use it; decisions made in this conversation that no file holds yet; traps found here, with their evidence; what is ruled out; and when to stop for the owner.
- Check every command, workflow, path, skill and credential the brief names against where the thread will start, including what each command offered as a check or dry run changes, then fix, move to the stops, or drop each one that fails: [Brief checks](references/brief-checks.md).
- Tell the thread to run without permission stops (a cloud session, or a mode that does not pause for tool approval) and to raise anything that needs the owner as a question, so every decision can be answered away from its thread; a permission prompt can be answered only inside the thread that shows it.
- When the brief has the thread show a draft before posting, it also says: split the draft into parts under the host's mid-turn message limit (4,000 characters in T3 Code), confirm every part was sent, and only then ask for approval, in a separate later call, never in the same batch as a send.
- In a parallel launch (several tickets from one map), each brief carries the sibling lines in [Parallel launches](references/parallel-launches.md).
- When you launch two or more threads together, start a [wave manager](references/wave-manager.md) first and give each brief the manager's thread id for its reports instead of yours; the manager receives the children's traffic and sends you only escalations and a wave digest.
- Leave out what the thread reads for itself: the project's instruction files, the owner's standing rules and memory, each skill's own steps. A restated rule drifts from its source.

## 4. Launch and check

- Place the thread. Build work runs in a Claude cloud session, launched with `claude --cloud`; it runs locally only for an exception [Lifecycle](references/lifecycle.md#placement) lists, and the brief names it. If the cloud launch fails, stop and ask the owner; never fall back to local on your own. Lifecycle also has the launch recipe and what the brief adds. A local thread is one top-level thread under the host's rules for new threads: a fresh worktree from the base, the owner's model and modes unless the owner named others, and a title naming the work item.
- Read the thread's activity once after it starts (a cloud session: its draft PR). Each user-only skill must show as loaded (its instructions in the thread, not your command as plain text), and the thread must be working on the item you named. If a command arrived as text, give the owner the exact command to type there.
- Hand back the thread's link, each skill with how it was loaded, the work item's link, and anything the owner must type or decide.

## 5. Close with a routing retrospective, reports and cleanup

Require the launched thread to finish with a short retrospective after verification, or when blocked. Use mattpocock `retro` if available and permitted by its invocation metadata; otherwise perform this bounded review directly. Do not start a replacement thread, delegate, or extra model call for this step or its filing.

Compare the selection record with actual execution: which skills were loaded and used, which helped, which duplicated or conflicted, and whether any omitted collection offered a better fit. Ground findings in observed rework, missed checks, blockers, or unnecessary tool calls. Recommend the best owner/helper/shipping combination for the next similar task, with a reason; if evidence is insufficient, say so. A successful result alone does not prove the skill choice was best.

Report concrete routing improvements to the owner. A recommendation does not authorize edits to skills, project instructions, settings, or memory. Preserve the task's existing approval boundaries.

File each **retro finding** in jstack's public tracker (`JeremyPVTG/jstack` on GitHub), whatever project the thread ran in. A retro finding is a concrete failure, repeated friction, missed check or workflow conflict the review observed, with its evidence; a preference or an untested idea stays in the report. For each one:

1. **Evidence.** Save the raw evidence (thread excerpts, commands and output) as a page in the owner's private research vault. A vault checkout counts (see j-research's vault access); with neither the vault server nor the vault's git repository reachable, report the finding and file nothing.
2. **Search.** List open findings with `gh issue list --repo JeremyPVTG/jstack --label retro-finding --search "<keywords>"` and read the likely matches. A match is an open finding about the same failure in the same owning skill.
3. **Draft.** Write sanitized text: no thread transcripts, personal paths, account or provider routing, secrets or customer details. Name the **owning skill** and its collection (the skill whose text would change, not necessarily j-launch), then state what the agent did, what should have happened, how to check it, and the vault page's path. For a match, draft a comment adding this evidence; otherwise draft a new issue titled with what should happen.
4. **Approve and file.** Show the owner the exact text and file only what they approve: the comment on the match, or a new issue labelled `retro-finding` and `needs-triage`. A rejected draft files nothing. Filing is done when every finding is filed, added to its match or rejected, and the report links each issue or comment.

**Reports.** The thread reports to the launching thread (or the wave manager the brief names) through the host's thread messaging (T3 Code: `t3_thread_send` to the id the brief gave; without one, the sender of the thread's first message) at every stop that waits on the owner, saying what it needs, and once at the end. A cloud session reports in its PR instead ([Lifecycle](references/lifecycle.md#reports-from-the-cloud)). The final report, sent last when the work is done or blocked, is a handoff that holds:

- the result: what merged or shipped (PR, commit), or where the thread stopped and why, and anything it leaves open (a watched PR, a question, background work);
- **next steps:** what the launcher should do now (sync a local checkout, launch what this unblocked), open items for later work, and anything the owner must decide;
- **retro findings:** each one with its issue or comment link, or marked rejected; "none" when the review found none.

If the send fails, the same handoff goes in the thread's final message. The launcher acts on the next steps and relays the findings to the owner.

**Settle and clean up.** In the same turn as its final report, the thread settles itself (T3 Code: `t3_thread_organize` with `settle`, which applies at turn end) when it watches no PR, has no open question and runs nothing in the background; otherwise the launcher settles it once what the report left open has cleared. The launcher, not the child, then removes the child's local worktree, only after the checks in [Lifecycle](references/lifecycle.md#worktree-removal) prove nothing would be lost. A child's scratch folder that is not a git checkout goes to the owner first ([Scratch folders](references/lifecycle.md#scratch-folders)). A weekly sweep there lists what a departed launcher left, for the owner to approve.
