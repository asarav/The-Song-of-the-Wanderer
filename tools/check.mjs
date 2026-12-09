/**
 * Run the quality gates with bounded parallelism.
 *
 * The gates are read-only and independent, so running them together shortens the
 * feedback loop without changing what is checked. `--sequential` keeps the old shape for
 * debugging, and `CHECK_CONCURRENCY` controls how many run at once.
 *
 * Usage:
 *   pnpm check
 *   pnpm check -- --sequential
 *   pnpm check -- --json
 */

import { spawn } from 'node:child_process'
import { availableParallelism } from 'node:os'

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

const TASKS_FAST = ['typecheck', 'lint', 'content:lint', 'continuity', 'locale:check']
// The inner loop: the fast gates plus the suite without coverage. Coverage and the UI
// measurement stay in the full gate, so this answers "did I break anything?" in about a
// third of the handoff time.
const TASKS_DEV = [...TASKS_FAST, 'test']

const args = process.argv.slice(2)
const json = args.includes('--json')
const sequential = args.includes('--sequential')
const tierIndex = args.indexOf('--tier')
const tier = tierIndex >= 0 ? args[tierIndex + 1] : 'full'
if (tier !== 'fast' && tier !== 'dev' && tier !== 'full') {
  process.stderr.write('check - --tier must be fast, dev or full\n')
  process.exit(2)
}
const selected = tier === 'fast' ? TASKS_FAST : tier === 'dev' ? TASKS_DEV : TASKS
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
const started = Date.now()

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
  if (task === 'test:coverage') return `${pnpm} run test:coverage -- --maxWorkers=${testWorkers}`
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

const results = new Array(selected.length)
let next = 0
let failed = false

async function worker() {
  for (;;) {
    const index = next
    next += 1
    if (index >= selected.length) return

    const result = await runTask(selected[index])
    results[index] = result
    if (result.ok) {
      if (!json) process.stdout.write(`  ok  ${result.task} (${result.seconds.toFixed(1)}s)\n`)
    } else {
      failed = true
      if (!json) process.stdout.write(`  FAIL ${result.task} (${result.seconds.toFixed(1)}s)\n`)
    }
  }
}

if (!json) {
  process.stdout.write(
    `check - ${tier} tier, ${selected.length} gates, concurrency ${concurrency}${
      sequential ? ' (sequential)' : `, test workers ${testWorkers}`
    }\n`,
  )
}

await Promise.all(Array.from({ length: concurrency }, () => worker()))

const elapsed = (Date.now() - started) / 1000
const failures = results.filter((result) => !result.ok)

if (json) {
  process.stdout.write(
    `${JSON.stringify(
      {
        ok: failures.length === 0,
        concurrency,
        seconds: Number(elapsed.toFixed(3)),
        tasks: results.map((result) => ({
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
    `check - ${results.length - failures.length}/${results.length} gates passed in ${elapsed.toFixed(
      1,
    )}s\n`,
  )
}

if (failed) process.exitCode = 1
