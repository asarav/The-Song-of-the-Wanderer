/**
 * Changed files → the exact checks to run.
 *
 * Usage:
 *   pnpm affected            print the commands
 *   pnpm affected --run      run them in order, stopping at the first failure
 *   pnpm affected --tier     print the smallest check tier that covers the change
 *   pnpm affected --tier docs/TOOLING.md   ... or ask about named paths
 *   pnpm affected --json     machine output
 *
 * The tier answers come from `tools/check-tiers.json`, the same file `tools/check.mjs`
 * builds its `stage` tier from, and `tools/check-tiers.test.ts` fails if the two drift.
 */

import { execFileSync, execSync } from 'node:child_process'
import { readFileSync } from 'node:fs'

type TierMap = {
  paths: { prefix: string; tier: number }[]
  defaultTier: number
}

const TIERS: TierMap = JSON.parse(
  readFileSync(new URL('./check-tiers.json', import.meta.url), 'utf8'),
)

/** `dev` is a choice for logic work, not a routed answer: the router goes 0 → 2 → 3. */
const TIER_COMMANDS: Record<number, string> = {
  0: 'pnpm check:fast',
  2: 'pnpm check:stage',
  3: 'pnpm check',
}

const TIER_ROUTES = 'docs/ → 0, content/ → 2, engine/ or UI/ → 3'

/** The most specific prefix wins, so `src/content/` (2) is not read as `src/` (3). */
export function tierFor(file: string, map: TierMap = TIERS): number {
  let tier = map.defaultTier
  let length = -1
  for (const entry of map.paths) {
    if (file.startsWith(entry.prefix) && entry.prefix.length > length) {
      tier = entry.tier
      length = entry.prefix.length
    }
  }
  return tier
}

/** The strictest tier any changed file needs. No change is the cheapest tier. */
export function tierForAll(changed: readonly string[], map: TierMap = TIERS): number {
  if (changed.length === 0) return 0
  return changed.reduce((worst, file) => Math.max(worst, tierFor(file, map)), 0)
}

function git(args: string[]): string[] {
  try {
    return execFileSync('git', args, { encoding: 'utf8' })
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
  } catch {
    return []
  }
}

function commandsFor(changed: readonly string[]): string[] {
  const commands = new Set<string>()
  // `vitest --changed HEAD` runs all 181 files on this tree even for one leaf edit: every
  // test imports the engine and the UI through barrels, so the import graph reaches
  // everything. Measured with theme.css and an engine module: 181/181 both times. Running it
  // here would look selective and save only the coverage pass, so the full suite is named.
  const test = 'pnpm test'
  for (const file of changed) {
    if (
      file.startsWith('src/engine/') ||
      file.startsWith('src/store/') ||
      file.startsWith('src/ui/')
    ) {
      commands.add('pnpm typecheck')
      commands.add(test)
    }
    if (file.startsWith('src/content/')) {
      commands.add('pnpm content:lint')
      commands.add('pnpm model:check')
      commands.add('pnpm prose:lint')
      commands.add('pnpm price:check')
      commands.add('pnpm content:guard')
      commands.add('pnpm invariant:check')
      // Content is read at runtime, so vitest's import graph cannot name its tests.
      commands.add('pnpm test')
    }
    if (file.startsWith('src/ui/')) commands.add('pnpm ui:check')
    if (file.startsWith('tools/')) {
      commands.add('pnpm typecheck')
      commands.add(test)
    }
    if (file.startsWith('docs/')) commands.add('pnpm docs:check')
    if (file.startsWith('src/engine/scenarios/')) commands.add('pnpm test')
  }
  return [...commands].sort()
}

function main(): void {
  const args = process.argv.slice(2)
  const run = args.includes('--run')
  const json = args.includes('--json')
  const tierOnly = args.includes('--tier')
  // Bare arguments answer "what tier does this path need" without touching the worktree.
  const named = args.filter((argument) => !argument.startsWith('--'))
  const untracked = git(['ls-files', '--others', '--exclude-standard'])
  const changed = named.length > 0 ? named : [...git(['diff', '--name-only', 'HEAD']), ...untracked]
  const tier = tierForAll(changed)
  const tierCommand = TIER_COMMANDS[tier]
  if (tierCommand === undefined) {
    process.stderr.write(`affected - no command for tier ${tier}\n`)
    process.exitCode = 2
    return
  }
  const commands = tierOnly ? [tierCommand] : commandsFor(changed)

  if (json) {
    process.stdout.write(`${JSON.stringify({ changed, tier, tierCommand, commands }, null, 2)}\n`)
  } else {
    process.stdout.write(`affected: ${changed.length} changed files\n`)
    for (const file of changed) process.stdout.write(`  ${file}\n`)
    process.stdout.write(`\nrun\n`)
    for (const command of commands) process.stdout.write(`  ${command}\n`)
    if (commands.length === 0) process.stdout.write('  (nothing changed)\n')
  }

  if (!run) return

  if (commands.length === 0) {
    process.stdout.write('\naffected - nothing to run\n')
    return
  }

  const started = Date.now()
  for (const command of commands) {
    process.stdout.write(`\n=== ${command} ===\n`)
    try {
      execSync(command, { stdio: 'inherit' })
    } catch {
      process.stderr.write(`\naffected refused: ${command} failed. Fix it and run again.\n`)
      process.exitCode = 1
      return
    }
  }
  process.stdout.write(
    `\naffected - ${commands.length}/${commands.length} checks passed in ${((Date.now() - started) / 1000).toFixed(1)}s\n`,
  )
  if (tierOnly) {
    process.stdout.write(
      tier === 3
        ? 'affected - tier 3 is the handoff tier; run it before handoff\n'
        : `affected - tier ${tier} is not a handoff tier; run pnpm check before handoff\n`,
    )
  }
  if (!tierOnly) process.stdout.write(`affected - tier ${tier} (${TIER_ROUTES})\n`)
}

if (process.argv[1]?.endsWith('affected.ts')) main()
