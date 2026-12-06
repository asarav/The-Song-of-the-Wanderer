/**
 * Build the embedded map geometry from Natural Earth 1:50m vectors.
 *
 * The game ships its own copy rather than fetching at runtime: maps must render offline and
 * a save must replay to the same picture. Run `node tools/build-geo.mjs` after changing the
 * extent or the simplification tolerance; the generated file is committed.
 *
 * Source: Natural Earth, public domain, https://www.naturalearthdata.com/
 */

import { writeFileSync } from 'node:fs'

const EXTENT = { west: -12, south: 18, east: 52, north: 50 }
const TOLERANCE = 0.05 // degrees; about 5 km at this latitude
const SOURCES = {
  land: 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_50m_land.geojson',
  borders:
    'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_50m_admin_0_boundary_lines_land.geojson',
  rivers:
    'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_50m_rivers_lake_centerlines.geojson',
}

function distanceToSegment(point, start, end) {
  const [x, y] = point
  const [x1, y1] = start
  const [x2, y2] = end
  const dx = x2 - x1
  const dy = y2 - y1
  if (dx === 0 && dy === 0) return Math.hypot(x - x1, y - y1)
  const t = Math.max(0, Math.min(1, ((x - x1) * dx + (y - y1) * dy) / (dx * dx + dy * dy)))
  return Math.hypot(x - (x1 + t * dx), y - (y1 + t * dy))
}

function simplify(points, tolerance) {
  if (points.length <= 2) return points
  let worst = 0
  let index = 0
  for (let i = 1; i < points.length - 1; i += 1) {
    const distance = distanceToSegment(points[i], points[0], points[points.length - 1])
    if (distance > worst) {
      worst = distance
      index = i
    }
  }
  if (worst <= tolerance) return [points[0], points[points.length - 1]]
  const left = simplify(points.slice(0, index + 1), tolerance)
  const right = simplify(points.slice(index), tolerance)
  return [...left.slice(0, -1), ...right]
}

function clipRing(points) {
  const { west, south, east, north } = EXTENT
  let ring = points.map(([lon, lat]) => [lon, lat])
  const edges = [
    [(p) => p[0] >= west, (a, b) => intersection(a, b, 'lon', west)],
    [(p) => p[0] <= east, (a, b) => intersection(a, b, 'lon', east)],
    [(p) => p[1] >= south, (a, b) => intersection(a, b, 'lat', south)],
    [(p) => p[1] <= north, (a, b) => intersection(a, b, 'lat', north)],
  ]
  for (const [inside, cut] of edges) {
    if (ring.length === 0) break
    const clipped = []
    for (let i = 0; i < ring.length; i += 1) {
      const current = ring[i]
      const previous = ring[(i + ring.length - 1) % ring.length]
      const currentInside = inside(current)
      const previousInside = inside(previous)
      if (currentInside) {
        if (!previousInside) clipped.push(cut(previous, current))
        clipped.push(current)
      } else if (previousInside) {
        clipped.push(cut(previous, current))
      }
    }
    ring = clipped
  }
  return ring
}

/** Keep a point just inside the window; Sutherland–Hodgman can cut exactly on an edge. */
function intersection(a, b, axis, value) {
  const at = axis === 'lon' ? 0 : 1
  const t = (value - a[at]) / (b[at] - a[at])
  const point = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
  point[at] = value
  return point
}

function round(ring) {
  return ring.map(([lon, lat]) => [Number(lon.toFixed(2)), Number(lat.toFixed(2))])
}

function ringsOf(geometry) {
  if (geometry.type === 'Polygon') return [geometry.coordinates[0]]
  if (geometry.type === 'MultiPolygon') return geometry.coordinates.map((polygon) => polygon[0])
  return []
}

function linesOf(geometry) {
  if (geometry.type === 'LineString') return [geometry.coordinates]
  if (geometry.type === 'MultiLineString') return geometry.coordinates
  if (geometry.type === 'Polygon') return geometry.coordinates
  if (geometry.type === 'MultiPolygon') return geometry.coordinates.flat()
  return []
}

function reduceFeatures(features, pick) {
  const out = []
  for (const feature of features) {
    for (const raw of pick(feature.geometry)) {
      if (raw.length < 2) continue
      const clipped = clipRing(raw)
      if (clipped.length < 2) continue
      const simplified = simplify(clipped, TOLERANCE)
      if (simplified.length < 2) continue
      const rounded = round(simplified)
      if (rounded.length >= 2) out.push(rounded)
    }
  }
  return out
}

const loaded = {}
for (const [name, url] of Object.entries(SOURCES)) {
  const response = await fetch(url)
  if (!response.ok) throw new Error(`${name}: ${response.status} ${response.statusText}`)
  loaded[name] = await response.json()
  console.log(`${name}: ${loaded[name].features.length} features`)
}

const land = reduceFeatures(loaded.land.features, ringsOf)
const borders = reduceFeatures(loaded.borders.features, linesOf)
const rivers = reduceFeatures(loaded.rivers.features, linesOf)

const body = `/**
 * Natural Earth 1:50m land, country boundaries and rivers, clipped to the playable
 * window and simplified to about 5 km. Public domain.
 *
 * Generated by \`node tools/build-geo.mjs\`; do not edit by hand.
 */

export const GEO_EXTENT = ${JSON.stringify(EXTENT)} as const

/** Closed land rings in [lon, lat], holes included. */
export const GEO_LAND: readonly (readonly (readonly [number, number])[])[] = ${JSON.stringify(land)}

/** Country boundary lines in [lon, lat]. */
export const GEO_BORDERS: readonly (readonly (readonly [number, number])[])[] = ${JSON.stringify(borders)}

/** River centrelines in [lon, lat]. */
export const GEO_RIVERS: readonly (readonly (readonly [number, number])[])[] = ${JSON.stringify(rivers)}
`

writeFileSync('src/engine/views/geo-data.ts', body)
console.log(
  `geo-data.ts: ${land.length} land rings, ${borders.length} border lines, ${rivers.length} rivers`,
)
