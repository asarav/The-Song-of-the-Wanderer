/**
 * Maps at three scales: the quarter you are standing in, the region around it, and the
 * world you have heard about.
 *
 * Read models only. They show the places, local marks, terrain and crossings the
 * protagonist has learned of; the world map draws authored region shapes but withholds a
 * region's name and its terrain until some destination in it is known. Fog is the absence
 * of knowledge, not a hidden truth the interface glimpses.
 */

import type { DestinationDef, LocalPlan, PlaceDef, RegionDef, RouteDef } from '../content'
import type { ContentIndex } from '../content'
import type { GameState } from '../state'
import { deriveRoute, plannedDays, quoteExplore } from '../world'
import { project, smoothClosedShape, smoothClosedPath, type GeoBounds } from '../geo'
import type { WildKind } from '../wild'

export interface MapPlaceView {
  id: string
  name: string
  kind: string
  /** The destination's authored introduction, shown when its card is read in place. */
  intro?: string
  /** 0–100, from the authored `mapPosition` or a fallback grid. */
  x: number
  y: number
  current: boolean
  /** True when the traveller has stood in the place, from the travel deeds. */
  visited: boolean
  regionId: string
}

export interface MapRouteView {
  id: string
  name: string
  from: string
  to: string
  /** The crossing, in 0–100 map units, from `from` to `to`. */
  path: { x: number; y: number }[]
  open: boolean
  reason?: string | undefined
  /** Days by the fastest mode, with distance, ground and pace applied. */
  days: number
  /** False when the crossing is known but its far end is not yet on the sketch. */
  drawn: boolean
}

export interface MapRegionView {
  id: string
  /** Absent until a destination in the region is known. */
  name?: string
  known: boolean
  x: number
  y: number
  radius: number
  /** The geographic window this region occupies on the world projection. */
  bounds?: GeoBounds
}

export type MapFeatureKind = 'river' | 'mountains' | 'border'

/** A schematic ridge, river or border line on the regional and world sketches. */
export interface MapFeatureView {
  id: string
  kind: MapFeatureKind
  /** Points on the 0–100 sketch, in authored order. */
  points: { x: number; y: number }[]
}

/** A building footprint on the quarter sketch, in sketch units. */
export interface LocalBuildingView {
  id: string
  kind: PlaceDef['kind']
  x: number
  y: number
  width: number
  height: number
}

export interface LocalMarkView {
  id: string
  name: string
  kind: PlaceDef['kind']
  description: string
  /** Authored place art ID; the UI resolves it, the map does not. */
  art?: string
  x: number
  y: number
}

export type LocalWaterKind = 'sea' | 'river' | 'lake'

/** Authored water in the quarter: coastline, river bend or lake, never a hidden truth. */
export interface LocalWaterView {
  kind: LocalWaterKind
  name: string
  /** A closed outline in 0–150 × 0–100 sketch units. */
  shape: { x: number; y: number }[]
  /** The authored shape drawn as a smooth closed path; the UI and audit share it. */
  outline: string
  /** The same smooth path sampled into a closed ring for point and footprint tests. */
  smoothShape: { x: number; y: number }[]
}

export type LocalQuarterLayout = 'coastal' | 'river' | 'highland'

/**
 * The chart's reading of a marked point: what the walk and the crossing would each cost.
 * One rule with the command, so the number quoted is the number spent.
 */
export function deriveExploreQuotes(
  state: GameState,
  index: ContentIndex,
  mark: { x: number; y: number },
) {
  return quoteExplore(state, index, mark)
}

/**
 * A wild place that stands on the town's own ground: a tomb cut into the slope above the
 * landing, a cave in the cliff. It draws on the quarter and is entered from there, so the
 * place the chart names is a place the traveller can walk to (ADR-0090).
 */
export interface LocalWildView {
  id: string
  name: string
  kind: WildKind
  /** The authored line the place opens with. */
  text: string
  x: number
  y: number
}

export interface LocalMapView {
  destination: { id: string; name: string; kind: string }
  marks: LocalMarkView[]
  /** Wild places authored at this town, drawn beside its own marks. */
  wilds: LocalWildView[]
  buildings: LocalBuildingView[]
  /** The quarter's plan: a harbor shore, a river bank, or a high citadel. */
  layout: LocalQuarterLayout
  /** The town's authored plan: its wall, citadel, streets and mole. */
  plan?: LocalPlan
  /** Absent where the quarter has no water. */
  water?: LocalWaterView
}

/**
 * Whether a point lies inside the authored local-water outline. The even-odd rule is the
 * same one an SVG fill uses; points on the shoreline count as water.
 */
export function inLocalWater(water: LocalWaterView, point: { x: number; y: number }): boolean {
  let inside = false
  const shape = water.smoothShape
  for (let index = 0, previous = shape.length - 1; index < shape.length; previous = index++) {
    const a = shape[previous]
    const b = shape[index]
    if (!a || !b) continue
    const crosses = a.y > point.y !== b.y > point.y
    if (crosses && point.x < ((b.x - a.x) * (point.y - a.y)) / (b.y - a.y) + a.x) {
      inside = !inside
    }
  }
  return inside
}

export interface RegionalMapView {
  region: { id: string; name: string }
  shape: { x: number; y: number; radius: number }
  /** The crop of the world projection shown at regional scale. */
  bounds?: GeoBounds
  places: MapPlaceView[]
  routes: MapRouteView[]
  features: MapFeatureView[]
}

export interface WorldMapView {
  regions: MapRegionView[]
  places: MapPlaceView[]
  /** Wild places the traveller knows: ruins, caves, tombs, passes, woods, canyons. */
  landmarks: MapLandmarkView[]
  routes: MapRouteView[]
  features: MapFeatureView[]
}

/**
 * A wild place on the chart. It reads `knownDestinations` like every other mark, so a
 * ruin enters the map by the same knowledge a port does, never by a second list.
 */
export interface MapLandmarkView {
  id: string
  name: string
  kind: WildKind
  x: number
  y: number
}

/**
 * The sketch's printed scale. Leagues and days per sketch unit are medians over the
 * authored crossings, so the bar is read from the same `distance` and generated days
 * the travel engine uses rather than from a decorative grid.
 */
export interface MapScaleView {
  barUnits: number
  leaguesPerUnit: number
  daysPerUnit: number
  leagues: number
  days: number
}

/** One coarse fog cell. The grid is read from saved knowledge, not a hidden truth. */
export interface MapFogCellView {
  x: number
  y: number
  size: number
  /**
   * How much of the ground under this cell is hidden, 0–1. Thin near ground the traveller
   * has walked and thick far from it: the chart reads as haze that thickens with distance
   * rather than as one flat sheet, and a coast one road away can be half guessed at.
   */
  opacity: number
}

/**
 * Footprints for the quarter sketch, by place kind. Presentation only: a market is a
 * wider shed than a temple, a harbour a long low mole. None of this is a plan.
 */
const FOOTPRINTS: Record<PlaceDef['kind'], { width: number; height: number }> = {
  market: { width: 17, height: 11 },
  harbour: { width: 19, height: 7 },
  palace: { width: 16, height: 12 },
  temple: { width: 11, height: 11 },
  quarter: { width: 15, height: 10 },
  workshop: { width: 12, height: 8 },
  archive: { width: 11, height: 8 },
}

/** Terrain and border lines of the given regions, in authored order. */
function featureViews(regions: RegionDef[]): MapFeatureView[] {
  return regions.flatMap((region) =>
    (region.mapFeatures ?? []).map((feature) => ({
      id: feature.id,
      kind: feature.kind,
      points: feature.points.map((point) => ({ x: point.x, y: point.y })),
    })),
  )
}

function placePosition(destination: DestinationDef, index: number): { x: number; y: number } {
  if (destination.geo) return project(destination.geo)
  if (destination.mapPosition) return destination.mapPosition
  return { x: 18 + (index % 4) * 22, y: 24 + Math.floor(index / 4) * 22 }
}

/** The destination the player is in, or null while travelling or between places. */
function currentDestination(state: GameState, index: ContentIndex): DestinationDef | null {
  return index.destinations.get(state.player.location) ?? null
}

/** The region being travelled from while on a route, else the destination's region. */
function currentRegion(state: GameState, index: ContentIndex): RegionDef | null {
  const destination = currentDestination(state, index)
  if (destination) return index.regions.get(destination.region) ?? null

  const route = index.routes.get(state.player.location)
  if (!route) return null
  const origin = index.destinations.get(route.from)
  return origin ? (index.regions.get(origin.region) ?? null) : null
}

export function deriveLocalMap(state: GameState, index: ContentIndex): LocalMapView | null {
  const destination = currentDestination(state, index)
  if (!destination) return null

  const marks = destination.places.map((place, position) => {
    const authored = place.mapPosition
    const angle = (position / Math.max(destination.places.length, 1)) * Math.PI * 2
    return {
      id: place.id,
      name: place.name,
      kind: place.kind,
      description: place.description,
      ...(place.art ? { art: place.art } : {}),
      x: authored?.x ?? 50 + Math.cos(angle) * 26,
      y: authored?.y ?? 50 + Math.sin(angle) * 26,
    }
  })

  const buildings = marks.map((mark) => ({
    id: mark.id,
    kind: mark.kind,
    x: mark.x,
    y: mark.y,
    ...FOOTPRINTS[mark.kind],
  }))

  // A wild place authored at this town stands on its ground. It is drawn from the same
  // content the chart reads, so the quarter and the chart never disagree about it.
  const wilds: LocalWildView[] = [...index.wilds.values()]
    .filter((def) => def.at === destination.id)
    .map((def) => ({
      id: def.id,
      name: def.name,
      kind: def.kind,
      text: def.variants[0]?.text ?? '',
      x: def.localPosition?.x ?? 30,
      y: def.localPosition?.y ?? 30,
    }))

  const water = destination.localMap?.water
  const layout: LocalQuarterLayout =
    water?.kind === 'river' ? 'river' : water?.kind === 'sea' ? 'coastal' : 'highland'
  return {
    destination: { id: destination.id, name: destination.name, kind: destination.kind },
    marks,
    wilds,
    buildings,
    layout,
    ...(destination.localPlan ? { plan: destination.localPlan } : {}),
    ...(water
      ? {
          water: {
            kind: water.kind,
            name: water.name,
            shape: water.shape.map((point) => ({ x: point.x, y: point.y })),
            outline: smoothClosedPath(water.shape),
            smoothShape: smoothClosedShape(water.shape),
          },
        }
      : {}),
  }
}

function placeViews(
  state: GameState,
  index: ContentIndex,
  destinationIds: string[],
): MapPlaceView[] {
  return destinationIds
    .map((id) => index.destinations.get(id))
    .filter((destination): destination is DestinationDef => Boolean(destination))
    .map((destination, position) => {
      const { x, y } = placePosition(destination, position)
      return {
        id: destination.id,
        name: destination.name,
        kind: destination.kind,
        ...(destination.id === state.player.location ? { intro: destination.intro } : {}),
        x,
        y,
        current: destination.id === state.player.location,
        // A place stood in, not merely heard of: the deed the market already keeps.
        visited:
          destination.id === state.player.location ||
          state.player.deeds.some(
            (deed) => deed.kind === 'travelled' && deed.place === destination.id,
          ),
        regionId: destination.region,
      }
    })
}

function routePoints(
  route: RouteDef,
  index: ContentIndex,
  reverse = false,
): { x: number; y: number }[] {
  const from = index.destinations.get(reverse ? route.to : route.from)
  const to = index.destinations.get(reverse ? route.from : route.to)
  if (!from || !to) return []

  const waypoints = reverse ? [...(route.waypoints ?? [])].reverse() : (route.waypoints ?? [])
  const points = [placePosition(from, 0)]
  for (const waypoint of waypoints) {
    if (waypoint.geo) points.push(project(waypoint.geo))
  }
  points.push(placePosition(to, 0))
  return points
}

function routeViews(
  state: GameState,
  index: ContentIndex,
  onMap: Set<string>,
  routes: { id: string }[],
): MapRouteView[] {
  return routes.map((candidate) => {
    const route = index.routes.get(candidate.id)
    if (!route) {
      return {
        id: candidate.id,
        name: candidate.id,
        from: '',
        to: '',
        path: [],
        open: false,
        reason: 'This crossing is missing from the content.',
        days: 0,
        drawn: false,
      }
    }

    // The crossing is read from the end the traveller is standing on, so a route
    // home is drawn and named in the direction it will be taken.
    const view = deriveRoute(state, route.id, index)
    if (!view) {
      return {
        id: route.id,
        name: route.name,
        from: route.from,
        to: route.to,
        path: [],
        open: false,
        reason: 'This crossing has no ends.',
        days: 0,
        drawn: false,
      }
    }
    const reversed = state.player.location === route.to
    return {
      id: route.id,
      name: route.name,
      from: view.from,
      to: view.to,
      path: routePoints(route, index, reversed),
      open: view.open,
      reason: view.reason,
      days: view.days,
      drawn: onMap.has(view.from) && onMap.has(view.to),
    }
  })
}

/**
 * The fog grid. The whole sketch is fogged at the start; sight opens only the cells
 * around a place the traveller knows. The store of known destinations is what is saved,
 * so the grid replays from a save. Five-unit cells keep the edge from reading as a
 * handful of huge blocks while still being cheap to draw.
 */
export function deriveFogGrid(state: GameState, index: ContentIndex): MapFogCellView[] {
  // Fine cells, so the edge of what is known follows the coast instead of stepping across
  // the sea in five-unit blocks: about eight times the tiles of the old grid.
  const cell = 1.75
  // The ground that opens around a known place is unchanged — a little under two old cells —
  // so a finer grid gives a truer edge, not a smaller one.
  const sight = 6
  const known = [...new Set([state.player.location, ...state.knowledge.knownDestinations])]
    .map((id) => index.destinations.get(id))
    .filter((destination): destination is DestinationDef => Boolean(destination))
    .map((destination, position) => placePosition(destination, position))
  const cells: MapFogCellView[] = []
  for (let y = 0; y < 100; y += cell) {
    for (let x = 0; x < 100; x += cell) {
      const size = Math.min(cell, 100 - x, 100 - y)
      const centre = { x: x + size / 2, y: y + size / 2 }
      const nearest = Math.min(
        ...known.map((point) => Math.hypot(point.x - centre.x, point.y - centre.y)),
      )
      const seen = known.some(
        (point) =>
          // A known place is never left inside a fog cell, even when it sits near the
          // edge of its cell and the cell's centre is outside the sight radius.
          (point.x >= x && point.x < x + size && point.y >= y && point.y < y + size) ||
          Math.hypot(point.x - centre.x, point.y - centre.y) <= sight,
      )
      if (!seen) cells.push({ x, y, size, opacity: fogOpacity(nearest) })
    }
  }
  return cells
}

/**
 * How thick the fog is this far from the nearest ground the traveller knows. It starts at
 * a haze just past sight, where a coast can still be made out, and reaches near-solid
 * over the far world, so a name and a shoreline have to be walked to rather than read.
 */
function fogOpacity(distance: number): number {
  // A short ramp. A wide one let the reader make out the coast of India from the Levant:
  // the haze was still thin twenty units from any ground the traveller had walked. Now the
  // map fades from a readable edge to near-solid within a few days' walk, and only a
  // deliberate walk opens it.
  const near = 0.38
  const far = 0.97
  const span = 5.5
  const eased = Math.min(1, Math.max(0, (distance - 6) / span))
  return Math.round((near + (far - near) * eased) * 100) / 100
}

/** Known destinations in authored order; the current place is always included. */
function knownPlaceIds(state: GameState, index: ContentIndex): string[] {
  return [...new Set([state.player.location, ...state.knowledge.knownDestinations])].filter((id) =>
    index.destinations.has(id),
  )
}

export function deriveRegionalMap(state: GameState, index: ContentIndex): RegionalMapView | null {
  const region = currentRegion(state, index)
  if (!region) return null

  const places = placeViews(
    state,
    index,
    knownPlaceIds(state, index).filter((id) => index.destinations.get(id)?.region === region.id),
  )
  const onMap = new Set(places.map((place) => place.id))
  const routes = routeViews(
    state,
    index,
    onMap,
    [...index.routes.values()].filter(
      (route) =>
        state.knowledge.knownRoutes.includes(route.id) &&
        index.destinations.get(route.from)?.region === region.id &&
        index.destinations.get(route.to)?.region === region.id,
    ),
  )

  const shape = regionView(state, index, region, true)
  return {
    region: { id: region.id, name: region.name },
    shape: { x: shape.x, y: shape.y, radius: shape.radius },
    ...(region.geoBounds ? { bounds: region.geoBounds } : {}),
    places,
    routes,
    features: featureViews([region]),
  }
}

function regionView(
  state: GameState,
  index: ContentIndex,
  region: RegionDef,
  known: boolean,
): MapRegionView {
  const knownPlaces = [...index.destinations.values()].filter(
    (destination) =>
      destination.region === region.id &&
      state.knowledge.knownDestinations.includes(destination.id),
  )
  const centre = region.mapPosition ?? {
    x: knownPlaces.length
      ? knownPlaces.reduce((total, place) => total + (place.mapPosition?.x ?? 50), 0) /
        knownPlaces.length
      : 50,
    y: knownPlaces.length
      ? knownPlaces.reduce((total, place) => total + (place.mapPosition?.y ?? 50), 0) /
        knownPlaces.length
      : 50,
  }

  return {
    id: region.id,
    ...(known ? { name: region.name } : {}),
    known,
    x: centre.x,
    y: centre.y,
    radius: region.mapRadius ?? 18,
    ...(region.geoBounds ? { bounds: region.geoBounds } : {}),
  }
}

function pathLength(points: { x: number; y: number }[]): number {
  let length = 0
  for (let index = 1; index < points.length; index += 1) {
    const from = points[index - 1]
    const to = points[index]
    if (!from || !to) continue
    length += Math.hypot(to.x - from.x, to.y - from.y)
  }
  return length
}

function median(values: number[]): number {
  if (values.length === 0) return 0
  const sorted = [...values].sort((a, b) => a - b)
  const middle = Math.floor(sorted.length / 2)
  return sorted.length % 2 === 0
    ? ((sorted[middle - 1] ?? 0) + (sorted[middle] ?? 0)) / 2
    : (sorted[middle] ?? 0)
}

/**
 * A printed bar of ten sketch units. Both figures come from authored crossings:
 * the median leagues per unit and the median generated days per unit.
 */
export function deriveMapScale(state: GameState, index: ContentIndex): MapScaleView {
  const leagues: number[] = []
  const days: number[] = []
  for (const route of index.routes.values()) {
    if (!route.distance) continue
    const length = pathLength(routePoints(route, index))
    if (length < 0.25) continue
    leagues.push(route.distance / length)
    const planned = Math.min(...route.modes.map((mode) => plannedDays(state, route, mode)))
    days.push(planned / length)
  }
  const barUnits = 10
  const leaguesPerUnit = median(leagues) || 1
  const daysPerUnit = median(days) || 1
  return {
    barUnits,
    leaguesPerUnit,
    daysPerUnit,
    leagues: Math.max(1, Math.round(leaguesPerUnit * barUnits)),
    days: Math.max(1, Math.round(daysPerUnit * barUnits)),
  }
}

function mapWindow(points: { x: number; y: number }[]): string {
  const xs = points.map((point) => point.x)
  const ys = points.map((point) => point.y)
  const minX = Math.min(...xs)
  const maxX = Math.max(...xs)
  const minY = Math.min(...ys)
  const maxY = Math.max(...ys)
  const width = Math.max(2.5, maxX - minX)
  const height = Math.max(2.5, maxY - minY)
  const pad = Math.max(0.55, Math.max(width, height) * 0.18)
  let viewWidth = width + pad * 2
  let viewHeight = height + pad * 2
  // A crossing is a wide strip of coast. Widening a narrow window to this ratio
  // keeps the route from being squeezed into a tall column on a wide screen.
  const ratio = 2.25
  if (viewWidth / viewHeight < ratio) viewWidth = viewHeight * ratio
  else viewHeight = viewWidth / ratio
  return `${(minX - (viewWidth - width) / 2).toFixed(2)} ${(minY - (viewHeight - height) / 2).toFixed(2)} ${viewWidth.toFixed(2)} ${viewHeight.toFixed(2)}`
}

/**
 * The point a fraction of the way along a projected route, measured by line length.
 * The route is a chain of authored stops; this never invents a second road.
 */
function pointAlong(
  points: { x: number; y: number }[],
  fraction: number,
): { x: number; y: number } {
  const first = points[0]
  if (!first) return { x: 50, y: 50 }
  const clamped = Math.min(1, Math.max(0, fraction))
  if (clamped <= 0 || points.length === 1) return first

  const lengths: number[] = []
  let total = 0
  for (let index = 1; index < points.length; index += 1) {
    const from = points[index - 1]
    const to = points[index]
    if (!from || !to) continue
    const length = Math.hypot(to.x - from.x, to.y - from.y)
    lengths.push(length)
    total += length
  }
  if (total === 0) return first

  let remaining = clamped * total
  for (let index = 1; index < points.length; index += 1) {
    const length = lengths[index - 1] ?? 0
    const from = points[index - 1]
    const to = points[index]
    if (!from || !to) continue
    if (remaining <= length) {
      const t = length === 0 ? 0 : remaining / length
      return { x: from.x + (to.x - from.x) * t, y: from.y + (to.y - from.y) * t }
    }
    remaining -= length
  }
  return points.at(-1) ?? first
}

export interface TravelStopView {
  id: string
  name: string
  kind: string
  x: number
  y: number
  /** Days after departure, clamped to the crossing. */
  day: number
  reached: boolean
  /** The next stop on the road; only one stop is current. */
  current: boolean
}

/** The journey as a route on the atlas: where the traveller is between two ports. */
export interface TravelMapView {
  routeId: string
  routeName: string
  origin: MapPlaceView
  destination: MapPlaceView
  places: MapPlaceView[]
  points: { x: number; y: number }[]
  marker: { x: number; y: number }
  /** 0–1 of the authored crossing days that have passed. */
  progress: number
  day: { current: number; total: number }
  daysRemaining: number
  viewBox: string
  stops: TravelStopView[]
  nextStop?: string
}

/**
 * The day-by-day position on the crossing, drawn over the same projected coast as
 * every other map. Progress is by authored days, not by a guessed speed.
 */
export function deriveTravelMap(state: GameState, index: ContentIndex): TravelMapView | null {
  const journey = state.narrative.journey
  if (!journey) return null
  const route = index.routes.get(journey.route)
  if (!route) return null

  const reversed = journey.origin === route.to && journey.destination === route.from
  const points = routePoints(route, index, reversed)
  if (points.length < 2) return null

  const places = placeViews(state, index, [journey.origin, journey.destination])
  const origin = places[0]
  const destination = places[1]
  if (!origin || !destination) return null

  const total = Math.max(1, journey.arrivesAt - journey.departedAt)
  const elapsed = Math.min(total, Math.max(0, state.calendar.day - journey.departedAt))
  const progress = elapsed / total
  const waypoints = reversed ? [...(route.waypoints ?? [])].reverse() : (route.waypoints ?? [])
  const stops = waypoints.map((waypoint) => {
    const after = reversed ? total - waypoint.afterDays : waypoint.afterDays
    const day = Math.min(total, Math.max(0, after))
    const point = waypoint.geo ? project(waypoint.geo) : pointAlong(points, day / total)
    return {
      id: waypoint.id,
      name: waypoint.name,
      kind: waypoint.kind,
      x: point.x,
      y: point.y,
      day,
      reached: day <= elapsed,
      current: false,
    }
  })
  const next = stops.find((stop) => !stop.reached)
  if (next) next.current = true

  return {
    routeId: route.id,
    routeName: route.name,
    origin,
    destination,
    places,
    points,
    marker: pointAlong(points, progress),
    progress,
    day: { current: Math.min(total, elapsed + 1), total },
    daysRemaining: total - elapsed,
    viewBox: mapWindow(points),
    stops,
    ...(next ? { nextStop: next.name } : {}),
  }
}

export function deriveWorldMap(state: GameState, index: ContentIndex): WorldMapView {
  const places = placeViews(state, index, knownPlaceIds(state, index))
  const onMap = new Set(places.map((place) => place.id))
  const routes = routeViews(
    state,
    index,
    onMap,
    [...index.routes.values()].filter((route) => state.knowledge.knownRoutes.includes(route.id)),
  )

  const knownRegions = new Set(places.map((place) => place.regionId))
  const listed = [...index.regions.values()]
  const regions = listed.map((region) =>
    regionView(state, index, region, knownRegions.has(region.id)),
  )

  // Terrain is knowledge too: a fogged region's ridges and rivers stay off the sketch.
  const features = featureViews(listed.filter((region) => knownRegions.has(region.id)))

  const landmarks = state.knowledge.knownDestinations
    .filter((id) => index.wilds.has(id))
    .map((id) => {
      const def = index.wilds.get(id)
      if (!def) return null
      const at = project(def.geo)
      return { id: def.id, name: def.name, kind: def.kind, x: at.x, y: at.y }
    })
    .filter((mark): mark is MapLandmarkView => Boolean(mark))

  return { regions, places, landmarks, routes, features }
}
