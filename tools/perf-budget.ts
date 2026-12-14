/**
 * Measured performance budgets. The check runs the same content load, save round trip and
 * 200-year simulation an author or a player actually pays for. The bundle size is measured
 * when `dist/assets` exists; it is reported as not measured rather than guessed otherwise.
 *
 * Usage: `pnpm perf:budget [--json]`
 */

import { readdir, readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { gzipSync } from 'node:zlib'

import { runLongRun } from '../src/engine/qa'
import { deserialize, serialize } from '../src/engine/save'
import { createInitialState } from '../src/engine/state'
import { loadContent } from './simulate'

const BUDGETS = JSON.parse(
  await readFile(join(process.cwd(), 'content', 'perf-budgets.json'), 'utf8'),
) as Record<string, number>

interface Measurement {
  name: string
  value: number
  unit: 'ms' | 'bytes'
  budget: number
  ok: boolean
}

function measure(
  name: string,
  value: number,
  unit: Measurement['unit'],
  budget: number,
): Measurement {
  return { name, value: Math.round(value), unit, budget, ok: value <= budget }
}

async function bundleBytes(): Promise<number | null> {
  const folder = join(process.cwd(), 'dist', 'assets')
  try {
    const files = await readdir(folder)
    const scripts = files.filter((file) => file.endsWith('.js'))
    if (scripts.length === 0) return null
    let total = 0
    for (const file of scripts) {
      total += gzipSync(await readFile(join(folder, file))).byteLength
    }
    return total
  } catch {
    return null
  }
}

async function main(): Promise<void> {
  const json = process.argv.includes('--json')
  const started = performance.now()
  const index = await loadContent()
  const contentLoadMs = performance.now() - started

  const state = createInitialState({ seed: 'perf-budget', location: 'dest.ugarit' })
  const saveStarted = performance.now()
  let bytes = 0
  for (let run = 0; run < 25; run += 1) {
    const text = JSON.stringify(serialize(state, { savedAt: '1970-01-01T00:00:00.000Z' }))
    bytes = Math.max(bytes, Buffer.byteLength(text))
    const loaded = deserialize(JSON.parse(text) as unknown)
    if (!loaded.ok) throw new Error(loaded.error.message)
  }
  const saveRoundTripMs = performance.now() - saveStarted

  const longRun = runLongRun({ seed: 'perf-budget', persona: 'trader', years: 200 }, index)

  const measurements: Measurement[] = [
    measure('content load', contentLoadMs, 'ms', BUDGETS.contentLoadMs ?? 3000),
    measure('25 save round trips', saveRoundTripMs, 'ms', BUDGETS.saveRoundTripMs ?? 250),
    measure('largest save', bytes, 'bytes', BUDGETS.saveBytes ?? 2_500_000),
    measure('200-year simulation', longRun.elapsedMs, 'ms', BUDGETS.longRun200YearsMs ?? 30_000),
  ]

  const gzip = await bundleBytes()
  if (gzip !== null) {
    measurements.push(measure('bundle gzip', gzip, 'bytes', BUDGETS.bundleGzipBytes ?? 400_000))
  }

  const ok = measurements.every((entry) => entry.ok) && longRun.ok
  if (json) {
    process.stdout.write(`${JSON.stringify({ ok, measurements, longRun: longRun.ok }, null, 2)}\n`)
  } else {
    for (const entry of measurements) {
      process.stdout.write(
        `perf:budget ${entry.ok ? 'ok  ' : 'FAIL'} ${entry.name}: ${entry.value} ${entry.unit} (budget ${entry.budget} ${entry.unit})\n`,
      )
    }
    if (gzip === null) {
      process.stdout.write('perf:budget note bundle gzip not measured; run pnpm build first\n')
    }
    process.stdout.write(
      `perf:budget - ${measurements.filter((entry) => entry.ok).length}/${measurements.length} budgets pass; long run ${longRun.ok ? 'ok' : 'failed'}\n`,
    )
  }
  if (!ok) process.exitCode = 1
}

void main()
