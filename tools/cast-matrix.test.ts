import { describe, expect, it } from 'vitest'

import { loadContent } from './simulate'
import { castProblems, loadScenarios, reachedEndings } from './cast-matrix'

describe('cast matrix', () => {
  it('gives every major arc an ending a scenario actually reaches', async () => {
    const index = await loadContent()
    const scenarios = loadScenarios()
    const reached = reachedEndings(scenarios)
    const majors = [...index.arcs.values()].filter(
      (arc) => index.characters.get(arc.owner)?.tier === 'major',
    )
    expect(majors.length).toBeGreaterThan(0)
    for (const arc of majors) {
      for (const ending of [...arc.resolutionStates, ...arc.failureStates]) {
        expect(reached.get(arc.id)?.has(ending.beat)).toBe(true)
      }
    }
  })

  it('keeps the cast, itineraries and situations complete', async () => {
    const index = await loadContent()
    expect(castProblems(index)).toEqual([])
  })
})
