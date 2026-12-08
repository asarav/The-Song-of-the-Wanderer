/**
 * Write the per-module coverage floors from the last coverage run.
 *
 * The floors are the measured percentage rounded down to a whole point. The fractional
 * remainder is the only margin: it absorbs the small differences between the V8
 * instrumenter on this machine and the one on CI's Node 22, and a slide of a full point
 * still fails. Nothing aspirational is written here — run `pnpm test:coverage` first, then
 * this, and the gate tests exactly what the suite achieves.
 *
 * Usage: pnpm coverage:floors
 */

import { readFileSync, writeFileSync } from 'node:fs'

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

const SUMMARY = 'coverage/coverage-summary.json'
const OUT = 'tools/coverage-thresholds.json'
const METRICS = ['statements', 'branches', 'functions', 'lines'] as const

let summary: Record<string, Entry>
try {
  summary = JSON.parse(readFileSync(SUMMARY, 'utf8')) as Record<string, Entry>
} catch {
  process.stderr.write(`coverage:floors - ${SUMMARY} is missing; run pnpm test:coverage first\n`)
  process.exit(1)
}

const total = summary.total
if (!total) {
  process.stderr.write('coverage:floors - the summary has no total row\n')
  process.exit(1)
}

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

const modules = Object.entries(summary)
  .flatMap(([key, entry]) => {
    const path = relative(key)
    if (!path || !path.endsWith('.ts') || path.includes('.test.')) return []
    return [{ path, entry }]
  })
  .sort((left, right) => left.path.localeCompare(right.path))

if (modules.length === 0) {
  process.stderr.write('coverage:floors - no engine modules in the summary\n')
  process.exit(1)
}

const output: Record<string, number | Record<string, number>> = {}
for (const metric of METRICS) output[metric] = floor(total[metric])
for (const { path, entry } of modules) {
  output[path] = Object.fromEntries(METRICS.map((metric) => [metric, floor(entry[metric])]))
}

writeFileSync(OUT, `${JSON.stringify(output, null, 2)}\n`, 'utf8')
process.stdout.write(
  `coverage:floors - ${modules.length} modules written to ${OUT} (totals ${floor(total.statements)}/${floor(total.branches)}/${floor(total.functions)}/${floor(total.lines)})\n`,
)
