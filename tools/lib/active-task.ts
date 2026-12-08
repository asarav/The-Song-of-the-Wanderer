/**
 * The active-task handoff, read the same way by `task:brief`, `task:finish` and
 * `docs:check`.
 *
 * STATUS.md carries three machine-readable lines:
 *
 *   **Active milestone:** M8b — Situations and confrontations
 *   **Active milestone file:** docs/milestones/M8b-situations.md
 *   **Active task:** M8b-T01
 *
 * The milestone file carries one heading per task (`### M8b-T01 — Title`) and its
 * acceptance criteria as unchecked boxes. Everything below reads those two sources and
 * says what is wrong with them; nothing here guesses a task.
 */

export interface ActiveTask {
  /** Milestone label, e.g. `M8b`. */
  milestone: string
  /** Milestone file path exactly as STATUS.md declares it. */
  milestoneFile: string
  /** Task ID, e.g. `M8b-T01`. */
  taskId: string
}

export interface TaskItem {
  id: string
  title: string
  /** Unchecked acceptance criteria, with wrapped lines joined. */
  acceptance: string[]
}

export interface Handoff {
  active?: ActiveTask
  task?: TaskItem
  problems: string[]
}

const TASK_HEADING = /^###\s+([A-Za-z0-9]+-T\d+)\s+[—–-]\s+(.+?)\s*$/
const ANY_HEADING = /^#{1,3}\s/
const BULLET = /^\s*-\s+\[([ xX])\]\s+(.*)$/

function lineOf(text: string, label: string): string | undefined {
  const pattern = new RegExp(`^\\*\\*${label}:\\*\\*\\s*(.*?)\\s*$`, 'm')
  return pattern.exec(text)?.[1]
}

/** Read the three handoff lines. A prose "Active task" is a problem, not a task. */
export function parseActiveTask(status: string): { active?: ActiveTask; problems: string[] } {
  const problems: string[] = []
  const milestoneLine = lineOf(status, 'Active milestone')
  const fileLine = lineOf(status, 'Active milestone file')
  const taskLine = lineOf(status, 'Active task')

  if (!milestoneLine) problems.push('STATUS.md has no **Active milestone:** line')
  if (!fileLine) problems.push('STATUS.md has no **Active milestone file:** line')
  if (!taskLine) problems.push('STATUS.md has no **Active task:** line')

  const milestone = milestoneLine?.match(/^([A-Za-z0-9]+)\b/)?.[1]
  if (milestoneLine && !milestone) {
    problems.push(`STATUS.md names no milestone label in "${milestoneLine}"`)
  }

  const taskId = taskLine?.match(/^([A-Za-z0-9]+-T\d+)\b/)?.[1]
  if (taskLine && !taskId) {
    problems.push(
      `STATUS.md **Active task:** does not name a task ID (found "${taskLine}"); use e.g. M8b-T01`,
    )
  }

  if (milestone && taskId && !taskId.startsWith(`${milestone}-`)) {
    problems.push(`STATUS.md active task ${taskId} does not belong to milestone ${milestone}`)
  }

  if (!milestone || !fileLine || !taskId) return { problems }
  return {
    active: { milestone, milestoneFile: fileLine, taskId },
    problems,
  }
}

/** Every task heading in a milestone file, with its unchecked acceptance criteria. */
export function parseTasks(markdown: string): TaskItem[] {
  const tasks: TaskItem[] = []
  let current: TaskItem | undefined
  let continuation: string[] | undefined

  const flush = (): void => {
    if (current && continuation && continuation.length > 0) {
      const index = current.acceptance.length - 1
      const previous = current.acceptance[index]
      if (previous !== undefined) {
        current.acceptance[index] = `${previous} ${continuation.join(' ')}`.trim()
      }
    }
    continuation = undefined
  }

  for (const line of markdown.split(/\r?\n/)) {
    const heading = TASK_HEADING.exec(line)
    if (heading) {
      flush()
      if (current) tasks.push(current)
      current = { id: heading[1] ?? '', title: heading[2] ?? '', acceptance: [] }
      continue
    }
    if (!current) continue
    if (ANY_HEADING.test(line)) {
      flush()
      tasks.push(current)
      current = undefined
      continue
    }
    const bullet = BULLET.exec(line)
    if (bullet) {
      flush()
      if (bullet[1] === ' ') current.acceptance.push(bullet[2]?.trim() ?? '')
      continuation = []
      continue
    }
    // An indented line under a bullet is a wrapped criterion; anything else ends it.
    if (continuation && /^\s{2,}\S/.test(line) && line.trim() !== '') {
      continuation.push(line.trim())
      continue
    }
    flush()
    continuation = undefined
  }
  flush()
  if (current) tasks.push(current)
  return tasks
}

/**
 * Resolve STATUS.md's handoff against the milestone file's tasks. A missing file, a
 * missing task or a task with no unchecked acceptance all produce a problem; a closed
 * task is refused rather than silently reported as done.
 */
export function resolveHandoff(status: string, files: Map<string, string>): Handoff {
  const parsed = parseActiveTask(status)
  const problems = [...parsed.problems]
  if (!parsed.active) return { problems }

  const { active } = parsed
  const text = files.get(active.milestoneFile)
  if (text === undefined) {
    problems.push(`STATUS.md names ${active.milestoneFile}, which does not exist`)
    return { active, problems }
  }

  if (!active.milestoneFile.endsWith('.md')) {
    problems.push(
      `STATUS.md names ${active.milestoneFile} as the milestone file; it is not Markdown`,
    )
  }

  const tasks = parseTasks(text)
  const task = tasks.find((entry) => entry.id === active.taskId)
  if (!task) {
    const known = tasks.map((entry) => entry.id).join(', ') || 'none'
    problems.push(`${active.milestoneFile} has no task ${active.taskId} (tasks: ${known})`)
    return { active, problems }
  }

  if (task.acceptance.length === 0) {
    problems.push(
      `${active.taskId} in ${active.milestoneFile} has no unchecked acceptance criteria; it is closed`,
    )
  }

  return { active, task, problems }
}
