import { describe, expect, it } from 'vitest'

import type { ContentIndex } from '../content'
import { createInitialState } from '../state'
import { testContent } from '../testing'
import { deriveDestination } from './destination'

function state() {
  return createInitialState({ seed: 'destination-phase-001', location: 'dest.ugarit' })
}

/** The test pack with one authored phase state, without touching the shared pack. */
function withPhaseState(parts: { places?: string[]; destinations?: string[] }): ContentIndex {
  const index = testContent()
  const destination = index.destinations.get('dest.ugarit')
  if (!destination) throw new Error('fixture destination missing')
  index.destinations.set('dest.ugarit', {
    ...destination,
    phaseStates: [
      {
        phase: 'phase.levant.height',
        intro: 'A different opening.',
        places: parts.places ?? [],
      },
    ],
  })

  const phase = index.phases.get('phase.levant.height')
  if (!phase) throw new Error('fixture phase missing')
  if (parts.destinations) index.phases.set(phase.id, { ...phase, destinations: parts.destinations })
  return index
}

describe('phase states', () => {
  it('selects a place list from the phase in force', () => {
    const index = withPhaseState({ places: ['act.ugarit.market'] })
    const view = deriveDestination(state(), 'dest.ugarit', index)

    expect(view?.places.map((place) => place.id)).toEqual(['act.ugarit.market'])
    expect(view?.intro).toBe('A different opening.')
  })

  it('keeps the flat content when the destination has no phase state', () => {
    const index = testContent()
    const view = deriveDestination(state(), 'dest.ugarit', index)

    expect(view?.intro).toBe(index.destinations.get('dest.ugarit')?.intro)
    expect(view?.places.map((place) => place.id)).toEqual([
      'act.ugarit.market',
      'act.ugarit.harbour',
    ])
  })

  it('has no view at all for a destination its region phase does not have', () => {
    const index = withPhaseState({ destinations: ['dest.cyprus'] })
    expect(deriveDestination(state(), 'dest.ugarit', index)).toBeNull()
  })

  it('honours a stored phase override over the table', () => {
    const index = withPhaseState({ places: ['act.ugarit.market'] })
    const at = state()
    at.world.phaseOverrides['region.levant'] = 'phase.levant.other'

    // No authored state for the override, so the flat fields are the fallback.
    const view = deriveDestination(at, 'dest.ugarit', index)
    expect(view?.places.map((place) => place.id)).toEqual([
      'act.ugarit.market',
      'act.ugarit.harbour',
    ])
  })
})
