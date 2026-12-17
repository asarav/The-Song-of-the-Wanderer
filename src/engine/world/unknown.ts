/**
 * Unknown travel: a fogged point, never a bearing or a distance.
 *
 * The point is resolved against authored geography. It becomes the nearest
 * authored landfall, not a generated one. The same route, generated decks and
 * distance/pace derivation as a known crossing are then used. If the line crosses
 * water without a boat, land in a boat, or high ground with no known pass, the
 * journey is refused with a plain reason and the player must mark another point:
 * nothing is rerouted.
 */

import type { ContentIndex, DestinationDef, RouteDef, TravelModeDef } from '../content'
import type { GameState } from '../state'
import { groundAt, project, type TerrainKind, type WaterKind } from '../geo'
import { cargoWeight } from '../economy'
import { exertionOf, journeyFare, quoteTravel, routeTolls, unchartedRouteProblem } from './routes'
import { foodReserve, grainInHold, planLegs, plannedDays } from './survival'

export type UnknownMode = 'foot' | 'boat'

export interface UnknownResolution {
  route: RouteDef
  mode: TravelModeDef
  landfall: DestinationDef
  /** Places learned by sight along the drawn line, in authored order. */
  revealed: string[]
  /** Shared crossings learned along the same line. */
  learnedRoutes: string[]
  /**
   * True when the mark itself cannot be reached this way and the leg stops at the last
   * landfall it can: a walk at the shore, a boat at the harbour. The player plots the next
   * leg from there, which is how a crossing is made in two parts.
   */
  stoppedShort?: boolean
  /** What to tell the player about a leg that stops short, in one or two sentences. */
  note?: string
}

export interface UnknownRefusal {
  reason: string
}

/** What one marked point would cost each way, before the mark is taken. */
export interface ExploreQuote {
  mode: UnknownMode
  /** The landfall the mark resolves to, once it resolves. */
  landfall: string | null
  /** Its id, so the card can read the crossing's own boats and fares. */
  landfallId: string | null
  days: number | null
  /** The authored crossing length, in leagues. */
  leagues: number | null
  /** Food the passage will spend over its legs, from the same plan the command runs. */
  food: number
  /** Water the passage will spend over its legs. */
  water: number
  /** Of that food, the days carried as grain and opened on the road. */
  grain: number
  /** Food days the traveller cannot cover, after prepared food and grain. */
  shortFood: number
  /** Water days the traveller cannot cover. */
  shortWater: number
  /** The fare this way charges at the rail, in shekels, before tolls. */
  fare: number
  /** Why this way cannot be set out now, though the leg resolves; null when it can. */
  blocker: string | null
  reason?: string
  /** The leg reaches a landfall on the way, not the mark itself. */
  stopsShort?: boolean
  /** What to tell the player when the leg stops short. */
  note?: string
}

/** The plan a passage will run, priced: the total its legs spend and what is missing. */
function passageCost(
  state: GameState,
  route: RouteDef,
  mode: TravelModeDef,
): Pick<ExploreQuote, 'food' | 'water' | 'grain' | 'shortFood' | 'shortWater'> {
  const legs = planLegs(state, route, mode, state.calendar.day)
  const food = legs.reduce((sum, leg) => sum + Math.max(0, leg.supplies.food), 0)
  const water = legs.reduce((sum, leg) => sum + Math.max(0, leg.supplies.water), 0)
  const grain = Math.min(Math.max(0, food - state.player.food), grainInHold(state))
  return {
    food,
    water,
    grain,
    shortFood: Math.max(0, food - foodReserve(state)),
    shortWater: Math.max(0, water - state.player.water),
  }
}

/**
 * The same rule the command applies, run twice: a walk and a crossing from the same mark.
 * The boat is not a faster horse — it takes the authored sea crossing and its own pace, so
 * a sea destination quotes fewer days by boat and a land mark quotes a refusal for it.
 * A quote is a reading: nothing is spent, taught or opened.
 */
/**
 * The leg the command will actually run for this mark. A whole way, if one exists; a leg
 * that stops at a shore only when neither way reaches the mark, because a walk that ends
 * at the water must never outrank a road that ends where the player pointed.
 */
export function resolveExploreLeg(
  state: GameState,
  index: ContentIndex,
  mark: { x: number; y: number },
  mode: UnknownMode,
): UnknownResolution | UnknownRefusal {
  const whole = resolveUnknown(state, index, mark, mode)
  if (!('reason' in whole)) return whole
  const other: UnknownMode = mode === 'foot' ? 'boat' : 'foot'
  if (!('reason' in resolveUnknown(state, index, mark, other))) return whole
  return resolveUnknown(state, index, mark, mode, { allowPartial: true })
}

export function quoteExplore(
  state: GameState,
  index: ContentIndex,
  mark: { x: number; y: number },
): Record<UnknownMode, ExploreQuote> {
  const quote = (mode: UnknownMode, allowPartial = false): ExploreQuote => {
    const resolution = resolveUnknown(state, index, mark, mode, { allowPartial })
    if ('reason' in resolution) {
      return {
        mode,
        landfall: null,
        landfallId: null,
        days: null,
        leagues: null,
        food: 0,
        water: 0,
        grain: 0,
        shortFood: 0,
        shortWater: 0,
        fare: 0,
        blocker: null,
        reason: resolution.reason,
      }
    }
    const travelMode = resolution.mode
    const fare = journeyFare(state, travelMode)
    const tolls = routeTolls(state, resolution.route, index).reduce(
      (sum, toll) => sum + toll.amount,
      0,
    )
    const travel = quoteTravel(state, resolution.route.id, travelMode.id, index, 0, false)
    let blocker: string | null = null
    if (!travel.ok) {
      if (fare + tolls > state.player.money) {
        blocker = `Fare and tolls come to ${fare + tolls} ${fare + tolls === 1 ? 'shekel' : 'shekels'}; you have ${state.player.money}.`
      } else if (state.player.health < exertionOf(travelMode)) {
        blocker = `This passage costs ${exertionOf(travelMode)} health; you have ${state.player.health}. Rest first.`
      } else if (cargoWeight(state, index) > travelMode.capacity) {
        blocker = 'Your cargo is too heavy for this passage.'
      } else {
        blocker = travel.reason ?? 'You cannot take this way now.'
      }
    }
    return {
      mode,
      landfall: resolution.landfall.name,
      landfallId: resolution.landfall.id,
      days: plannedDays(state, resolution.route, travelMode),
      leagues: resolution.route.distance ? Math.round(resolution.route.distance) : null,
      fare,
      blocker,
      ...passageCost(state, resolution.route, travelMode),
      ...(resolution.stoppedShort ? { stopsShort: true } : {}),
      ...(resolution.note ? { note: resolution.note } : {}),
    }
  }
  const whole = { foot: quote('foot'), boat: quote('boat') }
  if (whole.foot.days !== null || whole.boat.days !== null) return whole
  // Neither way reaches the mark. Quote the legs that stop at a shore instead of refusing:
  // the traveller walks as far as the water allows and plots the next leg from there.
  return nameEachObstacle({ foot: quote('foot', true), boat: quote('boat', true) })
}

/**
 * A mark both ways refuse at the crossing has no place near it that either way can follow:
 * the walker's line to the nearest place crosses water and the boat's crosses land. Each
 * way's advice then sends the reader to the other way, which refuses too, so the sentence
 * ends nowhere. Name the obstacle each way meets instead, and keep the two apart.
 */
function nameEachObstacle(
  quotes: Record<UnknownMode, ExploreQuote>,
): Record<UnknownMode, ExploreQuote> {
  const { foot, boat } = quotes
  if (foot.days !== null || boat.days !== null) return quotes
  if (foot.reason !== FOOT_WATER_REASON || boat.reason !== BOAT_LAND_REASON) return quotes
  return {
    foot: {
      ...foot,
      reason:
        'No ground near that mark can be reached on foot. The line to the nearest place crosses water.',
    },
    boat: {
      ...boat,
      reason:
        'No open water near that mark can be reached by boat. The line to the nearest place crosses land.',
    },
  }
}

// Sketch units on the world chart. A mark is read against the whole sheet: the traveller may
// point at any coast they can see, and the leg walks or sails toward it. The old reach of 3.6
// units refused most of the chart, so a click deep in the fog answered "no landfall near
// that mark" instead of setting out.
const MAX_MARK_DISTANCE = 200
const SIGHT = 1.4

function placePoint(destination: DestinationDef): { x: number; y: number } | null {
  if (destination.geo) return project(destination.geo)
  return destination.mapPosition ?? null
}

function mapDistance(a: { x: number; y: number }, b: { x: number; y: number }): number {
  return Math.hypot(a.x - b.x, a.y - b.y)
}

/**
 * The landfall this leg can actually reach, when the mark itself cannot be reached: the
 * closest place to the mark that a legal passage of this mode leaves from here. A walk
 * stops at the shore it can reach, and a boat at the harbour it can sail to, so a mark
 * beyond water or beyond the sea still takes the traveller that far instead of refusing.
 */
function bestReachable(
  state: GameState,
  index: ContentIndex,
  mark: { x: number; y: number },
  mode: UnknownMode,
  start: { x: number; y: number },
): DestinationDef | null {
  let best: DestinationDef | null = null
  // A stop that does not bring the traveller closer to the mark is no progress at all.
  let bestDistance = mapDistance(start, mark)
  for (const destination of index.destinations.values()) {
    if (destination.id === state.player.location) continue
    const point = placePoint(destination)
    if (!point) continue
    const toward = mapDistance(point, mark)
    if (toward >= bestDistance) continue
    if (!routeBetween(state, index, destination, mode)) continue
    if (crossingReason(start, point, mode) !== null) continue
    best = destination
    bestDistance = toward
  }
  return best
}

/** One plain sentence about where this leg stops, and what the next leg is. */
function stopNote(mode: UnknownMode, name: string, markIsWater: boolean): string {
  if (mode === 'foot') {
    return markIsWater
      ? `This leg walks as far as ${name}. The water beyond needs a boat: sail from a port that crosses it, and plot the next leg from there.`
      : `This leg walks as far as ${name}. No road you know goes further: plot the next leg from there.`
  }
  return markIsWater
    ? `This leg sails as far as ${name}. The next water is crossed from that harbour: plot the next leg from there.`
    : `This leg sails as far as ${name}. The rest is walked: set out again from that shore.`
}

/** A leg toward a mark the whole way cannot reach: as far as the ground allows, then stop. */
function stopShortLeg(
  state: GameState,
  index: ContentIndex,
  mark: { x: number; y: number },
  mode: UnknownMode,
  start: { x: number; y: number },
  here: DestinationDef,
): UnknownResolution | null {
  const stop = bestReachable(state, index, mark, mode, start)
  if (!stop) return null
  const stopEnd = placePoint(stop)
  const stopRoute = routeBetween(state, index, stop, mode)
  if (!stopEnd || !stopRoute) return null
  const stopMode = mode === 'boat' ? boatMode(stopRoute) : footMode(stopRoute, index)
  if (!stopMode) return null
  return {
    route: stopRoute,
    mode: stopMode,
    landfall: stop,
    revealed: revealedAlong(start, stopEnd, here.id, index),
    learnedRoutes: [stopRoute.id],
    stoppedShort: true,
    note: stopNote(mode, stop.name, groundAt(mark).water !== null),
  }
}

/** The places seen along a leg: fog clears within sight of the line, and no further. */
function revealedAlong(
  start: { x: number; y: number },
  end: { x: number; y: number },
  here: string,
  index: ContentIndex,
): string[] {
  return [...index.destinations.values()]
    .filter((destination) => {
      if (destination.id === here) return true
      const point = placePoint(destination)
      if (!point) return false
      for (let step = 0; step <= 32; step += 1) {
        const fraction = step / 32
        const sample = {
          x: start.x + (end.x - start.x) * fraction,
          y: start.y + (end.y - start.y) * fraction,
        }
        if (mapDistance(sample, point) <= SIGHT) return true
      }
      return false
    })
    .map((destination) => destination.id)
}

function nearestLandfall(
  mark: { x: number; y: number },
  index: ContentIndex,
): DestinationDef | null {
  let best: DestinationDef | null = null
  let bestDistance = Number.POSITIVE_INFINITY
  for (const destination of index.destinations.values()) {
    const point = placePoint(destination)
    if (!point) continue
    const distance = mapDistance(mark, point)
    if (distance < bestDistance) {
      best = destination
      bestDistance = distance
    }
  }
  return best && bestDistance <= MAX_MARK_DISTANCE ? best : null
}

function sampleLine(
  from: { x: number; y: number },
  to: { x: number; y: number },
): { terrain: TerrainKind | null; water: WaterKind | null }[] {
  const samples: { terrain: TerrainKind | null; water: WaterKind | null }[] = []
  // Ignore the immediate approaches. A boat must enter a harbour and a pair of
  // feet must leave a quay; only the water or ground between them is tested.
  for (let step = 2; step < 19; step += 1) {
    const fraction = step / 32
    samples.push(
      groundAt({
        x: from.x + (to.x - from.x) * fraction,
        y: from.y + (to.y - from.y) * fraction,
      }),
    )
  }
  return samples
}

/** What blocks a crossing, so the caller can tell whether a shore is in reach of it. */
type CrossingBlock = 'water' | 'high-ground' | 'land'

function crossingBlock(
  from: { x: number; y: number },
  to: { x: number; y: number },
  mode: UnknownMode,
): CrossingBlock | null {
  // The ends are ports. The ground between them is what a boat or a pair of feet
  // must actually cross, so the endpoint coasts do not veto the crossing.
  const samples = sampleLine(from, to)
  if (mode === 'foot') {
    if (samples.some((sample) => sample.water !== null)) return 'water'
    if (samples.some((sample) => sample.terrain === 'mountain')) return 'high-ground'
    return null
  }
  if (samples.some((sample) => sample.water === null)) return 'land'
  return null
}

/** What a walker meets when the line to the nearest place crosses water. */
const FOOT_WATER_REASON =
  'That line crosses water. Sail from a port that crosses it, or mark ground on this side.'
/** What a boat meets when the line to the nearest place crosses land. */
const BOAT_LAND_REASON = 'A boat crosses water, never land. Mark open water or travel on foot.'

function crossingReason(
  from: { x: number; y: number },
  to: { x: number; y: number },
  mode: UnknownMode,
): string | null {
  const block = crossingBlock(from, to, mode)
  if (block === 'water' && mode === 'foot') {
    return FOOT_WATER_REASON
  }
  if (block === 'high-ground') {
    return 'That line crosses high ground with no known pass. Mark another point.'
  }
  if (block === 'land') {
    return BOAT_LAND_REASON
  }
  return null
}

/**
 * Whether the ground that blocks this crossing still leaves a shore to walk or a harbour
 * to sail to. Water stops a walk at the coast and land stops a boat at the quay; high
 * ground with no pass stops both, with nowhere to call the leg.
 */
function stopsAtShore(block: CrossingBlock | null): boolean {
  // Water, land and a mark with no drawn way all leave a leg worth walking or sailing:
  // only high ground with no pass leaves the traveller nowhere to stop.
  return block !== 'high-ground'
}

function boatMode(route: RouteDef): TravelModeDef | null {
  // The cheapest passage the master offers, in the order a traveler would ask for it.
  for (const id of ['mode.coastal', 'mode.open', 'mode.road-sea']) {
    const mode = route.modes.find((candidate) => candidate.id === id)
    if (mode) return mode
  }
  return route.modes[0] ?? null
}

function footMode(route: RouteDef, index: ContentIndex): TravelModeDef | null {
  const destination = index.destinations.get(route.to)
  if (!destination) return null
  // Own pace is the walker's own way, the same order the travel sheet shows. A caravan is
  // a scheduled service, not a way to set out on foot: choosing it here refused every
  // road whose first mode was caravan and had no caravan service, which shut Aleppo and
  // Carchemish off from the chart (2026-12-15).
  const usable = route.modes.filter((mode) => mode.id !== 'mode.errand')
  return (
    usable.find((mode) => mode.id === 'mode.own-pace') ??
    usable.find((mode) => mode.id !== 'mode.caravan') ??
    usable[0] ??
    route.modes[0] ??
    null
  )
}

function routeBetween(
  state: GameState,
  index: ContentIndex,
  landfall: DestinationDef,
  mode: UnknownMode,
  requireOpen = true,
): RouteDef | null {
  const here = state.player.location
  for (const route of index.routes.values()) {
    if (route.from !== here && route.to !== here) continue
    const other = route.from === here ? route.to : route.from
    if (other !== landfall.id) continue
    if (mode === 'boat' ? route.kind !== 'sea' : route.kind === 'sea') continue
    if (requireOpen && unchartedRouteProblem(state, route, index) !== null) continue
    return route
  }
  return null
}

/**
 * Resolve a point marked in the fog. Pure: the command handler persists what it
 * returns and starts the same generated crossing a known route would start.
 */
export function resolveUnknown(
  state: GameState,
  index: ContentIndex,
  mark: { x: number; y: number },
  mode: UnknownMode,
  options: { allowPartial?: boolean } = {},
): UnknownResolution | UnknownRefusal {
  const here = index.destinations.get(state.player.location)
  if (!here) return { reason: 'You have no landfall to leave from.' }
  const start = placePoint(here)
  if (!start) return { reason: 'This coast has no place on the sketch.' }

  const landfall = nearestLandfall(mark, index)
  if (!landfall) {
    return { reason: 'No place on this sketch lies near that mark. Mark another point.' }
  }
  if (landfall.id === here.id) {
    // The mark still has a direction, even when the nearest place to it is the ground you
    // stand on: a walk leaves town and stops at the coast it can reach.
    const stop = options.allowPartial ? stopShortLeg(state, index, mark, mode, start, here) : null
    if (stop) return stop
    return {
      reason:
        mapDistance(mark, start) <= SIGHT
          ? 'That mark is the ground you are standing on.'
          : `No landfall lies between ${here.name} and that mark. Mark another point.`,
    }
  }

  const end = placePoint(landfall)
  if (!end) return { reason: 'That landfall has no place on the sketch.' }
  // A surveyed way of the right kind is the authority: the coast road is walked and the
  // sea lane is sailed, whatever the straight line between the two towns grazes. Where no
  // such way exists, the ground between the towns gives the reason: water for a walker,
  // dry land for a boat. That is what keeps a boat off an inland town and a walker out
  // of the sea.
  const route = routeBetween(state, index, landfall, mode)
  if (!route) {
    const closed = routeBetween(state, index, landfall, mode, false)
    if (closed) {
      const problem = unchartedRouteProblem(state, closed, index)
      if (problem) return { reason: problem }
    }
    const block = crossingBlock(start, end, mode)
    const blocked = crossingReason(start, end, mode)
    // The mark is out of reach of this mode, but the way toward it may not be: walk to the
    // last shore the road reaches, or sail to the last harbour on the line. The traveller
    // stops there and plots the next leg, which is how a two-part crossing is made.
    const stop =
      options.allowPartial && stopsAtShore(block)
        ? stopShortLeg(state, index, mark, mode, start, here)
        : null
    if (stop) return stop
    return {
      reason:
        blocked ??
        `No drawn crossing reaches ${landfall.name} from ${here.name}. Mark another point.`,
    }
  }
  const travelMode = mode === 'boat' ? boatMode(route) : footMode(route, index)
  if (!travelMode) return { reason: `No way to cross to ${landfall.name}.` }

  // Fog clears within sight of the line, and only what was seen is written down.
  const revealed = revealedAlong(start, end, here.id, index)

  return {
    route,
    mode: travelMode,
    landfall,
    revealed,
    learnedRoutes: [route.id],
  }
}

/** Whether a point is far enough from a place to count as unknown ground. */
export function isUnknownGround(
  state: GameState,
  index: ContentIndex,
  mark: { x: number; y: number },
): boolean {
  return [...index.destinations.values()].every((destination) => {
    if (!state.knowledge.knownDestinations.includes(destination.id)) return true
    const point = placePoint(destination)
    return point ? mapDistance(mark, point) > SIGHT : true
  })
}
