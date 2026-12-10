import { describe, expect, it } from 'vitest'

import { createDslContent } from '../content'
import { reduce } from '../kernel'
import type { KernelContext } from '../kernel'
import { RngCursor } from '../rng'
import { createInitialState } from '../state'
import { testContent } from '../testing'
import { plannedDays } from '../world'
import { continueJourney, generateSlots, planRoad, startJourney } from './journey'

const index = testContent()

function context(seed = 'journey-001'): KernelContext {
  const state = createInitialState({
    seed,
    location: 'dest.ugarit',
    money: 100,
    capacity: 20,
    languages: { 'lang.akkadian': { xp: 25, tier: 'basic' } },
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

const route = index.routes.get('route.ugarit-cyprus')
if (!route) throw new Error('test route missing')

describe('generateSlots', () => {
  it('draws one or two of the authored variants on each leg', () => {
    const slots = generateSlots(context(), route, 3, 10)
    expect(slots.length).toBeGreaterThanOrEqual(1)
    expect(slots.length).toBeLessThanOrEqual(2)
    expect(slots.every((slot) => slot.atDay >= 11 && slot.atDay <= 13)).toBe(true)
  })

  it('keeps slots in day order and does not duplicate a stop', () => {
    const slots = generateSlots(context(), route, 3, 10)
    const keys = slots.map((slot) => `${slot.atDay}:${slot.event}`)
    expect(new Set(keys).size).toBe(keys.length)
    expect([...slots].sort((a, b) => a.atDay - b.atDay)).toEqual(slots)
  })

  it('never carries a scene past the crossing', () => {
    const slots = generateSlots(context(), route, 3, 10)
    expect(slots.every((slot) => slot.atDay <= 13)).toBe(true)
  })

  it('does not repeat an encounter on one journey', () => {
    const repeated = {
      ...route,
      encountersPerJourney: { min: 6, max: 6 },
      encounters: [{ event: 'evt.squall', weight: 1 }],
    }
    const slots = generateSlots(context(), repeated, 5, 10)
    expect(slots.filter((slot) => slot.event === 'evt.squall')).toHaveLength(1)
  })

  it('is deterministic for the same state, seed and route', () => {
    const first = generateSlots(context(), route, 3, 10)
    const second = generateSlots(context(), route, 3, 10)
    expect(second).toEqual(first)
  })
})

describe('planRoad', () => {
  it('plans the days, legs and scenes that departure stores', () => {
    const mode = route.modes[0]!
    const planned = planRoad(context('journey-plan'), route, mode)
    const ctx = context('journey-plan')
    const journey = startJourney(ctx, route, mode.id)

    expect(planned.days).toBe(plannedDays(ctx.state, route, mode))
    expect(journey.arrivesAt - journey.departedAt).toBe(planned.days)
    expect(journey.legs).toEqual(planned.legs)
    expect(journey.slots).toEqual(planned.slots)
  })

  it('keeps an exact day multiple from floating point', () => {
    const mode = { ...route.modes[0]!, pace: 3 }
    const exact = {
      ...route,
      distance: 43.2,
      segments: [{ ...route.segments![0]!, kind: 'road' as const, days: 1 }],
      modes: [mode],
    }
    expect(plannedDays(context().state, exact, mode)).toBe(12)
  })
})

describe('leg boundaries', () => {
  it('runs the legs without a fixed waypoint stop', () => {
    const ctx = context('journey-boundary')
    const segment = route.segments?.[0]
    if (!segment) throw new Error('test route has no segments')
    const crossing = {
      ...route,
      id: 'route.test-two-legs',
      segments: [
        {
          ...segment,
          id: 'leg.test-one',
          name: 'First leg',
          days: 2,
          supplies: { food: 1, water: 2 },
        },
        {
          ...segment,
          id: 'leg.test-two',
          name: 'Second leg',
          days: 2,
          supplies: { food: 1, water: 2 },
        },
      ],
      modes: [{ ...route.modes[0]!, id: 'mode.test', days: 4, supplies: { food: 1, water: 2 } }],
      encounters: [{ event: 'evt.squall', weight: 1 }],
      encountersPerJourney: { min: 1, max: 1 },
      hazard: undefined,
      waypoints: [
        {
          id: 'way.test',
          name: 'The test stop',
          kind: 'camp' as const,
          afterDays: 2,
          description: 'A stop on the second day.',
        },
      ],
    }

    startJourney(ctx, crossing, 'mode.test', 4)
    const journey = ctx.state.narrative.journey
    if (!journey) throw new Error('journey did not start')
    expect(journey.legs).toHaveLength(2)
    expect(journey.slots.every((slot) => slot.atDay > 0 && slot.atDay <= 4)).toBe(true)
  })
})

describe('a conflict holds the road', () => {
  it('does not advance the crossing while a conflict is open', () => {
    const ctx = context('journey-conflict-pause')
    startJourney(ctx, route, 'mode.coastal', 4)
    const journey = ctx.state.narrative.journey
    if (!journey) throw new Error('journey did not start')
    journey.slots = []
    ctx.state.narrative.conflict = { encounter: 'conflict.road.bandits' } as never

    continueJourney(ctx)

    expect(ctx.state.calendar.day).toBe(0)
    expect(ctx.state.narrative.journey).not.toBeNull()
  })

  it('resumes the crossing when the traveller steps back from it', () => {
    const ctx = context('journey-conflict-resume')
    startJourney(ctx, route, 'mode.coastal', 4)
    const journey = ctx.state.narrative.journey
    if (!journey) throw new Error('journey did not start')
    journey.slots = []
    ctx.state.narrative.conflict = {
      encounter: 'conflict.road.bandits',
      ended: { kind: 'routed', peace: false, loot: true },
    } as never

    const left = reduce(ctx.state, { type: 'leaveConflict' }, index)

    expect(left.rejected).toBeUndefined()
    expect(left.state.narrative.conflict).toBeNull()
    expect(left.state.player.location).toBe('dest.cyprus')
  })
})

describe('collapse', () => {
  it('returns an exhausted traveller to the last port, two days and one cargo lighter', () => {
    const ctx = context('journey-collapse')
    ctx.state.player.inventory = [{ item: 'good.copper', quantity: 2 }]
    startJourney(ctx, route, 'mode.coastal', 5)
    ctx.state.player.health = 0
    ctx.state.player.flags['road.exhausted'] = true
    ctx.events = []

    continueJourney(ctx)

    expect(ctx.state.narrative.journey).toBeNull()
    expect(ctx.state.player.location).toBe('dest.ugarit')
    expect(ctx.state.player.health).toBe(2)
    expect(ctx.state.calendar.day).toBe(2)
    expect(ctx.state.player.inventory).toEqual([{ item: 'good.copper', quantity: 1 }])
    expect(ctx.state.player.flags['road.exhausted']).toBe(false)
    expect(ctx.events.map((event) => event.type)).toContain('JourneyCollapsed')
  })
})

describe('arriving somewhere unheard of', () => {
  it('learns the port on landing when only the road was known', () => {
    const ctx = context('journey-unknown-port')
    ctx.state.knowledge.knownDestinations = ['dest.ugarit']
    startJourney(ctx, route, 'mode.coastal', 4)
    const journey = ctx.state.narrative.journey
    if (!journey) throw new Error('journey did not start')
    journey.slots = []
    journey.nextSlot = 0
    ctx.events = []

    continueJourney(ctx)

    expect(ctx.state.player.location).toBe('dest.cyprus')
    expect(ctx.state.knowledge.knownDestinations).toContain('dest.cyprus')
  })
})

describe('dry arrival', () => {
  it('marks thirst when the waterskin is empty at the quay', () => {
    const ctx = context('journey-dry-arrival')
    startJourney(ctx, route, 'mode.coastal', 4)
    const journey = ctx.state.narrative.journey
    if (!journey) throw new Error('journey did not start')
    journey.slots = []
    journey.nextSlot = 0
    ctx.state.player.water = 0
    ctx.events = []

    continueJourney(ctx)

    expect(ctx.state.player.location).toBe('dest.cyprus')
    expect(ctx.state.narrative.journey).toBeNull()
    expect(ctx.state.player.afflictions.map((entry) => entry.id)).toContain('aff.thirst')
    expect(ctx.events.map((event) => event.type)).toContain('JourneyArrived')
    expect(ctx.events.map((event) => event.type)).toContain('AfflictionChanged')
  })
})
