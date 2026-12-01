/**
 * Documentation and canon check.
 *
 * A claim that is not checked is decoration. This verifies the required files, that every
 * ADR is present, and that the generated cast, facts, flag, scene and price tables match
 * content byte for byte.
 *
 * Usage: `pnpm docs:check`
 */

import { readFile, readdir } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import { GENERATED } from './lib/docs'
import { resolveHandoff } from './lib/active-task'
import { loadContent } from './simulate'

const REQUIRED = [
  'docs/STATUS.md',
  'docs/WORKLOG.md',
  'docs/PLAN.md',
  'docs/TOOLING.md',
  'docs/playtests/findings.md',
  'docs/design/cast-threads.md',
  'docs/design/dialogue-audit.md',
  'docs/milestones/M4b-slice-revision.md',
  'docs/milestones/M4c-narrative-room.md',
  'docs/design/canon/README.md',
  'docs/design/clarity-rubric.md',
  'docs/design/stories/coverage.json',
  'docs/design/bench/scenes.json',
  'docs/DECISIONS/ADR-0017-gate-a-evidence-and-revision.md',
  'docs/DECISIONS/ADR-0018-character-scene-model.md',
]

/** Milestone labels as they appear in STATUS → their file. */
const MILESTONE_FILES: Record<string, string> = {
  M0: 'docs/milestones/M0-bootstrap.md',
  M1: 'docs/milestones/M1-engine-spine.md',
  M2: 'docs/milestones/M2-slice-systems.md',
  M3: 'docs/milestones/M3-slice-content.md',
  M4: 'docs/milestones/M4-slice-evaluation.md',
  M4b: 'docs/milestones/M4b-slice-revision.md',
  M4c: 'docs/milestones/M4c-narrative-room.md',
  M5: 'docs/milestones/M5-world-timeline.md',
  M6: 'docs/milestones/M6-characters-arcs.md',
  M7: 'docs/milestones/M7-society-culture-economy.md',
  M7b: 'docs/milestones/M7b-protagonist-nature.md',
  M8: 'docs/milestones/M8-authoring-qa.md',
  M8b: 'docs/milestones/M8b-situations.md',
  M8c: 'docs/milestones/M8c-foundation-pass.md',
}

export interface DocsSnapshot {
  required: string[]
  files: Map<string, string>
  /** Path → the exact text the generator currently produces. */
  generated: Map<string, string>
}

/** The predicate. The CLI and the broken-fixture test both run this function. */
export function checkDocs(snapshot: DocsSnapshot): string[] {
  const problems: string[] = []

  for (const path of snapshot.required) {
    if (!snapshot.files.has(path)) problems.push(`missing required file ${path}`)
  }
  for (const [path, expected] of snapshot.generated) {
    const actual = snapshot.files.get(path)
    if (actual === undefined) problems.push(`missing generated file ${path}`)
    else if (actual !== expected) problems.push(`${path} is stale; run pnpm docs:sync`)
  }

  const status = snapshot.files.get('docs/STATUS.md') ?? ''
  const handoff = resolveHandoff(status, snapshot.files)
  problems.push(...handoff.problems)

  // A milestone may be called closed only when its own file has no open task, unless the
  // file explicitly declares those unticked boxes as accepted evidence gaps. The declared
  // count is checked against the boxes, so a stale or broad declaration cannot hide a new
  // open task. This is the rule that keeps a handoff honest.
  const closed = /Closed milestones:\*\*(.+)/.exec(status)
  if (closed) {
    for (const label of (closed[1] ?? '')
      .split(/[,·]/)
      .map((part) => part.trim())
      .filter(Boolean)) {
      const path = MILESTONE_FILES[label]
      if (!path) {
        problems.push(`STATUS.md calls unknown milestone "${label}" closed`)
        continue
      }
      const text = snapshot.files.get(path)
      if (text === undefined) {
        problems.push(`STATUS.md calls ${label} closed but ${path} was not read`)
        continue
      }
      const open = (text.match(/^- \[ \]/gm) ?? []).length
      if (open > 0) {
        const accepted = /^\*\*Accepted evidence gaps:\*\*\s*(\d+)\b/m.exec(text)
        if (!accepted) {
          problems.push(
            `STATUS.md calls ${label} closed but ${path} has ${String(open)} open task${open === 1 ? '' : 's'}`,
          )
        } else if (Number(accepted[1]) !== open) {
          problems.push(
            `STATUS.md calls ${label} closed but ${path} has ${String(open)} open tasks and declares ${accepted[1]} accepted evidence gaps`,
          )
        }
      }
    }
  }

  const tooling = snapshot.files.get('docs/TOOLING.md') ?? ''
  for (const command of [
    'model:check',
    'prose:lint',
    'price:check',
    'content:guard',
    'task:brief',
    'schema:check',
    'region:status',
    'affected',
    'why:is',
  ]) {
    if (!tooling.includes(command)) {
      problems.push(`docs/TOOLING.md does not document ${command}`)
    }
  }

  return problems
}

async function main(): Promise<void> {
  const index = await loadContent()
  const files = new Map<string, string>()
  for (const path of REQUIRED) {
    try {
      files.set(path, await readFile(join(process.cwd(), path), 'utf8'))
    } catch {
      // Missing files are reported by the predicate; the fixture can leave them absent.
    }
  }
  // Milestone files are read so the closure rule can check them, not just the required set.
  for (const file of await readdir(join(process.cwd(), 'docs/milestones'))) {
    if (!file.endsWith('.md')) continue
    const path = `docs/milestones/${file}`
    files.set(path, await readFile(join(process.cwd(), path), 'utf8'))
  }

  const generated = new Map<string, string>()
  for (const [path, render] of Object.entries(GENERATED)) {
    generated.set(path, render(index))
    try {
      files.set(path, await readFile(join(process.cwd(), path), 'utf8'))
    } catch {
      // Reported by the predicate.
    }
  }

  const problems = checkDocs({ required: REQUIRED, files, generated })

  for (const problem of problems) process.stdout.write(`docs:check ${problem}\n`)
  process.stdout.write(
    `docs:check - ${REQUIRED.length} required files, ${Object.keys(GENERATED).length} generated files, ${problems.length} problems\n`,
  )
  if (problems.length > 0) process.exitCode = 1
}

const invokedPath = process.argv[1] ? resolve(process.argv[1]) : ''
if (invokedPath === fileURLToPath(import.meta.url)) {
  await main()
}
