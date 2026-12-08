/**
 * The one projection the maps use.
 *
 * Both scales are the same equirectangular world: the region view is a cropped viewBox of
 * this picture, not a second drawing. Coordinates are Natural Earth lon/lat (public
 * domain, 1:50m, simplified by `tools/build-geo.mjs`); a destination's authored `geo`
 * point projects to the same x/y its mark uses.
 */

import {
  GEO_BORDERS,
  GEO_EXTENT,
  GEO_LAND,
  GEO_LAKES,
  GEO_RIVERS,
  GEO_ROADS,
  GEO_TERRAIN,
} from './data'
export { smoothClosedPath, smoothClosedShape, type SketchPoint } from './curve'

export { GEO_EXTENT, GEO_LAKES, GEO_TERRAIN }

export const TERRAIN_KINDS = ['plain', 'hill', 'mountain', 'forest', 'marsh'] as const
export type TerrainKind = (typeof TERRAIN_KINDS)[number]
export type WaterKind = 'sea' | 'lake'
/** The whole map vocabulary; road, river, lake and sea are named separately. */
export const GROUND_KINDS = [...TERRAIN_KINDS, 'road', 'river', 'lake', 'sea'] as const

export interface GeoPoint {
  lon: number
  lat: number
}

export interface GeoBounds {
  west: number
  south: number
  east: number
  north: number
}

const WIDTH = GEO_EXTENT.east - GEO_EXTENT.west
const HEIGHT = GEO_EXTENT.north - GEO_EXTENT.south

/** Project a lon/lat to the map's 0–100 axes. */
export function project(point: GeoPoint): { x: number; y: number } {
  return {
    x: ((point.lon - GEO_EXTENT.west) / WIDTH) * 100,
    y: ((GEO_EXTENT.north - point.lat) / HEIGHT) * 100,
  }
}

/** The inverse of `project`: a 0–100 sketch point back to lon/lat. */
export function unproject(point: { x: number; y: number }): GeoPoint {
  return {
    lon: GEO_EXTENT.west + (point.x / 100) * WIDTH,
    lat: GEO_EXTENT.north - (point.y / 100) * HEIGHT,
  }
}

/** Project a geographic window to an SVG viewBox, so a region is a crop of the world. */
export function geoViewBox(bounds: GeoBounds): string {
  const northWest = project({ lon: bounds.west, lat: bounds.north })
  const southEast = project({ lon: bounds.east, lat: bounds.south })
  return `${northWest.x} ${northWest.y} ${southEast.x - northWest.x} ${southEast.y - northWest.y}`
}

/** The same window as an SVG rect in map units. */
export function geoBoundsRect(bounds: GeoBounds): {
  x: number
  y: number
  width: number
  height: number
} {
  const northWest = project({ lon: bounds.west, lat: bounds.north })
  const southEast = project({ lon: bounds.east, lat: bounds.south })
  return {
    x: northWest.x,
    y: northWest.y,
    width: southEast.x - northWest.x,
    height: southEast.y - northWest.y,
  }
}

function linesPath(lines: readonly (readonly (readonly [number, number])[])[]): string {
  return lines
    .map((line) => {
      const start = line[0]
      if (!start) return ''
      const first = project({ lon: start[0], lat: start[1] })
      let path = `M${first.x.toFixed(2)} ${first.y.toFixed(2)}`
      for (let i = 1; i < line.length; i += 1) {
        const raw = line[i]
        if (!raw) continue
        const point = project({ lon: raw[0], lat: raw[1] })
        path += `L${point.x.toFixed(2)} ${point.y.toFixed(2)}`
      }
      return path
    })
    .join('')
}

function ringsPath(rings: readonly (readonly (readonly [number, number])[])[]): string {
  return rings
    .map((ring) => {
      const start = ring[0]
      if (!start) return ''
      const first = project({ lon: start[0], lat: start[1] })
      let path = `M${first.x.toFixed(2)} ${first.y.toFixed(2)}`
      for (let i = 1; i < ring.length; i += 1) {
        const raw = ring[i]
        if (!raw) continue
        const point = project({ lon: raw[0], lat: raw[1] })
        path += `L${point.x.toFixed(2)} ${point.y.toFixed(2)}`
      }
      return `${path}Z`
    })
    .join('')
}

function pointInRing(point: GeoPoint, ring: readonly (readonly [number, number])[]): boolean {
  let inside = false
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i, i += 1) {
    const a = ring[i]
    const b = ring[j]
    if (!a || !b) continue
    const [xi, yi] = a
    const [xj, yj] = b
    if (yi > point.lat !== yj > point.lat) {
      const x = ((xj - xi) * (point.lat - yi)) / (yj - yi) + xi
      if (point.lon < x) inside = !inside
    }
  }
  return inside
}

/** Land is any point inside an authored coastline; water is sea or a lake. */
function onLand(point: GeoPoint): boolean {
  return GEO_LAND.some((ring) => pointInRing(point, ring))
}

/** The water under a point: open sea or an authored lake, else null. */
export function waterKind(point: GeoPoint): WaterKind | null {
  if (GEO_LAKES.some((ring) => pointInRing(point, ring))) return 'lake'
  return onLand(point) ? null : 'sea'
}

/** The authored terrain patch under a point, or null for open ground. */
export function terrainKind(point: GeoPoint): TerrainKind | null {
  let found: TerrainKind | null = null
  const priority: TerrainKind[] = ['mountain', 'hill', 'forest', 'marsh', 'plain']
  for (const kind of priority) {
    for (const patch of GEO_TERRAIN) {
      if (patch.kind === kind && pointInRing(point, patch.points)) found = kind
    }
    if (found) return found
  }
  return found
}

/** Both labels a travel rule needs for a sketch point. */
export function groundAt(point: { x: number; y: number }): {
  terrain: TerrainKind | null
  water: WaterKind | null
} {
  const geo = unproject(point)
  return { terrain: terrainKind(geo), water: waterKind(geo) }
}

/** The coastlines and islands of the playable world. */
export const LAND_PATH = ringsPath(GEO_LAND)

/** Country boundaries; drawn only over known ground. */
export const BORDER_PATH = linesPath(GEO_BORDERS)

/** Natural Earth river centrelines; drawn only over known ground. */
export const RIVER_PATH = linesPath(GEO_RIVERS)

/** Lake and inland sea rings, filled as water. */
export const LAKE_PATH = ringsPath(GEO_LAKES)

/** Natural Earth major roads, drawn as the road overlay. */
export const ROAD_PATH = linesPath(GEO_ROADS)

/** Authored terrain patches, each with its kind so the sketch can style it. */
export const TERRAIN_PATHS = GEO_TERRAIN.map((patch) => ({
  kind: patch.kind,
  path: ringsPath([patch.points]),
}))
