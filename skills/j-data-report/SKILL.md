---
name: j-data-report
description: Use this skill to build, rewrite or audit a data analysis report, portfolio case study, or analyst work sample, from the question through data, method, uncertainty and limitations to a finished document whose every number can be traced. Use when asked for a data report, an analysis someone will judge, a case study for a portfolio, "make this rigorous", or "is this analysis any good". Not for a quick lookup, a dashboard, or a chart on its own.
---

# Data report

The reader should be able to see what was asked, what was measured, how sure the answer is, and what would change it. The analysis decides the conclusion, never the reverse.

## Rules

- **Question before data, data before conclusion.** Write the question and what each possible answer would mean before computing anything. If the finding is dull or goes against the owner's hopes, that is the finding.
- **Compare like with like.** Two numbers may sit in one comparison only when they cover the same population, period, windows and definition. Check this on the rows, not on the labels.
- **Never score a choice on the data that made it.** A model, threshold, segment or winner is judged on data it was not picked with.
- **Real data first.** Synthetic data is only for inputs nobody publishes. Write its ranges down before running, draw at random, label it synthetic wherever it appears, and never tune it toward a result.
- **Every number comes from code.** Record it in `results.json`; type none from memory. A changed input means a full rerun.
- **Employer, client and personal data stays private** unless the owner has said what may be shown. Ask before showing more than they approved. Keep raw files out of the report's repository.
- **Never publish or send.** Hand the owner the finished files; they decide.

## Steps

1. **Frame.** State the question, the reader, the decision it informs, and what is out of scope. Ask the owner only what changes the work: what may be disclosed, and the format.
2. **Find the data.** Use j-research for sources. Prefer record-level public data to published summaries, and more than one seller, source or period to one. Open each source; a search snippet is a lead. Note what you could not get.
3. **Check the data.** Reproduce at least one published figure from the raw file. Count missing, dropped and duplicated rows. Recheck anything a tool extracted from a document against its totals.
4. **Write the plan.** Before running it, save the method, the comparison, the exclusions and any synthetic ranges to `plan.md`. Date later changes and give the reason.
5. **Analyse.** Start with the simplest method that answers the question. Report an interval or range with every headline number, and the count behind it. Then try to break the result with [the checks](references/checks.md), and run each one that applies.
6. **Write.** Follow [the structure](references/structure.md). Put the finding that most limits the conclusion in the summary, not only under limitations.
7. **Verify.** Run `python3 scripts/report_check.py <report.txt> <results.json>` from this skill's folder and fix or explain each line it prints. Check the source text; text taken from a PDF also holds chart labels. Then render the document and look at every page.
8. **Second reader.** For work that others will judge, give a fresh agent the report, the data and the code without your view of it. Ask it to recompute the headline, check that each baseline is what the report says it is, and name the strongest objection. Fix the errors; put a fair objection in the report.

## Auditing an existing report

Recompute the headline from the source rows first, then run the checks. Report the published figure, the recomputed one and why they differ. Look for the same figure elsewhere (resume, profile, site) and list each place. Do not quietly correct a public claim: show the owner and let them choose.

## Report

Lead with the finding and its interval. Then the files, what is synthetic, the weakest point, what the owner must be able to explain, and any earlier claim this one replaces.
