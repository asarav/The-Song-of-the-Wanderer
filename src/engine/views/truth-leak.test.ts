/**
 * The ARCHITECTURE §8 suite.
 *
 * Every read model is asked the same question: does it show something the traveller has
 * not learned? These are deliberately blunt checks over the serialized view, so a new
 * field that happens to carry truth is caught even if nobody thought to assert it.
 */

import { describe, expect, it } from 'vitest'

import { createInitialState } from '../state'
import { testContent } from '../testing'
import { deriveDayContext } from '../world'
import { deriveDestination } from './destination'
import { deriveSelf } from './self'
import { deriveWorldMap } from './map'

const index = testContent()

function state() {
  const at = createInitialState({ seed: 'truth-leak-001', location: 'dest.ugarit' })
  // Truth the traveller has not been told: a changed fact, a closed road, a scheduled
  // event, and a dead character.
  at.world.facts.push({ fact: 'ugarit.gate-count', validFrom: 0, source: 'test' })
  at.world.routeStates['route.ugarit-cyprus'] = 'closed'
  const event = [...index.events.keys()][0]
  if (event) at.world.scheduled.push({ event, dueDay: 0, source: 'test' })
  const character = [...index.characters.keys()][0]
  if (character) {
    at.narrative.characterStates[character] = {
      status: 'dead',
      location: 'dest.ugarit',
      age: 'unknown',
      relationships: {},
      flags: {},
    }
  }
  return at
}

describe('read models do not leak world truth', () => {
  it('the day context hides an event the traveller never learned of', () => {
    const context = deriveDayContext(state(), 'region.levant', index)
    expect(context.activeEvents).toEqual([])
  })

  it('the destination screen hides an unlearned road and its closure reason', () => {
    const view = JSON.stringify(deriveDestination(state(), 'dest.ugarit', index))
    expect(view).not.toContain('route.ugarit-cyprus')
    expect(view).not.toContain('closed')
  })

  it('the self view does not show a fact the traveller was never told', () => {
    const view = JSON.stringify(deriveSelf(state(), index))
    expect(view).not.toContain('ugarit.gate-count')
  })

  it('the world map shows only places whose region the traveller knows', () => {
    const view = JSON.stringify(deriveWorldMap(state(), index))
    expect(view).not.toContain('"secret')
  })
})
