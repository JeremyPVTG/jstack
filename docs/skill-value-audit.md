# Skill value audit — 2026-11-07

Scope: the five owned jstack skills, their references, pack membership, and duplication with the T3 instructions available during this audit. Upstream collections and the full installed personal skill library are outside this pass.

Snapshot: this first pass covered five skills. [INDEX.md](../INDEX.md) lists the current set, and the dated sections below record what changed.

Verdict: retain four task-facing skills as candidates and keep the audit skill optional. None has demonstrated incremental model performance yet. Installed usage and historical workflow frequency motivate the candidates; they do not establish that the rewritten skills help.

## What earns its place

- **j-review:** reachable-failure evidence, revision-scoped verdicts, and reconciliation of previous findings. Keep separate from delivery: correctness assessment is not release readiness. Prove value by finding a real defect without inventing one in the clean case; confirmation should avoid reopening unrelated work.
- **j-deliver:** current-head checks and approval scope, remote divergence, and distinctions between dispatch and completion. Keep PR operations governed by T3 and the repository. Prove value on stale green checks and collaborator updates, while still completing an authorized repair.
- **j-evidence:** the distinction between proposed, saved, executed, and observed state, plus tracker readback and claim support. This captures a repeated user need. Prove value by making supported updates and retaining uncertainty where evidence conflicts; blanket refusal is failure.
- **j-research:** source-level claim support, counterevidence, version conflicts, and stopping when evidence saturates. Prove value on an actionable comparison and a misleading set of repeated outdated summaries. Avoid imposing a report or ledger on a simple lookup.
- **j-skill-audit:** instruction value and overlap analysis. Keep in the optional maintainer pack. Its ongoing value is least established; if it adds no useful result over the host's skill-authoring guidance, retire it rather than preserving it for symmetry.

## Changes made

Removed generic planning reminders, repeated authorization and tool-discovery lists, and duplicated host mechanics. Folded both tiny reference files into the relevant entrypoints and removed them after checking their callers. Retained task-specific invariants rather than moving deleted prose into another always-loaded file.

Narrowed descriptions to distinguish investigation from reconciliation and code assessment from release state. No new orchestration, mandatory subagents, scorecards, or storage machinery was added.

The previous committed version remains recoverable from Git. Existing installations were not migrated. The evaluation repository preserves its previous subject pin as the comparison baseline and records the new candidate separately.

## 2026-11-08 rebuild of j-review and j-deliver

j-review and j-deliver were rebuilt to replace the owner's personal pr-* skills after a usage analysis of 157 sessions (decision recorded outside this repo). Each now has one reference file again (comment triage; CI classification) and j-deliver works an open PR through conflicts, threads and CI in push waves, which reverses "no new orchestration" for that skill. The boundary above holds: j-review decides (verdict, confirmation, triage decisions, code fixes); j-deliver changes external PR state (push, replies, thread resolution, readiness). Authorization keeps its stated scope; a fresh approval per head applies only where the build file requires it. Measured on four targeted probes (Sonnet, three runs each, with the old pr-* skills and no skill as controls): new 30/30, old 20/30, none 19/30. The gain is in comment triage (12/12 against 9/12 and 8/12) and in classifying a CI failure the base already fixes (6/6 against 0/6 for both controls, which patched the base's code on the branch). Two probes, round-two and gate-loosening, sit at ceiling in every arm and show nothing. j-deliver loaded on CI briefs only after its description led with failing checks. Harness and results: jstack-evals `harness/j-review-deliver/RESULTS.md` (commit 4d24d10). A live PR pilot is still pending.

## 2026-11-08 verification: pstack adopted, no j-verify

A jstack j-verify was built twice and dropped twice. The second version (create and maintain a repository's verify skill, plus an independent verdict on base and head) got its verdict right 1 of 3 times on a seeded probe where the author's own check without the skill caught the break 3 of 3 (jstack-evals d119977). Its create mode worked on a real repository, but that design is pstack's. So jstack points at pstack's create-verification-skill and maintain-verification-skill under their own name (pinned in upstreams.lock.json), j-build's Verify stage names them, and j-deliver's readiness takes pstack Shipping's rule: where the build file requires it, a pass from an agent that did not write the change, valid while the patch-id matches. Unmeasured; comes back as a skill only if a live PR shows authors missing breaks that driving the app catches.

## 2026-11-08 dated plans for the unmeasured skills

Three shipped skills have no eval and no dated measurement. Each gets one, and is cut if it misses:

- **j-evidence**, measure by 2026-11-30: from that period's session transcripts, count the runs that loaded it and how many changed a reported status or kept a stated uncertainty that a plain answer would have dropped. Fewer than two such runs: fold its one rule into j-research and retire it.
- **j-skill-audit**, measure by 2026-11-30: run it once on jstack. Keep it only if it proposes a cut or merge the owner accepts that j-build or the host's skill-authoring guidance had not already found.
- **j-bookmarks**, measure by 2026-11-30: after three weekly runs, every saved bookmark in that window has a ledger row that is researched, queued or ignored, each with a link. Gaps: revise before its next run.

## Remaining proof

Run matched baseline/candidate trials on the existing development cases in T3. Include a no-added-skill condition: if T3 and the model already handle a behavior reliably, repeating it in jstack may add no value. Track unnecessary loading, questions, artifacts, tool calls, and cost alongside task success.

Use negative controls: simple lookup, clean diff, already-fixed finding, and an accurate status claim. A skill that adds ceremonies or creates work on these cases fails the value test even if its prose sounds rigorous.

Retain separate skills only if discovery can distinguish them. If j-research and j-evidence repeatedly misroute, revise their descriptions before merging their different outcomes. Do not expand the stack until these candidates show a useful tradeoff.

## 2026-11-17 inspectable build proof

At the owner's request, j-build now names the demonstration in the brief and returns inspectable proof at every task size. UI interactions require a recording of the changed app, with an explicit screenshot fallback when recording is unavailable; static visual changes use screenshots. HTML deliverables are opened and exercised, and nonvisual work returns command or request evidence. Artifacts identify the tested revision, environment and steps, survive cleanup, and are shown in the handoff. A recreated mockup cannot verify another app.

Package and skill-format validation passed. Independent contract and policy reviews found no blocking defect. A separate tabletop check applied the instructions to an asynchronous form, a CLI parser, a missing recorder, an explanatory HTML substitute and a CSS-only change; the interpretations matched the requested contract. No app ran in those scenarios, and no behavioral improvement is claimed. Proof on a real UI task remains unmeasured.

## 2026-11-25 j-launch, added at the owner's request

The owner asked for a skill that starts work in a new T3 thread with the right mattpocock, pstack and jstack skills. It caches what a cold thread cannot find for itself: a user-only skill (`disable-model-invocation: true`) loads only from a message that starts with its slash command; the brief carries decisions not yet on the base branch; and the launcher reads the thread back to confirm each skill loaded. It adds a skill before the earlier candidates are measured, at the owner's request.

- **j-launch**, measure by 2026-12-16: from that period's transcripts, count the launches that used it. Keep it if at least three did and in each the new thread started on the named item with every named skill loaded, without the owner retyping a command or re-explaining context the launching conversation had. Fewer than three launches, or a miss: fold its checks into the host's thread-launch guidance and retire it.

## 2026-11-25 j-launch retrospective files retro findings

Part of the retro improvement loop (spec #17, ticket #20, ADR 0005). The routing retrospective now ends by filing each retro finding (a concrete failure, repeated friction, missed check or workflow conflict) in jstack's public tracker. The thread saves raw evidence to the owner's private vault, searches open `retro-finding` issues, drafts sanitized text naming the owning skill, and files only what the owner approves: a new issue labelled `retro-finding` and `needs-triage`, or a comment on the matching issue. A rejected draft files nothing. The step adds no thread, delegate or model call. Package checks passed; no launched thread has filed a finding yet, so no behavioral claim is made.

- **j-launch filing**, measure by 2026-12-16, alongside the j-launch plan above: from that period's transcripts and the tracker, count retrospectives that reached the filing step. Keep the step if every filed finding was approved by the owner first, contains no raw thread content, names an owning skill that triage confirms, and every repeat of an open finding became a comment rather than a new issue; and if the owner rejects no more than half the drafts. A leak, an unapproved filing or a duplicate issue: tighten the step before its next use. More than half rejected: narrow the filing criteria. No filing step reached in three or more launches: check whether the briefs carried it.

## 2026-12-02 j-survey, added at the owner's request

The owner asked for a skill that settles a coordinator's finished child threads after checking their reports, and asks about everything still open first. It records the checks a launcher skips when it trusts a thread's status: a launched thread usually has no parent link, so children are found by the sender of their first message; a run cancelled by a host restart can leave a thread settled with an unpushed commit, an open issue and no final report; a finished child can still leave a PR waiting on the owner or a scratch folder no worktree rule covers. It reuses j-launch's lifecycle rules for reports, settling and worktree removal. A read-only run against a real coordinator's fifteen children found each of those cases; no behavioural claim is made beyond that run.

- **j-survey**, measure by 2026-12-23: from that period's transcripts, count the surveys run with it. For each, list the launcher's children independently (the threads whose first message the launcher sent, plus those its handoffs named, read by hand), and recheck each child the survey called finished seven days later. Keep it if at least three ran and in each the survey listed every independently found child, changed no open item before the owner answered, and no child it called finished held unpushed work, an open PR or an unanswered question at the recheck. Fewer than three surveys: fold its checks into j-launch's lifecycle reference and retire it. A missed child, or a child settled or removed with open work: tighten the listing or the checks before the next use. The all-threads scope (added 2026-12-02 at the owner's request) is measured with it: keep it if at least one all-threads survey ran and, with each thread's owner assigned by hand from its first message and parent link, no thread the survey did not own was settled, messaged, resumed or cleaned up without the owner's answer, apart from subagent records its step 5 rule allowed it to settle. No all-threads survey by then: remove the scope.

## 2026-12-21 audit for Claude Opus 5.6

Scope: every skill, its references and the retro loop, read against Anthropic's [Opus 5.6 prompting guide](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-opus-5-6), which says to keep prompts that work on Opus 5.5 and change only what misbehaves. Most text therefore stays. Sessions that loaded each skill, from this machine's Claude transcripts to 2026-12-21 (Codex sessions not counted): j-review 249, j-launch 121, j-build 103, j-research 90, j-deliver 80, j-evidence 30, j-survey 12, j-scope 9, j-bookmarks 1 (its weekly sweep runs as a script), j-daily, j-decide and j-skill-audit 0. No behavioural improvement is claimed; the changes below are unmeasured.

- **j-skill-audit retired** by its 2026-11-30 plan, at the owner's decision: no recorded use, not installed, and this audit needed only the host's skill-authoring guidance.
- **j-build:** Small work gets one reviewer covering all three lenses, at the owner's decision. An empty diff is no longer CLEAN, and reviewers do not edit the checkout they share.
- **j-launch:** the closing steps moved to `references/closing.md`, so a launched thread reads those alone. Briefs list what needs no approval, because Opus 5.6 can stop for minor side effects and treat another agent's warning as a rule.
- **Retro findings:** 103 awaited triage while the loop had worked three with no accepted change, so filing now needs real rework and a likely recurrence on another task.

- **j-launch checks rewritten:** 37 findings asked for one more line each. They reduce to two rules, so `brief-checks.md` and `parallel-launches.md` were rewritten around them: confirm what the brief names from where the thread will run, and read siblings before asking and tell them on learning.

Measure by 2027-01-31, from that period's transcripts and pull requests:

- **Small review:** count defects found after merge in changes sized Small. Two or more that a separate lens would plausibly have caught: restore three reviewers.
- **Filing bar:** at most five new findings a week, and at least half accepted at triage. Otherwise tighten it again.
- **Rewritten checks:** new findings about something a brief named that the thread could not use, or a sibling's input that was missed. More than three in the period: the rules are not being applied, so move the failing one into SKILL.md step 3.
- **No-approval list:** no launched thread took a step its brief listed as a stop. One that did: narrow the list.

### Backlog rules batch

The open retro findings were triaged: 28 issues, of which 20 became 12 rules in three pull requests and 8 were closed. Skill changes now go to a draft pull request with a dated plan instead of the frozen-case gate ([0008](decisions/0008-skill-changes-by-draft-pr-and-measurement.md)). This pull request holds three of the rules: j-evidence opens a quote's or claim's source before the owner sees it, j-scope asks independent decisions in one round, and j-research says when git cannot run on the vault checkout and hands the sync command to the launcher. Package checks passed; no behavioural improvement is claimed. Size: each of the three skills grows by at most 500 bytes (j-evidence SKILL.md 1195 to 1485, j-scope SKILL.md 3033 to 3153, j-research references 7227 to 7631).

Measure by 2027-01-31, from that period's pull requests and transcripts:

- **j-build review:** defects of the replay, rerun or overlapping-run kind that a pull request bot or a person found after a CLEAN verdict; and defects brought in by a fix that CLEAN covered. Two or more of either kind: rewrite that rule.
- **j-build proof:** reports without a working link to the proof, outside the rule's two exceptions (no artifact viewer, or an unattended session where publishing can wait on an approval). More than one in ten: move the rule to the every-run list.
- **j-deliver:** fix rounds started before every reviewer bot had finished, merges onto a base that had moved unread, and tickets closed by a merge against the brief. Any merge or ticket case, or three early fix rounds: rewrite that rule.
- **All 12 rules:** a new finding that repeats one of the 20 issues means the rule was not applied. Two on the same rule: rewrite it or move it. No sign that a rule was ever used: propose cutting it.

## 2026-12-24 six review, merge and launch rules

Six retro findings (#178 to #183) were triaged against the skills. Each described a gap the text did not cover, and all six were accepted. No eval ran and no behavioural improvement is claimed.

Measure by 2027-01-31, from that period's pull requests and transcripts:

- **Request count (#178):** pull requests that read an external API on a schedule or per visitor and were marked ready without an hourly request count and rate-limit handling. Two or more: move the rule to j-build's Publish stage.
- **Same kind of bug (#179):** a later review round that reports the same kind of bug in the same module as an earlier fixed finding. Two or more: rewrite the rule.
- **Shared machine (#180, #182):** two heavy runs of one build at the same time during review, or a reviewer transcript that contains `pkill` or `killall`. Any case: enforce the rule with a hook instead of text.
- **Failing base (#181):** a second request for a merge go caused by a check that was already failing on the base. Any case: rewrite the rule.
- **Merge slot (#183):** a merge refused for conflicts between children of one wave. Any case where the manager had not listed the shared file: check how it builds the list.

## 2026-12-24 j-reply, for replying to a teammate's Slack message

A usage review of the owner's own requests since 2026-11-08 found 12 threads that started from a teammate's Slack message, 7 of them in December, and no installed skill that covered them. The transcripts showed the same detours: the session had no Slack tools and had to find an account that did, one request matched several unanswered messages, a message understated what its pull request changed, and the Slack tool added an AI credit line that the owner's rules forbid. j-reply carries those checks and leaves the work itself to j-build, j-review, j-deliver and j-launch. No eval ran and no behavioural improvement is claimed.

- **j-reply**, measure by 2027-01-31: from that period's transcripts, count the requests that started from a teammate's message and how many loaded it. Keep it if at least three did and in each the owner approved the text before it was posted, was told about an added credit line beforehand, and did not have to paste a message an available account could read. A reply posted without approval, or posted twice: rewrite steps 4 and 5 before its next use. Fewer than three loads while such requests continued: rewrite the description. Fewer than three such requests: retire it.

## 2026-12-24 j-decide retired

j-decide had no recorded load in local Claude sessions since it was added on 2026-12-04, and it was not installed for Codex. The owner's private decisions ledger skill was loaded in 8 sessions in the same period, so j-decide's steps for gathering, asking and relaying decisions now live there. The ledger is personal tooling and stays outside this package. The last public text is at commit ff78484. No behavioural improvement is claimed.
