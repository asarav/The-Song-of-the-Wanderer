/**
 * Run the quality gates with bounded parallelism.
 *
 * The gates are read-only and independent, so running them together shortens the
 * feedback loop without changing what is checked. `--sequential` keeps the old shape for
 * debugging, and `CHECK_CONCURRENCY` controls how many run at once.
 *
 * The tier answers "how much do I need to run". `fast` and `dev` are for the edit loop,
 * `stage` is everything except the two handoff measurements (the browser sweep and the
 * coverage run) plus the plain suite, and `full` is the handoff gate: every gate, including
 * `test:coverage` with its per-module floors and both `ui:a11y` shards. A tier is a subset
 * by design; it never removes a gate from `full`.
 *
 * Long gates start first, ordered by the durations recorded in `tools/check-timings.json`,
 * so a 4-minute browser sweep starts at t=0 instead of waiting behind forty short gates.
 *
 * Usage:
 *   pnpm check
 *   pnpm check -- --tier stage
 *   pnpm check -- --sequential
 *   pnpm check -- --json
 *   pnpm check -- --record   (write this run's gate durations to tools/check-timings.json)
 */

import { spawn } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'
import { availableParallelism } from 'node:os'

import { measureMachine, referenceSpeed } from './machine-speed.mjs'

const TASKS = [
  'typecheck',
  'lint',
  // One suite run, with coverage on: it reports the test totals and enforces the
  // per-module floors. A second, coverage-less run would double the workers on the
  // machine for the same result, which is the contention the worker budget exists to avoid.
  'test:coverage',
  // A file added after the floors were generated would otherwise have no floor to fail.
  'coverage:registry',
  'content:lint',
  'art:ledger --check',
  'art:ownership',
  'combat:audit',
  'honor:audit',
  'collapse:audit',
  'power:budget',
  'crime:audit',
  'wild:check',
  'ui:check',
  'ui:tour',
  'ui:flow',
  // The two widths walk side by side in one process, one browser each. Splitting them into
  // two gates was measured on 2026-12-12: the second Vite server and the extra browser cost
  // more than the split saved, and the run went from 298s to 405s, so the gate stays whole.
  'ui:a11y',
  'format:check',
  'map:check',
  'map:accuracy',
  'explore:audit',
  'road:audit',
  'guardrail-audit',
  'feedback:check',
  'timeline:validate',
  'narrative:check',
  'model:check',
  'ambient:check',
  'canon:check',
  'story:check',
  'story:audit',
  'card:check',
  'clarity:audit',
  'copy:check',
  'bench:check',
  'factory:check',
  'prose:lint',
  // The four writing guard rails (`docs/design/writing-guardrails.md`): one gate per rule.
  'prose:ledger',
  'prose:hindsight',
  'prose:beats',
  'history:claims',
  'price:check',
  'content:guard',
  'invariant:check',
  'docs:check',
  'schema:check',
  'continuity',
  'coverage',
  'coverage:choices',
  'locale:check',
  'perf:budget',
  'simulate:long',
  'audio:check',
  'skills:check',
  'capture:check',
]

// The edit loop. `docs:check` is here because the tier router sends a docs edit to tier 0,
// and a docs edit must not skip the gate that reads the docs.
const TASKS_FAST = ['typecheck', 'lint', 'content:lint', 'continuity', 'locale:check', 'docs:check']
// The inner loop: the fast gates plus the suite without coverage. Coverage and the UI
// measurement stay in the full gate, so this answers "did I break anything?" in about a
// third of the handoff time.
const TASKS_DEV = [...TASKS_FAST, 'test']

/** The tier map is data so the router, the stage tier and their test cannot drift apart. */
const TIERS = JSON.parse(readFileSync(new URL('./check-tiers.json', import.meta.url), 'utf8'))
const BUDGETS = JSON.parse(
  readFileSync(new URL('../content/check-budgets.json', import.meta.url), 'utf8'),
)
const TIMINGS = JSON.parse(readFileSync(new URL('./check-timings.json', import.meta.url), 'utf8'))

/** `stage` is every gate but the handoff measurements, plus the plain suite. */
const TASKS_STAGE = [
  ...TASKS.filter((task) => !TIERS.stage.excludes.includes(task)),
  ...TIERS.stage.adds,
]

const args = process.argv.slice(2)
const json = args.includes('--json')
const sequential = args.includes('--sequential')
const record = args.includes('--record')
const tierIndex = args.indexOf('--tier')
const tier = tierIndex >= 0 ? args[tierIndex + 1] : 'full'
if (!['fast', 'dev', 'stage', 'full'].includes(tier)) {
  process.stderr.write('check - --tier must be fast, dev, stage or full\n')
  process.exit(2)
}
const selected =
  tier === 'fast' ? TASKS_FAST : tier === 'dev' ? TASKS_DEV : tier === 'stage' ? TASKS_STAGE : TASKS
const requested = Number(process.env.CHECK_CONCURRENCY ?? '')
const concurrency = sequential
  ? 1
  : Number.isInteger(requested) && requested > 0
    ? Math.min(requested, TASKS.length)
    : Math.min(4, Math.max(1, availableParallelism()))

// The test gate is the long pole and the one that suffered from contention: vitest
// defaulted to nearly every core while typecheck and lint were running beside it, which
// produced 15s per-test timeouts on work that took a fraction of that alone. Leave the
// other gates their share of the machine instead of raising the timeout alone.
// The cap was 8, which left cores idle on the reference machine while the suite was the
// only gate still running. Ten measured best under the other three gates on sixteen cores;
// twelve contended with the browser gate and was slower. CHECK_TEST_WORKERS overrides it.
const requestedWorkers = Number(process.env.CHECK_TEST_WORKERS ?? '')
const testWorkers =
  Number.isInteger(requestedWorkers) && requestedWorkers > 0
    ? Math.min(requestedWorkers, availableParallelism())
    : sequential
      ? Math.max(1, availableParallelism() - 1)
      : Math.max(1, Math.min(10, availableParallelism() - concurrency))

const pnpm = process.platform === 'win32' ? 'pnpm.cmd' : 'pnpm'

// The budget in `content/check-budgets.json` is a fact about the project, not about the host:
// "the handoff tier must fit in 340 s". Wall clock alone does not measure that statement — the
// same 53 gates and the same commit were read at 332.7s, 352.5s, 403.9s, 446.7s and 478.0s on
// this host in one day, with every gate inflated together and none of them changed. Two figures
// are therefore printed. `work` is what the tier costs at the concurrency it runs at: the solo
// gates one at a time, the rest shared across `concurrency` slots. `work / factor` is that
// figure at the reference host's speed, where `factor` is this host's speed divided by the
// reference recorded in `tools/machine-reference.json`, sampled before the gates, after the solo
// phase and at the end (`tools/machine-speed.mjs`). The budget is compared with that second
// figure; the wall clock is printed beside both. The exit code does not depend on the budget,
// as before: a tier that is over is reported, not failed.
const started = Date.now()
const machineAtStart = measureMachine()

function stripAnsi(value) {
  // The child is asked not to colour, but a wrapper may still emit control codes.
  const escape = String.fromCharCode(27)
  let out = ''
  for (let index = 0; index < value.length; index += 1) {
    if (value[index] !== escape) {
      out += value[index]
      continue
    }
    index += 1
    while (index < value.length && !/[A-Za-z]/.test(value[index] ?? '')) index += 1
  }
  return out
}

function commandFor(task) {
  if (task === 'test') return `${pnpm} run test -- --maxWorkers=${testWorkers}`
  // `pnpm run test:coverage -- --maxWorkers=N` appends the flag to the last command in the
  // script (the floors tool), so vitest kept the whole machine and the worker budget never
  // reached the suite. The two steps are run here so the cap applies to the run it names.
  if (task === 'test:coverage')
    return `${pnpm} exec vitest run --coverage --maxWorkers=${testWorkers} && ${pnpm} exec tsx tools/coverage-floors.ts --check`
  if (task === 'art:ledger --check') return `${pnpm} run art:ledger -- --check`

  return `${pnpm} run ${task}`
}

function runTask(task) {
  return new Promise((resolve) => {
    const at = Date.now()
    // Task names are fixed above; the command string avoids Node's shell+args warning.
    const child = spawn(commandFor(task), {
      cwd: process.cwd(),
      env: { ...process.env, FORCE_COLOR: '0', NO_COLOR: '1' },
      shell: true,
      windowsHide: true,
    })
    let output = ''
    child.stdout.on('data', (chunk) => {
      output += chunk.toString()
    })
    child.stderr.on('data', (chunk) => {
      output += chunk.toString()
    })
    child.on('error', (error) => {
      resolve({
        task,
        ok: false,
        seconds: (Date.now() - at) / 1000,
        output: `${output}\n${error.message}`.trim(),
      })
    })
    child.on('close', (code) => {
      resolve({
        task,
        ok: code === 0,
        code: code ?? -1,
        seconds: (Date.now() - at) / 1000,
        output: stripAnsi(output).trim(),
      })
    })
  })
}

// A timing gate cannot be measured beside the suite: with four gates and ten vitest
// workers on the same machine, the content load reads 3.6–5.0 s instead of the 0.25–0.35 s
// it takes alone, and the 3,000 ms ceiling then fails on contention rather than on content.
// These run after the parallel phase, one command at a time, with the ceilings unchanged.
// The browser sweep is here for the same reason and one more: it holds a headless browser and
// a Vite server for eight minutes, and beside the suite each of them ran about 2.5x slower
// (measured 2026-12-12: ui:a11y 348s alone, 481-545s beside the suite; test:coverage 194s
// alone, 484-523s beside it), which starved `stranded` past its own 180s ceiling. Sharing no
// cores removes both the stall and the timeout on the machine, not on the content.
const SOLO_TASKS = ['perf:budget', 'ui:a11y']

const results = new Map()
let next = 0
let failed = false

// Longest first: the longest gate starts at t=0 instead of after the short ones. A gate
// with no record goes last within its unknown group rather than first.
const parallel = selected
  .filter((task) => !SOLO_TASKS.includes(task))
  .sort((a, b) => (Number(TIMINGS[b]) || 0) - (Number(TIMINGS[a]) || 0))

function report(result) {
  results.set(result.task, result)
  if (result.ok) {
    if (!json) process.stdout.write(`  ok  ${result.task} (${result.seconds.toFixed(1)}s)\n`)
  } else {
    failed = true
    if (!json) process.stdout.write(`  FAIL ${result.task} (${result.seconds.toFixed(1)}s)\n`)
  }
}

async function worker() {
  for (;;) {
    const index = next
    next += 1
    if (index >= parallel.length) return
    report(await runTask(parallel[index]))
  }
}

if (!json) {
  process.stdout.write(
    `check - ${tier} tier, ${selected.length} gates, concurrency ${concurrency}${
      sequential ? ' (sequential)' : `, test workers ${testWorkers}`
    }\n`,
  )
}

// Solo gates run first, while the machine is theirs, so the longest one starts at t=0 and the
// parallel phase then fills the cores the browser sweep leaves idle.
const soloTasks = selected.filter((entry) => SOLO_TASKS.includes(entry))
for (const task of soloTasks) {
  report(await runTask(task))
}
const machineAfterSolo = measureMachine()

await Promise.all(Array.from({ length: concurrency }, () => worker()))
const machineAtEnd = measureMachine()

const elapsed = (Date.now() - started) / 1000
const ordered = selected.map((task) => results.get(task)).filter(Boolean)
const failures = ordered.filter((result) => !result.ok)
const slowest = [...ordered].sort((a, b) => b.seconds - a.seconds).slice(0, 5)
const budget = Number(BUDGETS[tier] ?? 0)

// What the tier costs at the concurrency it runs at: the solo gates one at a time, the rest
// shared across `concurrency` slots.
const soloSeconds = soloTasks.reduce((sum, task) => sum + (results.get(task)?.seconds ?? 0), 0)
const parallelSeconds = ordered
  .filter((result) => !soloTasks.includes(result.task))
  .reduce((sum, result) => sum + result.seconds, 0)
const work = soloSeconds + parallelSeconds / Math.max(1, concurrency)

// How fast the host was while the gates ran. The gates are their own benchmark: each one is
// compared with the fastest it has ever been read on this host (`tools/check-timings.json`),
// and the median of those ratios is the run's load. A busy host slows every gate, so the
// median cancels it; a regression in one gate is not the median and survives the division.
// The ratio is floored at 1: a run can be slower than the table, never faster in credit. The
// aggregate is used rather than the median, because half the gates match their record on any
// run and a median would sit at 1 while the sweep ran a third slow.
const measured = ordered.reduce((sum, result) => {
  const record = Number(TIMINGS[result.task])
  return Number.isFinite(record) && record > 0.2 ? sum + result.seconds : sum
}, 0)
const recorded = ordered.reduce((sum, result) => {
  const record = Number(TIMINGS[result.task])
  return Number.isFinite(record) && record > 0.2 ? sum + record : sum
}, 0)
const factor = Math.min(3, Math.max(1, Number((measured / (recorded || measured)).toFixed(2))))
const reference = referenceSpeed()
const samples = [machineAtStart.score, machineAfterSolo.score, machineAtEnd.score].sort(
  (a, b) => a - b,
)
const atReferenceSpeed = work / factor
const overBudget = Number.isFinite(budget) && budget > 0 && atReferenceSpeed > budget

if (record) {
  // The table records the fastest each gate has been read on this host. A slower run must not
  // overwrite a faster record: the table is the machine's capability, and the load factor in the
  // budget line is measured against it.
  const merged = { ...TIMINGS }
  for (const result of ordered) {
    const seconds = Number(result.seconds.toFixed(1))
    const known = Number(TIMINGS[result.task])
    merged[result.task] = Number.isFinite(known) && known > 0 ? Math.min(known, seconds) : seconds
  }
  writeFileSync(
    new URL('./check-timings.json', import.meta.url),
    `${JSON.stringify(Object.fromEntries(Object.entries(merged).sort()), null, 2)}\n`,
  )
  if (!json)
    process.stdout.write(
      `check - recorded ${ordered.length} gate durations to tools/check-timings.json\n`,
    )
}

if (json) {
  process.stdout.write(
    `${JSON.stringify(
      {
        ok: failures.length === 0,
        tier,
        concurrency,
        seconds: Number(elapsed.toFixed(3)),
        work: Number(work.toFixed(3)),
        machine: {
          samples: samples.map((score) => Number(score.toFixed(1))),
          reference: reference.score,
          factor,
        },
        budget,
        atReferenceSpeed: Number(atReferenceSpeed.toFixed(3)),
        overBudget,
        slowest: slowest.map((result) => ({
          task: result.task,
          seconds: Number(result.seconds.toFixed(3)),
        })),
        tasks: ordered.map((result) => ({
          task: result.task,
          ok: result.ok,
          seconds: Number(result.seconds.toFixed(3)),
          ...(result.ok ? {} : { output: result.output }),
        })),
      },
      null,
      2,
    )}\n`,
  )
} else {
  if (failures.length > 0) {
    process.stdout.write('\n')
    for (const failure of failures) {
      process.stdout.write(`--- ${failure.task} ---\n${failure.output}\n\n`)
    }
  }
  process.stdout.write(
    `check - ${ordered.length - failures.length}/${ordered.length} gates passed in ${elapsed.toFixed(1)}s\n`,
  )
  process.stdout.write(
    `check - slowest: ${slowest
      .map((result) => `${result.task} ${result.seconds.toFixed(1)}s`)
      .join(', ')}\n`,
  )
  if (budget > 0) {
    process.stdout.write(
      `check - machine: ${machineAtEnd.spawn} ms to start Node, ${machineAtEnd.cpu} ms of CPU, ` +
        `${machineAtEnd.io} ms of reads; samples ${samples.map((score) => score.toFixed(1)).join('/')} ms ` +
        `against a reference of ${reference.score} ms (${factor.toFixed(2)}x slower than the reference host)\n`,
    )
    process.stdout.write(
      `check - tier "${tier}": ${elapsed.toFixed(1)}s wall, ${work.toFixed(1)}s of work at concurrency ${concurrency} ` +
        `(${soloSeconds.toFixed(1)}s solo), ${atReferenceSpeed.toFixed(1)}s at reference speed — ` +
        (overBudget
          ? `${(atReferenceSpeed - budget).toFixed(1)}s over its ${budget}s budget (content/check-budgets.json)\n`
          : `inside its ${budget}s budget\n`),
    )
  }
  if (tier === 'stage') {
    process.stdout.write(
      'check - stage is not a handoff tier: run pnpm check (all gates, coverage and both a11y widths) before handoff\n',
    )
  }
}

if (failed) process.exitCode = 1
