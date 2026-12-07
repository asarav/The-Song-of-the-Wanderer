import { describe, expect, it } from 'vitest'

import { loadContent } from '../../../tools/simulate'
import { advanceDaysLearning } from '../culture'
import { createDslContent } from '../content'
import { applyEffects } from '../dsl'
import type { KernelContext } from '../kernel'
import { RngCursor } from '../rng'
import { deserialize, serialize } from '../save'
import { createInitialState } from '../state'
import { testContent } from '../testing'
import { legCost, planLegs } from '../world'
import { continueJourney, startJourney } from './journey'

const index = testContent()
const route = index.routes.get('route.ugarit-cyprus')
if (!route) throw new Error('test route missing')

function travelling(seed = 'survival-001'): KernelContext {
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

describe('road supplies', () => {
  it('spends one leg at departure, and never an ordinary day', () => {
    const ctx = travelling('survival-no-tick')
    startJourney(ctx, route, 'mode.coastal', 5)
    expect([ctx.state.player.food, ctx.state.player.water]).toEqual([4, 4])

    // The next boundary is five days away. One leg is spent over those days, not
    // one day-count per day; a per-step drain would leave one, not three.
    const journey = ctx.state.narrative.journey
    if (!journey) throw new Error('journey missing')
    journey.slots = []
    continueJourney(ctx)
    expect([ctx.state.player.food, ctx.state.player.water]).toEqual([3, 3])
    expect(ctx.state.calendar.day).toBeGreaterThanOrEqual(5)
  })

  it('spends one fewer food or water on the same leg for each knack', () => {
    const cases = [
      { knacks: [] as const, food: 4, water: 4 },
      { knacks: ['knack.foraging'] as const, food: 5, water: 4 },
      { knacks: ['knack.wayfinding'] as const, food: 4, water: 5 },
      { knacks: ['knack.foraging', 'knack.wayfinding'] as const, food: 5, water: 5 },
    ]

    for (const expected of cases) {
      const ctx = travelling(`survival-knack-${expected.knacks.join('-') || 'none'}`)
      for (const id of expected.knacks) {
        ctx.state.player.knacks.push({ id, day: 0, reason: 'A morning with the crew' })
      }
      startJourney(ctx, route, 'mode.coastal', 5)
      expect([ctx.state.player.food, ctx.state.player.water]).toEqual([
        expected.food,
        expected.water,
      ])
    }
  })

  it('does not spend supplies or health on an ordinary day at sea', () => {
    const ctx = travelling('survival-ordinary-day')
    startJourney(ctx, route, 'mode.coastal', 5)
    expect([ctx.state.player.food, ctx.state.player.water, ctx.state.player.health]).toEqual([
      4,
      4,
      8,
    ])

    advanceDaysLearning(ctx, 1)
    expect([ctx.state.player.food, ctx.state.player.water, ctx.state.player.health]).toEqual([
      4,
      4,
      8,
    ])
  })

  it('keeps health unchanged across every leg boundary and ordinary day', () => {
    const ctx = travelling('survival-health-boundaries')
    startJourney(ctx, route, 'mode.coastal', 5)
    const journey = ctx.state.narrative.journey
    if (!journey) throw new Error('journey missing')
    journey.slots = []

    let guard = 0
    while (ctx.state.narrative.journey && guard < 20) {
      continueJourney(ctx)
      guard += 1
    }
    expect(ctx.state.player.location).toBe('dest.cyprus')
    expect(ctx.state.player.health).toBe(8)

    advanceDaysLearning(ctx, 3)
    expect(ctx.state.player.health).toBe(8)
  })

  it('spends the next leg only when its boundary is crossed', () => {
    const ctx = travelling('survival-boundary')
    startJourney(ctx, route, 'mode.coastal', 5)
    const journey = ctx.state.narrative.journey
    if (!journey) throw new Error('journey missing')
    journey.slots = []
    journey.nextSlot = 0
    const firstLegEnd = journey.legs[0]?.endsAt ?? 1

    // Stand on the day before the next boundary. No supply has been spent yet.
    ctx.state.calendar.day = firstLegEnd - 1
    expect(ctx.state.player.food).toBe(4)

    continueJourney(ctx)
    expect([ctx.state.player.food, ctx.state.player.water]).toEqual([3, 3])
    expect(ctx.state.calendar.day).toBeGreaterThanOrEqual(firstLegEnd)
  })

  it('round-trips mid-journey with health and both day-counts', () => {
    const ctx = travelling('survival-save')
    startJourney(ctx, route, 'mode.coastal', 5)
    const journey = ctx.state.narrative.journey
    if (!journey) throw new Error('journey missing')

    const loaded = deserialize(serialize(ctx.state, { savedAt: '2026-12-04T00:00:00.000Z' }))
    expect(loaded.ok).toBe(true)
    if (!loaded.ok) return
    expect(loaded.state.player.health).toBe(ctx.state.player.health)
    expect(loaded.state.player.food).toBe(4)
    expect(loaded.state.player.water).toBe(4)
    expect(loaded.state.narrative.journey?.leg).toBe(0)
    expect(loaded.state.narrative.journey?.legs).toHaveLength(journey.legs.length)
  })

  it('inflicts hunger and thirst at zero and clears them when supplied', () => {
    const ctx = travelling('survival-conditions')
    ctx.state.player.food = 1
    ctx.state.player.water = 1
    startJourney(ctx, route, 'mode.coastal', 5)

    expect(ctx.state.player.food).toBe(0)
    expect(ctx.state.player.water).toBe(0)
    expect(ctx.state.player.afflictions.map((entry) => entry.id)).toEqual([
      'aff.hunger',
      'aff.thirst',
    ])

    applyEffects([{ food: 1 }, { water: 1 }], ctx)
    expect(ctx.state.player.food).toBe(1)
    expect(ctx.state.player.water).toBe(1)
    expect(ctx.state.player.afflictions).toEqual([])
  })

  it('clears hunger and thirst through the authored spring scene', async () => {
    const ctx = travelling('survival-spring')
    ctx.state.player.food = 1
    ctx.state.player.water = 1
    startJourney(ctx, route, 'mode.coastal', 5)
    expect(ctx.state.player.afflictions.map((entry) => entry.id)).toEqual([
      'aff.hunger',
      'aff.thirst',
    ])

    const authored = await loadContent()
    const spring = authored.dialogues.get('dlg.road.water')
    const seep = spring?.nodes['muddy-spring']
    if (!seep || !('choices' in seep)) throw new Error('spring scene missing')
    const choice = seep.choices.find((entry) => entry.id === 'water-spring-wait-turn')
    if (!choice?.effects) throw new Error('spring choice missing')

    applyEffects(choice.effects, ctx)
    expect(ctx.state.player.food).toBeGreaterThan(1)
    expect(ctx.state.player.water).toBeGreaterThan(1)
    expect(ctx.state.player.afflictions).toEqual([])
  })

  it('lets an authored scene take health without a per-step drain', () => {
    const ctx = travelling('survival-health')
    applyEffects([{ health: -2 }], ctx)
    expect(ctx.state.player.health).toBe(6)
    applyEffects([{ health: 2 }], ctx)
    expect(ctx.state.player.health).toBe(8)
  })
})

describe('leg plan and knack hooks', () => {
  it('reads leg costs and reducers from content, not from the screen', () => {
    const ctx = travelling('survival-content')
    const mode = route.modes[0]
    if (!mode) throw new Error('mode missing')
    const plain = legCost(ctx.state, mode)
    expect(plain).toEqual({ food: 1, water: 1 })

    ctx.state.player.knacks.push(
      { id: 'knack.foraging', day: 0, reason: 'A morning with the fishers' },
      { id: 'knack.wayfinding', day: 0, reason: 'A master read the water' },
    )
    expect(legCost(ctx.state, mode)).toEqual({ food: 0, water: 0 })
  })

  it('builds three authored boundaries from the ordered segments', () => {
    const ctx = travelling('survival-legs')
    const mode = route.modes[0]
    if (!mode) throw new Error('mode missing')
    const legs = planLegs(ctx.state, route, mode, 1)
    expect(legs.map((leg) => leg.id)).toEqual(['leg.coast', 'leg.open'])
    expect(legs.at(-1)?.endsAt).toBe(1 + mode.days)
  })
})
