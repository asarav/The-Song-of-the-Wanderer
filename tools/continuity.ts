/**
 * Continuity v2 against the current content and, optionally, a save.
 *
 * Usage: `pnpm continuity [save.json] [--json]`
 */

import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'

import { checkContinuity } from '../src/engine/qa'
import { deserialize } from '../src/engine/save'
import { createInitialState } from '../src/engine/state'
import { loadContent } from './simulate'

async function main(): Promise<void> {
  const json = process.argv.includes('--json')
  const file = process.argv.slice(2).find((arg) => !arg.startsWith('--'))
  const index = await loadContent()

  let state = createInitialState({ seed: 'continuity', location: 'dest.ugarit' })
  if (file) {
    const raw = JSON.parse(await readFile(resolve(file), 'utf8')) as unknown
    const loaded = deserialize(raw)
    if (!loaded.ok) {
      process.stderr.write(`continuity - ${loaded.error.code}: ${loaded.error.message}\n`)
      process.exitCode = 1
      return
    }
    state = loaded.state
  }

  const findings = checkContinuity(state, index)
  if (json) {
    process.stdout.write(`${JSON.stringify({ ok: findings.length === 0, findings }, null, 2)}\n`)
  } else {
    for (const finding of findings) {
      process.stdout.write(
        `continuity ${finding.severity} [${finding.code}] ${finding.entity} day ${finding.day}: ${finding.message}\n`,
      )
    }
    process.stdout.write(
      `continuity - ${findings.filter((entry) => entry.severity === 'error').length} errors, ${findings.filter((entry) => entry.severity === 'warning').length} warnings\n`,
    )
  }
  if (findings.some((entry) => entry.severity === 'error')) process.exitCode = 1
}

void main()
