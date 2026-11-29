import { describe, expect, it } from 'vitest'

import { quoteSell, hagglingTier } from '../economy'
import type { TravelModeDef } from '../content'
import { createInitialState, type GameState } from '../state'
import { testContent } from '../testing'
import { journeyFare, quoteTravel, routeTolls } from '../world'

const index = testContent()
const route = index.routes.get('route.ugarit-cyprus')!
const coastal = route.modes.find((mode) => mode.id === 'mode.coastal')!
const cyprus = index.destinations.get('dest.cyprus')!

function fresh(): GameState {
  const state = createInitialState({ seed: 'knacks', location: 'dest.ugarit' })
  // The crossing has to be known before a fare can be quoted at all.
  state.knowledge.knownRoutes.push(route.id)
  state.knowledge.knownDestinations.push('dest.cyprus')
  return state
}

function withKnack(state: GameState, id: 'knack.road-fare' | 'knack.bargain'): GameState {
  state.player.knacks.push({ id, day: 0, reason: 'A test beat' })
  return state
}

describe('the road fare', () => {
  it('takes exactly one shekel off the quoted fare', () => {
    const plain = fresh()
    const taught = withKnack(fresh(), 'knack.road-fare')

    expect(journeyFare(plain, coastal)).toBe(coastal.baseCost)
    expect(journeyFare(taught, coastal)).toBe(coastal.baseCost - 1)
  })

  it('never takes a fare below nothing, and never touches the tolls', () => {
    const taught = withKnack(fresh(), 'knack.road-fare')
    const free: TravelModeDef = {
      id: 'mode.test.free',
      name: 'A free passage',
      days: 1,
      baseCost: 0,
      capacity: 20,
      description: 'No fare at all.',
    }

    expect(journeyFare(taught, free)).toBe(0)
    expect(routeTolls(taught, route, index)).toEqual(routeTolls(fresh(), route, index))
  })

  it('is the difference between being able to pay and not', () => {
    const tolls = routeTolls(fresh(), route, index).reduce((sum, toll) => sum + toll.amount, 0)
    const plain = fresh()
    plain.player.money = coastal.baseCost + tolls - 1
    const taught = withKnack(fresh(), 'knack.road-fare')
    taught.player.money = coastal.baseCost + tolls - 1

    expect(quoteTravel(plain, route.id, coastal.id, index).ok).toBe(false)
    expect(quoteTravel(taught, route.id, coastal.id, index).ok).toBe(true)
  })
})

describe('a tongue for the scale', () => {
  it('steps the haggling tier once, never twice', () => {
    const state = fresh()
    state.player.languages['lang.akkadian'] = { xp: 25, tier: 'basic' }
    expect(hagglingTier(state, cyprus)).toBe('basic')

    withKnack(state, 'knack.bargain')
    expect(hagglingTier(state, cyprus)).toBe('conversational')
  })

  it('caps at the top tier rather than inventing another', () => {
    const state = withKnack(fresh(), 'knack.bargain')
    state.player.languages['lang.akkadian'] = { xp: 400, tier: 'deep' }
    expect(hagglingTier(state, cyprus)).toBe('deep')
  })

  it('cannot lift a traveller who speaks nothing here', () => {
    const state = withKnack(fresh(), 'knack.bargain')
    // No language in common: the knack steps from unfamiliar to basic, not further.
    expect(hagglingTier(state, cyprus)).toBe('basic')
  })
})

describe('earned, not ground out', () => {
  it('twenty identical trades grant nothing', () => {
    const state = fresh()
    state.player.inventory.push({ item: 'good.grain', quantity: 1 })

    for (let i = 0; i < 20; i += 1) {
      quoteSell(state, cyprus, index, 'good.grain', 1)
    }

    expect(state.player.knacks).toEqual([])
  })
})
