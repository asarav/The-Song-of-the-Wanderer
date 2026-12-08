/**
 * Every engine source file must have its own coverage floor.
 *
 * `pnpm coverage:floors` writes one entry per file from a measured run, but a file added or
 * renamed after that run would simply pass: vitest only checks the floors that exist. This
 * gate reads the tree and the floors together, so a missing entry or an entry for a file
 * that no longer exists fails `pnpm check` with the path in the message.
 *
 * Engines tests are not floored: they are excluded from coverage, so a floor for them would
 * be a number nobody computes.
 */

import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const ENGINE = 'src/engine'
const FLOORS = 'tools/coverage-thresholds.json'
/** The four totals in the floors file are not file entries. */
const TOTALS = new Set(['statements', 'branches', 'functions', 'lines'])

function walk(directory: string, out: string[] = []): string[] {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name)
    if (entry.isDirectory()) walk(path, out)
    else out.push(path.replace(/\\/g, '/'))
  }
  return out
}

const files = walk(ENGINE)
  .filter((path) => path.endsWith('.ts') && !path.endsWith('.test.ts'))
  .sort()

const floors = Object.keys(JSON.parse(readFileSync(FLOORS, 'utf8')) as Record<string, unknown>)
  .filter((key) => !TOTALS.has(key))
  .sort()

const missing = files.filter((path) => !floors.includes(path))
const stale = floors.filter((path) => !files.includes(path))

if (missing.length > 0 || stale.length > 0) {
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
  process.stderr.write(
    `coverage:registry - ${files.length} engine files, ${floors.length} floors, ${missing.length} missing, ${stale.length} stale\n`,
  )
  process.exit(1)
}

process.stdout.write(
  `coverage:registry - ${files.length} engine files, ${floors.length} floors, every file floored\n`,
)
