import { describe, expect, it } from 'vitest'

import type { RouteServiceDef, TravelModeDef } from '../content'
import { createInitialState, type GameState } from '../state'
import { testContent } from '../testing'
import {
  caravanAllowedAt,
  deriveService,
  deriveServices,
  nextDeparture,
  serviceFare,
} from './transport'

const index = testContent()
const found = index.routes.get('route.ugarit-cyprus')
if (!found) throw new Error('test route missing')
const route = found
const mode = route.modes.find((candidate) => candidate.id === 'mode.coastal')
if (!mode) throw new Error('test mode missing')

const ferry: RouteServiceDef = {
  id: 'service.test-ferry',
  name: 'The morning ferry',
  mode: 'mode.coastal',
  owner: { kind: 'faction', id: 'faction.ugarit.palace' },
  capacity: 12,
  every: 7,
  offset: 2,
}

function state(day = 0): GameState {
  return createInitialState({
    seed: 'transport-001',
    location: 'dest.ugarit',
    money: 40,
    day,
    knownRoutes: [route.id],
    knownDestinations: ['dest.ugarit', 'dest.cyprus'],
  })
}

function caravanFixture(
  size: 'large' | 'small',
  serviceOverrides: Partial<RouteServiceDef> = {},
): { index: ReturnType<typeof testContent>; route: typeof route } {
  const local = testContent()
  const destination = local.destinations.get('dest.ugarit')
  const base = local.routes.get('route.ugarit-cyprus')
  if (!destination || !base) throw new Error('test content missing')
  local.destinations.set(destination.id, { ...destination, size })
  const caravanMode = {
    ...mode!,
    id: 'mode.caravan',
    name: 'Caravan',
    days: 8,
    baseCost: 3,
    capacity: 8,
    description: 'A test caravan.',
  } satisfies TravelModeDef
  const caravan: RouteServiceDef = {
    ...ferry,
    id: 'service.test-caravan',
    name: 'The inland caravan',
    mode: 'mode.caravan',
    capacity: 8,
    every: 5,
    offset: 1,
    ...serviceOverrides,
  }
  const landRoute = {
    ...base,
    kind: 'road' as const,
    modes: [...base.modes, caravanMode],
    services: [caravan],
  }
  return { index: local, route: landRoute }
}

describe('nextDeparture', () => {
  it('returns today when the cadence sails today', () => {
    expect(nextDeparture(9, 7, 2)).toBe(9)
  })

  it('counts forward to the next sailing without an off-by-one', () => {
    expect(nextDeparture(10, 7, 2)).toBe(16)
    expect(nextDeparture(8, 7, 2)).toBe(9)
    expect(nextDeparture(0, 7, 2)).toBe(2)
  })

  it('is deterministic for the same day', () => {
    expect(nextDeparture(31, 5, 3)).toBe(nextDeparture(31, 5, 3))
  })
})

describe('service view', () => {
  it('derives owner, fare, hold and the next sailing', () => {
    const view = deriveService(state(), route, ferry, index)
    expect(view.ownerName).toBe(index.factions.get('faction.ugarit.palace')?.name)
    expect(view.fare).toBe(mode.baseCost)
    expect(view.capacity).toBe(12)
    expect(view.nextDeparture).toBe(2)
    expect(view.cancelled).toBe(false)
    expect(view.delayDays).toBe(0)
  })

  it('lets an authored fare override the mode and the road-fare knack lower it', () => {
    const fares = { ...ferry, fare: 5 }
    expect(serviceFare(state(), fares, mode)).toBe(5)

    const taught = state()
    taught.player.knacks.push({ id: 'knack.road-fare', day: 0, reason: 'A master taught it.' })
    expect(serviceFare(taught, fares, mode)).toBe(4)
    expect(serviceFare(taught, { ...ferry, fare: 0 }, mode)).toBe(0)
  })

  it('reads an authored cancellation and its note', () => {
    const closed = { ...ferry, cancelWhen: { flag: 'test.closed' }, cancelNote: 'No boat today.' }
    const view = state()
    view.player.flags['test.closed'] = true

    expect(deriveService(view, route, closed, index)).toMatchObject({
      cancelled: true,
      cancelNote: 'No boat today.',
    })
    expect(deriveService(state(), route, closed, index).cancelled).toBe(false)
  })

  it('reads an authored delay without turning it into a stored rate', () => {
    const slow = { ...ferry, delay: { when: { flag: 'test.slow' }, days: 2, note: 'The tide.' } }
    const view = state()
    view.player.flags['test.slow'] = true

    expect(deriveService(view, route, slow, index)).toMatchObject({
      delayDays: 2,
      delayNote: 'The tide.',
    })
  })

  it('reads an authored availability condition and its note', () => {
    const gated = {
      ...ferry,
      availableWhen: { factionStanding: { faction: 'faction.ugarit.merchants', atLeast: 1 } },
      unavailableNote: 'The house keeps this berth for its own traders.',
    }
    const stranger = state()
    const first = deriveService(stranger, route, gated, index)
    expect(first).toMatchObject({
      available: false,
      unavailableNote: 'The house keeps this berth for its own traders.',
    })
    expect(first).toEqual(deriveService(stranger, route, gated, index))

    const trusted = state()
    trusted.narrative.factions['faction.ugarit.merchants'] = {
      trust: 0,
      favour: 0,
      obligation: 0,
      standing: 1,
      suspicion: 0,
    }
    expect(deriveService(trusted, route, gated, index).available).toBe(true)
  })

  it('keeps a resident caravan at a large settlement and hides it at a small one', () => {
    const large = caravanFixture('large')
    expect(deriveServices(state(), large.route, large.index).map((entry) => entry.id)).toContain(
      'service.test-caravan',
    )

    const small = caravanFixture('small')
    expect(deriveServices(state(), small.route, small.index)).toEqual([])
    expect(caravanAllowedAt(state(), small.route, small.index)).toBe(false)
  })

  it('offers a passing caravan at a small settlement only while it is there', () => {
    const passing = caravanFixture('small', { passing: true, origin: 'dest.ugarit' })
    expect(deriveServices(state(), passing.route, passing.index)).toMatchObject([
      { id: 'service.test-caravan', passing: true },
    ])
    expect(caravanAllowedAt(state(), passing.route, passing.index)).toBe(true)

    const elsewhere = caravanFixture('small', {
      passing: true,
      origin: 'dest.cyprus',
    })
    expect(deriveServices(state(), elsewhere.route, elsewhere.index)).toEqual([])

    const away = caravanFixture('small', {
      passing: true,
      origin: 'dest.ugarit',
      availableWhen: { flag: 'merchant.present' },
      unavailableNote: 'The merchant has moved on.',
    })
    expect(deriveServices(state(), away.route, away.index)).toEqual([])
    expect(caravanAllowedAt(state(), away.route, away.index)).toBe(false)

    const present = state()
    present.player.flags['merchant.present'] = true
    expect(deriveServices(present, away.route, away.index)).toMatchObject([
      { id: 'service.test-caravan', available: true },
    ])
  })

  it('keeps a ship service at a small harbor', () => {
    const local = testContent()
    const destination = local.destinations.get('dest.ugarit')
    const base = local.routes.get('route.ugarit-cyprus')
    if (!destination || !base) throw new Error('test content missing')
    local.destinations.set(destination.id, { ...destination, size: 'small', kind: 'village' })

    expect(deriveServices(state(), { ...base, services: [ferry] }, local)).toMatchObject([
      { id: 'service.test-ferry', mode: 'mode.coastal' },
    ])
  })

  it('reads a land caravan through the same service model', () => {
    const caravanMode = {
      ...mode,
      id: 'mode.caravan',
      name: 'Caravan',
      days: 8,
      baseCost: 3,
      capacity: 8,
    }
    const caravan: RouteServiceDef = {
      ...ferry,
      id: 'service.test-caravan',
      name: 'The inland caravan',
      mode: 'mode.caravan',
      capacity: 8,
      every: 5,
      offset: 1,
    }
    const landRoute = { ...route, kind: 'road' as const, modes: [caravanMode], services: [caravan] }
    expect(deriveService(state(5), landRoute, caravan, index)).toMatchObject({
      modeName: 'Caravan',
      capacity: 8,
      fare: 3,
      nextDeparture: 6,
      available: true,
    })
    expect(deriveServices(state(5), landRoute, index)).toEqual([
      deriveService(state(5), landRoute, caravan, index),
    ])
  })

  it('is deterministic for the same save', () => {
    const withServices = { ...route, services: [ferry] }
    expect(deriveServices(state(4), withServices, index)).toEqual(
      deriveServices(state(4), withServices, index),
    )
  })
})
