---
name: j-decide
description: Ask the owner about open decisions through structured questions, then act on or relay the answers. Use when the owner says "ask me the open decisions", "AskUserQuestion the open decisions", "make a decision", "clear my decisions", or "what do I need to decide", or when a turn is about to end with choices for the owner. Use j-survey to check whether child work is finished and grilling to stress-test a plan.
---

# Decide

A decision left at the end of a reply waits for the owner to read it and type an answer, so ask it as a structured question they can answer in one click. Only the owner's answer authorizes you to act on the decision or relay it where it is needed.

## 1. Gather

Gather open decisions from three sources and deduplicate by topic.

- **This thread.** Read recent replies and current work for every choice the owner still needs to make, such as approving a draft, picking an option, keeping or deleting something, or deciding when to act.
- **Children.** Find the threads this one drives using [j-survey step 1](../j-survey/SKILL.md#1-list-the-threads). Read their pending questions (T3 Code: `t3_pending_request` with `list`, then `read`) and the decisions their latest reports say wait on the owner. The owner can answer a pending permission approval only in the thread where it is open. Give them that link.
- **Ledger.** Read its open entries if the owner's instructions name a decisions ledger.

Save steps only the owner can take, such as signing in, using a passkey or posting under their name, for the reply. Re-read each source right before every question call and drop anything answered, superseded or no longer blocking.

Done when each source is accounted for and each live decision appears once.

## 2. Ask

Send any draft, mockup or evidence the owner needs first through the host's mid-turn message (T3 Code: `send_to_user`, parts under 4,000 characters, each confirmed sent). Ask in a separate later call.

Use the host's question tool (Claude Code: `AskUserQuestion`). Ask at most 4 questions per call. Put live pending questions first, then decisions holding up a merge, build or production step, then the rest.

- Name the thread or item in each question so it makes sense on its own. Give 2 to 4 options. If the evidence supports a recommendation, put that option first and mark it "(Recommended)". Each option's description says what happens next and what it costs.
- Mirror a child's pending question and its options verbatim so the answer passes through unchanged.
- Read free-text answers for what they say. If an answer changes the plan or is unclear, ask a follow-up before acting on it.

Ask further rounds until the queue is empty or the owner stops.

Done when each decision has a clear answer or the owner has stopped.

## 3. Act

Apply each answer within its scope and the host and project rules.

- **Child's pending question.** Respond with the owner's selections verbatim (T3 Code: `t3_pending_request` with `respond`).
- **Decision from a child's report.** Quote the decision and send the reply to the child, identifying it as the owner's answer (T3 Code: `t3_thread_send` with mode `queue` to leave any open question in place).
- **This thread's decision.** Do the authorized work now.
- **Owner's own step.** Give the exact step and link.

Use the route for the decision a ledger entry records. Any merge, permission approval, deployment, spend or deletion must stay within the action the owner explicitly names.

Done when each answer has been relayed, acted on or handed back with the owner's exact step and link.

## 4. Record and report

If a ledger exists, mark each answered entry as answered and record the answer, the time (UTC) and where it went.

Report one line per decision with where it came from, the answer and what was done. End with the owner's own steps as a short numbered list, or "Nothing needed from you".

Done when each answer is reported and any matching ledger entry is updated.
