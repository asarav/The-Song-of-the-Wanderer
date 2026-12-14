import { describe, expect, it } from 'vitest'

import { reduce } from '@engine/kernel'
import { openArcs } from '@engine/narrative'
import { createInitialState } from '@engine/state'
import { createDslContent } from '@engine/content'
import { RngCursor } from '@engine/rng'
import { loadContentIndex } from '@store/content'

const index = loadContentIndex()

/**
 * Every destination the pack ships, derived from the content rather than a list. A gate
 * keyed to the nine M9 ids would miss the tenth destination added after it, so the rule
 * is the same for all of them: a resident face with a scene, and no arc stranded by
 * waiting.
 */
const DESTINATIONS = [...index.destinations.keys()]

function contextAt(location: string) {
  const state = createInitialState({
    seed: `reach-${location}`,
    location,
    day: 100,
    money: 40,
    health: 8,
    capacity: 20,
  })
  openArcs(state, index)
  return {
    state,
    index,
    content: createDslContent(index),
    rng: new RngCursor(state.rng),
    events: [],
  }
}

describe('M9 destination reachability', () => {
  it('lets the traveller meet every resident face a destination casts, at a place', async () => {
    const problems: string[] = []

    for (const id of DESTINATIONS) {
      const destination = index.destinations.get(id)
      if (!destination) {
        problems.push(`${id}: missing`)
        continue
      }
      const cast = new Set<string>(destination.cast ?? [])
      for (const place of destination.places) for (const id of place.cast ?? []) cast.add(id)
      const speakers = [...cast].filter((entry) => index.characters.get(entry)?.dialogue)
      // A destination that casts nobody is a landing, not a household (Emar is authored
      // that way). The rule is structural: whoever the place casts must be reachable, so
      // a future destination cannot satisfy it by casting no one while its places do.
      if (cast.size > 0 && speakers.length === 0) {
        problems.push(`${destination.id}: no face with a scene`)
      }

      // A visitor may be cast and scheduled by an event (Amnit arrives for the collection).
      // The resident, who stands here every day, is the one the place screen promises.
      for (const character of speakers.filter(
        (entry) => index.characters.get(entry)?.home === destination.id,
      )) {
        const ctx = contextAt(destination.id)
        const result = reduce(ctx.state, { type: 'talkTo', character }, index)
        if (result.rejected) {
          problems.push(`${destination.id}: ${character} refused (${result.rejected.reason})`)
          continue
        }
        if (!result.state.narrative.pending) {
          problems.push(`${destination.id}: ${character} opened nothing`)
        }
      }
    }

    expect(problems).toEqual([])
  })

  it.each(DESTINATIONS)('strands no arc after three idle days at %s', (location) => {
    const ctx = contextAt(location)
    let state = ctx.state
    const stranded: string[] = []

    for (let day = 0; day < 3; day += 1) {
      const result = reduce(state, { type: 'advanceTime', days: 1 }, index)
      expect(result.rejected).toBeUndefined()
      state = result.state
      // A scene on screen is an answer owed, not an idle day; answer it away so the
      // director keeps running, as a player who walks past it would.
      if (state.narrative.pending) state.narrative.pending = null
    }

    for (const [id, arc] of Object.entries(state.narrative.arcStates)) {
      if (arc.stranded) stranded.push(`${id} (beat ${arc.current})`)
    }

    expect(stranded).toEqual([])
  })
})
