import { join } from 'node:path'
import { beforeAll, describe, expect, it } from 'vitest'

import { buildContentIndex, createDslContent, type ContentIndex } from '../content'
import type { DomainEvent } from '../kernel'
import { RngCursor } from '../rng'
import { createInitialState, type GameState } from '../state'
import { loadPacks } from '../../../tools/content-lint'
import { commitCrime, type CrimeContext } from './engine'

let index: ContentIndex

beforeAll(async () => {
  const { packs } = await loadPacks(join(process.cwd(), 'src', 'content'))
  index = buildContentIndex(packs).index
})

function context(state: GameState): CrimeContext {
  return {
    state,
    events: [] as DomainEvent[],
    content: createDslContent(index),
    rng: new RngCursor(state.rng),
  }
}

describe('commitCrime refusals and variants', () => {
  it('refuses after the run is over, an unknown act, a broken requirement and the wrong place', () => {
    const over = createInitialState({
      seed: 'crime-refuse-1',
      location: 'dest.ugarit',
      difficulty: 'perilous',
    })
    over.player.health = 0
    expect(commitCrime(context(over), 'crime.ugarit.market-steal')).toEqual({
      reason: 'The run is over.',
    })

    const fresh = createInitialState({ seed: 'crime-refuse-2', location: 'dest.ugarit' })
    expect(commitCrime(context(fresh), 'crime.none')).toEqual({
      reason: 'That is not a crime anyone here has heard of.',
    })

    const collapsed = createInitialState({ seed: 'crime-refuse-3', location: 'dest.ugarit' })
    collapsed.narrative.collapse = { region: 'region.levant', day: 1 } as never
    const refused = commitCrime(context(collapsed), 'crime.ugarit.market-steal')
    expect('reason' in refused && refused.reason.length > 0).toBe(true)

    const far = createInitialState({ seed: 'crime-refuse-4', location: 'dest.cyprus' })
    expect(commitCrime(context(far), 'crime.ugarit.market-steal')).toEqual({
      reason: 'This is not the place for it.',
    })
  })

  it('allows one attempt a day, and the second finds the stall watched', () => {
    const state = createInitialState({ seed: 'crime-day', location: 'dest.ugarit' })
    const first = commitCrime(context(state), 'crime.ugarit.market-steal')
    expect('outcome' in first).toBe(true)
    const paid = state.player.money

    const second = commitCrime(context(state), 'crime.ugarit.market-steal')
    expect(second).toEqual({
      reason:
        'The broker has his eyes on the stall now, and the scale hand has stopped counting. Not twice in one day.',
    })
    expect(state.player.money).toBe(paid)

    state.calendar.day += 1
    const tomorrow = commitCrime(context(state), 'crime.ugarit.market-steal')
    expect('outcome' in tomorrow).toBe(true)
  })

  it('records a witness with no standing band to lower, and no conflict when none is authored', () => {
    const state = createInitialState({ seed: 'crime-witness', location: 'dest.ugarit' })
    state.player.flags['market.busy'] = true
    const result = commitCrime(context(state), 'crime.ugarit.market-steal')
    expect('outcome' in result && result.outcome.witnessed).toBe(true)
    if (!('outcome' in result)) return
    expect(result.outcome.standing).toBeNull()
    expect(result.outcome.witness?.faction).toBe('faction.ugarit.merchants')
    expect(result.outcome.encounter).toBe('conflict.ugarit.guards')

    const missing = createInitialState({ seed: 'crime-no-conflict', location: 'dest.ugarit' })
    missing.player.flags['market.busy'] = true
    index.crimes.set('crime.test.no-conflict', {
      ...index.crimes.get('crime.ugarit.market-steal')!,
      id: 'crime.test.no-conflict',
      response: { encounter: 'conflict.test.missing' },
      payoff: { goods: [{ item: 'good.grain', quantity: 1 }] },
    })
    const opened = commitCrime(context(missing), 'crime.test.no-conflict')
    expect('outcome' in opened && opened.outcome.encounter).toBeNull()
    expect(missing.narrative.conflict).toBeNull()
    expect(missing.player.inventory.some((entry) => entry.item === 'good.grain')).toBe(true)
    index.crimes.delete('crime.test.no-conflict')
  })

  it('falls back to the square watching when a crime carries no repeat line', () => {
    const state = createInitialState({ seed: 'crime-repeat-default', location: 'dest.ugarit' })
    const plain = { ...index.crimes.get('crime.ugarit.market-steal')!, id: 'crime.test.no-repeat' }
    delete plain.repeat
    index.crimes.set('crime.test.no-repeat', plain)
    const first = commitCrime(context(state), 'crime.test.no-repeat')
    expect('outcome' in first).toBe(true)
    const second = commitCrime(context(state), 'crime.test.no-repeat')
    expect(second).toEqual({ reason: 'Not twice in one day, with the square watching.' })
    index.crimes.delete('crime.test.no-repeat')
  })
})
