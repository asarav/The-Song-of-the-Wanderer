import { describe, expect, it } from 'vitest'

import type { ContentIndex, GateDef, RouteDef, RouteServiceDef } from '../content'
import { createInitialState, type GameState } from '../state'
import { testContent } from '../testing'
import { deriveKnownRoutePath, deriveRoute, quoteTravel, routeProblem, routeTolls } from './routes'

const index = testContent()
const route = index.routes.get('route.ugarit-cyprus')
const inland = index.routes.get('route.ugarit-inland')
if (!route || !inland) throw new Error('test routes missing')

function state(overrides: Partial<Parameters<typeof createInitialState>[0]> = {}): GameState {
  return createInitialState({
    seed: 'routes-001',
    location: 'dest.ugarit',
    money: 100,
    capacity: 20,
    languages: { 'lang.akkadian': { xp: 25, tier: 'basic' } },
    knownRoutes: ['route.ugarit-cyprus', 'route.ugarit-inland'],
    knownDestinations: ['dest.ugarit', 'dest.cyprus'],
    ...overrides,
  })
}

function caravanRoute(
  size: 'large' | 'small',
  passing: boolean,
): { index: ContentIndex; route: RouteDef } {
  const local = testContent()
  const destination = local.destinations.get('dest.ugarit')
  const base = local.routes.get('route.ugarit-inland')
  const walk = base?.modes[0]
  if (!destination || !base || !walk) throw new Error('test content missing')
  local.destinations.set(destination.id, {
    ...destination,
    size,
    kind: size === 'large' ? 'city' : 'port',
  })
  const service: RouteServiceDef = {
    id: 'service.test-caravan',
    name: 'The inland caravan',
    mode: 'mode.caravan',
    owner: { kind: 'faction', id: 'faction.ugarit.merchants' },
    capacity: 8,
    every: 5,
    offset: 1,
    ...(passing
      ? {
          passing: true,
          origin: 'dest.ugarit',
          availableWhen: { flag: 'merchant.present' },
        }
      : {}),
  }
  const ownPace = {
    ...walk,
    id: 'mode.own-pace',
    name: 'On your own pace',
    days: 10,
    baseCost: 2,
    capacity: 12,
  }
  const caravan = { ...walk, id: 'mode.caravan', name: 'Caravan', days: 8, baseCost: 3 }
  const route: RouteDef = {
    ...base,
    modes: [ownPace, caravan],
    services: [service],
  }
  local.routes.set(route.id, route)
  return { index: local, route }
}

describe('known route path', () => {
  it('chains known crossings through a middle town and totals the days', () => {
    const local = testContent()
    const cyprus = local.destinations.get('dest.cyprus')
    const base = local.routes.get('route.ugarit-inland')
    if (!cyprus || !base) throw new Error('test content missing')
    local.destinations.set('dest.far', { ...cyprus, id: 'dest.far', name: 'Far port' })
    local.routes.set('route.cyprus-far', {
      ...base,
      id: 'route.cyprus-far',
      name: 'The far road',
      kind: 'road',
      from: 'dest.cyprus',
      to: 'dest.far',
      modes: [{ ...base.modes[0]!, id: 'mode.walking', days: 4 }],
    })
    const at = state({
      location: 'dest.ugarit',
      knownRoutes: ['route.ugarit-cyprus', 'route.cyprus-far'],
    })

    const path = deriveKnownRoutePath(at, local, 'dest.far')

    expect(path?.legs.map((leg) => leg.id)).toEqual(['route.ugarit-cyprus', 'route.cyprus-far'])
    expect(path?.totalDays).toBe(7)
    expect(path?.open).toBe(true)
    expect(deriveKnownRoutePath(at, local, 'dest.ugarit')).toBeNull()
  })
})

describe('route corridor', () => {
  it('derives segments, waypoints and risk rather than a bare edge', () => {
    const view = deriveRoute(state(), route.id, index)
    expect(view?.segments.map((segment) => segment.id)).toEqual(['leg.coast', 'leg.open'])
    expect(view?.waypoints.map((waypoint) => waypoint.id)).toEqual(['way.calm-bay'])
    expect(view?.risk).toBe('moderate')
    expect(view?.usable).toBe(true)
  })

  it('is deterministic for the same state', () => {
    expect(deriveRoute(state(), route.id, index)).toEqual(deriveRoute(state(), route.id, index))
  })

  it('names both ends for display, never the raw ids', () => {
    const view = deriveRoute(state(), route.id, index)
    expect(view?.from).toBe('dest.ugarit')
    expect(view?.fromName).toBe('Ugarit')
    expect(view?.toName).toBe(index.destinations.get(route.to)?.name)
    expect(view?.fromName).not.toContain('dest.')
  })

  it('reads from the end the trader is standing on', () => {
    const view = deriveRoute(state({ location: 'dest.cyprus' }), route.id, index)
    expect(view?.from).toBe('dest.cyprus')
    expect(view?.to).toBe('dest.ugarit')
    expect(view?.fromName).toBe(index.destinations.get('dest.cyprus')?.name)
    expect(view?.toName).toBe('Ugarit')
    expect(view?.segments.map((segment) => segment.id)).toEqual(['leg.open', 'leg.coast'])
  })
})

describe('routeProblem', () => {
  it('rejects an unknown crossing', () => {
    expect(routeProblem(state({ knownRoutes: [] }), route, index)).toBe(
      'You have not heard of this crossing.',
    )
  })

  it('rejects a closed crossing with its authored note', () => {
    const closed = state()
    closed.world.routeStates[route.id] = 'closed'
    expect(routeProblem(closed, route, index)).toBe('The harbour is closed to departures.')
  })

  it('allows a known, open crossing', () => {
    expect(routeProblem(state(), route, index)).toBeNull()
    expect(routeProblem(state(), inland, index)).toBeNull()
  })
})

describe('quoteTravel', () => {
  it('returns the authored mode for a valid departure', () => {
    expect(quoteTravel(state(), route.id, 'mode.open', index)).toMatchObject({
      ok: true,
      mode: { id: 'mode.open', days: 3 },
    })
  })

  it('quotes from either end of the corridor', () => {
    expect(quoteTravel(state({ location: 'dest.cyprus' }), route.id, 'mode.open', index).ok).toBe(
      true,
    )
    expect(
      quoteTravel(state({ location: 'dest.elsewhere' }), route.id, 'mode.open', index).reason,
    ).toBe('You are not at either end of this crossing.')
  })

  it('rejects an unknown crossing, mode, fare and overloaded cargo', () => {
    expect(quoteTravel(state(), 'route.none', 'mode.open', index).reason).toBe(
      'There is no such crossing.',
    )
    expect(quoteTravel(state(), route.id, 'mode.flying', index).reason).toBe(
      'There is no such way to travel.',
    )
    expect(quoteTravel(state({ money: 1 }), route.id, 'mode.open', index).reason).toBe(
      'You cannot pay the passage.',
    )
    expect(
      quoteTravel(
        state({ capacity: 40, inventory: [{ item: 'good.copper', quantity: 6 }] }),
        route.id,
        'mode.coastal',
        index,
      ).reason,
    ).toBe('Your cargo is too heavy for this passage.')
  })
})

describe('gates and tolls', () => {
  function withGates(gates: GateDef[]): { index: ContentIndex; route: RouteDef } {
    const local = testContent()
    const base = local.routes.get('route.ugarit-cyprus')
    if (!base) throw new Error('test route missing')
    const gated: RouteDef = { ...base, gates }
    local.routes.set(gated.id, gated)
    return { index: local, route: gated }
  }

  describe('caravan access', () => {
    it('offers own pace only at a small settlement with no passing merchant', () => {
      const { index: local, route: land } = caravanRoute('small', false)
      const view = deriveRoute(state(), land.id, local)

      expect(view?.ownModes.map((mode) => mode.id)).toEqual(['mode.own-pace'])
      expect(view?.services).toEqual([])
      expect(view?.modes.map((mode) => mode.id)).not.toContain('mode.caravan')
      expect(quoteTravel(state(), land.id, 'mode.caravan', local).reason).toBe(
        'No caravan is leaving from here.',
      )
    })

    it('offers a passing caravan at a small settlement only while the merchant is there', () => {
      const { index: local, route: land } = caravanRoute('small', true)
      const absent = deriveRoute(state(), land.id, local)
      expect(absent?.ownModes.map((mode) => mode.id)).toEqual(['mode.own-pace'])
      expect(absent?.services).toEqual([])

      const present = state()
      present.player.flags['merchant.present'] = true
      const view = deriveRoute(present, land.id, local)
      expect(view?.ownModes.map((mode) => mode.id)).toEqual(['mode.own-pace'])
      expect(view?.services.map((service) => service.id)).toEqual(['service.test-caravan'])
      expect(quoteTravel(present, land.id, 'mode.caravan', local).ok).toBe(true)
    })

    it('offers a resident caravan at a city authored large', () => {
      const { index: local, route: land } = caravanRoute('large', false)
      expect(local.destinations.get('dest.ugarit')?.kind).toBe('city')
      const view = deriveRoute(state(), land.id, local)

      expect(view?.ownModes.map((mode) => mode.id)).toEqual(['mode.own-pace'])
      expect(view?.services.map((service) => service.id)).toEqual(['service.test-caravan'])
      expect(view?.modes.map((mode) => mode.id)).toContain('mode.caravan')
      expect(quoteTravel(state(), land.id, 'mode.caravan', local).ok).toBe(true)
    })

    it('hides a passing caravan at a large settlement when the merchant has moved on', () => {
      const { index: local, route: land } = caravanRoute('large', true)
      const absent = deriveRoute(state(), land.id, local)

      expect(absent?.services).toEqual([])
      expect(absent?.modes.map((mode) => mode.id)).not.toContain('mode.caravan')
      expect(quoteTravel(state(), land.id, 'mode.caravan', local).reason).toBe(
        'No caravan is leaving from here.',
      )

      const present = state()
      present.player.flags['merchant.present'] = true
      expect(deriveRoute(present, land.id, local)?.services.map((service) => service.id)).toEqual([
        'service.test-caravan',
      ])
    })
  })

  it('keeps a crossing shut on its authored note, and opens it on the pass', () => {
    const { index: local, route: gated } = withGates([
      {
        id: 'gate.test.passage',
        kind: 'passage',
        when: { hasPass: 'pass.test.letter' },
        note: 'The crossing wants a letter with a seal.',
      },
    ])

    expect(routeProblem(state(), gated, local)).toBe('The crossing wants a letter with a seal.')
    expect(deriveRoute(state(), gated.id, local)?.gates).toEqual([
      {
        id: 'gate.test.passage',
        kind: 'passage',
        open: false,
        note: 'The crossing wants a letter with a seal.',
      },
    ])

    const holding = state()
    holding.narrative.passes.push({
      id: 'pass.test.letter',
      kind: 'letter',
      text: 'A letter with a seal on it.',
      grantedDay: 0,
    })
    expect(routeProblem(holding, gated, local)).toBeNull()
    expect(deriveRoute(holding, gated.id, local)?.usable).toBe(true)
  })

  it('adds open toll fees to the fare, and ignores shut or non-toll gates', () => {
    const { index: local, route: gated } = withGates([
      {
        id: 'gate.test.toll',
        kind: 'toll',
        when: { all: [] },
        note: 'The toll is unpaid.',
        fee: 3,
      },
      { id: 'gate.test.shut', kind: 'toll', when: { flag: 'never' }, note: 'Closed.', fee: 5 },
      { id: 'gate.test.watch', kind: 'passage', when: { all: [] }, note: 'A watch.' },
    ])

    // A shut toll is not charged because the crossing it guards is shut outright.
    expect(routeTolls(state(), gated, local)).toEqual([{ gate: 'gate.test.toll', amount: 3 }])

    const { index: openOnly, route: tolled } = withGates([
      {
        id: 'gate.test.toll',
        kind: 'toll',
        when: { all: [] },
        note: 'The toll is unpaid.',
        fee: 3,
      },
    ])
    expect(quoteTravel(state({ money: 10 }), tolled.id, 'mode.coastal', openOnly).reason).toBe(
      'You cannot pay the passage.',
    )
    expect(quoteTravel(state({ money: 11 }), tolled.id, 'mode.coastal', openOnly).ok).toBe(true)
  })
})
