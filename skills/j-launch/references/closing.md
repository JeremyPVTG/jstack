# Closing a launched thread

How a launched thread ends: a retrospective, its reports, then settling. The launched thread reads this file; the launcher reads it for the parts that name the launcher.

## Retrospective

Finish with a short retrospective after verification, or when blocked. Use mattpocock `retro` if available and permitted by its invocation metadata; otherwise perform this bounded review directly. Do not start a replacement thread, delegate, or extra model call for this step or its filing.

Compare the selection record with actual execution: which skills were loaded and used, which helped, which duplicated or conflicted, and whether any omitted collection offered a better fit. Ground findings in observed rework, missed checks, blockers, or unnecessary tool calls. Recommend the best owner/helper/shipping combination for the next similar task, with a reason; if evidence is insufficient, say so. A successful result alone does not prove the skill choice was best.

Report concrete routing improvements to the owner. A recommendation does not authorize edits to skills, project instructions, settings, or memory. Preserve the task's existing approval boundaries.

File each **retro finding** in jstack's public tracker (`JeremyPVTG/jstack` on GitHub), whatever project the thread ran in. A retro finding is a concrete failure, repeated friction, missed check or workflow conflict the review observed, with its evidence, that meets both tests: it cost real rework (a wrong result, work redone, a failed launch, or an extra round with the owner), and the skill's text would cause it again on a different task in a different project. Everything else stays in the report: a trap of one project (name the project file it belongs in), a slip the text already covers, a preference, an untested idea. For each one:

1. **Evidence.** Save the raw evidence (thread excerpts, commands and output) as a page in the owner's private research vault. Reach it as j-research's vault access says (a vault checkout first); with no route reachable, report the finding and file nothing.
2. **Search.** List open findings with `gh issue list --repo JeremyPVTG/jstack --label retro-finding --search "<keywords>"` and read the likely matches. A match is an open finding about the same failure in the same owning skill.
3. **Draft.** Write sanitized text: no thread transcripts, personal paths, account or provider routing, secrets or customer details. Name the **owning skill** and its collection (the skill whose text would change, not necessarily j-launch), then state what the agent did, what should have happened, how to check it, and the vault page's path. For a match, draft a comment adding this evidence; otherwise draft a new issue titled with what should happen.
4. **Approve and file.** Show the owner the exact text and file only what they approve: the comment on the match, or a new issue labelled `retro-finding` and `needs-triage`. A rejected draft files nothing. Filing is done when every finding is filed, added to its match or rejected, and the report links each issue or comment.

## Reports

The thread reports to the launching thread (or the wave manager the brief names) through the host's thread messaging (T3 Code: `t3_thread_send`, mode `queue`, to the id the brief gave; without one, the sender of the thread's first message; `auto` fails while the receiver waits on a question) at every stop that waits on the owner, saying what it needs, and once at the end. A cloud session reports in its PR instead ([Lifecycle](lifecycle.md#reports-from-the-cloud)). The final report, sent last when the work is done or blocked, is a handoff that holds:

- the result: what merged or shipped (PR, commit), or where the thread stopped and why, and anything it leaves open (a watched PR, a question, background work);
- **next steps:** what the launcher should do now (sync a local checkout, launch what this unblocked), open items for later work, and anything the owner must decide;
- **retro findings:** each one with its issue or comment link, or marked rejected; "none" when the review found none.

If the send fails, the same handoff goes in the thread's final message. The launcher acts on the next steps and relays the findings to the owner. When a report, a research subagent's included, ends with a vault sync command, whoever receives that report runs it at once and checks that it printed `synced`; until then those pages are on this machine only.

## Settle and clean up

The thread first reads any message queued for it. In the same turn as its final report, it settles itself (T3 Code: `t3_thread_organize` with `settle`, which applies at turn end) when it watches no PR, has no open question and runs nothing in the background; otherwise the launcher settles it once what the report left open has cleared. The launcher, not the child, then removes the child's local worktree, only after the checks in [Lifecycle](lifecycle.md#worktree-removal) prove nothing would be lost. A child's scratch folder that is not a git checkout goes to the owner first ([Scratch folders](lifecycle.md#scratch-folders)). A weekly sweep there lists what a departed launcher left, for the owner to approve.
