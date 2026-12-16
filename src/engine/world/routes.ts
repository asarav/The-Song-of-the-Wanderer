/**
 * Routes.
 *
 * A route's availability is derived from authored rules plus the player's knowledge,
 * never stored as a display value. Place is derived from phase, deltas, and events in
 * M5; here it is knowledge, authored closure and gates.
 */

import { evaluateCondition } from '../dsl'
import type { RouteDef, TravelModeDef } from '../content'
import { createDslContent, placeName, type ContentIndex } from '../content'
import { RngCursor } from '../rng'
import type { GameState } from '../state'
import {
  CARAVAN_MODE,
  caravanAllowedAt,
  cargoWeight,
  deriveServices,
  type ServiceView,
} from '../economy'
import { knackHeld } from '../culture'
import { gateOpen, gateViews, type GateView } from '../society/access'
import { phaseAt, seasonAt, seasonClosureAt, weatherFor, type WeatherView } from '../time'
import { assessHazard, type HazardView } from './hazard'
import { plannedDays } from './survival'

/** The one good a passage expects in the hold. Its content id belongs here, not in screens. */
export const PASSAGE_PROVISION = 'good.grain'

export interface RouteView {
  id: string
  name: string
  kind: RouteDef['kind']
  from: string
  to: string
  /** Display names for the two ends, so no screen ever prints a raw id. */
  fromName: string
  toName: string
  risk?: RouteDef['risk'] | undefined
  segments: NonNullable<RouteDef['segments']>
  waypoints: NonNullable<RouteDef['waypoints']>
  modes: TravelModeDef[]
  /** Modes the traveller can take directly, with own pace first on land. */
  ownModes: TravelModeDef[]
  /** Authored departures on this route, read for today (ADR-0038). */
  services: ServiceView[]
  /** The derived road risk for each mode, in the same order as `modes`. */
  hazards: Record<string, HazardView>
  /** Waypoints that cannot be used today, and the reason each one gives. */
  waypointNotes: Record<string, string>
  /** The authored gates and tolls on this crossing, read for today. */
  gates: GateView[]
  /** Days by the fastest mode, with distance, ground and pace applied. */
  days: number
  known: boolean
  open: boolean
  usable: boolean
  reason?: string | undefined
}

function conditionHolds(
  state: GameState,
  index: ContentIndex,
  condition: RouteDef['closedWhen'],
): boolean {
  if (!condition) return false
  return evaluateCondition(condition, {
    state,
    content: createDslContent(index),
    rng: new RngCursor(state.rng),
  })
}

/**
 * The storm, if one is running at either end of a sea crossing. Weather is chosen for the
 * region, so the same day can be calm at one harbor and shut at the next; both ends are
 * checked so a boat already in the far port also stays put.
 */
function seaStorm(
  state: GameState,
  route: RouteDef,
  index: ContentIndex,
): { weather: WeatherView; place: string } | null {
  if (route.kind !== 'sea') return null
  const season = seasonAt(index, state.calendar.day)
  for (const end of [route.from, route.to]) {
    const region = index.destinations.get(end)?.region
    const weather = weatherFor(season, state.meta.seed, state.calendar.day, region)
    if (weather?.blocksSea) return { weather, place: placeName(index, end) }
  }
  return null
}

/** Why this route cannot be taken, or `null` when it can. */
export function routeProblem(
  state: GameState,
  route: RouteDef,
  index: ContentIndex,
  requireKnowledge = true,
): string | null {
  if (requireKnowledge && !state.knowledge.knownRoutes.includes(route.id)) {
    return 'You have not heard of this crossing.'
  }

  if (state.world.routeStates[route.id] === 'closed') {
    return route.closureNote ?? 'This crossing is closed.'
  }

  if (state.world.routeStates[route.id] === 'seasonal') {
    return route.closureNote ?? 'This crossing is not open in this season.'
  }

  // The authored season table, through the same explanation path as every other closure.
  const seasonal = seasonClosureAt(index, state.calendar.day, route.seasonality)
  if (seasonal?.state === 'closed') {
    return seasonal.note ?? route.closureNote ?? 'This crossing is not open in this season.'
  }

  // A storm shuts the water for the day; the harbor reopens when the weather turns.
  const storm = seaStorm(state, route, index)
  if (storm) return `${storm.weather.text} No boat will put in at ${storm.place} today.`

  if (conditionHolds(state, index, route.closedWhen)) {
    return route.closureNote ?? 'This crossing is closed for now.'
  }

  // A port that does not exist in its region's phase has no road to it.
  for (const end of [route.from, route.to]) {
    const destination = index.destinations.get(end)
    if (!destination) continue
    const phase = phaseAt(index, destination.region, state.calendar.day)
    if (phase?.destinations && !phase.destinations.includes(destination.id)) {
      return `There is no port at ${destination.name} in this season of its history.`
    }
  }

  // A gate reads a pass, a standing or a purse. It resolves nothing else, so a shut
  // gate returns its own authored sentence and stops there.
  for (const gate of route.gates ?? []) {
    if (gateOpen(state, index, gate)) continue
    return gate.note
  }

  return null
}

/** A road's closures without requiring the traveller to have heard of it. */
export function unchartedRouteProblem(
  state: GameState,
  route: RouteDef,
  index: ContentIndex,
): string | null {
  return routeProblem(state, route, index, false)
}

/** The tolls this crossing charges today: one entry per open toll gate with a fee. */
/**
 * The fare one mode asks, after any authored edge. Never below zero, and the tolls are
 * still paid at the gate, so a knack cannot waive one.
 */
export function journeyFare(state: GameState, mode: TravelModeDef): number {
  const discount = knackHeld(state, 'knack.road-fare') ? 1 : 0
  return Math.max(0, mode.baseCost - discount)
}

export function routeTolls(
  state: GameState,
  route: RouteDef,
  index: ContentIndex,
): { gate: string; amount: number }[] {
  const tolls: { gate: string; amount: number }[] = []
  for (const gate of route.gates ?? []) {
    if (gate.kind !== 'toll' || gate.fee === undefined) continue
    if (!gateOpen(state, index, gate)) continue
    tolls.push({ gate: gate.id, amount: gate.fee })
  }
  return tolls
}

export function deriveRoute(
  state: GameState,
  routeId: string,
  index: ContentIndex,
): RouteView | null {
  const route = index.routes.get(routeId)
  if (!route) return null

  const known = state.knowledge.knownRoutes.includes(route.id)
  const problem = routeProblem(state, route, index)
  // A corridor reads from the end the player is standing on, so a trader in Cyprus
  // booking the same crossing sees it as the way home.
  const reversed = state.player.location === route.to
  const segments = route.segments ?? []
  const waypoints = route.waypoints ?? []
  const destinationId = reversed ? route.from : route.to
  const hazards: Record<string, HazardView> = {}
  for (const mode of route.modes) {
    const hazard = assessHazard(state, route, mode, destinationId, index)
    if (hazard) hazards[mode.id] = hazard
  }

  const waypointNotes: Record<string, string> = {}
  for (const waypoint of waypoints) {
    if (!waypoint.closedWhen) continue
    if (conditionHolds(state, index, waypoint.closedWhen)) {
      waypointNotes[waypoint.id] = waypoint.unavailableNote ?? 'This stop cannot be used today.'
    }
  }

  const services = deriveServices(state, route, index)
  const caravanOffered = services.some((service) => service.mode === CARAVAN_MODE)
  const modes = route.modes.filter((mode) => mode.id !== CARAVAN_MODE || caravanOffered)
  const serviceModes = new Set(services.map((service) => service.mode))
  const ownModes = modes
    .filter((mode) => mode.id === 'mode.own-pace' || !serviceModes.has(mode.id))
    .sort((a, b) => Number(b.id === 'mode.own-pace') - Number(a.id === 'mode.own-pace'))

  return {
    id: route.id,
    name: route.name,
    kind: route.kind,
    from: reversed ? route.to : route.from,
    to: reversed ? route.from : route.to,
    fromName: placeName(index, reversed ? route.to : route.from),
    toName: placeName(index, reversed ? route.from : route.to),
    risk: route.risk,
    segments: reversed ? [...segments].reverse() : segments,
    waypoints: reversed ? [...waypoints].reverse() : waypoints,
    modes,
    ownModes,
    services,
    hazards,
    waypointNotes,
    gates: gateViews(state, index, route.gates),
    days: Math.min(...route.modes.map((mode) => plannedDays(state, route, mode))),
    known,
    open: problem === null,
    usable: problem === null,
    reason: problem ?? undefined,
  }
}

/** Every route the player knows about, for the travel screen. */
export function deriveKnownRoutes(state: GameState, index: ContentIndex): RouteView[] {
  return [...index.routes.values()]
    .filter((route) => state.knowledge.knownRoutes.includes(route.id))
    .map((route) => deriveRoute(state, route.id, index))
    .filter((view): view is RouteView => view !== null)
}

export interface KnownRoutePathLeg {
  id: string
  from: string
  to: string
  fromName: string
  toName: string
  kind: RouteDef['kind']
  days: number
  open: boolean
  reason?: string | undefined
}

export interface KnownRoutePath {
  legs: KnownRoutePathLeg[]
  totalDays: number
  open: boolean
  reason?: string | undefined
}

/**
 * A chain of known crossings from where the traveller stands to a known destination.
 * The chart uses the same known route graph the travel sheet uses, so a place two roads
 * away is quoted as a route through the middle town, never as "no road".
 */
export function deriveKnownRoutePath(
  state: GameState,
  index: ContentIndex,
  toId: string,
): KnownRoutePath | null {
  const start = state.player.location
  if (start === toId) return null
  const routes = deriveKnownRoutes(state, index)
  const byPlace = new Map<string, RouteView[]>()
  for (const route of routes) {
    for (const [from, to] of [
      [route.from, route.to],
      [route.to, route.from],
    ] as const) {
      const list = byPlace.get(from) ?? []
      list.push({
        ...route,
        from,
        to,
        fromName: from === route.from ? route.fromName : route.toName,
        toName: to === route.to ? route.toName : route.fromName,
      })
      byPlace.set(from, list)
    }
  }
  const queue: string[] = [start]
  const previous = new Map<string, { place: string; route: RouteView }>()
  const seen = new Set<string>([start])
  while (queue.length > 0) {
    const here = queue.shift() as string
    for (const route of byPlace.get(here) ?? []) {
      if (seen.has(route.to)) continue
      seen.add(route.to)
      previous.set(route.to, { place: here, route })
      if (route.to === toId) {
        const legs: KnownRoutePathLeg[] = []
        let cursor = toId
        while (cursor !== start) {
          const step = previous.get(cursor)
          if (!step) break
          legs.unshift({
            id: step.route.id,
            from: step.place,
            to: cursor,
            fromName: step.route.fromName,
            toName: step.route.toName,
            kind: step.route.kind,
            days: step.route.days,
            open: step.route.open,
            ...(step.route.reason ? { reason: step.route.reason } : {}),
          })
          cursor = step.place
        }
        const closed = legs.find((leg) => !leg.open)
        return {
          legs,
          totalDays: legs.reduce((sum, leg) => sum + leg.days, 0),
          open: !closed,
          ...(closed?.reason ? { reason: closed.reason } : {}),
        }
      }
      queue.push(route.to)
    }
  }
  return null
}

export interface TravelQuote {
  ok: boolean
  reason?: string | undefined
  mode?: TravelModeDef
}

/** How much of the one health track a departure asks for. */
export function exertionOf(mode: TravelModeDef): number {
  return mode.exertion ?? Math.max(1, Math.ceil(mode.days / 2))
}

/**
 * Validate a departure: known, open, mode exists, cargo and fare fit.
 * `paidFare` is silver already spent on a booked place, so boarding does not charge it
 * twice.
 */
export function quoteTravel(
  state: GameState,
  routeId: string,
  modeId: string,
  index: ContentIndex,
  paidFare = 0,
  /** A fogged point is quoted before it is knowledge; it still pays the same fare. */
  requireKnowledge = true,
): TravelQuote {
  const route = index.routes.get(routeId)
  if (!route) return { ok: false, reason: 'There is no such crossing.' }

  const problem = routeProblem(state, route, index, requireKnowledge)
  if (problem) return { ok: false, reason: problem }

  const mode = route.modes.find((candidate) => candidate.id === modeId)
  if (!mode) return { ok: false, reason: 'There is no such way to travel.' }

  if (mode.id === CARAVAN_MODE && !caravanAllowedAt(state, route, index)) {
    return { ok: false, reason: 'No caravan is leaving from here.' }
  }

  // A corridor has two ends. Anywhere else, the fare and the boat are not there.
  if (state.player.location !== route.from && state.player.location !== route.to) {
    return { ok: false, reason: 'You are not at either end of this crossing.' }
  }

  const tolls = routeTolls(state, route, index).reduce((sum, toll) => sum + toll.amount, 0)
  if (Math.max(0, journeyFare(state, mode) - paidFare) + tolls > state.player.money) {
    return { ok: false, reason: 'You cannot pay the passage.' }
  }

  if (state.player.health < exertionOf(mode)) {
    return { ok: false, reason: 'You do not have the strength for this passage. Rest first.' }
  }

  if (cargoWeight(state, index) > mode.capacity) {
    return { ok: false, reason: 'Your cargo is too heavy for this passage.' }
  }

  return { ok: true, mode }
}
