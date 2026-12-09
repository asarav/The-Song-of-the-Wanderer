import { describe, expect, it } from 'vitest'

import { loadContent } from './simulate'
import { loadScenarios, poolCounts, storyletProblems } from './storylet-matrix'

describe('storylet matrix', () => {
  it('serves every destination its own five pools with no shared road pool', async () => {
    const index = await loadContent()
    const counts = poolCounts(index)
    expect(counts.size).toBe(index.destinations.size)
    for (const pools of counts.values()) {
      for (const pool of ['arrival', 'market', 'harbor', 'temple', 'evening']) {
        expect(pools.get(pool)).toBeGreaterThan(0)
      }
    }
    const road = [...index.events.values()].filter(
      (event) => event.kind === 'storylet' && (event as { pool?: string }).pool === 'road',
    )
    // Three authored conflict openers join the generated road deck, and six wild
    // sightings open the authored wild places.
    expect(road.length).toBe(47)
    expect(storyletProblems(index, loadScenarios())).toEqual([])
  })
})
