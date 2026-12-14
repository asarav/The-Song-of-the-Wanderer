/**
 * Golden save corpus for the current content.
 *
 * Every checked-in scenario is replayed, its final state serialized, loaded again and
 * compared byte-for-byte. The resulting envelopes are written to `dist/golden` so a
 * nightly job can keep them as an artifact. This is a current-corpus check, not a claim
 * that saves from earlier milestones exist; the migration matrix is covered by the
 * checked-in `src/engine/save/migration-v*.test.ts` suite.
 *
 * Usage: `pnpm golden:saves [--json]`
 */

import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { isDeepStrictEqual } from 'node:util'

import { deserialize, serialize } from '../src/engine/save'
import { SCENARIO_ROOT, loadContent } from './simulate'
import { runScenario } from '../src/engine/testing/scenario'

const OUT = join(process.cwd(), 'dist', 'golden')

async function main(): Promise<void> {
  const json = process.argv.includes('--json')
  const index = await loadContent()
  const files = (await readdir(SCENARIO_ROOT)).filter((file) => file.endsWith('.json')).sort()
  const problems: string[] = []
  const rows: { id: string; file: string; ok: boolean; bytes: number }[] = []

  await mkdir(OUT, { recursive: true })
  for (const file of files) {
    const scenario = JSON.parse(await readFile(join(SCENARIO_ROOT, file), 'utf8')) as Parameters<
      typeof runScenario
    >[0]
    const result = runScenario(scenario, index)
    if (!result.ok) {
      problems.push(
        `${file}: scenario failed (${result.failures.map((entry) => entry.path).join(', ')})`,
      )
    }
    const envelope = serialize(result.finalState, { savedAt: '1970-01-01T00:00:00.000Z' })
    const text = `${JSON.stringify(envelope, null, 2)}\n`
    const loaded = deserialize(JSON.parse(text) as unknown)
    if (!loaded.ok) {
      problems.push(`${file}: save did not load (${loaded.error.message})`)
    } else if (
      !isDeepStrictEqual(
        JSON.parse(JSON.stringify(loaded.state)),
        JSON.parse(JSON.stringify(result.finalState)),
      )
    ) {
      problems.push(`${file}: save changed the final state`)
    }
    await writeFile(join(OUT, `${scenario.id.replaceAll('.', '-')}.json`), text)
    rows.push({ id: scenario.id, file, ok: loaded.ok, bytes: Buffer.byteLength(text) })
  }

  if (json) {
    process.stdout.write(
      `${JSON.stringify({ ok: problems.length === 0, rows, problems }, null, 2)}\n`,
    )
  } else {
    for (const problem of problems) process.stdout.write(`golden:saves ${problem}\n`)
    process.stdout.write(
      `golden:saves - ${rows.length} scenarios, ${problems.length} problems, corpus in ${OUT}\n`,
    )
  }
  if (problems.length > 0) process.exitCode = 1
}

void main()
