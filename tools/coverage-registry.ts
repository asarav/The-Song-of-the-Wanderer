/**
 * Every engine source file must have its own coverage floor.
 *
 * `pnpm coverage:floors` writes one entry per file from a measured run, but a file added or
 * renamed after that run would simply pass: vitest only checks the floors that exist. This
 * gate reads the tree and the floors together, so a missing entry, an entry for a file that
 * no longer exists, or an entry without its four numbers fails `pnpm check` with the path.
 *
 * Engine tests are not floored: they are excluded from coverage, so a floor for them would
 * be a number nobody computes.
 */

import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const ENGINE = 'src/engine'
const FLOORS = 'tools/coverage-thresholds.json'
const METRICS = ['statements', 'branches', 'functions', 'lines'] as const
/** The four totals in the floors file are not file entries. */
const TOTALS = new Set<string>(METRICS)

interface Floor {
  statements: number
  branches: number
  functions: number
  lines: number
}

/** An entry vitest can actually enforce: all four numbers, no missing metric. */
function isFloor(value: unknown): value is Floor {
  if (typeof value !== 'object' || value === null) return false
  const record = value as Record<string, unknown>
  return METRICS.every((metric) => typeof record[metric] === 'number')
}

function die(message: string): never {
  process.stderr.write(`${message}\n`)
  process.exit(1)
}

function walk(directory: string, out: string[] = []): string[] {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name)
    if (entry.isDirectory()) walk(path, out)
    else out.push(path.replace(/\\/g, '/'))
  }
  return out
}

let parsed: Record<string, unknown>
try {
  parsed = JSON.parse(readFileSync(FLOORS, 'utf8')) as Record<string, unknown>
} catch {
  die(`coverage:registry - cannot read ${FLOORS}; run pnpm test:coverage then pnpm coverage:floors`)
}

const files = walk(ENGINE)
  .filter((path) => path.endsWith('.ts') && !path.endsWith('.test.ts'))
  .sort()

const entries = Object.entries(parsed).filter(([key]) => !TOTALS.has(key))
const floors = entries.map(([key]) => key).sort()
const malformed = entries.filter(([, value]) => !isFloor(value)).map(([key]) => key)
const missing = files.filter((path) => !floors.includes(path))
const stale = floors.filter((path) => !files.includes(path))

if (missing.length > 0 || stale.length > 0 || malformed.length > 0) {
  for (const path of missing) {
    process.stderr.write(
      `coverage:registry - no floor for ${path}; run pnpm test:coverage then pnpm coverage:floors\n`,
    )
  }
  for (const path of stale) {
    process.stderr.write(
      `coverage:registry - stale floor for ${path}; the file is gone; run pnpm test:coverage then pnpm coverage:floors\n`,
    )
  }
  for (const path of malformed) {
    process.stderr.write(
      `coverage:registry - malformed floor for ${path}; expected statements, branches, functions and lines as numbers\n`,
    )
  }
  process.stderr.write(
    `coverage:registry - ${files.length} engine files, ${floors.length} floors, ${missing.length} missing, ${stale.length} stale, ${malformed.length} malformed\n`,
  )
  process.exit(1)
}

process.stdout.write(
  `coverage:registry - ${files.length} engine files, ${floors.length} floors, every file floored\n`,
)
