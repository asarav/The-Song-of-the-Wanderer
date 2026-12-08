import { describe, expect, it } from 'vitest'

import type { ContentIndex, RouteServiceDef } from '../content'
import { createInitialState, type GameState } from '../state'
import { testContent } from '../testing'
import { routeTolls } from '../world'
import { reduce } from './reduce'

const ROUTE = 'route.ugarit-cyprus'
const SERVICE = 'service.test-ferry'

function withFerry(overrides: Partial<RouteServiceDef> = {}): ContentIndex {
  const index = testContent()
  const route = index.routes.get(ROUTE)
  if (!route) throw new Error('test route missing')
  index.routes.set(ROUTE, {
    ...route,
    services: [
      {
        id: SERVICE,
        name: 'The morning ferry',
        mode: 'mode.coastal',
        owner: { kind: 'faction', id: 'faction.ugarit.palace' },
        capacity: 20,
        every: 7,
        offset: 2,
        ...overrides,
      },
    ],
  })
  return index
}

function state(day = 0, money = 100): GameState {
  const fresh = createInitialState({
    seed: 'booking-001',
    location: 'dest.ugarit',
    money,
    day,
    capacity: 20,
    languages: { 'lang.akkadian': { xp: 25, tier: 'basic' } },
    knownRoutes: [ROUTE],
    knownDestinations: ['dest.ugarit', 'dest.cyprus'],
  })
  fresh.player.inventory.push({ item: 'good.grain', quantity: 1 })
  return fresh
}

function book(index: ContentIndex, from = state()) {
  return reduce(from, { type: 'book', route: ROUTE, service: SERVICE }, index)
}

function withCaravan(
  size: 'large' | 'small',
  overrides: Partial<RouteServiceDef> = {},
): ContentIndex {
  const index = testContent()
  const destination = index.destinations.get('dest.ugarit')
  const route = index.routes.get(ROUTE)
  const walk = route?.modes[0]
  if (!destination || !route || !walk) throw new Error('test content missing')
  index.destinations.set(destination.id, {
    ...destination,
    size,
    kind: size === 'large' ? 'city' : 'port',
  })
  index.routes.set(ROUTE, {
    ...route,
    modes: [
      {
        ...walk,
        id: 'mode.caravan',
        name: 'Caravan',
        days: 8,
        baseCost: 3,
        capacity: 20,
        description: 'A test caravan.',
      },
    ],
    services: [
      {
        id: SERVICE,
        name: 'The inland caravan',
        mode: 'mode.caravan',
        owner: { kind: 'faction', id: 'faction.ugarit.merchants' },
        capacity: 20,
        every: 5,
        offset: 1,
        ...overrides,
      },
    ],
  })
  return index
}

function types(result: ReturnType<typeof reduce>): string[] {
  return result.events.map((entry) => entry.event.type)
}

describe('booking a scheduled passage', () => {
  it('takes the next sailing and pays the fare once', () => {
    const index = withFerry()
    const result = book(index)

    expect(result.rejected).toBeUndefined()
    expect(result.state.narrative.booking).toMatchObject({
      service: SERVICE,
      route: ROUTE,
      mode: 'mode.coastal',
      departureDay: 2,
      farePaid: 8,
    })
    expect(result.state.player.money).toBe(92)
    expect(types(result)).toContain('PassageBooked')
    expect(result.events).toContainEqual({
      sequence: expect.any(Number),
      event: {
        type: 'PassageBooked',
        route: ROUTE,
        service: SERVICE,
        departureDay: 2,
        fare: 8,
      },
    })
  })

  it('refuses a departure whose hold is smaller than the cargo', () => {
    const index = withFerry({ capacity: 1 })
    const loaded = state()
    loaded.player.inventory = [{ item: 'good.grain', quantity: 3 }]

    expect(book(index, loaded).rejected?.reason).toBe('Your cargo is too heavy for this passage.')
  })

  it('refuses a cancelled sailing with its authored note', () => {
    const index = withFerry({ cancelWhen: { flag: 'test.closed' }, cancelNote: 'No boat today.' })
    const closed = state()
    closed.player.flags['test.closed'] = true

    expect(book(index, closed).rejected?.reason).toBe('No boat today.')
    expect(closed.narrative.booking).toBeNull()
  })

  it('will not board before the departure day', () => {
    const index = withFerry()
    const booked = book(index)

    const early = reduce(
      booked.state,
      { type: 'travel', route: ROUTE, mode: 'mode.coastal' },
      index,
    )
    expect(early.rejected?.reason).toBe('Your passage has not left yet.')
  })

  it('boards on the day without paying the fare twice', () => {
    const index = withFerry()
    const booked = book(index)
    const route = index.routes.get(ROUTE)
    if (!route) throw new Error('test route missing')
    const tolls = routeTolls(booked.state, route, index).reduce((sum, toll) => sum + toll.amount, 0)

    const waited = reduce(booked.state, { type: 'advanceTime', days: 2 }, index)
    expect(waited.rejected).toBeUndefined()
    expect(waited.state.narrative.booking).not.toBeNull()

    const boarded = reduce(
      waited.state,
      { type: 'travel', route: ROUTE, mode: 'mode.coastal' },
      index,
    )
    expect(boarded.rejected).toBeUndefined()
    expect(types(boarded)).toContain('JourneyStarted')
    expect(boarded.state.player.money).toBe(92 - tolls)
    expect(boarded.state.narrative.booking).toBeNull()
  })

  it('needs a place aboard once a route runs to a schedule', () => {
    const index = withFerry()
    const direct = reduce(state(), { type: 'travel', route: ROUTE, mode: 'mode.coastal' }, index)

    expect(direct.rejected?.reason).toBe('Take a place aboard before you travel.')
  })

  it('refuses a resident caravan at a small settlement and a passing one from the far end', () => {
    expect(book(withCaravan('small')).rejected?.reason).toBe('No caravan is leaving from here.')

    const far = withCaravan('small', {
      passing: true,
      origin: 'dest.cyprus',
      availableWhen: { all: [] },
    })
    expect(book(far).rejected?.reason).toBe('No caravan is leaving from here.')
  })

  it('books a resident caravan at a city authored large', () => {
    const index = withCaravan('large')
    expect(index.destinations.get('dest.ugarit')?.kind).toBe('city')
    const booked = book(index)

    expect(booked.rejected).toBeUndefined()
    expect(booked.state.narrative.booking).toMatchObject({ service: SERVICE, route: ROUTE })
    expect(booked.state.player.money).toBe(97)
  })

  it('refunds a passing caravan when the merchant leaves before the day', () => {
    const index = withCaravan('small', {
      passing: true,
      origin: 'dest.ugarit',
      availableWhen: { flag: 'merchant.present' },
    })
    const here = state()
    here.player.flags['merchant.present'] = true
    const booked = book(index, here)
    expect(booked.rejected).toBeUndefined()
    expect(booked.state.narrative.booking).not.toBeNull()
    expect(booked.state.player.money).toBe(97)

    booked.state.player.flags['merchant.present'] = false
    const waited = reduce(booked.state, { type: 'advanceTime', days: 1 }, index)
    expect(types(waited)).toContain('PassageCancelled')
    expect(waited.state.narrative.booking).toBeNull()
    expect(waited.state.player.money).toBe(100)
  })

  it('refunds a stale passing booking from the travel path too', () => {
    const index = withCaravan('small', {
      passing: true,
      origin: 'dest.ugarit',
      availableWhen: { flag: 'merchant.present' },
    })
    const here = state()
    here.player.flags['merchant.present'] = true
    const booked = book(index, here)
    expect(booked.rejected).toBeUndefined()

    booked.state.player.flags['merchant.present'] = false
    const boarded = reduce(
      booked.state,
      { type: 'travel', route: ROUTE, mode: 'mode.caravan' },
      index,
    )
    expect(boarded.rejected).toBeUndefined()
    expect(types(boarded)).toContain('PassageCancelled')
    expect(boarded.state.narrative.booking).toBeNull()
    expect(boarded.state.player.money).toBe(100)
  })

  it('refunds a cancellation found while boarding', () => {
    const index = withFerry({ cancelWhen: { flag: 'test.closed' }, cancelNote: 'No boat today.' })
    const booked = book(index)
    booked.state.player.flags['test.closed'] = true

    const boarded = reduce(
      booked.state,
      { type: 'travel', route: ROUTE, mode: 'mode.coastal' },
      index,
    )
    expect(boarded.rejected).toBeUndefined()
    expect(types(boarded)).toContain('PassageCancelled')
    expect(boarded.state.narrative.booking).toBeNull()
    expect(boarded.state.player.money).toBe(100)
  })

  it('clears a passage already missed when boarding', () => {
    const index = withFerry()
    const booked = book(index)
    booked.state.calendar.day = 3

    const boarded = reduce(
      booked.state,
      { type: 'travel', route: ROUTE, mode: 'mode.coastal' },
      index,
    )
    expect(boarded.rejected).toBeUndefined()
    expect(types(boarded)).toContain('PassageMissed')
    expect(boarded.state.narrative.booking).toBeNull()
    expect(boarded.state.player.money).toBe(92)
  })

  it('refunds a booking whose service has vanished from the route', () => {
    const index = withFerry()
    const booked = book(index)
    const route = index.routes.get(ROUTE)
    if (!route) throw new Error('test route missing')
    index.routes.set(ROUTE, { ...route, services: [] })

    const boarded = reduce(
      booked.state,
      { type: 'travel', route: ROUTE, mode: 'mode.coastal' },
      index,
    )
    expect(boarded.rejected).toBeUndefined()
    expect(types(boarded)).toContain('PassageCancelled')
    expect(boarded.state.narrative.booking).toBeNull()
    expect(boarded.state.player.money).toBe(100)
  })
})

describe('trouble on a booked passage', () => {
  it('returns the fare once when the carrier cancels before the day', () => {
    const index = withFerry({ cancelWhen: { flag: 'test.closed' }, cancelNote: 'No boat today.' })
    const booked = book(index)
    booked.state.player.flags['test.closed'] = true

    const waited = reduce(booked.state, { type: 'advanceTime', days: 2 }, index)
    expect(types(waited)).toContain('PassageCancelled')
    expect(waited.state.narrative.booking).toBeNull()
    expect(waited.state.player.money).toBe(100)

    const again = reduce(waited.state, { type: 'advanceTime', days: 5 }, index)
    expect(types(again)).not.toContain('PassageCancelled')
    expect(again.state.player.money).toBe(100)
  })

  it('delays the crossing and says so once when the traveller boards', () => {
    const index = withFerry({ delay: { when: { flag: 'test.slow' }, days: 2, note: 'The tide.' } })
    const late = state()
    late.player.flags['test.slow'] = true
    const booked = book(index, late)

    const waited = reduce(booked.state, { type: 'advanceTime', days: 2 }, index)
    const boarded = reduce(
      waited.state,
      { type: 'travel', route: ROUTE, mode: 'mode.coastal' },
      index,
    )

    expect(types(boarded)).toContain('PassageDelayed')
    expect(boarded.events).toContainEqual({
      sequence: expect.any(Number),
      event: { type: 'PassageDelayed', route: ROUTE, service: SERVICE, days: 2 },
    })
    const started = boarded.events.find((entry) => entry.event.type === 'JourneyStarted')
    expect(started?.event).toMatchObject({ type: 'JourneyStarted', route: ROUTE, arrivesAt: 9 })
  })

  it('loses the fare once when the traveller waits past the sailing', () => {
    const index = withFerry()
    const booked = book(index)

    const missed = reduce(booked.state, { type: 'advanceTime', days: 3 }, index)
    expect(types(missed)).toContain('PassageMissed')
    expect(missed.events).toContainEqual({
      sequence: expect.any(Number),
      event: { type: 'PassageMissed', route: ROUTE, service: SERVICE, day: 2, farePaid: 8 },
    })
    expect(missed.state.narrative.booking).toBeNull()
    expect(missed.state.player.money).toBe(92)

    const again = reduce(missed.state, { type: 'advanceTime', days: 5 }, index)
    expect(types(again)).not.toContain('PassageMissed')
    expect(again.state.player.money).toBe(92)
  })
})
