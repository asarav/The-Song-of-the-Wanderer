/**
 * Narrative gate (M6).
 *
 * Characters, itineraries and arcs are authored data, so their references and their
 * endings are checked before anyone walks into a scene. `checkNarrative` takes the built
 * index and returns readable problems; the CLI form loads the real packs.
 *
 * Usage: `pnpm narrative:check [--json]`
 */

import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import type { ContentIndex } from '../src/engine/content'
import { itineraryProblems, validateArcs, validateCharacters } from '../src/engine/narrative'
import { loadContent } from './simulate'

export interface NarrativeReport {
  ok: boolean
  problems: string[]
}

export function checkNarrative(index: ContentIndex): NarrativeReport {
  const problems: string[] = []
  problems.push(...validateCharacters(index))
  problems.push(...validateArcs(index))
  for (const character of index.characters.values()) {
    problems.push(...itineraryProblems(character, index))
  }
  return { ok: problems.length === 0, problems }
}

async function main(): Promise<void> {
  const json = process.argv.includes('--json')
  const index = await loadContent()
  const report = checkNarrative(index)

  if (json) {
    process.stdout.write(`${JSON.stringify(report, null, 2)}\n`)
  } else {
    for (const problem of report.problems) process.stdout.write(`narrative:check ${problem}\n`)
    process.stdout.write(
      `narrative:check - ${report.problems.length} problems, ${report.ok ? 'ok' : 'failed'}\n`,
    )
  }
  if (!report.ok) process.exitCode = 1
}

const invokedPath = process.argv[1] ? resolve(process.argv[1]) : ''
if (invokedPath === fileURLToPath(import.meta.url)) {
  void main()
}
