/**
 * Finish a task only if the machine agrees.
 *
 * Resolves STATUS.md's active task against its milestone file and refuses when the task is
 * missing or already closed. Then runs the gates `check` does not cover: the production
 * build and the docs/canon check. Everything else is already in `pnpm check`, so running
 * it twice only made the feedback loop slower.
 *
 * Usage: `pnpm task:finish`
 */

import { execSync } from 'node:child_process'
import { readFile, readdir } from 'node:fs/promises'
import { join } from 'node:path'

import { resolveHandoff } from './lib/active-task'

const STEPS: [string, string][] = [
  ['check', 'pnpm check'],
  ['build', 'pnpm build'],
  ['docs', 'pnpm docs:check'],
]

async function main(): Promise<void> {
  const status = await readFile('docs/STATUS.md', 'utf8')
  const files = new Map<string, string>()
  for (const file of await readdir(join(process.cwd(), 'docs/milestones'))) {
    if (!file.endsWith('.md')) continue
    const path = `docs/milestones/${file}`
    files.set(path, await readFile(join(process.cwd(), path), 'utf8'))
  }

  const handoff = resolveHandoff(status, files)
  if (handoff.problems.length > 0 || !handoff.active || !handoff.task) {
    process.stderr.write('\ntask:finish refused: the active task is not resolvable.\n')
    for (const problem of handoff.problems) process.stderr.write(`  - ${problem}\n`)
    process.stderr.write('Fix docs/STATUS.md and its milestone file, then run this again.\n')
    process.exitCode = 1
    return
  }

  process.stdout.write(
    `task:finish - ${handoff.active.milestoneFile} / ${handoff.task.id} — ${handoff.task.title}\n`,
  )

  for (const [label, command] of STEPS) {
    process.stdout.write(`\n=== ${label} ===\n`)
    try {
      execSync(command, { stdio: 'inherit' })
    } catch {
      process.stderr.write(
        `\ntask:finish refused: ${label} failed. Fix it before updating STATUS/WORKLOG or committing.\n`,
      )
      process.exitCode = 1
      return
    }
  }

  process.stdout.write(`\ntask:finish - all gates green
Before committing:
  1. tick the finished criteria in ${handoff.active.milestoneFile} and set the next task
  2. rewrite docs/STATUS.md (do not append)
  3. add a docs/WORKLOG.md entry
  4. stage only this task's files, then one commit with the reason
  5. no push unless the owner asks
`)
}

void main()
