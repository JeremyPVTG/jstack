// Runs skills/j-build/references/workflow.js against stub agents and checks the verdict in each scenario.
// The review stage must fail closed: CLEAN only when every lens ran on a non-empty change, every finding was refuted or fixed,
// every fix that added or replaced a mechanism passed a fresh confirm pass, and, after a fix, every requested check passed.
// Usage: node tests/j_build_workflow_sim.mjs (exit 1 on a mismatch).
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const file = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'skills/j-build/references/workflow.js')
const body = fs.readFileSync(file, 'utf8').replace(/^export const meta[\s\S]*?\n}\n/, '')

const run = (args, agent) => {
  const script = new Function('args', 'phase', 'parallel', 'agent', 'log', `return (async () => {${body}})()`)
  return script(args, () => {}, async (thunks) => Promise.all(thunks.map((t) => t())), agent, () => {})
}

const F = (claim, severity = 'medium') => ({ file: 'a.py', line: 1, severity, claim, failure: 'x' })
const stub = (s) => async (_prompt, { label }) => {
  if (label.startsWith('review:')) {
    const result = label in s ? s[label] : { findings: [] }
    return result && { changedFiles: s.changedFiles || ['a.py'], ...result }
  }
  if (label === 'merge') return s.merge
  if (label.startsWith('verify:')) return s.verify ? s.verify(label) : { refuted: true, reason: '' }
  if (label === 'probe') return s.probe
  if (label === 'fix') return s.fix
  if (label === 'confirm-fix') return s.confirmFix
}
const confirm = () => ({ refuted: false, reason: '' })
const pair = { 'review:tests': { findings: [F('a'), F('b')] }, merge: { groups: [{ members: [0], representative: 0, rootCause: 'r' }, { members: [1], representative: 1, rootCause: 's' }] } }
// A fix of finding 1: newMechanism false is a line-level fix, true adds or replaces a mechanism, absent is no answer.
const fixOne = (newMechanism, checks = [{ command: 'npm test', passed: true }]) =>
  ({ fixed: [newMechanism === undefined ? { finding: 1 } : { finding: 1, newMechanism }], notFixed: [], checks })
const oneConfirmed = { 'review:tests': { findings: [F('a')] }, verify: confirm }
const probed = { 'review:tests': { findings: [{ ...F('a'), probe: 'npm test -- a' }] } }
const mergedProbes = {
  'review:tests': { findings: [{ ...F('a'), probe: 'run-a' }, { ...F('b'), probe: 'run-b' }] },
  merge: { groups: [{ members: [0, 1], representative: 0, rootCause: 'r' }] },
}
const ranProbe = (ran) => ({ probes: [{ probe: 1, ran, output: 'exit 1' }] })
const passed = { resolved: true, newDefects: [] }

const cases = {
  'no findings': [{}, {}, 'CLEAN'],
  'a lens failed, no findings': [{}, { 'review:tests': null }, 'FINDINGS'],
  'no lens saw a change': [{}, { changedFiles: [] }, 'FINDINGS'],
  'one lens saw no change': [{}, { 'review:rules': { changedFiles: [], findings: [] } }, 'FINDINGS'],
  'small: one reviewer, no findings': [{ size: 'small' }, {}, 'CLEAN', ['review:all']],
  'small: the reviewer failed': [{ size: 'small' }, { 'review:all': null }, 'FINDINGS', ['review:all']],
  'standard: one reviewer per lens': [{}, {}, 'CLEAN', ['review:correctness', 'review:rules', 'review:tests']],
  'a refuter returned nothing': [{}, { 'review:correctness': { findings: [F('a')] }, verify: () => null }, 'FINDINGS'],
  'all findings refuted': [{}, { 'review:correctness': { findings: [F('a'), F('b')] }, merge: { groups: [{ members: [0, 1], representative: 0, rootCause: 'r' }] } }, 'CLEAN'],
  'merge dropped an index, each verified alone': [{}, { 'review:correctness': { findings: [F('a'), F('b')] }, merge: { groups: [{ members: [0], representative: 0, rootCause: 'r' }] }, verify: (l) => (l === 'verify:2' ? confirm() : { refuted: true, reason: '' }), fix: fixOne(false) }, 'CLEAN'],
  'probe ran, finding refuted': [{}, { ...probed, probe: ranProbe(true) }, 'CLEAN'],
  'probe did not run, finding refuted': [{}, { ...probed, probe: ranProbe(false) }, 'FINDINGS'],
  'the probe agent returned nothing': [{}, { ...probed, probe: null }, 'FINDINGS'],
  'probe did not run, finding confirmed from the code and fixed': [{}, { ...probed, probe: null, verify: confirm, fix: fixOne(false) }, 'CLEAN'],
  'the refuter asks for a run': [{}, { ...oneConfirmed, verify: () => ({ refuted: true, reason: '', needsRun: 'npm test' }) }, 'FINDINGS'],
  'one of two probes in a merged group ran': [{}, { ...mergedProbes, probe: { probes: [{ probe: 1, ran: true, output: 'exit 0' }, { probe: 2, ran: false, output: '' }] } }, 'FINDINGS'],
  'both probes in a merged group ran': [{}, { ...mergedProbes, probe: { probes: [{ probe: 1, ran: true, output: 'exit 0' }, { probe: 2, ran: true, output: 'exit 0' }] } }, 'CLEAN'],
  'confirmed and fixed, check passed': [{ checks: ['npm test'] }, { ...oneConfirmed, fix: fixOne(false) }, 'CLEAN'],
  'a requested check is missing': [{ checks: ['npm test', 'ruff check'] }, { ...oneConfirmed, fix: fixOne(false) }, 'FINDINGS'],
  'no checks ran after a fix': [{}, { ...oneConfirmed, fix: fixOne(false, []) }, 'FINDINGS'],
  'fixer fixed nothing': [{ checks: ['npm test'] }, { ...oneConfirmed, fix: { fixed: [], notFixed: [], checks: [{ command: 'npm test', passed: true }] } }, 'FINDINGS'],
  'fixer fixed one of two': [{}, { ...pair, verify: confirm, fix: { fixed: [{ finding: 1, newMechanism: false }], notFixed: [], checks: [{ command: 't', passed: true }] } }, 'FINDINGS'],
  'fix agent returned nothing': [{}, { ...oneConfirmed, fix: null }, 'FINDINGS'],
  'line-level fix: no confirm pass': [{}, { ...oneConfirmed, fix: fixOne(false) }, 'CLEAN', null, false],
  'new mechanism: confirm pass clean': [{}, { ...oneConfirmed, fix: fixOne(true), confirmFix: passed }, 'CLEAN', null, true],
  'new mechanism: confirm pass found a defect': [{}, { ...oneConfirmed, fix: fixOne(true), confirmFix: { resolved: true, newDefects: ['the new guard lets an empty path through'] } }, 'FINDINGS', null, true],
  'new mechanism: the finding is not resolved': [{}, { ...oneConfirmed, fix: fixOne(true), confirmFix: { resolved: false, newDefects: [] } }, 'FINDINGS', null, true],
  'new mechanism: the confirm agent returned nothing': [{}, { ...oneConfirmed, fix: fixOne(true), confirmFix: null }, 'FINDINGS', null, true],
  'no mechanism answer counts as a new mechanism': [{}, { ...oneConfirmed, fix: fixOne(undefined), confirmFix: passed }, 'CLEAN', null, true],
  'no mechanism answer, no confirm pass': [{}, { ...oneConfirmed, fix: fixOne(undefined), confirmFix: null }, 'FINDINGS', null, true],
  'a lens failed, a line-level fix passed its checks': [{}, { 'review:rules': null, ...oneConfirmed, fix: fixOne(false) }, 'FINDINGS'],
  'a lens failed, a mechanism fix was confirmed': [{}, { 'review:rules': null, ...oneConfirmed, fix: fixOne(true), confirmFix: passed }, 'FINDINGS', null, true],
}

let failures = 0
for (const [name, [args, scenario, want, wantReviewers, wantConfirmPass]] of Object.entries(cases)) {
  const reviewers = []
  let confirmPasses = 0
  const agent = stub(scenario)
  const result = await run(args, (prompt, opts) => {
    if (opts.label.startsWith('review:')) reviewers.push(opts.label)
    if (opts.label === 'confirm-fix') confirmPasses++
    return agent(prompt, opts)
  })
  const confirmOk = wantConfirmPass === undefined || confirmPasses > 0 === wantConfirmPass
  const ok = result.verdict === want && (!wantReviewers || String(reviewers) === String(wantReviewers)) && confirmOk
  if (!ok) failures++
  const confirmNote = wantConfirmPass === undefined ? '' : `, confirm passes ${confirmPasses} (want ${wantConfirmPass ? 'one' : 'none'})`
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}: ${result.verdict} (want ${want})${wantReviewers ? `, reviewers ${reviewers}` : ''}${confirmNote}`)
}

// The checklist's rules reach the correctness and tests reviewers as questions; the rules lens reads the checklist itself.
const prompts = {}
const capture = async (_prompt0, opts) => { prompts[opts.label] = _prompt0; return { changedFiles: ['a.py'], findings: [] } }
const question = 'Does every retried write carry a replay key?'
await run({ questions: [question, 'Does a forced-interleaving test cover each race?'] }, capture)
for (const [label, want] of [['review:correctness', true], ['review:tests', true], ['review:rules', false]]) {
  const ok = prompts[label].includes(`1. ${question}`) === want && prompts[label].includes('2. Does a forced-interleaving test') === want
  if (!ok) failures++
  console.log(`${ok ? 'ok  ' : 'FAIL'} checklist questions in ${label}: ${want ? 'present' : 'absent'}`)
}
await run({ size: 'small', questions: [question] }, capture)
const smallHasQuestions = prompts['review:all'].includes(`1. ${question}`)
if (!smallHasQuestions) failures++
console.log(`${smallHasQuestions ? 'ok  ' : 'FAIL'} checklist questions in review:all (small work)`)
for (const key of Object.keys(prompts)) delete prompts[key]
await run({}, capture)
const bare = !Object.values(prompts).some((p) => p.includes('Answer each of these questions'))
if (!bare) failures++
console.log(`${bare ? 'ok  ' : 'FAIL'} no checklist: no questions section`)

// Reviewers share a machine: one agent runs every probe, its output reaches the right refuter, and every agent that can start a
// process is told to stop only its own.
const expect = (name, ok) => {
  if (!ok) failures++
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}`)
}
const calls = []
const twoProbes = {
  'review:tests': { findings: [{ ...F('a'), probe: 'run-a' }, F('b'), { ...F('c'), probe: 'run-c' }] },
  merge: { groups: [0, 1, 2].map((i) => ({ members: [i], representative: i, rootCause: `r${i}` })) },
  probe: { probes: [{ probe: 1, ran: true, output: 'out-a' }, { probe: 2, ran: true, output: 'out-c' }] },
  verify: confirm,
  fix: { fixed: [1, 2, 3].map((finding) => ({ finding, newMechanism: true })), notFixed: [], checks: [{ command: 't', passed: true }] },
  confirmFix: passed,
}
const twoProbesAgent = stub(twoProbes)
await run({ results: '/tmp/checks.log' }, (prompt, opts) => {
  calls.push({ label: opts.label, prompt, schema: opts.schema })
  return twoProbesAgent(prompt, opts)
})
const promptOf = (label) => calls.find((c) => c.label === label).prompt
expect('one probe agent runs both probes', calls.filter((c) => c.label === 'probe').length === 1 && ['1. run-a', '2. run-c'].every((t) => promptOf('probe').includes(t)))
expect('each probe output reaches only its own refuter', promptOf('verify:1').includes('out-a') && !promptOf('verify:1').includes('out-c') && !promptOf('verify:2').includes('Probe:') && promptOf('verify:3').includes('out-c'))
expect('every agent but merge is told to stop only its own processes', calls.every((c) => c.label === 'merge' || c.prompt.includes('Stop only processes you started')))
const reviewing = calls.filter((c) => /^(review|verify|confirm-fix)/.test(c.label))
expect('reviewers, refuters and the confirm pass start no heavy run', reviewing.length === 7 && reviewing.every((c) => c.prompt.includes('Start no heavy run')))
expect('reviewers can return a probe', calls.filter((c) => c.label.startsWith('review:')).every((c) => c.prompt.includes('put the probe in `probe`') && c.schema.properties.findings.items.properties.probe))
expect('a refuter can ask for a run', reviewing.filter((c) => c.label.startsWith('verify:')).every((c) => c.prompt.includes('`needsRun`') && c.schema.properties.needsRun))
expect('probes run one at a time', promptOf('probe').includes('strictly one at a time'))
const fixEntry = calls.find((c) => c.label === 'fix').schema.properties.fixed.items
expect('each fix must record its kind and what was checked', ['kind', 'checked'].every((k) => fixEntry.required.includes(k)))
expect('changing another instance of the kind counts as a new mechanism', promptOf('fix').includes('or changed another instance of the same kind'))
expect('reviewers get the saved check output', calls.filter((c) => c.label.startsWith('review:')).every((c) => c.prompt.includes('/tmp/checks.log')))
expect('the fixer checks the rest of the change for the same kind', promptOf('fix').includes('check the rest of the change for the same kind'))
process.exit(failures ? 1 : 0)
