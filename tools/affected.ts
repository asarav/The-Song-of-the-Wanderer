/**
 * Changed files → the exact checks to run.
 *
 * Usage:
 *   pnpm affected            print the commands
 *   pnpm affected --run      run them in order, stopping at the first failure
 *   pnpm affected --json     machine output
 */

import { execFileSync, execSync } from 'node:child_process'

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
  const untracked = git(['ls-files', '--others', '--exclude-standard'])
  const changed = [...git(['diff', '--name-only', 'HEAD']), ...untracked]
  const commands = commandsFor(changed)

  if (json) {
    process.stdout.write(`${JSON.stringify({ changed, commands }, null, 2)}\n`)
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
}

main()
