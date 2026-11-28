/**
 * Timeline gate.
 *
 * Phases must tile their region without a gap or an overlap, a season table must cover the
 * year exactly once, and an observance or an astronomical event must be visible somewhere.
 * `checkTimeline` takes a plain snapshot so the broken-fixture test can pass a minimal
 * object; the CLI form loads the real packs.
 *
 * Usage: `pnpm timeline:validate [--json]`
 */

import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import { validateTimeline, type TimelineSource } from '../src/engine/time'
import { loadContent } from './simulate'

export interface TimelineReport {
  ok: boolean
  problems: string[]
}

export function checkTimeline(source: TimelineSource): TimelineReport {
  const problems = validateTimeline(source)
  return { ok: problems.length === 0, problems }
}

async function main(): Promise<void> {
  const json = process.argv.includes('--json')
  const index = await loadContent()
  const report = checkTimeline(index)

  if (json) {
    process.stdout.write(`${JSON.stringify(report, null, 2)}\n`)
  } else {
    for (const problem of report.problems) process.stdout.write(`timeline:validate ${problem}\n`)
    process.stdout.write(
      `timeline:validate - ${report.problems.length} problems, ${report.ok ? 'ok' : 'failed'}\n`,
    )
  }
  if (!report.ok) process.exitCode = 1
}

const invokedPath = process.argv[1] ? resolve(process.argv[1]) : ''
if (invokedPath === fileURLToPath(import.meta.url)) {
  void main()
}
