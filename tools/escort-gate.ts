/**
 * The escort gate.
 *
 * One command for the escort work, because the full gate takes five minutes and none of
 * hire, delivery, deadline or loss needs the whole world to prove it. It runs:
 *
 *   - the three repeatable land escorts (Nebet, Teshub-milku, Tiwata) against the real pack;
 *   - the earlier Cyprus escort (Sibtu), which shares the record rules;
 *   - the engine's contract record rules: signing, paying once, the repeatable reopen, the
 *     forfeit and the traveller set missing (ADR-0103);
 *   - the content checks an escort change can break: content lint, model check, prose lint
 *     and the price allowlist.
 *
 * It is not the handoff gate. The full audits, the UI measurement, the art and collapse
 * audits and the long simulation only run in `pnpm check`, and the command says so itself.
 *
 * Usage: `pnpm escort:gate [--json]`
 */

import { spawn } from 'node:child_process'

const JSON_OUT = process.argv.includes('--json')

interface Step {
  name: string
  command: string
  /** What this step would catch, in the words the failure prints. */
  catches: string
}

const STEPS: Step[] = [
  {
    name: 'escort tests',
    command:
      'pnpm exec vitest run src/content/slice-escort-land.test.ts ' +
      'src/content/slice-escort.test.ts src/engine/contracts.test.ts --reporter=dot',
    catches: 'an escort that will not sign, pay, reopen, fail or find its traveller',
  },
  {
    name: 'content:lint',
    command: 'pnpm -s content:lint',
    catches: 'a broken contract, dialogue, event or item reference behind an escort',
  },
  {
    name: 'model:check',
    command: 'pnpm -s model:check',
    catches: 'a choice id, callback, promise or terminal flag the offer and turn-in disagree on',
  },
  {
    name: 'prose:lint',
    command: 'pnpm -s prose:lint',
    catches: 'an escort line over its voice ceiling, in the wrong POV, or older than its anchor',
  },
  {
    name: 'price:check',
    command: 'pnpm -s price:check',
    catches: 'a wage or forfeit named in prose that no money effect pays',
  },
]

const NOT_COVERED = [
  'the full audits (stranded, collapse, economy, honor, timeline, crime, wild, power, explore)',
  'the UI measurement and the accessibility sweep',
  'the art ledger and plate ownership',
  'the long simulation, the golden saves and the persona runs',
  'locale extraction and the choice-coverage baselines',
]

interface Result {
  step: Step
  ok: boolean
  seconds: number
  output: string
}

/** Vitest writes its own colour codes over FORCE_COLOR, so parsing strips them. */
function plain(output: string): string {
  // eslint-disable-next-line no-control-regex
  return output.replace(/\u001b\[[0-9;]*m/g, '')
}

function run(step: Step): Promise<Result> {
  return new Promise((resolve) => {
    const started = Date.now()
    const child = spawn(step.command, {
      shell: true,
      env: { ...process.env, FORCE_COLOR: '0' },
    })
    let output = ''
    child.stdout?.on('data', (chunk: Buffer) => (output += chunk.toString()))
    child.stderr?.on('data', (chunk: Buffer) => (output += chunk.toString()))
    child.on('close', (code) => {
      resolve({
        step,
        ok: code === 0,
        seconds: (Date.now() - started) / 1000,
        output,
      })
    })
    child.on('error', (error) => {
      resolve({
        step,
        ok: false,
        seconds: (Date.now() - started) / 1000,
        output: `${output}\n${String(error)}`,
      })
    })
  })
}

function testCount(output: string): number | null {
  const match = plain(output).match(/Tests\s+(\d+) passed/)
  return match ? Number(match[1]) : null
}

function tail(output: string, lines = 40): string {
  const kept = plain(output).trimEnd().split('\n')
  return kept.slice(Math.max(0, kept.length - lines)).join('\n')
}

async function main(): Promise<void> {
  const started = Date.now()
  if (!JSON_OUT) {
    process.stdout.write('escort:gate - the escort work, end to end\n')
    process.stdout.write(
      '  covers: the three repeatable land escorts (Nebet, Teshub-milku, Tiwata), the Cyprus\n' +
        '  escort (Sibtu), the engine contract record rules, and the content checks an escort\n' +
        '  change can break: content lint, model check, prose lint, price check.\n',
    )
    process.stdout.write('  not covered by this gate:\n')
    for (const line of NOT_COVERED) process.stdout.write(`    - ${line}\n`)
    process.stdout.write('  This is not the handoff gate. Run `pnpm check` before a handoff.\n\n')
  }

  // The content checks are read-only and independent of the tests, so they run together;
  // the slowest of them, content:lint, sets the wall time.
  const results = await Promise.all(STEPS.map(run))
  const seconds = (Date.now() - started) / 1000
  const failed = results.filter((result) => !result.ok)
  const tests = results.find((result) => result.step.name === 'escort tests')

  if (JSON_OUT) {
    process.stdout.write(
      `${JSON.stringify(
        {
          ok: failed.length === 0,
          seconds: Number(seconds.toFixed(1)),
          tests: tests ? testCount(tests.output) : null,
          steps: results.map((result) => ({
            name: result.step.name,
            ok: result.ok,
            seconds: Number(result.seconds.toFixed(1)),
          })),
          notCovered: NOT_COVERED,
        },
        null,
        2,
      )}\n`,
    )
  } else {
    for (const result of results) {
      const label = result.ok ? 'ok  ' : 'FAIL'
      const count = result.step.name === 'escort tests' ? testCount(result.output) : null
      const detail = count === null ? '' : ` (${count} cases)`
      process.stdout.write(
        `  ${label} ${result.step.name}${detail} ${result.seconds.toFixed(1)}s\n`,
      )
    }
    process.stdout.write('\n')
    for (const result of failed) {
      process.stdout.write(`--- ${result.step.name} ---\n${tail(result.output)}\n\n`)
    }
  }

  if (failed.length > 0) {
    const names = failed.map((result) => result.step.name).join(', ')
    process.stderr.write(
      `escort:gate - FAILED at ${names} after ${seconds.toFixed(1)}s. ${failed[0]?.step.catches}.\n`,
    )
    process.exitCode = 1
    return
  }

  process.stdout.write(
    `escort:gate - ${results.length}/${results.length} passed in ${seconds.toFixed(1)}s. ` +
      'Not a handoff gate: run `pnpm check` before a handoff.\n',
  )
}

void main()
