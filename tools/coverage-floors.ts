/**
 * Write or check the per-module coverage floors.
 *
 * The floors are the measured percentage rounded down to a whole point. The fractional
 * remainder is the only margin: it absorbs the small differences between the V8
 * instrumenter on this machine and the one on CI's Node 22, and a slide of a full point
 * still fails. Nothing aspirational is written here — run `pnpm test:coverage` first, then
 * this, and the gate tests exactly what the suite achieves.
 *
 * `--check` reads the summary the suite just wrote and fails if any module is below its
 * floor. It runs after the suite in `test:coverage`, which is why Vitest's own threshold
 * option is off: Vitest checks 127 per-file globs inside every coverage run and took about
 * 16 s of the run; this reads the same numbers from `coverage-summary.json` in under a
 * second, and the failure names the file and metric.
 *
 * Usage:
 *   pnpm coverage:floors          write the floors from the last run
 *   pnpm coverage:floors --check  fail if the last run is below a floor
 */

import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

interface Metric {
  total: number
  covered: number
  pct: number
}

interface Entry {
  statements: Metric
  branches: Metric
  functions: Metric
  lines: Metric
}

export type Floors = Record<string, number | Record<string, number>>

export interface Slide {
  path: string
  metric: string
  actual: number
  floor: number
}

const SUMMARY = 'coverage/coverage-summary.json'
const OUT = 'tools/coverage-thresholds.json'
const METRICS = ['statements', 'branches', 'functions', 'lines'] as const

/** A whole-point floor, so a module can only be failed by a real slide. */
function floor(metric: Metric): number {
  return metric.total === 0 ? 0 : Math.floor(metric.pct)
}

/** `C:\…\src\engine\x\y.ts` -> `src/engine/x/y.ts`, or null outside the engine. */
function relative(key: string): string | null {
  const normal = key.replace(/\\/g, '/')
  const marker = '/src/engine/'
  const at = normal.indexOf(marker)
  if (at < 0) return null
  return `src/engine/${normal.slice(at + marker.length)}`
}

function engineModules(summary: Record<string, Entry>): { path: string; entry: Entry }[] {
  return Object.entries(summary)
    .flatMap(([key, entry]) => {
      const path = relative(key)
      if (!path || !path.endsWith('.ts') || path.includes('.test.')) return []
      return [{ path, entry }]
    })
    .sort((left, right) => left.path.localeCompare(right.path))
}

/** Every floor entry the summary falls below, and every floored file the summary lacks. */
export function compare(summary: Record<string, Entry>, floors: Floors): Slide[] {
  const slides: Slide[] = []
  const modules = new Map(engineModules(summary).map(({ path, entry }) => [path, entry]))
  const total = summary.total

  for (const metric of METRICS) {
    const value = floors[metric]
    if (typeof value !== 'number' || !total) continue
    if (floor(total[metric]) < value) {
      slides.push({ path: 'total', metric, actual: total[metric].pct, floor: value })
    }
  }

  for (const [path, value] of Object.entries(floors)) {
    if ((METRICS as readonly string[]).includes(path)) continue
    if (typeof value !== 'object' || value === null) continue
    const entry = modules.get(path)
    if (!entry) {
      slides.push({ path, metric: 'missing', actual: 0, floor: 0 })
      continue
    }
    for (const metric of METRICS) {
      const minimum = value[metric]
      if (typeof minimum !== 'number') continue
      if (floor(entry[metric]) < minimum) {
        slides.push({ path, metric, actual: entry[metric].pct, floor: minimum })
      }
    }
  }

  return slides
}

function readSummary(): Record<string, Entry> {
  try {
    return JSON.parse(readFileSync(SUMMARY, 'utf8')) as Record<string, Entry>
  } catch {
    process.stderr.write(`coverage:floors - ${SUMMARY} is missing; run pnpm test:coverage first\n`)
    process.exit(1)
  }
}

function readFloors(): Floors {
  try {
    return JSON.parse(readFileSync(OUT, 'utf8')) as Floors
  } catch {
    process.stderr.write(
      `coverage:floors - cannot read ${OUT}; run pnpm test:coverage then pnpm coverage:floors\n`,
    )
    process.exit(1)
  }
}

function writeMode(): void {
  const summary = readSummary()
  const total = summary.total
  if (!total) {
    process.stderr.write('coverage:floors - the summary has no total row\n')
    process.exit(1)
  }
  const modules = engineModules(summary)
  if (modules.length === 0) {
    process.stderr.write('coverage:floors - no engine modules in the summary\n')
    process.exit(1)
  }

  const output: Floors = {}
  for (const metric of METRICS) output[metric] = floor(total[metric])
  for (const { path, entry } of modules) {
    output[path] = Object.fromEntries(METRICS.map((metric) => [metric, floor(entry[metric])]))
  }

  writeFileSync(OUT, `${JSON.stringify(output, null, 2)}\n`, 'utf8')
  process.stdout.write(
    `coverage:floors - ${modules.length} modules written to ${OUT} (totals ${floor(total.statements)}/${floor(total.branches)}/${floor(total.functions)}/${floor(total.lines)})\n`,
  )
}

function checkMode(): void {
  const slides = compare(readSummary(), readFloors())
  if (slides.length > 0) {
    for (const slide of slides) {
      process.stderr.write(
        slide.metric === 'missing'
          ? `coverage:floors - no summary row for floored module ${slide.path}\n`
          : `coverage:floors - ${slide.path} ${slide.metric} ${slide.actual.toFixed(2)}% is below its floor ${slide.floor}%\n`,
      )
    }
    process.stderr.write(
      `coverage:floors - ${slides.length} below floor; run pnpm coverage:floors only after a real change\n`,
    )
    process.exit(1)
  }
  const count = Object.keys(readFloors()).filter(
    (key) => !(METRICS as readonly string[]).includes(key),
  ).length
  process.stdout.write(`coverage:floors - ${count} modules at or above their floor\n`)
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  if (process.argv.includes('--check')) checkMode()
  else writeMode()
}
