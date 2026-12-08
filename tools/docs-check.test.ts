import { describe, expect, it } from 'vitest'

import { checkDocs } from './docs-check'

const STATUS = `# Status

**Closed milestones:** M6
**Active milestone:** M8b — Situations and confrontations
**Active milestone file:** docs/milestones/M8b-situations.md
**Active task:** M8b-T01
`

const TOOLING =
  'model:check prose:lint price:check content:guard task:brief schema:check region:status affected why:is'

const M6_CLOSED = `## Tasks

- [x] one
- [x] two
`

const M6_OPEN = `## Tasks

- [x] one
- [ ] two
`

const M4_CLOSED = `**Accepted evidence gaps:** 2 — recorded and accepted.

## Tasks

- [x] one
- [ ] two
- [ ] three
`

const ACTIVE = `## Tasks

### M8b-T01 — The situation pattern

- [ ] Define the shape.
`

const MILESTONES = {
  M4: 'docs/milestones/M4-slice-evaluation.md',
  M6: 'docs/milestones/M6-characters-arcs.md',
} as const

function snapshot(
  milestone: string,
  label: keyof typeof MILESTONES = 'M6',
  status = STATUS,
): Parameters<typeof checkDocs>[0] {
  const files = new Map<string, string>([
    ['docs/STATUS.md', status.replace('M6', label)],
    ['docs/TOOLING.md', TOOLING],
    [MILESTONES[label], milestone],
    ['docs/milestones/M8b-situations.md', ACTIVE],
  ])
  return { required: [], files, generated: new Map() }
}

describe('docs check', () => {
  it('accepts a closed milestone whose file has no open task', () => {
    expect(checkDocs(snapshot(M6_CLOSED))).toEqual([])
  })

  it('refuses to call a milestone closed while its file still has an open task', () => {
    const problems = checkDocs(snapshot(M6_OPEN))
    expect(problems).toContain(
      'STATUS.md calls M6 closed but docs/milestones/M6-characters-arcs.md has 1 open task',
    )
  })

  it('accepts a closed milestone whose evidence gaps are explicitly accepted', () => {
    expect(checkDocs(snapshot(M4_CLOSED, 'M4'))).toEqual([])
  })

  it('refuses a closed milestone whose accepted-gap count does not match its boxes', () => {
    const problems = checkDocs(
      snapshot(
        M4_CLOSED.replace('**Accepted evidence gaps:** 2', '**Accepted evidence gaps:** 1'),
        'M4',
      ),
    )
    expect(problems.some((problem) => problem.includes('declares 1 accepted evidence gaps'))).toBe(
      true,
    )
  })

  it('reports a milestone named in STATUS that has no file in the snapshot', () => {
    const files = new Map<string, string>([
      ['docs/STATUS.md', STATUS],
      ['docs/TOOLING.md', TOOLING],
    ])
    const problems = checkDocs({ required: [], files, generated: new Map() })
    expect(problems.some((problem) => problem.includes('was not read'))).toBe(true)
  })

  it('refuses an active task that is not in its milestone file', () => {
    const problems = checkDocs(
      snapshot(
        M6_CLOSED,
        'M6',
        STATUS.replace('**Active task:** M8b-T01', '**Active task:** M8b-T99'),
      ),
    )
    expect(problems).toContain(
      'docs/milestones/M8b-situations.md has no task M8b-T99 (tasks: M8b-T01)',
    )
  })

  it('refuses an active task that names a missing milestone file', () => {
    const problems = checkDocs(
      snapshot(
        M6_CLOSED,
        'M6',
        STATUS.replace('docs/milestones/M8b-situations.md', 'docs/milestones/M8b-missing.md'),
      ),
    )
    expect(problems).toContain(
      'STATUS.md names docs/milestones/M8b-missing.md, which does not exist',
    )
  })
})
