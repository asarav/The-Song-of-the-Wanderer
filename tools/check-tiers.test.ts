/**
 * The tier map, the budget file and the gate list have to agree. `tools/check.mjs` builds
 * its `stage` tier from `tools/check-tiers.json`, `tools/affected.ts` routes edits through
 * the same file, and this test fails if either side drifts from the real gate list.
 */

import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { tierFor, tierForAll } from './affected'

const check = readFileSync(new URL('./check.mjs', import.meta.url), 'utf8')
const tiers = JSON.parse(readFileSync(new URL('./check-tiers.json', import.meta.url), 'utf8')) as {
  stage: { excludes: string[]; adds: string[] }
  paths: { prefix: string; tier: number }[]
  defaultTier: number
}
const budgets = JSON.parse(
  readFileSync(new URL('../content/check-budgets.json', import.meta.url), 'utf8'),
) as Record<string, number>
const timings = JSON.parse(
  readFileSync(new URL('./check-timings.json', import.meta.url), 'utf8'),
) as Record<string, number>

/** The quoted entries of a `const NAME = [ ... ]` block, ignoring its comments. */
function gateList(name: string): string[] {
  const start = check.indexOf(`const ${name} = [`)
  expect(start, `${name} is not in tools/check.mjs`).toBeGreaterThanOrEqual(0)
  const end = check.indexOf(']', start)
  const body = check
    .slice(start, end)
    .split('\n')
    .filter((line) => !line.trim().startsWith('//'))
    .join(' ')
  return [...body.matchAll(/'([^']+)'/g)].map((match) => match[1] ?? '')
}

describe('check tiers', () => {
  const tasks = gateList('TASKS')

  it('lists every gate once', () => {
    expect(tasks.length).toBeGreaterThan(50)
    expect(new Set(tasks).size).toBe(tasks.length)
  })

  it('keeps the coverage run and the full accessibility sweep in the full tier', () => {
    expect(tasks).toContain('test:coverage')
    expect(tasks).toContain('ui:a11y')
  })

  it('removes only named gates from the stage tier, and adds only the plain suite', () => {
    for (const excluded of tiers.stage.excludes) expect(tasks).toContain(excluded)
    expect(tiers.stage.adds).toEqual(['test'])
    for (const excluded of tiers.stage.excludes) expect(tiers.stage.adds).not.toContain(excluded)
    // The handoff browser measurements are the only gates a stage run leaves out.
    expect([...tiers.stage.excludes].sort()).toEqual([
      'test:coverage',
      'ui:a11y',
      'ui:check',
      'ui:flow',
      'ui:tour',
    ])
  })

  it('keeps docs:check in the fast tier, because docs edits route to tier 0', () => {
    expect(gateList('TASKS_FAST')).toContain('docs:check')
  })

  it('records a duration for every gate, so ordering cannot silently lose one', () => {
    for (const task of tasks)
      expect(typeof timings[task], `${task} has no recorded duration`).toBe('number')
    const known = new Set([...tasks, 'test'])
    for (const task of Object.keys(timings))
      expect(known.has(task), `${task} is not a gate`).toBe(true)
  })

  it('sets a budget for every tier that runs', () => {
    for (const tier of ['fast', 'dev', 'stage', 'full'])
      expect(Number(budgets[tier])).toBeGreaterThan(0)
    // The full budget is set from the measured a11y gate (the binding one, 228 s alone and
    // 325 s under load), so it must sit above the inner loop and below ten minutes.
    const [dev, full] = [Number(budgets.dev), Number(budgets.full)]
    expect(full).toBeGreaterThan(dev)
    expect(full).toBeLessThan(600)
  })

  it('routes a docs edit to tier 0, content to tier 2 and engine or UI to tier 3', () => {
    expect(tierFor('docs/TOOLING.md')).toBe(0)
    expect(tierFor('content/check-budgets.json')).toBe(2)
    expect(tierFor('src/content/scenarios/prologue.ts')).toBe(2)
    expect(tierFor('src/engine/state.ts')).toBe(3)
    expect(tierFor('src/ui/theme.css')).toBe(3)
    expect(tierFor('src/store/save.ts')).toBe(3)
    expect(tierFor('package.json')).toBe(3)
  })

  it('takes the strictest tier of a mixed change and the cheapest of no change', () => {
    expect(tierForAll(['docs/TOOLING.md', 'src/engine/state.ts'])).toBe(3)
    expect(tierForAll(['docs/TOOLING.md', 'content/check-budgets.json'])).toBe(2)
    expect(tierForAll([])).toBe(0)
  })
})
