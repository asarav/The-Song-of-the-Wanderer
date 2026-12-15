/**
 * Walking into a place: which staged scene opens (M9r coverage).
 *
 * A place may hold more than one scene. The handler picks the highest priority, and the
 * alphabetically first id when two share a priority. The existing cases never put two
 * events at one place, so the ordering was never run; these cases do.
 */

import { describe, expect, it } from 'vitest'

import { EventSchema, type ContentIndex } from '../content'
import { createInitialState, type GameState } from '../state'
import { testContent } from '../testing'
import { reduce, type CommandResult } from './reduce'

function atUgarit(): GameState {
  return createInitialState({
    seed: 'visit-place-order-001',
    location: 'dest.ugarit',
    money: 20,
    capacity: 20,
    languages: { 'lang.akkadian': { xp: 25, tier: 'basic' } },
    knownRoutes: ['route.ugarit-cyprus', 'route.ugarit-inland'],
    knownDestinations: ['dest.ugarit', 'dest.cyprus'],
  })
}

function stage(index: ContentIndex, id: string, priority: number, scene: string): ContentIndex {
  const event = EventSchema.parse({
    id,
    kind: 'local',
    title: 'At the mats',
    scope: { destinations: ['dest.ugarit'] },
    conditions: { all: [] },
    priority,
    major: false,
    once: true,
    place: 'act.ugarit.market',
    scene,
    effects: [],
    provenance: { confidence: 'fictional', sources: [] },
  })
  index.events.set(event.id, event)
  return index
}

function run(state: GameState, place: string, index: ContentIndex): CommandResult {
  return reduce(state, { type: 'visitPlace', place }, index)
}

describe('visitPlace ordering', () => {
  it('opens the higher priority scene when two wait at one place', () => {
    const index = stage(testContent(), 'evt.test.market-a', 20, 'dlg.test.arrival')
    stage(index, 'evt.test.market-z', 40, 'dlg.test.arrival')
    const result = run(atUgarit(), 'act.ugarit.market', index)

    expect(result.rejected).toBeUndefined()
    expect(result.state.narrative.pending?.dialogue).toBe('dlg.test.arrival')
    expect(result.state.player.location).toBe('dest.ugarit')
  })

  it('breaks a priority tie by the earlier id', () => {
    const index = stage(testContent(), 'evt.test.market-b', 20, 'dlg.test.arrival')
    stage(index, 'evt.test.market-a', 20, 'dlg.test.arrival')
    const result = run(atUgarit(), 'act.ugarit.market', index)

    expect(result.rejected).toBeUndefined()
    expect(result.state.narrative.pending?.dialogue).toBe('dlg.test.arrival')
  })
})
