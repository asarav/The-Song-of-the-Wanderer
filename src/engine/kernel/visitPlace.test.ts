/**
 * Walking into a place (M9o).
 *
 * A place owns the scenes staged there. Before this command, only the day and night draws
 * could open them, so a scene tied to one place — the market's count, the citadel's
 * officer — was unreachable from a scenario. The scene opens where it is staged, and only
 * when the place really has it.
 */

import { describe, expect, it } from 'vitest'

import { EventSchema, type ContentIndex } from '../content'
import { createInitialState, type GameState } from '../state'
import { testContent } from '../testing'
import { reduce, type CommandResult } from './reduce'

function atUgarit(): GameState {
  return createInitialState({
    seed: 'visit-place-001',
    location: 'dest.ugarit',
    money: 20,
    capacity: 20,
    languages: { 'lang.akkadian': { xp: 25, tier: 'basic' } },
    knownRoutes: ['route.ugarit-cyprus', 'route.ugarit-inland'],
    knownDestinations: ['dest.ugarit', 'dest.cyprus'],
  })
}

function withMarketScene(
  index: ContentIndex,
  overrides: Record<string, unknown> = {},
): ContentIndex {
  const event = EventSchema.parse({
    id: 'evt.test.market-scene',
    kind: 'local',
    title: 'At the mats',
    scope: { destinations: ['dest.ugarit'] },
    conditions: { all: [] },
    priority: 20,
    major: false,
    once: true,
    place: 'act.ugarit.market',
    scene: 'dlg.test.arrival',
    effects: [],
    provenance: { confidence: 'fictional', sources: [] },
    ...overrides,
  })
  index.events.set(event.id, event)
  return index
}

function run(state: GameState, place: string, index: ContentIndex): CommandResult {
  return reduce(state, { type: 'visitPlace', place }, index)
}

describe('visitPlace', () => {
  it('opens the scene staged at the place and leaves the traveller in the town', () => {
    const index = withMarketScene(testContent())
    const result = run(atUgarit(), 'act.ugarit.market', index)

    expect(result.rejected).toBeUndefined()
    expect(result.state.narrative.pending?.dialogue).toBe('dlg.test.arrival')
    expect(result.state.narrative.pending?.place).toBe('act.ugarit.market')
    expect(result.state.player.location).toBe('dest.ugarit')
  })

  it('refuses a place the town does not have', () => {
    const index = withMarketScene(testContent())
    const result = run(atUgarit(), 'act.cyprus.market', index)

    expect(result.rejected?.reason).toBe('That place is not in this town.')
  })

  it('refuses a place that has nothing waiting, without moving anything', () => {
    const index = testContent()
    const before = atUgarit()
    const result = run(before, 'act.ugarit.harbour', index)

    expect(result.rejected?.reason).toBe('Nothing is waiting for you there just now.')
    expect(result.state.narrative.pending).toBeNull()
  })

  it('will not open a second scene over one already in front of the traveller', () => {
    const index = withMarketScene(testContent())
    const first = run(atUgarit(), 'act.ugarit.market', index)
    const second = run(first.state, 'act.ugarit.market', index)

    expect(second.rejected?.reason).toBe('Finish what is in front of you first.')
  })

  it('lets the place have only what the day means, not a held-back scene', () => {
    const index = withMarketScene(testContent(), {
      conditions: { all: [{ flag: 'market.held' }] },
    })
    const result = run(atUgarit(), 'act.ugarit.market', index)

    expect(result.rejected?.reason).toBe('Nothing is waiting for you there just now.')
  })
})
