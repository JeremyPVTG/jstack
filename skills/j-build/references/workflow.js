export const meta = {
  name: 'j-build-review',
  description: 'j-build review stage: three lenses on the branch diff (one reviewer for small work), findings merged by root cause, each refuted independently, survivors fixed, checks re-run, verdict',
  whenToUse: 'After the build stage of j-build, on a branch with committed or staged changes against the base the repository build file names',
  phases: [
    { title: 'Review', detail: 'correctness, repo rules, tests' },
    { title: 'Merge', detail: 'group findings by root cause' },
    { title: 'Probe', detail: 'the heavy runs reviewers asked for, one at a time' },
    { title: 'Verify', detail: 'one independent refuter per merged finding' },
    { title: 'Fix', detail: 'apply confirmed findings and re-run the checks' },
    { title: 'Confirm', detail: 'a fresh reviewer on a fix that added or replaced a mechanism, or changed other instances of the same kind' },
  ],
}

// args: { goal: string, base: string, buildFile?: string, size?: 'small', results?: string, checks?: string[], questions?: string[] }
// size 'small' runs one reviewer that covers all three lenses; anything else runs one reviewer per lens.
// goal is one neutral sentence; base, buildFile and checks come from the repository's build file; questions are the
// repository review checklist's checkable rules, one question each, for the correctness and tests reviewers.
// results is the path of the saved output of the build's own checks. Reviewers start no heavy run: they return a probe with a finding,
// and one agent runs the probes one at a time before the refuters start. A finding whose probe did not run cannot be refuted, nor can
// one whose refuter asks for a run of its own (needsRun).
// Fails closed: CLEAN only when every lens ran on a non-empty change and every finding was refuted or fixed; when something was fixed,
// every check must pass afterwards and every fix that added or replaced a mechanism, or changed other instances of the same kind,
// must pass a fresh confirm pass (no answer counts
// as one that did). With nothing fixed the code is unchanged, and j-build's Verify stage runs the checks.
const goal = (args && args.goal) || 'the change on this branch'
const base = (args && args.base) || 'origin/main'
const checks = (args && args.checks) || []
const questions = (args && args.questions) || []
const results = (args && args.results) || ''
const buildFile = (args && args.buildFile) || 'the build file AGENTS.md (or CLAUDE.md) names for building'

const FINDINGS = {
  type: 'object',
  properties: {
    changedFiles: { type: 'array', items: { type: 'string' } },
    findings: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          file: { type: 'string' },
          line: { type: 'integer' },
          severity: { type: 'string', enum: ['high', 'medium', 'low'] },
          claim: { type: 'string' },
          failure: { type: 'string' },
          probe: { type: 'string' },
        },
        required: ['file', 'severity', 'claim', 'failure'],
      },
    },
  },
  required: ['changedFiles', 'findings'],
}

const GROUPS = {
  type: 'object',
  properties: {
    groups: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          members: { type: 'array', items: { type: 'integer' } },
          representative: { type: 'integer' },
          rootCause: { type: 'string' },
        },
        required: ['members', 'representative', 'rootCause'],
      },
    },
  },
  required: ['groups'],
}

const PROBES = {
  type: 'object',
  properties: {
    probes: {
      type: 'array',
      items: {
        type: 'object',
        properties: { probe: { type: 'integer' }, ran: { type: 'boolean' }, output: { type: 'string' } },
        required: ['probe', 'ran', 'output'],
      },
    },
  },
  required: ['probes'],
}

const VERDICT = {
  type: 'object',
  properties: { refuted: { type: 'boolean' }, reason: { type: 'string' }, needsRun: { type: 'string' } },
  required: ['refuted', 'reason'],
}

const CONFIRMED_FIX = {
  type: 'object',
  properties: {
    resolved: { type: 'boolean' },
    newDefects: { type: 'array', items: { type: 'string' } },
    reason: { type: 'string' },
  },
  required: ['resolved', 'newDefects'],
}

const FIXED = {
  type: 'object',
  properties: {
    fixed: {
      type: 'array',
      items: {
        type: 'object',
        properties: { finding: { type: 'integer' }, newMechanism: { type: 'boolean' }, kind: { type: 'string' }, checked: { type: 'string' } },
        required: ['finding', 'newMechanism', 'kind', 'checked'],
      },
    },
    notFixed: { type: 'array', items: { type: 'string' } },
    checks: {
      type: 'array',
      items: {
        type: 'object',
        properties: { command: { type: 'string' }, passed: { type: 'boolean' }, tail: { type: 'string' } },
        required: ['command', 'passed'],
      },
    },
  },
  required: ['fixed', 'notFixed', 'checks'],
}

const skill = (mode) => `Load the j-review skill and follow it in ${mode} mode. The repository's build file is ${buildFile}; read it.`
const ownProcesses = 'Other builds may be running on this machine. Stop only processes you started, by the process id you recorded or the port you chose, never by name with pkill or killall.'
const readOnly = `Other reviewers are reading this checkout at the same time, so edit nothing in it. To test by changing code, work in your own copy outside it. Start no heavy run: no test suite, build, end-to-end or browser run. ${ownProcesses}`
const savedResults = results ? ` The output of the build's own checks is saved at ${results}; read it instead of running them again.` : ''
const askProbe = 'When a finding needs a heavy run to settle it, report the finding and put the probe in `probe`: the exact command, any code change it needs, and what each outcome would show. It is run for you afterwards.'
const scope = `${skill('assess')}\n\nThe change under review, in the current directory: \`git diff ${base}...HEAD\` (committed), \`git diff HEAD\` (staged and unstaged), and every untracked file \`git status --short\` lists (read those directly; plain git diff skips them). Its goal: ${goal}. Read the changed files and whatever they call. Report only defects with a concrete failure path; no style or formatting notes. In \`changedFiles\`, list every path those commands show as changed, and leave it empty when they show none. Return an empty findings list when you find nothing real.\n\n${readOnly}${savedResults} ${askProbe}`

const asks = questions.length
  ? `\n\nAnswer each of these questions, taken from the repository's review checklist, about the change, and report every breach as a finding:\n${questions.map((q, i) => `${i + 1}. ${q}`).join('\n')}`
  : ''
const LENS_TEXT = [
  { key: 'correctness', ask: true, text: `Lens: correctness. Wrong results, crashes, resource leaks, races, error paths that leave state behind, contract mismatches with the caller (read the caller's code, not just the docs). Treat a rerun, retry or redelivery of the same event as a repeated write, and two runs close together as a race, and trace a forced interleaving of each.` },
  { key: 'rules', text: `Lens: the repository's own rules. Read AGENTS.md (or CLAUDE.md), the build file, and any principles or decision records they point to. Report changes that break those rules, or that contradict a recorded decision without adding a new decision record.` },
  { key: 'tests', ask: true, text: `Lens: tests. Behaviour the change adds that no test exercises, tests that pass for the wrong reason, timing races in tests, fakes that diverge from the real interface they stand in for. Code that can replay an event or interleave two runs needs a test that forces it against the real store; a test that compares generated SQL or call order does not count.` },
]
const LENSES = args && args.size === 'small'
  ? [{ key: 'all', prompt: `${scope}\n\nCover all three lenses.\n\n${LENS_TEXT.map((l) => l.text).join('\n\n')}${asks}` }]
  : LENS_TEXT.map((l) => ({ key: l.key, prompt: `${scope}\n\n${l.text}${l.ask ? asks : ''}` }))

const describe = (f, i) => `${i}. (${f.severity}) ${f.file}:${f.line || '?'}: ${f.claim}. Failure: ${f.failure}`

phase('Review')
const reviews = await parallel(LENSES.map((lens) => () => agent(lens.prompt, { label: `review:${lens.key}`, phase: 'Review', schema: FINDINGS })))
// A lens that saw no changed files reviewed nothing: a wrong base, or work that is on another branch.
const emptyLenses = LENSES.filter((_, i) => reviews[i] && !reviews[i].changedFiles.length).map((l) => l.key)
if (emptyLenses.length) log(`Lens(es) that saw no changed files against ${base}: ${emptyLenses.join(', ')}. Check the base and the branch.`)
const failedLenses = LENSES.filter((_, i) => !reviews[i] || !reviews[i].changedFiles.length).map((l) => l.key)
if (failedLenses.length) log(`Lens(es) that did not review the change: ${failedLenses.join(', ')}. The verdict cannot be CLEAN.`)
const all = reviews.filter(Boolean).flatMap((r) => r.findings)
if (all.length === 0) {
  return { verdict: failedLenses.length ? 'FINDINGS' : 'CLEAN', failedLenses, confirmed: [], refuted: [], unverified: [], fix: null, confirmedFix: null }
}

phase('Merge')
const order = { high: 0, medium: 1, low: 2 }
let merged = all.map((f, i) => ({ ...f, members: [i] }))
if (all.length > 1) {
  const grouping = await agent(
    `These review findings came from separate reviewers of one change. Group the ones that share a root cause, meaning one fix would resolve them all, even when worded or located differently. Every index appears in exactly one group; a finding with no duplicate is its own group. For each group pick the representative with the clearest failure path.\n\n${all.map(describe).join('\n')}`,
    { label: 'merge', phase: 'Merge', schema: GROUPS },
  )
  // Accept the grouping only if it is an exact partition of every index with a representative inside each group.
  const groups = grouping && grouping.groups ? grouping.groups : []
  const seen = groups.flatMap((g) => g.members)
  const exact = seen.length === all.length && new Set(seen).size === all.length && seen.every((i) => all[i]) &&
    groups.every((g) => g.members.includes(g.representative))
  if (exact) {
    merged = groups.map((g) => {
      const top = g.members.map((i) => all[i]).sort((a, b) => order[a.severity] - order[b.severity])[0]
      return { ...all[g.representative], severity: top.severity, rootCause: g.rootCause, members: g.members }
    })
  } else {
    log('Merge did not cover every finding exactly once; verifying each finding on its own.')
  }
}
if (all.length > merged.length) log(`${all.length} findings merged into ${merged.length} by root cause.`)
merged.sort((a, b) => order[a.severity] - order[b.severity])

// One agent runs every probe in turn, so the review never has two heavy runs going.
const probes = merged.flatMap((f, i) => f.members.filter((m) => all[m].probe).map((m) => ({ finding: i, text: all[m].probe })))
let probeResults = []
if (probes.length) {
  phase('Probe')
  const probed = await agent(
    `Reviewers of the change in the current directory asked for the runs below. Run them strictly one at a time, each to its end before the next starts, and never in parallel or in the background together. Edit nothing in this checkout: a probe that needs a code change runs in your own copy outside it. ${ownProcesses} Read each command's exit status; do not pipe output through tail or head without set -o pipefail. For each probe return its number, \`ran\` (false when it could not run or did not finish) and, in \`output\`, the exit status and the lines that answer it. Report what happened; do not judge the finding.\n\n${probes.map((p, i) => `${i + 1}. ${p.text}`).join('\n')}`,
    { label: 'probe', phase: 'Probe', schema: PROBES },
  )
  probeResults = probed ? probed.probes : []
}
const probesOf = (i) => probes.map((p, n) => ({ ...p, result: probeResults.find((r) => r.probe === n + 1 && r.ran) })).filter((p) => p.finding === i)
const probeText = (i) => probesOf(i).map((p) => `\n\nProbe: ${p.text}\n${p.result ? `Output: ${p.result.output}` : 'It did not run.'}`).join('')

phase('Verify')
const judged = await parallel(
  merged.map((f, i) => () =>
    agent(
      `${skill('confirm')}\n\nTry to refute this review finding about the change in the current directory (diff against ${base}). Read the code yourself. Set refuted=true unless you can trace the failure path in the code; also refute it if it is already handled or lies outside the change. When only a heavy run could settle it, do not guess: put the exact command in \`needsRun\`, and leave \`needsRun\` out otherwise. ${readOnly}${savedResults}\n\nFinding (${f.severity}) at ${f.file}:${f.line || '?'}: ${f.claim}\nClaimed failure: ${f.failure}${probeText(i)}`,
      { label: `verify:${i + 1}`, phase: 'Verify', schema: VERDICT },
      // Refuting a finding that still needs a run would drop it unchecked, so it counts as no verdict.
    ).then((v) => {
      if (!v) return null
      const unsettled = v.refuted && (v.needsRun || probesOf(i).some((p) => !p.result))
      return unsettled ? { ...f, verdict: null, needsRun: v.needsRun || null } : { ...f, verdict: v }
    }),
  ),
)
const decided = merged.map((f, i) => judged[i] || { ...f, verdict: null })
const confirmed = decided.filter((f) => f.verdict && !f.verdict.refuted)
const refuted = decided.filter((f) => f.verdict && f.verdict.refuted)
const unverified = decided.filter((f) => !f.verdict)
if (unverified.length) log(`${unverified.length} finding(s) got no refuter verdict. The verdict cannot be CLEAN.`)
const incomplete = failedLenses.length > 0 || unverified.length > 0
if (confirmed.length === 0) {
  return { verdict: incomplete ? 'FINDINGS' : 'CLEAN', failedLenses, confirmed, refuted, unverified, fix: null, confirmedFix: null }
}

phase('Fix')
const checkLines = checks.length ? checks.map((c) => `- ${c}`).join('\n') : '- (none given: run the tests for the files you change, one suite at a time)'
const fix = await agent(
  `${skill('fix')}\n\nFix these confirmed review findings in the current directory, with the smallest change each, and add or adjust a test for each where practical. For each finding, name its kind of bug, check the rest of the change for the same kind, and fix every instance you can prove. ${ownProcesses} For each finding you fixed, put an entry in \`fixed\` with its number, \`kind\`, \`checked\` (where else you looked for that kind and what you found) and \`newMechanism\`: true when the fix added or replaced a mechanism or changed another instance of the same kind, false when it only changed the lines the finding cited. Put any you could not fix in \`notFixed\` with the reason. Do not commit or push. Follow the build file's rules for where and how to run checks.\n\nFindings:\n${confirmed.map((f, i) => describe(f, i + 1)).join('\n')}\n\nThen run these checks, one at a time, and report each result with the last lines of its output, using the exact command text below. Read each command's exit status; do not pipe output through tail or head without set -o pipefail:\n${checkLines}`,
  { label: 'fix', phase: 'Fix', schema: FIXED },
)
// Every requested check needs a passing result; with none requested, at least one check must have run and passed.
const ran = fix ? fix.checks : []
const checksPass = ran.length > 0 && ran.every((c) => c.passed) &&
  checks.every((cmd) => ran.some((c) => c.command.trim() === cmd.trim() && c.passed))
const fixedNumbers = fix ? fix.fixed.map((f) => f.finding) : []
const allFixed = Boolean(fix) && confirmed.every((_, i) => fixedNumbers.includes(i + 1)) && fix.notFixed.length === 0
// A fix that added or replaced a mechanism, or changed other instances of the same kind, is itself unreviewed code.
// No answer counts as one that did.
const mechanismFixes = fix ? fix.fixed.filter((f) => f.newMechanism !== false).map((f) => f.finding) : []
if (!allFixed || !checksPass) return { verdict: 'FINDINGS', failedLenses, confirmed, refuted, unverified, fix, confirmedFix: null }
if (!mechanismFixes.length) {
  return { verdict: incomplete ? 'FINDINGS' : 'CLEAN', failedLenses, confirmed, refuted, unverified, fix, confirmedFix: null }
}

phase('Confirm')
const confirmedFix = await agent(
  `${skill('confirm')}\n\nA reviewer's findings on this change have just been fixed in the current directory, and the fix for finding(s) ${mechanismFixes.join(', ')} added or replaced a mechanism, or changed other instances of the same kind, rather than only changing the lines the finding cited. Read that fix itself (\`git diff HEAD\` and \`git diff ${base}...HEAD\`, plus every untracked file \`git status --short\` lists) and answer both questions. Set \`resolved\` true only when each finding below is genuinely resolved by the fix. In \`newDefects\`, list every new defect the fix brings, with its failure path; an empty list is a valid answer. ${readOnly} The requested checks were run after the fix and passed. A doubt that only a heavy run can settle goes in \`newDefects\` with the command that would settle it.\n\nFindings the fix claims to resolve:\n${confirmed.map((f, i) => describe(f, i + 1)).join('\n')}`,
  { label: 'confirm-fix', phase: 'Confirm', schema: CONFIRMED_FIX },
)
if (!confirmedFix) log('The confirm pass on the fix returned nothing. The verdict cannot be CLEAN.')
else if (confirmedFix.newDefects.length) log(`The confirm pass found ${confirmedFix.newDefects.length} new defect(s) in the fix.`)
const fixHolds = Boolean(confirmedFix) && confirmedFix.resolved && confirmedFix.newDefects.length === 0
return { verdict: !incomplete && fixHolds ? 'CLEAN' : 'FINDINGS', failedLenses, confirmed, refuted, unverified, fix, confirmedFix }
