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
    // Three authored conflict openers join the generated road deck, six wild sightings
    // open the authored wild places, five setting-out beats open a crossing (the fifth is
    // the second short sea opening, M9q-T14), two ambient ambushes carry the road's danger
    // (ADR-0099), and three rare passersby and wrecks sit beside the generated variants.
    expect(road.length).toBe(58)
    expect(storyletProblems(index, loadScenarios())).toEqual([])
  })
})
