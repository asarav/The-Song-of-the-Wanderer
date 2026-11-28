import { describe, expect, it } from 'vitest'

import { checkDocs } from './docs-check'

const STATUS = `# Status

**Closed milestones:** M6
**Active task:** none · M4b
`

const TOOLING = 'model:check prose:lint price:check content:guard task:brief'

const M6_CLOSED = `## Tasks

- [x] one
- [x] two
`

const M6_OPEN = `## Tasks

- [x] one
- [ ] two
`

function snapshot(milestone: string): Parameters<typeof checkDocs>[0] {
  const files = new Map<string, string>([
    ['docs/STATUS.md', STATUS],
    ['docs/TOOLING.md', TOOLING],
    ['docs/milestones/M6-characters-arcs.md', milestone],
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

  it('reports a milestone named in STATUS that has no file in the snapshot', () => {
    const files = new Map<string, string>([
      ['docs/STATUS.md', STATUS],
      ['docs/TOOLING.md', TOOLING],
    ])
    const problems = checkDocs({ required: [], files, generated: new Map() })
    expect(problems.some((problem) => problem.includes('was not read'))).toBe(true)
  })
})
