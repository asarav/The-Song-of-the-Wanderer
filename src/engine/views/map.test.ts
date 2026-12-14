import { describe, expect, it } from 'vitest'

import { createDslContent } from '../content'
import type { KernelContext } from '../kernel'
import { startJourney } from '../narrative'
import { RngCursor } from '../rng'
import { createInitialState } from '../state'
import { testContent } from '../testing'
import {
  deriveExploreQuotes,
  deriveLocalMap,
  deriveRegionalMap,
  deriveTravelMap,
  deriveWorldMap,
  inLocalWater,
} from './map'

const index = testContent()

function state(knownDestinations: string[], knownRoutes: string[]) {
  return createInitialState({
    seed: 'map-001',
    location: 'dest.ugarit',
    money: 40,
    capacity: 20,
    languages: { 'lang.akkadian': { xp: 25, tier: 'basic' } },
    knownDestinations,
    knownRoutes,
  })
}

describe('deriveLocalMap', () => {
  it('sketches the places of the port you are in, with positions', () => {
    const view = deriveLocalMap(state(['dest.ugarit'], []), index)

    expect(view?.destination.id).toBe('dest.ugarit')
    expect(view?.marks.map((mark) => mark.id)).toEqual(
      index.destinations.get('dest.ugarit')?.places.map((place) => place.id),
    )
    for (const mark of view?.marks ?? []) {
      expect(mark.x).toBeGreaterThanOrEqual(0)
      expect(mark.x).toBeLessThanOrEqual(100)
      expect(mark.y).toBeGreaterThanOrEqual(0)
      expect(mark.y).toBeLessThanOrEqual(100)
      expect(mark.description.length).toBeGreaterThan(0)
    }
  })

  it('carries authored place art without resolving it in the engine', () => {
    const view = deriveLocalMap(state(['dest.ugarit'], []), index)

    expect(view?.marks.find((mark) => mark.id === 'act.ugarit.market')?.art).toBe(
      'art.ugarit.market',
    )
  })

  it('carries the authored water and keeps its outline closed', () => {
    const view = deriveLocalMap(state(['dest.ugarit'], []), index)

    expect(view?.water).toMatchObject({ kind: 'sea', name: 'The test sea' })
    expect(view?.water?.shape).toHaveLength(5)
    expect(view?.water?.outline).toContain('C')
    expect(inLocalWater(view!.water!, { x: 20, y: 95 })).toBe(true)
    expect(inLocalWater(view!.water!, { x: 20, y: 20 })).toBe(false)
  })

  it('reads the quarter plan from its water and ground', () => {
    const game = state(['dest.ugarit'], [])
    expect(deriveLocalMap(game, index)?.layout).toBe('coastal')

    const ugarit = index.destinations.get('dest.ugarit')
    if (!ugarit?.localMap?.water) throw new Error('the test port must have water')
    const riverDestinations = new Map(index.destinations)
    riverDestinations.set('dest.ugarit', {
      ...ugarit,
      localMap: {
        water: { ...ugarit.localMap.water, kind: 'river' },
      },
    })
    expect(deriveLocalMap(game, { ...index, destinations: riverDestinations })?.layout).toBe(
      'river',
    )

    const highlandDestinations = new Map(index.destinations)
    const highland = { ...ugarit }
    delete highland.localMap
    highlandDestinations.set('dest.ugarit', highland)
    expect(deriveLocalMap(game, { ...index, destinations: highlandDestinations })?.layout).toBe(
      'highland',
    )
  })

  it('falls back to a ring when a place has no authored position', () => {
    const view = deriveLocalMap(state(['dest.ugarit'], []), index)
    const positions = new Set((view?.marks ?? []).map((mark) => `${mark.x},${mark.y}`))

    expect(positions.size).toBe(view?.marks.length)
  })

  it('has no local sketch while travelling on a route', () => {
    const travelling = state(['dest.ugarit', 'dest.cyprus'], ['route.ugarit-cyprus'])
    travelling.player.location = 'route.ugarit-cyprus'

    expect(deriveLocalMap(travelling, index)).toBeNull()
  })

  it('is deterministic for the same state', () => {
    const game = state(['dest.ugarit'], [])

    expect(deriveLocalMap(game, index)).toEqual(deriveLocalMap(game, index))
  })
})

describe('deriveRegionalMap', () => {
  it('names the region you are in and shows only its known places', () => {
    const view = deriveRegionalMap(
      state(['dest.ugarit', 'dest.cyprus'], ['route.ugarit-cyprus']),
      index,
    )

    expect(view?.region).toEqual({ id: 'region.levant', name: 'The Levantine coast' })
    expect(view?.places.map((place) => place.id)).toEqual(['dest.ugarit'])
    expect(view?.routes).toEqual([])
    expect(view?.shape).toEqual({ x: 72, y: 58, radius: 24 })
  })

  it('follows the player to another region', () => {
    const game = state(['dest.ugarit', 'dest.cyprus'], [])
    game.player.location = 'dest.cyprus'

    const view = deriveRegionalMap(game, index)

    expect(view?.region.id).toBe('region.cyprus')
    expect(view?.places.map((place) => place.id)).toEqual(['dest.cyprus'])
  })

  it('uses the departure region while the player is on a route', () => {
    const game = state(['dest.ugarit', 'dest.cyprus'], ['route.ugarit-cyprus'])
    game.player.location = 'route.ugarit-cyprus'

    expect(deriveRegionalMap(game, index)?.region.id).toBe('region.levant')
  })

  it('hides crossings that leave the region', () => {
    const view = deriveRegionalMap(
      state(['dest.ugarit', 'dest.cyprus'], ['route.ugarit-cyprus']),
      index,
    )

    expect(view?.routes.map((route) => route.id)).not.toContain('route.ugarit-cyprus')
  })
})

function travelling() {
  const game = state(['dest.ugarit', 'dest.cyprus'], ['route.ugarit-cyprus'])
  const route = index.routes.get('route.ugarit-cyprus')
  if (!route) throw new Error('test route missing')
  const ctx: KernelContext = {
    state: game,
    index,
    content: createDslContent(index),
    rng: new RngCursor(game.rng),
    events: [],
  }
  startJourney(ctx, route, 'mode.coastal', 5)
  return game
}

describe('deriveTravelMap', () => {
  it('moves the marker with the days spent and names the next stop', () => {
    const game = travelling()
    game.calendar.day = 2

    const view = deriveTravelMap(game, index)

    expect(view?.routeId).toBe('route.ugarit-cyprus')
    expect(view?.progress).toBeCloseTo(0.4)
    expect(view?.day).toEqual({ current: 3, total: 5 })
    expect(view?.daysRemaining).toBe(3)
    expect(view?.stops[0]?.reached).toBe(true)
    expect(view?.nextStop).toBeUndefined()
    expect(view?.marker.x).not.toBe(view?.points[0]?.x)
    const [, , width = 0, height = 1] = (view?.viewBox ?? '').split(' ').map(Number)
    expect(width / height).toBeCloseTo(2.25, 2)
    expect(view?.viewBox).toMatch(/^-?\d+\.\d{2} /)
  })

  it('starts at the origin and clamps at the destination', () => {
    const start = travelling()
    const startView = deriveTravelMap(start, index)
    expect(startView?.progress).toBe(0)
    expect(startView?.day).toEqual({ current: 1, total: 5 })
    expect(startView?.nextStop).toBe('A calm bay')

    const end = travelling()
    end.calendar.day = 9
    const endView = deriveTravelMap(end, index)
    expect(endView?.progress).toBe(1)
    expect(endView?.day).toEqual({ current: 5, total: 5 })
    expect(endView?.daysRemaining).toBe(0)
  })

  it('is deterministic for the same journey', () => {
    const game = travelling()
    game.calendar.day = 1
    expect(deriveTravelMap(game, index)).toEqual(deriveTravelMap(game, index))
  })
})

describe('deriveWorldMap', () => {
  it('shows only places the protagonist has heard of', () => {
    const view = deriveWorldMap(state(['dest.ugarit'], []), index)

    expect(view.places.map((place) => place.id)).toEqual(['dest.ugarit'])
    expect(view.places[0]?.current).toBe(true)
    expect(view.routes).toEqual([])
  })

  it('carries the current place’s authored intro to its card, and no other place’s', () => {
    const view = deriveWorldMap(
      state(['dest.ugarit', 'dest.cyprus'], ['route.ugarit-cyprus']),
      index,
    )
    const current = view.places.find((place) => place.id === 'dest.ugarit')
    const other = view.places.find((place) => place.id === 'dest.cyprus')

    expect(current?.intro).toBe(index.destinations.get('dest.ugarit')?.intro)
    expect(other?.intro).toBeUndefined()
  })

  it('adds a known destination and the crossing between them', () => {
    const view = deriveWorldMap(
      state(['dest.ugarit', 'dest.cyprus'], ['route.ugarit-cyprus']),
      index,
    )

    expect(view.places.map((place) => place.id).sort()).toEqual(['dest.cyprus', 'dest.ugarit'])
    expect(view.places.find((place) => place.current)?.id).toBe('dest.ugarit')
    expect(view.routes.map((route) => route.id)).toContain('route.ugarit-cyprus')
    expect(view.routes[0]?.open).toBe(true)
    expect(view.routes[0]?.drawn).toBe(true)
    expect(view.routes[0]?.path.length).toBeGreaterThanOrEqual(2)
  })

  it('reads a known crossing from the end the traveller is standing on', () => {
    const game = state(['dest.ugarit', 'dest.cyprus'], ['route.ugarit-cyprus'])
    game.player.location = 'dest.cyprus'
    const view = deriveWorldMap(game, index)
    const crossing = view.routes.find((route) => route.id === 'route.ugarit-cyprus')
    const cyprus = view.places.find((place) => place.id === 'dest.cyprus')

    expect(crossing?.from).toBe('dest.cyprus')
    expect(crossing?.to).toBe('dest.ugarit')
    expect(crossing?.path[0]?.x).toBeCloseTo(cyprus?.x ?? 0, 0)
    expect(crossing?.path[0]?.y).toBeCloseTo(cyprus?.y ?? 0, 0)
    expect(crossing?.drawn).toBe(true)
  })

  it('counts the crossing by distance and pace, not the authored mode day', () => {
    const game = state(['dest.ugarit', 'dest.cyprus'], ['route.ugarit-cyprus'])
    const route = index.routes.get('route.ugarit-cyprus')
    if (!route) throw new Error('test route missing')
    const previousDistance = route.distance
    const previousPace = route.modes.map((mode) => mode.pace)
    try {
      route.distance = 26
      route.modes.forEach((mode) => {
        ;(mode as { pace?: number }).pace = 2
      })
      const view = deriveWorldMap(game, index)
      const crossing = view.routes.find((entry) => entry.id === route.id)
      expect(crossing?.days).toBe(13)
    } finally {
      if (previousDistance === undefined) delete route.distance
      else route.distance = previousDistance
      route.modes.forEach((mode, position) => {
        const pace = previousPace[position]
        if (pace === undefined) delete (mode as { pace?: number }).pace
        else (mode as { pace?: number }).pace = pace
      })
    }
  })

  it('lists a crossing whose far end is not on the sketch, without drawing it', () => {
    const view = deriveWorldMap(state(['dest.ugarit'], ['route.ugarit-cyprus']), index)

    expect(view.places.map((place) => place.id)).toEqual(['dest.ugarit'])
    expect(view.routes.map((route) => route.id)).toContain('route.ugarit-cyprus')
    expect(view.routes[0]?.drawn).toBe(false)
  })

  it('keeps an unvisited region under fog, without its name', () => {
    const view = deriveWorldMap(state(['dest.ugarit'], []), index)
    const levant = view.regions.find((region) => region.id === 'region.levant')
    const cyprus = view.regions.find((region) => region.id === 'region.cyprus')

    expect(levant).toMatchObject({ known: true, name: 'The Levantine coast' })
    expect(cyprus).toMatchObject({ known: false })
    expect(cyprus?.name).toBeUndefined()
    expect(cyprus?.x).toBe(26)
    expect(cyprus?.y).toBe(44)
  })

  it('lifts the fog once a place in the region is known', () => {
    const view = deriveWorldMap(state(['dest.ugarit', 'dest.cyprus'], []), index)
    const cyprus = view.regions.find((region) => region.id === 'region.cyprus')

    expect(cyprus).toMatchObject({ known: true, name: 'Cyprus' })
  })

  it('is deterministic for the same state', () => {
    const game = state(['dest.ugarit', 'dest.cyprus'], ['route.ugarit-cyprus'])

    expect(deriveWorldMap(game, index)).toEqual(deriveWorldMap(game, index))
  })
})

describe('map buildings and terrain', () => {
  it('draws a footprint for every local mark, sized by kind', () => {
    const view = deriveLocalMap(state(['dest.ugarit'], []), index)

    expect(view?.buildings.map((building) => building.id)).toEqual(
      view?.marks.map((mark) => mark.id),
    )
    expect(view?.buildings.find((building) => building.kind === 'market')).toMatchObject({
      width: 17,
      height: 11,
    })

    for (const building of view?.buildings ?? []) {
      expect(building.x - building.width / 2).toBeGreaterThanOrEqual(0)
      expect(building.x + building.width / 2).toBeLessThanOrEqual(100)
      expect(building.y - building.height / 2).toBeGreaterThanOrEqual(0)
      expect(building.y + building.height / 2).toBeLessThanOrEqual(100)
    }
  })

  it('draws the terrain and border lines authored for the region you are in', () => {
    const view = deriveRegionalMap(state(['dest.ugarit'], []), index)

    expect(view?.features.map((feature) => feature.id)).toEqual([
      'feature.test.ridge',
      'feature.test.river',
    ])
    expect(view?.features[0]).toMatchObject({ kind: 'mountains' })
    expect(view?.features[1]?.points).toHaveLength(2)
  })

  it('keeps a fogged region’s terrain off the world sketch', () => {
    const view = deriveWorldMap(state(['dest.ugarit'], []), index)

    expect(view.features.map((feature) => feature.id)).toEqual([
      'feature.test.ridge',
      'feature.test.river',
    ])
  })

  it('shows terrain once the region is known', () => {
    const view = deriveWorldMap(state(['dest.ugarit', 'dest.cyprus'], []), index)

    expect(view.features.map((feature) => feature.id)).toContain('feature.test.cyprus-ridge')
  })

  it('is deterministic with terrain and buildings', () => {
    const game = state(['dest.ugarit', 'dest.cyprus'], ['route.ugarit-cyprus'])

    expect(deriveLocalMap(game, index)).toEqual(deriveLocalMap(game, index))
    expect(deriveRegionalMap(game, index)).toEqual(deriveRegionalMap(game, index))
    expect(deriveWorldMap(game, index)).toEqual(deriveWorldMap(game, index))
  })
})

describe('wild places on the world chart', () => {
  const withWild = testContent()
  withWild.wilds.set('wild.test', {
    id: 'wild.test',
    title: 'A test ruin',
    name: 'The test ruin',
    kind: 'ruin',
    geo: { lon: 36, lat: 35 },
    actions: ['forage'],
    variants: [{ id: 'variant.test', weight: 1, title: 'Stones', text: 'Stones stand.' }],
    provenance: { confidence: 'plausible', sources: ['Spec §19 (wild places)'] },
  })

  it('draws a wild place only once it is known, and never as a port', () => {
    const unknown = deriveWorldMap(state(['dest.ugarit'], []), withWild)
    expect(unknown.landmarks).toEqual([])

    const known = deriveWorldMap(state(['dest.ugarit', 'wild.test'], []), withWild)
    expect(known.landmarks.map((mark) => mark.id)).toEqual(['wild.test'])
    expect(known.landmarks[0]?.name).toBe('The test ruin')
    expect(known.landmarks[0]?.kind).toBe('ruin')
    expect(known.landmarks[0]?.x).toBeGreaterThanOrEqual(0)
    expect(known.landmarks[0]?.y).toBeLessThanOrEqual(100)
    expect(known.places.map((place) => place.id)).toEqual(['dest.ugarit'])
  })

  it('draws a wild place on the quarter of the town it stands on', () => {
    const atTown = testContent()
    atTown.wilds.set('wild.test', {
      id: 'wild.test',
      title: 'A test tomb',
      name: 'The test tomb',
      kind: 'tomb',
      geo: { lon: 36, lat: 35 },
      at: 'dest.cyprus',
      localPosition: { x: 92, y: 66 },
      actions: ['mine'],
      variants: [{ id: 'variant.test', weight: 1, title: 'Sealed', text: 'The door is sealed.' }],
      provenance: { confidence: 'plausible', sources: ['Spec §19 (wild places)'] },
    })

    const here = state(['dest.ugarit', 'dest.cyprus'], [])
    here.player.location = 'dest.cyprus'
    const quarter = deriveLocalMap(here, atTown)
    expect(quarter?.wilds.map((wild) => wild.id)).toEqual(['wild.test'])
    expect(quarter?.wilds[0]).toMatchObject({
      name: 'The test tomb',
      kind: 'tomb',
      text: 'The door is sealed.',
      x: 92,
      y: 66,
    })

    // The same place is not drawn on another town's quarter.
    const elsewhere = state(['dest.ugarit', 'dest.cyprus'], [])
    expect(deriveLocalMap(elsewhere, atTown)?.wilds).toEqual([])
  })

  it('tells a place stood in from one only heard of', () => {
    const heard = deriveWorldMap(state(['dest.ugarit', 'dest.cyprus'], []), index)
    expect(heard.places.find((place) => place.id === 'dest.cyprus')?.visited).toBe(false)
    expect(heard.places.find((place) => place.id === 'dest.ugarit')?.visited).toBe(true)

    const stood = state(['dest.ugarit', 'dest.cyprus'], [])
    stood.player.deeds.push({
      id: 'deed.travelled.test',
      kind: 'travelled',
      day: 1,
      place: 'dest.cyprus',
      subject: 'route.test',
      witnesses: [],
      knowledge: [],
    })
    const after = deriveWorldMap(stood, index)
    expect(after.places.find((place) => place.id === 'dest.cyprus')?.visited).toBe(true)
  })
})

describe('the fogged mark quoted both ways', () => {
  it('never sends one way to the other where both ways refuse', () => {
    const at = state(['dest.ugarit', 'dest.cyprus', 'dest.emar'], [])
    // Where both ways refuse, advice to sail or to walk is advice the other way has already
    // turned down. Each way must name its own obstacle, and the two must stay apart.
    let blocked = 0
    for (let x = 2; x <= 98; x += 8) {
      for (let y = 2; y <= 98; y += 8) {
        const quotes = deriveExploreQuotes(at, index, { x, y })
        if (quotes.foot.days !== null || quotes.boat.days !== null) continue
        blocked += 1
        expect(quotes.foot.reason ?? '').not.toMatch(/Sail from a port/)
        expect(quotes.boat.reason ?? '').not.toMatch(/travel on foot/)
      }
    }
    expect(blocked).toBeGreaterThan(0)
  })

  it('answers each mode with its own reading, never one shared number', () => {
    const at = state(['dest.ugarit', 'dest.cyprus', 'dest.emar'], [])
    const quotes = deriveExploreQuotes(at, index, { x: 40, y: 40 })
    expect(quotes.foot.mode).toBe('foot')
    expect(quotes.boat.mode).toBe('boat')
    for (const quote of [quotes.foot, quotes.boat]) {
      if (quote.days === null) expect(quote.reason?.length ?? 0).toBeGreaterThan(0)
      else expect(quote.days).toBeGreaterThan(0)
    }
  })
})
