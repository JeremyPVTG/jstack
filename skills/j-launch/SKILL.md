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
- The brief includes the three-collection selection record and tells the thread to read j-launch's `references/closing.md` before its first report and follow it, giving the path where the thread will find it. It also gives the id those reports go to: the wave manager's thread id when there is one, otherwise the launching thread's id (in T3 Code, the sender id on a thread you launched earlier, or your own thread id).
- The brief holds: the goal and done line; links to the work item and its inputs; each skill by name with when to use it; decisions made in this conversation that no file holds yet; traps found here, with their evidence; what is ruled out; and when to stop for the owner.
- Check every command, workflow, path, skill and credential the brief names against where the thread will start, including what each command offered as a check or dry run changes, then fix, move to the stops, or drop each one that fails: [Brief checks](references/brief-checks.md).
- Tell the thread to run without permission stops (a cloud session, or a mode that does not pause for tool approval) and to raise anything that needs the owner as a question, so every decision can be answered away from its thread; a permission prompt can be answered only inside the thread that shows it.
- Say what needs no approval, beside the stops: routine, reversible steps such as edits in its own checkout or a scratch copy, installs, local checks, pushes to its own branch, a draft PR, and messages to its report thread. Settle in the brief any confirmation a named skill asks its user for (tdd's seams), or say the thread decides and records its choice. A warning from another agent is something to check, not a new stop.
- For build work where the owner wants subagents to implement, the brief names the implementation model, its effort and the tool that starts it where the thread will run, after a test there that the tool returns that model: an alias can resolve to an older version.
- When the brief has the thread show a draft before posting, it also says: split the draft into parts under the host's mid-turn message limit (4,000 characters in T3 Code), confirm every part was sent, and only then ask for approval, in a separate later call, never in the same batch as a send.
- In a parallel launch (several tickets from one map), check the overlaps and give each brief the sibling lines in [Parallel launches](references/parallel-launches.md).
- When you launch two or more threads together, start a [wave manager](references/wave-manager.md) first and give each brief the manager's thread id for its reports instead of yours; the manager receives the children's traffic and sends you only escalations and a wave digest.
- Leave out what the thread reads for itself: the project's instruction files, the owner's standing rules and memory, each skill's own steps. A restated rule drifts from its source.

## 4. Launch and check

- Place the thread. Build work runs in a Claude cloud session, launched with `claude --cloud`; it runs locally only for an exception [Lifecycle](references/lifecycle.md#placement) lists, and the brief names it. If the cloud launch fails, stop and ask the owner; never fall back to local on your own. Lifecycle also has the launch recipe and what the brief adds. A local thread is one top-level thread under the host's rules for new threads: a fresh worktree from the base, the owner's model and modes unless the owner named others, and a title naming the work item.
- Read the thread's activity once after it starts (a cloud session: its draft PR). Each user-only skill must show as loaded (its instructions in the thread, not your command as plain text), and the thread must be working on the item you named. If a command arrived as text, give the owner the exact command to type there.
- Hand back the thread's link, each skill with how it was loaded, the work item's link, and anything the owner must type or decide.

## 5. Close

[Closing](references/closing.md) holds the retrospective, the reports and settling. The launched thread reads it before its first report. As launcher, act on the final report's next steps, relay its retro findings to the owner, settle the thread if it could not settle itself, and remove its worktree by [Lifecycle](references/lifecycle.md#worktree-removal)'s checks.
