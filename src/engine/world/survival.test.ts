import { describe, expect, it } from 'vitest'

import { createDslContent } from '../content'
import type { KernelContext } from '../kernel'
import { RngCursor } from '../rng'
import { createInitialState } from '../state'
import { testContent } from '../testing'
import { startJourney } from '../narrative'
import { legCost, performSurvivalAction, roadActionOptions } from './survival'

const index = testContent()
const route = index.routes.get('route.ugarit-cyprus')
if (!route) throw new Error('test route missing')

function travelling(seed: string): KernelContext {
  const state = createInitialState({
    seed,
    location: 'dest.ugarit',
    money: 100,
    capacity: 20,
    knownRoutes: ['route.ugarit-cyprus'],
    knownDestinations: ['dest.ugarit', 'dest.cyprus'],
  })
  return {
    state,
    index,
    content: createDslContent(index),
    rng: new RngCursor(state.rng),
    events: [],
  }
}

describe('who provisions the road', () => {
  it('leaves a carrier passage supplied by its master, not the traveller', () => {
    const ctx = travelling('carrier-supplies')
    const open = route.modes.find((mode) => mode.id === 'mode.open')
    if (!open) throw new Error('open mode missing')
    expect(legCost(ctx.state, open)).toEqual({ food: 0, water: 0 })

    startJourney(ctx, route, 'mode.open', 3)
    expect([ctx.state.player.food, ctx.state.player.water]).toEqual([5, 5])
  })

  it('still spends the traveller’s own day-counts on a self-supplied passage', () => {
    const ctx = travelling('self-supplies')
    const coastal = route.modes[0]
    if (!coastal) throw new Error('coastal mode missing')
    expect(legCost(ctx.state, coastal)).toEqual({ food: 1, water: 1 })

    startJourney(ctx, route, 'mode.coastal', 5)
    expect([ctx.state.player.food, ctx.state.player.water]).toEqual([4, 4])
  })
})

describe('road work', () => {
  it('turns a failed hunt into a dearer next leg, not an ending', () => {
    const ctx = travelling('road-hunt-failed')
    startJourney(ctx, route, 'mode.coastal', 5)
    const journey = ctx.state.narrative.journey
    if (!journey) throw new Error('journey missing')

    const before = journey.legs[journey.leg + 1]?.supplies.food ?? 0
    expect(performSurvivalAction(ctx, 'hunt')).toBeNull()
    expect(ctx.state.player.health).toBe(7)
    expect(ctx.state.player.flags['road.hunt-failed']).toBe(1)
    expect(journey.legs[journey.leg + 1]?.supplies.food).toBe(before + 1)
    expect(ctx.state.narrative.journey).not.toBeNull()
  })

  it('lets Foraging find game, then cook it without a second meter', () => {
    const ctx = travelling('road-hunt-cook')
    ctx.state.player.knacks.push({
      id: 'knack.foraging',
      day: 0,
      reason: 'A morning with the fishers',
    })
    startJourney(ctx, route, 'mode.coastal', 5)
    expect(performSurvivalAction(ctx, 'hunt')).toBeNull()
    expect(ctx.state.player.flags['road.game']).toBe(1)
    expect(ctx.state.player.food).toBe(5)
    expect(ctx.events.at(-1)).toMatchObject({
      type: 'SurvivalAction',
      outcome: expect.stringContaining('young boar'),
    })

    expect(performSurvivalAction(ctx, 'cook')).toBeNull()
    expect(ctx.state.player.food).toBe(8)
    expect(ctx.state.player.flags['road.game']).toBe(0)
  })

  it('turns a dry well into a dearer next leg', () => {
    const ctx = travelling('road-dry-well')
    startJourney(ctx, route, 'mode.coastal', 5)
    const journey = ctx.state.narrative.journey
    if (!journey) throw new Error('journey missing')

    const before = journey.legs[journey.leg + 1]?.supplies.water ?? 0
    expect(performSurvivalAction(ctx, 'gather')).toBeNull()
    expect(ctx.state.player.flags['road.dry-well']).toBe(1)
    expect(journey.legs[journey.leg + 1]?.supplies.water).toBe(before + 1)
  })

  it('makes camp once, and offers no button after that', () => {
    const ctx = travelling('road-camp')
    startJourney(ctx, route, 'mode.coastal', 5)
    expect(performSurvivalAction(ctx, 'camp')).toBeNull()
    expect(ctx.state.player.flags['road.camped']).toBe(1)
    expect(performSurvivalAction(ctx, 'camp')).toBe(
      'You have already made camp on this crossing.',
    )

    const camp = roadActionOptions(ctx.state).find((option) => option.id === 'camp')
    expect(camp?.available).toBe(false)
  })

  it('clears road-work flags when a new crossing begins', () => {
    const ctx = travelling('road-camp-reset')
    startJourney(ctx, route, 'mode.coastal', 5)
    expect(performSurvivalAction(ctx, 'camp')).toBeNull()
    expect(ctx.state.player.flags['road.camped']).toBe(1)

    startJourney(ctx, route, 'mode.coastal', 5)
    expect(ctx.state.player.flags['road.camped']).toBeUndefined()
    const camp = roadActionOptions(ctx.state).find((option) => option.id === 'camp')
    expect(camp?.available).toBe(true)
  })
})
