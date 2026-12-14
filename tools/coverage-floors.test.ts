import { describe, expect, it } from 'vitest'

import { compare, type Floors } from './coverage-floors'

/** One coverage-summary row, as V8 and the json-summary reporter write it. */
function metric(covered: number, total: number) {
  return { covered, total, pct: total === 0 ? 100 : (covered / total) * 100 }
}

function row(lines: number, total = 100) {
  return {
    statements: metric(lines, total),
    branches: metric(lines, total),
    functions: metric(lines, total),
    lines: metric(lines, total),
  }
}

const module = (path: string, covered: number, total = 100) => [
  `C:/repo/${path}`,
  row(covered, total),
]

const floors: Floors = {
  statements: 70,
  branches: 60,
  functions: 70,
  lines: 70,
  'src/engine/at-floor.ts': { statements: 70, branches: 70, functions: 70, lines: 70 },
  'src/engine/slips.ts': { statements: 90, branches: 90, functions: 90, lines: 90 },
  'src/engine/gone.ts': { statements: 10, branches: 10, functions: 10, lines: 10 },
}

describe('coverage floors', () => {
  it('accepts a module exactly at its floor and reports the slides by name', () => {
    const summary = Object.fromEntries([
      module('src/engine/at-floor.ts', 70),
      module('src/engine/slips.ts', 89),
    ]) as Record<string, ReturnType<typeof row>> & { total: ReturnType<typeof row> }
    summary.total = row(85)

    const slides = compare(summary, floors)

    expect(slides).toEqual([
      { path: 'src/engine/slips.ts', metric: 'statements', actual: 89, floor: 90 },
      { path: 'src/engine/slips.ts', metric: 'branches', actual: 89, floor: 90 },
      { path: 'src/engine/slips.ts', metric: 'functions', actual: 89, floor: 90 },
      { path: 'src/engine/slips.ts', metric: 'lines', actual: 89, floor: 90 },
      { path: 'src/engine/gone.ts', metric: 'missing', actual: 0, floor: 0 },
    ])
  })

  it('passes when every floored module is present and above its floor', () => {
    const summary = Object.fromEntries([
      module('src/engine/at-floor.ts', 70),
      module('src/engine/slips.ts', 95),
      module('src/engine/gone.ts', 50),
    ]) as Record<string, ReturnType<typeof row>> & { total: ReturnType<typeof row> }
    summary.total = row(85)

    expect(compare(summary, floors)).toEqual([])
  })

  it('fails a total row below its floor', () => {
    const summary = Object.fromEntries([
      module('src/engine/at-floor.ts', 70),
      module('src/engine/slips.ts', 95),
      module('src/engine/gone.ts', 50),
    ]) as Record<string, ReturnType<typeof row>> & { total: ReturnType<typeof row> }
    summary.total = row(60)

    expect(compare(summary, { ...floors, statements: 70 })).toContainEqual({
      path: 'total',
      metric: 'statements',
      actual: 60,
      floor: 70,
    })
  })

  it('ignores rows outside the engine and engine test files', () => {
    const summary = Object.fromEntries([
      module('src/engine/at-floor.ts', 70),
      module('src/engine/slips.ts', 95),
      module('src/engine/gone.ts', 50),
      module('src/ui/App.tsx', 1),
      module('src/engine/slips.test.ts', 1),
    ]) as Record<string, ReturnType<typeof row>> & { total: ReturnType<typeof row> }
    summary.total = row(85)

    expect(compare(summary, floors)).toEqual([])
  })
})
