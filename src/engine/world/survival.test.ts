import { describe, expect, it } from 'vitest'

import { createDslContent } from '../content'
import type { KernelContext } from '../kernel'
import { RngCursor } from '../rng'
import { createInitialState } from '../state'
import { testContent } from '../testing'
import { startJourney } from '../narrative'
import {
  grainInHold,
  legCost,
  performSurvivalAction,
  roadActionOptions,
  spendSupplies,
} from './survival'

const index = testContent()
const route = index.routes.get('route.ugarit-cyprus')
if (!route) throw new Error('test route missing')
const road = index.routes.get('route.ugarit-inland')
if (!road) throw new Error('test road missing')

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

/** The inland road, for the day's choices that need ground under them. */
function walking(seed: string): KernelContext {
  const state = createInitialState({
    seed,
    location: 'dest.ugarit',
    money: 100,
    capacity: 20,
    knownRoutes: ['route.ugarit-inland'],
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

  it('keeps grain as cargo while Food covers the leg', () => {
    const ctx = travelling('grain-cargo')
    ctx.state.player.inventory.push({ item: 'good.grain', quantity: 3 })

    startJourney(ctx, route, 'mode.coastal', 5)

    expect([ctx.state.player.food, ctx.state.player.water]).toEqual([4, 4])
    expect(grainInHold(ctx.state)).toBe(3)
    expect(ctx.events.some((event) => event.type === 'GrainOpened')).toBe(false)
  })

  it('opens one grain only when Food runs out, and says so', () => {
    const ctx = travelling('grain-last-resort')
    ctx.state.player.food = 0
    ctx.state.player.inventory.push({ item: 'good.grain', quantity: 3 })

    startJourney(ctx, route, 'mode.coastal', 5)

    expect([ctx.state.player.food, ctx.state.player.water]).toEqual([0, 4])
    expect(grainInHold(ctx.state)).toBe(2)
    expect(ctx.events).toContainEqual({
      type: 'GrainOpened',
      measures: 1,
      food: 0,
      grain: 2,
      reason: 'leg',
    })
    expect(ctx.state.player.afflictions.some((entry) => entry.id === 'aff.hunger')).toBe(false)
  })

  it('stops drawing grain at the shortfall and leaves hunger when the reserve is gone', () => {
    const ctx = travelling('grain-shortfall')
    ctx.state.player.food = 1
    ctx.state.player.inventory.push({ item: 'good.grain', quantity: 1 })

    spendSupplies(ctx, { food: 3, water: 1 }, 'leg')

    expect([ctx.state.player.food, ctx.state.player.water]).toEqual([0, 4])
    expect(grainInHold(ctx.state)).toBe(0)
    expect(ctx.events).toContainEqual({
      type: 'GrainOpened',
      measures: 1,
      food: 0,
      grain: 0,
      reason: 'leg',
    })
    expect(ctx.state.player.afflictions.some((entry) => entry.id === 'aff.hunger')).toBe(true)
  })
})

describe('road work', () => {
  it('turns a failed hunt on land into a dearer next leg, not an ending', () => {
    const ctx = walking('road-hunt-failed')
    startJourney(ctx, road, 'mode.walking', 5)
    const journey = ctx.state.narrative.journey
    if (!journey) throw new Error('journey missing')

    // The inland road plans one leg, and the engine's failure lands on the next leg or the
    // last one when there is no next leg. Read the same leg the engine writes.
    const nextLeg = (): { supplies: { food: number } } | undefined =>
      journey.legs[Math.min(journey.leg + 1, journey.legs.length - 1)]
    const before = nextLeg()?.supplies.food ?? 0
    expect(performSurvivalAction(ctx, 'hunt')).toBeNull()
    expect(ctx.state.player.health).toBe(7)
    expect(ctx.state.player.flags['road.hunt-failed']).toBe(1)
    expect(nextLeg()?.supplies.food).toBe(before + 1)
    expect(ctx.state.narrative.journey).not.toBeNull()
  })

  it('lets Foraging find game on land, then cook it without a second meter', () => {
    const ctx = walking('road-hunt-cook')
    ctx.state.player.knacks.push({
      id: 'knack.foraging',
      day: 0,
      reason: 'A morning with the fishers',
    })
    startJourney(ctx, road, 'mode.walking', 5)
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

  it('fishes on water without asking for Foraging, then cooks the catch', () => {
    const ctx = travelling('road-fish-cook')
    startJourney(ctx, route, 'mode.coastal', 5)
    expect(ctx.state.player.flags['road.game']).toBeUndefined()

    expect(performSurvivalAction(ctx, 'fish')).toBeNull()
    expect(ctx.state.player.flags['road.game']).toBe(1)
    expect(ctx.state.player.food).toBe(4)
    expect(ctx.events.at(-1)).toMatchObject({
      type: 'SurvivalAction',
      action: 'fish',
      outcome: expect.stringContaining('fat fish'),
    })

    expect(performSurvivalAction(ctx, 'cook')).toBeNull()
    expect(ctx.state.player.food).toBe(7)
    expect(ctx.state.player.flags['road.game']).toBe(0)
    expect(ctx.events.at(-1)).toMatchObject({ outcome: expect.stringContaining('galley fire') })
  })

  it('gives no hunt on water and no line on land', () => {
    const sea = travelling('road-no-hunt')
    startJourney(sea, route, 'mode.coastal', 5)
    expect(performSurvivalAction(sea, 'hunt')).toBe(
      'A boat gives no ground to hunt on. Fish instead.',
    )

    const land = walking('road-no-fish')
    startJourney(land, road, 'mode.walking', 5)
    expect(performSurvivalAction(land, 'fish')).toBe('There is no water here to fish.')
  })

  it('offers the fishing line first on water and the hunt first on land', () => {
    const sea = travelling('road-options-sea')
    const atSea = roadActionOptions(sea.state, true)
    expect(atSea.map((option) => option.id)).toEqual(['fish', 'gather', 'camp', 'cook'])
    expect(atSea[0]?.label).toBe('Fish from the deck')
    expect(atSea[3]?.label).toBe('Cook the catch')
    expect(atSea[3]?.reason).toBe('Fish first.')

    const onLand = roadActionOptions(walking('road-options-land').state)
    expect(onLand.map((option) => option.id)).toEqual(['hunt', 'gather', 'camp', 'cook'])
    expect(onLand[0]?.label).toBe('Hunt for game')
    expect(onLand[3]?.label).toBe('Cook the game')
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
    expect(performSurvivalAction(ctx, 'camp')).toBe('You have already made camp on this crossing.')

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
