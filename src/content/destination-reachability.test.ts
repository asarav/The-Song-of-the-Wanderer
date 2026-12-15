/**
 * Every destination the pack ships is reachable from the app's start under the app's own
 * travel rules.
 *
 * This test does not read the road list as a hand-built graph. It starts from the same
 * new-game state the store builds (`STARTING_PLACES` and `newGame`), and for each authored
 * road it asks the engine's real questions the map's fogged-point "explore" command asks:
 * `resolveExploreLeg` chooses the route and mode for a marked point, `routeProblem` applies
 * the road's closures (flags, season, weather, phase, gates and tolls), and `quoteTravel`
 * checks the fare, health and cargo. An edge counts only when those real checks pass on a
 * day the road is open; the year is scanned because sea weather closes a crossing by day.
 *
 * A destination with no road into the network, a road that is permanently shut or
 * unpayable, or an island cut off from Ugarit fails here. Fifteen is the Act I count; a
 * future act that adds a destination updates this number with its own roads.
 */

import { describe, expect, it } from 'vitest'

import { project } from '@engine/geo'
import { newGame, reduce } from '@engine/kernel'
import { DEFAULT_DIFFICULTY, type GameState } from '@engine/state'
import { quoteTravel, routeProblem } from '@engine/world/routes'
import { resolveExploreLeg } from '@engine/world/unknown'
import { loadContentIndex } from '@store/content'
import { STARTING_PLACES } from '@store/startingPlaces'

const index = loadContentIndex()
const START = STARTING_PLACES.location
const SEED = 'destination-reachability'

function startState(): GameState {
  return newGame(
    {
      seed: SEED,
      difficulty: DEFAULT_DIFFICULTY,
      location: STARTING_PLACES.location,
      capacity: STARTING_PLACES.capacity,
      languages: STARTING_PLACES.languages,
      inventory: STARTING_PLACES.inventory.map((entry) => ({ ...entry })),
      knownDestinations: [...STARTING_PLACES.knownDestinations],
      knownRoutes: [...STARTING_PLACES.knownRoutes],
      contentVersions: { 'pack.core': 1, 'pack.slice': 1 },
    },
    index,
  ).state
}

const base = startState()

/** The first day of the year on which a road's own rules leave it open, or null. */
function firstOpenDay(routeId: string): number | null {
  const route = index.routes.get(routeId)
  if (!route) return null
  for (let day = 0; day <= 364; day += 1) {
    const state = structuredClone(base)
    state.calendar.day = day
    if (routeProblem(state, route, index, false) === null) return day
  }
  return null
}

const openDays = new Map<string, number | null>()
function openDay(routeId: string): number | null {
  if (!openDays.has(routeId)) openDays.set(routeId, firstOpenDay(routeId))
  return openDays.get(routeId) ?? null
}

interface Leg {
  from: string
  to: string
  route: string
  mode: string
  day: number
}

/** The real leg the map would take from one destination to another, or null. */
function legBetween(from: string, to: string): Leg | null {
  const target = index.destinations.get(to)
  if (!target?.geo) return null
  const mark = project(target.geo)
  for (const route of index.routes.values()) {
    const touches =
      (route.from === from && route.to === to) || (route.from === to && route.to === from)
    if (!touches) continue
    const day = openDay(route.id)
    if (day === null) continue
    const state = structuredClone(base)
    state.player.location = from
    state.calendar.day = day
    for (const mode of ['foot', 'boat'] as const) {
      const resolution = resolveExploreLeg(state, index, mark, mode)
      if ('reason' in resolution) continue
      if (resolution.route.id !== route.id || resolution.landfall.id !== to) continue
      const quote = quoteTravel(state, resolution.route.id, resolution.mode.id, index, 0, false)
      if (!quote.ok) continue
      return { from, to, route: route.id, mode: resolution.mode.id, day }
    }
  }
  return null
}

describe('destination reachability', () => {
  it('reaches every destination from the starting place under the real travel rules', () => {
    const ids = [...index.destinations.keys()]
    const roads = new Map<string, Leg[]>()
    const blockers: string[] = []
    for (const from of ids) {
      for (const to of ids) {
        if (from === to) continue
        const leg = legBetween(from, to)
        if (!leg) continue
        const list = roads.get(from) ?? []
        list.push(leg)
        roads.set(from, list)
      }
    }
    for (const route of index.routes.values()) {
      if (openDay(route.id) === null) blockers.push(`${route.id}: shut or unpayable all year`)
    }

    const seen = new Set([START])
    const queue = [START]
    const via = new Map<string, Leg>()
    while (queue.length > 0) {
      const here = queue.shift()!
      for (const leg of roads.get(here) ?? []) {
        if (seen.has(leg.to)) continue
        seen.add(leg.to)
        via.set(leg.to, leg)
        queue.push(leg.to)
      }
    }

    const unreached = ids.filter((id) => !seen.has(id))
    expect(blockers).toEqual([])
    expect(unreached).toEqual([])
    expect(index.destinations.size).toBe(15)
  })

  it('lets the real explore command start the road toward every direct neighbour of the start', () => {
    const neighbours: string[] = []
    for (const route of index.routes.values()) {
      if (route.from === START) neighbours.push(route.to)
      else if (route.to === START) neighbours.push(route.from)
    }
    expect(neighbours.length).toBeGreaterThan(0)
    for (const to of neighbours) {
      const leg = legBetween(START, to)
      expect(leg, `${START} -> ${to} has no usable leg`).not.toBeNull()
      const state = structuredClone(base)
      state.calendar.day = leg!.day
      // The opening scene is closed before the player stands free at the quay.
      state.narrative.pending = null
      const target = index.destinations.get(to)!
      const mark = project(target.geo!)
      const mode = leg!.mode === 'mode.coastal' || leg!.mode === 'mode.open' ? 'boat' : 'foot'
      const result = reduce(state, { type: 'explore', x: mark.x, y: mark.y, mode }, index)
      expect(result.rejected, `${START} -> ${to}: ${result.rejected?.reason ?? ''}`).toBeUndefined()
      expect(result.state.narrative.journey?.destination).toBe(to)
    }
  })

  it('gives every destination at least one road, and every road two known ends', () => {
    const ends = new Set<string>()
    const broken: string[] = []
    for (const route of index.routes.values()) {
      if (!index.destinations.has(route.from) || !index.destinations.has(route.to)) {
        broken.push(route.id)
        continue
      }
      ends.add(route.from)
      ends.add(route.to)
    }
    expect(broken).toEqual([])
    expect([...index.destinations.keys()].filter((id) => !ends.has(id))).toEqual([])
  })
})
