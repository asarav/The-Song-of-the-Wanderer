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

const EXTENT = { west: -18, south: -18, east: 142, north: 66 }
const TOLERANCE = 0.05 // degrees; about 5 km at this latitude
const SOURCES = {
  land: 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_50m_land.geojson',
  borders:
    'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_50m_admin_0_boundary_lines_land.geojson',
  rivers:
    'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_50m_rivers_lake_centerlines.geojson',
  lakes:
    'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_50m_lakes.geojson',
  roads:
    'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_roads.geojson',
}

/**
 * Coarse terrain overlay. Natural Earth has coast, rivers, lakes and roads, but no
 * Bronze Age land cover, so the playable window carries authored patches: the
 * Lebanon and Anti-Lebanon ridges, the Cyprus hills, the cedar forest, the Amuq
 * marsh and the two coastal plains. They are labels for ground, not survey data.
 */
const TERRAIN = [
  {
    kind: 'mountain',
    ring: [
      [35.55, 34.55],
      [36.15, 34.35],
      [36.35, 33.75],
      [35.95, 33.55],
      [35.55, 34.05],
    ],
  },
  {
    kind: 'mountain',
    ring: [
      [36.1, 34.0],
      [36.8, 34.15],
      [36.9, 33.5],
      [36.25, 33.4],
    ],
  },
  {
    kind: 'mountain',
    ring: [
      [32.5, 37.0],
      [35.0, 37.5],
      [36.5, 36.7],
      [34.5, 36.4],
    ],
  },
  {
    kind: 'hill',
    ring: [
      [32.7, 34.9],
      [33.2, 35.0],
      [33.45, 34.8],
      [33.05, 34.65],
    ],
  },
  {
    kind: 'forest',
    ring: [
      [35.55, 34.15],
      [35.9, 34.35],
      [36.05, 34.05],
      [35.75, 33.9],
    ],
  },
  {
    kind: 'marsh',
    ring: [
      [36.0, 36.35],
      [36.5, 36.4],
      [36.55, 36.05],
      [36.05, 36.0],
    ],
  },
  {
    kind: 'plain',
    ring: [
      [35.3, 35.9],
      [36.0, 35.9],
      [36.2, 35.4],
      [35.5, 35.2],
    ],
  },
  {
    kind: 'plain',
    ring: [
      [33.1, 35.25],
      [33.9, 35.3],
      [34.0, 34.95],
      [33.2, 34.9],
    ],
  },
]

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

/**
 * Land the game's world does not reach. The sheet already stops west of the Levant and
 * east of the Indian Ocean, so the Americas are outside it; Australia and Iceland fall
 * inside it and are cut here. A ring is judged by its own centre, so a sliver of coast
 * cannot smuggle a continent onto the chart.
 */
const EXCLUDED = [
  { name: 'Australia', west: 112, south: -45, east: 155, north: -11 },
  { name: 'Iceland', west: -25, south: 62, east: -13, north: 67 },
]

function excluded(ring) {
  const lon = ring.reduce((sum, point) => sum + point[0], 0) / ring.length
  const lat = ring.reduce((sum, point) => sum + point[1], 0) / ring.length
  return EXCLUDED.some(
    (box) => lon >= box.west && lon <= box.east && lat >= box.south && lat <= box.north,
  )
}

const land = reduceFeatures(loaded.land.features, ringsOf).filter((ring) => !excluded(ring))
const borders = reduceFeatures(loaded.borders.features, linesOf)
const rivers = reduceFeatures(loaded.rivers.features, linesOf)
const lakes = reduceFeatures(loaded.lakes.features, ringsOf)
const roads = reduceFeatures(
  loaded.roads.features.filter(
    (feature) =>
      feature.properties?.type === 'Major Highway' &&
      typeof feature.properties?.scalerank === 'number' &&
      feature.properties.scalerank <= 3,
  ),
  linesOf,
)
const terrain = TERRAIN.map((patch) => ({
  kind: patch.kind,
  points: round(simplify(clipRing(patch.ring), TOLERANCE)),
})).filter((patch) => patch.points.length >= 3)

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

/** Lake and inland sea rings in [lon, lat]. */
export const GEO_LAKES: readonly (readonly (readonly [number, number])[])[] = ${JSON.stringify(lakes)}

/** Natural Earth major roads in [lon, lat]. */
export const GEO_ROADS: readonly (readonly (readonly [number, number])[])[] = ${JSON.stringify(roads)}

/** Authored terrain patches: plain, hill, mountain, forest and marsh. */
export const GEO_TERRAIN: readonly {
  kind: 'plain' | 'hill' | 'mountain' | 'forest' | 'marsh'
  points: readonly (readonly [number, number])[]
}[] = ${JSON.stringify(terrain)}
`

writeFileSync('src/engine/geo/data.ts', body)
console.log(
  `geo/data.ts: ${land.length} land rings, ${borders.length} border lines, ` +
    `${rivers.length} rivers, ${lakes.length} lakes, ${roads.length} roads, ${terrain.length} terrain patches`,
)
