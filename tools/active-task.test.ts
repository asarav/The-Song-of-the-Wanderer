import { describe, expect, it } from 'vitest'

import { parseActiveTask, parseTasks, resolveHandoff } from './lib/active-task'

const STATUS = `# Status

**Active milestone:** M8b — Situations and confrontations
**Active milestone file:** docs/milestones/M8b-situations.md
**Active task:** M8b-T01
`

const MILESTONE = `# M8b — Situations

### M8b-T01 — The situation pattern

- [ ] Define the authored shape, with two
      or three plausible routes.
- [x] Already done.
- [ ] Require an exit.

### M8b-T02 — Confrontation beats

- [ ] Three to five beats.
- [ ] Withdrawal is available.
`

describe('parseActiveTask', () => {
  it('reads the milestone, its file and the task ID', () => {
    const { active, problems } = parseActiveTask(STATUS)
    expect(problems).toEqual([])
    expect(active).toEqual({
      milestone: 'M8b',
      milestoneFile: 'docs/milestones/M8b-situations.md',
      taskId: 'M8b-T01',
    })
  })

  it('refuses a prose active task', () => {
    const { active, problems } = parseActiveTask(
      STATUS.replace('**Active task:** M8b-T01', '**Active task:** next is situations'),
    )
    expect(active).toBeUndefined()
    expect(problems).toContain(
      'STATUS.md **Active task:** does not name a task ID (found "next is situations"); use e.g. M8b-T01',
    )
  })

  it('refuses a task from a different milestone', () => {
    expect(parseActiveTask(STATUS.replace('M8b-T01', 'M9-T01')).problems).toContain(
      'STATUS.md active task M9-T01 does not belong to milestone M8b',
    )
  })
})

describe('parseTasks', () => {
  it('keeps wraparound text inside its criterion', () => {
    const tasks = parseTasks(MILESTONE)
    expect(tasks.map((task) => task.id)).toEqual(['M8b-T01', 'M8b-T02'])
    expect(tasks[0]?.title).toBe('The situation pattern')
    expect(tasks[0]?.acceptance).toEqual([
      'Define the authored shape, with two or three plausible routes.',
      'Require an exit.',
    ])
  })
})

describe('resolveHandoff', () => {
  it('resolves the active task and its open criteria', () => {
    const files = new Map([['docs/milestones/M8b-situations.md', MILESTONE]])
    const handoff = resolveHandoff(STATUS, files)
    expect(handoff.problems).toEqual([])
    expect(handoff.task?.id).toBe('M8b-T01')
    expect(handoff.task?.acceptance).toHaveLength(2)
  })

  it('reports a missing milestone file', () => {
    const handoff = resolveHandoff(STATUS, new Map())
    expect(handoff.problems).toContain(
      'STATUS.md names docs/milestones/M8b-situations.md, which does not exist',
    )
  })

  it('reports a task that the milestone file does not contain', () => {
    const files = new Map([
      ['docs/milestones/M8b-situations.md', MILESTONE.replaceAll('M8b-T01', 'M8b-T09')],
    ])
    const handoff = resolveHandoff(STATUS, files)
    expect(handoff.problems).toContain(
      'docs/milestones/M8b-situations.md has no task M8b-T01 (tasks: M8b-T09, M8b-T02)',
    )
  })

  it('refuses a task with no open acceptance criteria', () => {
    const done = MILESTONE.replace('- [ ] Define', '- [x] Define').replace(
      '- [ ] Require',
      '- [x] Require',
    )
    const files = new Map([['docs/milestones/M8b-situations.md', done]])
    const handoff = resolveHandoff(STATUS, files)
    expect(handoff.problems).toContain(
      'M8b-T01 in docs/milestones/M8b-situations.md has no unchecked acceptance criteria; it is closed',
    )
  })
})
