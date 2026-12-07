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
import { unchartedRouteProblem } from './routes'

export type UnknownMode = 'foot' | 'boat'

export interface UnknownResolution {
  route: RouteDef
  mode: TravelModeDef
  landfall: DestinationDef
  /** Places learned by sight along the drawn line, in authored order. */
  revealed: string[]
  /** Shared crossings learned along the same line. */
  learnedRoutes: string[]
}

export interface UnknownRefusal {
  reason: string
}

const MAX_MARK_DISTANCE = 9
const SIGHT = 3.5

function placePoint(destination: DestinationDef): { x: number; y: number } | null {
  if (destination.geo) return project(destination.geo)
  return destination.mapPosition ?? null
}

function mapDistance(a: { x: number; y: number }, b: { x: number; y: number }): number {
  return Math.hypot(a.x - b.x, a.y - b.y)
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

function crossingReason(
  from: { x: number; y: number },
  to: { x: number; y: number },
  mode: UnknownMode,
): string | null {
  // The ends are ports. The ground between them is what a boat or a pair of feet
  // must actually cross, so the endpoint coasts do not veto the crossing.
  const samples = sampleLine(from, to)
  if (mode === 'foot') {
    if (samples.some((sample) => sample.water !== null)) {
      return 'That line crosses water. Take a boat or mark another point on land.'
    }
    if (samples.some((sample) => sample.terrain === 'mountain')) {
      return 'That line crosses high ground with no known pass. Mark another point.'
    }
    return null
  }
  if (samples.some((sample) => sample.water === null)) {
    return 'A boat crosses water, never land. Mark open water or travel on foot.'
  }
  return null
}

function boatMode(route: RouteDef): TravelModeDef | null {
  return (
    route.modes.find((mode) => mode.id === 'mode.coastal') ??
    route.modes.find((mode) => mode.id === 'mode.open') ??
    route.modes.find((mode) => mode.id === 'mode.road-sea') ??
    route.modes[0] ??
    null
  )
}

function footMode(route: RouteDef, index: ContentIndex): TravelModeDef | null {
  const destination = index.destinations.get(route.to)
  if (!destination) return null
  return route.modes.find((mode) => mode.id !== 'mode.errand') ?? route.modes[0] ?? null
}

function routeBetween(
  state: GameState,
  index: ContentIndex,
  landfall: DestinationDef,
  mode: UnknownMode,
): RouteDef | null {
  const here = state.player.location
  for (const route of index.routes.values()) {
    if (route.from !== here && route.to !== here) continue
    const other = route.from === here ? route.to : route.from
    if (other !== landfall.id) continue
    if (mode === 'boat' ? route.kind !== 'sea' : route.kind === 'sea') continue
    if (unchartedRouteProblem(state, route, index) !== null) continue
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
): UnknownResolution | UnknownRefusal {
  const here = index.destinations.get(state.player.location)
  if (!here) return { reason: 'You have no landfall to leave from.' }
  const start = placePoint(here)
  if (!start) return { reason: 'This coast has no place on the sketch.' }

  const marked = groundAt(mark)
  if (mode === 'foot' && marked.water !== null) {
    return { reason: 'That mark is water. Mark a point on land or take a boat.' }
  }

  const landfall = nearestLandfall(mark, index)
  if (!landfall) {
    return { reason: 'No authored landfall lies near that mark. Mark another point.' }
  }
  if (landfall.id === here.id) {
    return { reason: 'That mark is the ground you are standing on.' }
  }

  const end = placePoint(landfall)
  if (!end) return { reason: 'That landfall has no place on the sketch.' }
  const blocked = crossingReason(start, end, mode)
  if (blocked) return { reason: blocked }

  const route = routeBetween(state, index, landfall, mode)
  if (!route) {
    return {
      reason: `No drawn crossing reaches ${landfall.name} from ${here.name}. Mark another point.`,
    }
  }
  const travelMode = mode === 'boat' ? boatMode(route) : footMode(route, index)
  if (!travelMode) return { reason: `No way to cross to ${landfall.name}.` }

  // Fog clears within sight of the line, and only what was seen is written down.
  const revealed = [...index.destinations.values()]
    .filter((destination) => {
      if (destination.id === here.id || destination.id === landfall.id) return true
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
