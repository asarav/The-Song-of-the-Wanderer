/**
 * The one projection the maps use.
 *
 * Both scales are the same equirectangular world: the region view is a cropped viewBox of
 * this picture, not a second drawing. Coordinates are Natural Earth lon/lat (public
 * domain, 1:50m, simplified by `tools/build-geo.mjs`); a destination's authored `geo`
 * point projects to the same x/y its mark uses.
 */

import { GEO_BORDERS, GEO_EXTENT, GEO_LAND, GEO_RIVERS } from './geo-data'

export { GEO_EXTENT }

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

/** The coastlines and islands of the playable world. */
export const LAND_PATH = ringsPath(GEO_LAND)

/** Country boundaries; drawn only over known ground. */
export const BORDER_PATH = ringsPath(GEO_BORDERS)

/** Natural Earth river centrelines; drawn only over known ground. */
export const RIVER_PATH = ringsPath(GEO_RIVERS)
