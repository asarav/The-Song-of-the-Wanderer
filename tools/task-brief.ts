/**
 * Session start: the active task, its open acceptance, the files it touches and the state
 * of the tree. The task comes from STATUS.md's handoff lines, resolved against the
 * milestone file, so this cannot drift from the plan again.
 *
 * Usage: `pnpm task:brief [--json]`
 */

import { execSync } from 'node:child_process'
import { readFile, readdir } from 'node:fs/promises'
import { join } from 'node:path'

import { parseActiveTask, resolveHandoff } from './lib/active-task'

const PNPM = process.platform === 'win32' ? 'pnpm.cmd' : 'pnpm'

function sh(command: string, args: readonly string[]): string {
  try {
    return execSync([command, ...args].join(' '), { encoding: 'utf8' }).trim()
  } catch (error) {
    return `(${command} failed: ${error instanceof Error ? error.message.split('\n')[0] : String(error)})`
  }
}

async function main(): Promise<void> {
  const status = await readFile('docs/STATUS.md', 'utf8')
  const worklog = await readFile('docs/WORKLOG.md', 'utf8')
  const json = process.argv.includes('--json')

  const files = new Map<string, string>()
  for (const file of await readdir(join(process.cwd(), 'docs/milestones'))) {
    if (!file.endsWith('.md')) continue
    const path = `docs/milestones/${file}`
    files.set(path, await readFile(join(process.cwd(), path), 'utf8'))
  }

  const handoff = resolveHandoff(status, files)
  const parsed = parseActiveTask(status)
  const health = status.split('\n').find((line) => line.includes('Health')) ?? ''
  const changed = sh('git', ['status', '--short'])
  const recent = sh('git', ['diff', '--stat', 'HEAD']).split('\n').slice(-15).join('\n')

  if (json) {
    process.stdout.write(
      `${JSON.stringify(
        {
          ok: handoff.problems.length === 0,
          milestone: handoff.active?.milestone,
          milestoneFile: handoff.active?.milestoneFile,
          task: handoff.task,
          problems: handoff.problems,
          changed: changed.split('\n').filter(Boolean),
          recent,
          health,
          skills: await readdir(join(process.cwd(), '.agents', 'skills')).catch(() => []),
        },
        null,
        2,
      )}\n`,
    )
    if (handoff.problems.length > 0) process.exitCode = 1
    return
  }

  process.stdout.write(
    `# Task brief\n\n**Active milestone:** ${parsed.active?.milestone ?? '(none)'}\n**Milestone file:** ${parsed.active?.milestoneFile ?? '(none)'}\n**Active task:** ${parsed.active?.taskId ?? '(none)'}\n${health}\n\n`,
  )

  if (handoff.problems.length > 0) {
    process.stdout.write(`## Handoff problems\n`)
    for (const problem of handoff.problems) process.stdout.write(`- ${problem}\n`)
    process.stdout.write('\nFix docs/STATUS.md before starting work.\n')
    process.exitCode = 1
  }

  if (handoff.task) {
    process.stdout.write(`## ${handoff.task.id} — ${handoff.task.title}\n\n`)
    for (const criterion of handoff.task.acceptance) process.stdout.write(`- [ ] ${criterion}\n`)
    process.stdout.write('\n')
  }

  process.stdout.write(`## Tree\n${changed || '(clean)'}\n\n`)
  process.stdout.write(`## Recently changed\n${recent}\n\n`)
  process.stdout.write(
    `## Last worklog entries\n${worklog.trim().split('\n').slice(-18).join('\n')}\n\n`,
  )

  process.stdout.write(`## Checks\n`)
  for (const [label, command, args] of [
    ['guard', PNPM, ['content:guard']],
    ['model', PNPM, ['model:check']],
    ['prose', PNPM, ['prose:lint']],
  ] as const) {
    process.stdout.write(`${label}: ${sh(command, args).split('\n').slice(-1)[0]}\n`)
  }

  const skills = await readdir(join(process.cwd(), '.agents', 'skills')).catch(() => [])
  process.stdout.write(
    `\n## Skill\n${skills.length} project skills in .agents/skills/ — load the one for the area ` +
      `you are touching before editing (catalog: docs/TOOLING.md §1.2; mirrors: pnpm skills:sync).\n`,
  )

  process.stdout.write(`\n## Scenarios\n${sh('ls', ['src/engine/scenarios'])}\n`)
}

void main()
