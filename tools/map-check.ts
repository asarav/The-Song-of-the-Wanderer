/**
 * Map identity.
 *
 * The quarter and the world are one geography seen through one renderer. The world is
 * read closer by zooming, not by a third coast screen. A second sketch, a retired coast
 * depth in the UI, or a place with no authored position fails the gate.
 *
 * Usage: `pnpm map:check`
 */

import { readFile } from 'node:fs/promises'

import { loadContent } from './simulate'
import { BORDER_PATH, GEO_EXTENT, LAND_PATH, RIVER_PATH, project } from '../src/engine/geo'

const errors: string[] = []
const app = await readFile('src/ui/App.tsx', 'utf8')
const css = await readFile('src/ui/theme.css', 'utf8').then((value) =>
  value.replace(/\s+/g, ' '),
)

if (!app.includes('deriveLocalMap') || !app.includes('deriveWorldMap')) {
  errors.push('the quarter and world views are not both derived')
}
if (!app.includes('<Sketch')) errors.push('the map sketches do not share one renderer')
if (app.includes('deriveRegionalMap')) errors.push('the retired coast depth is still in the UI')
if (!app.includes('aria-label="World zoom"')) errors.push('the world map has no zoom controls')
if (!app.includes('preserveAspectRatio="xMidYMid slice"')) {
  errors.push('the world sketch does not fill the chart canvas')
}

for (const rule of ['.map-tabs', '.map-canvas']) {
  if (!css.includes(rule)) errors.push(`the map has no shared contract: ${rule}`)
}

const index = await loadContent()
for (const destination of index.destinations.values()) {
  if (!destination.mapPosition) {
    errors.push(`${destination.id} has no authored map position`)
  }
  if (!destination.geo) {
    errors.push(`${destination.id} has no lon/lat geo point`)
    continue
  }
  const { lon, lat } = destination.geo
  if (
    !Number.isFinite(lon) ||
    !Number.isFinite(lat) ||
    lon < GEO_EXTENT.west ||
    lon > GEO_EXTENT.east ||
    lat < GEO_EXTENT.south ||
    lat > GEO_EXTENT.north
  ) {
    errors.push(`${destination.id} has a geo point outside the authored world`)
  }
  if (destination.mapPosition) {
    const projected = project(destination.geo)
    const dx = Math.abs(projected.x - destination.mapPosition.x)
    const dy = Math.abs(projected.y - destination.mapPosition.y)
    if (dx > 0.01 || dy > 0.01) {
      errors.push(`${destination.id} map position does not match its lon/lat`)
    }
  }
}

for (const region of index.regions.values()) {
  if (!region.geoBounds) {
    errors.push(`${region.id} has no geographic bounds`)
    continue
  }
  const { west, south, east, north } = region.geoBounds
  if (!(west < east) || !(south < north)) {
    errors.push(`${region.id} has inverted geographic bounds`)
  }
  if (west < GEO_EXTENT.west || east > GEO_EXTENT.east || south < GEO_EXTENT.south || north > GEO_EXTENT.north) {
    errors.push(`${region.id} geographic bounds fall outside the authored world`)
  }
}

if (LAND_PATH.length < 1000) errors.push('the land layer has no authored coastline geometry')
if (BORDER_PATH.length < 1000) errors.push('the border layer has no authored geometry')
if (RIVER_PATH.length < 500) errors.push('the river layer has no authored geometry')

// One projection: every non-local point is the same 0–100 sketch unit, and the world
// viewport is a crop of the same field when it zooms rather than a second coordinate set.
const source = await readFile('src/engine/views/map.ts', 'utf8')
if (!source.includes('deriveWorldMap') || !source.includes('deriveFogGrid')) {
  errors.push('map.ts no longer derives the world and its fog from one geometry')
}
if (source.includes('deriveRegionMap')) {
  errors.push('map.ts carries a second region geometry')
}
if (!source.includes('project(destination.geo)')) {
  errors.push('map.ts does not place destinations through the one projection')
}

for (const error of errors) process.stdout.write(`map:check ${error}\n`)
process.stdout.write(
  `map:check - ${index.destinations.size} placed ports, ${errors.length} problems\n`,
)
if (errors.length > 0) process.exitCode = 1
