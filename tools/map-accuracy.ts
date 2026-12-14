/**
 * Map accuracy.
 *
 * The sketch is not a decorative pose: every place sits on its authored lon/lat,
 * the ground under a point is named, the water under it is named, roads and lakes
 * are drawn, and the printed scale comes from the same distance and pace the
 * travel engine uses. The fog grid is a read of saved knowledge.
 *
 * Usage: `pnpm map:accuracy`
 */

import { createInitialState } from '../src/engine/state'
import {
  deriveFogGrid,
  deriveLocalMap,
  deriveMapScale,
  deriveWorldMap,
  inLocalWater,
} from '../src/engine/views/map'
import { LOCAL_FIELDS } from '../src/ui/localMapGeometry'
import {
  GEO_LAKES,
  GEO_TERRAIN,
  GROUND_KINDS,
  LAKE_PATH,
  LAND_PATH,
  ROAD_PATH,
  TERRAIN_PATHS,
  project,
  terrainKind,
  unproject,
  waterKind,
} from '../src/engine/geo'
import { loadContent } from './simulate'
import { fieldProblems, footprintTouchesWater, shorelineProblems } from './local-map-audit'

const problems: string[] = []
const fail = (reason: string) => problems.push(reason)

/** Even-odd point in polygon, the same rule an SVG fill uses. */
function insidePolygon(
  point: { x: number; y: number },
  polygon: readonly { x: number; y: number }[],
): boolean {
  let inside = false
  for (let index = 0, previous = polygon.length - 1; index < polygon.length; previous = index++) {
    const a = polygon[previous]
    const b = polygon[index]
    if (!a || !b) continue
    if (
      a.y > point.y !== b.y > point.y &&
      point.x < ((b.x - a.x) * (point.y - a.y)) / (b.y - a.y) + a.x
    ) {
      inside = !inside
    }
  }
  return inside
}

/** The three quarters the direction keeps away from any coast. */
const INLAND_QUARTERS = new Set(['dest.hattusa', 'dest.knossos', 'dest.mycena'])

const index = await loadContent()
const state = createInitialState({
  seed: 'map-accuracy',
  location: 'dest.ugarit',
  knownDestinations: ['dest.ugarit'],
})

if (GROUND_KINDS.length < 9) {
  // Plain, hill, mountain, forest, marsh, road, river, lake and sea are named in
  // the direction; the first five are land cover, the last four are lines/water.
  fail(`ground kinds are incomplete: ${GROUND_KINDS.join(', ')}`)
}
for (const kind of ['plain', 'hill', 'mountain', 'forest', 'marsh'] as const) {
  if (!TERRAIN_PATHS.some((patch) => patch.kind === kind && patch.path.includes('M'))) {
    fail(`no authored ${kind} patch is drawn`)
  }
}
if (!LAND_PATH.includes('M')) fail('the land layer is not drawn')
if (!LAKE_PATH.includes('M')) fail('the lake layer is not drawn')
if (!ROAD_PATH.includes('M')) fail('the road layer is not drawn')

// Every authored destination has a finite sketch point inside the same window.
let localWaters = 0
for (const destination of index.destinations.values()) {
  if (!destination.geo) {
    fail(`${destination.id} has no geography`)
    continue
  }
  const point = project(destination.geo)
  if (point.x < 0 || point.x > 100 || point.y < 0 || point.y > 100) {
    fail(`${destination.id} projects outside the sketch`)
  }
  if (destination.mapPosition) {
    if (
      Math.abs(point.x - destination.mapPosition.x) > 0.01 ||
      Math.abs(point.y - destination.mapPosition.y) > 0.01
    ) {
      fail(`${destination.id} does not sit on its authored coordinates`)
    }
  }
  for (const place of destination.places) {
    if (!place.mapPosition) fail(`${destination.id} ${place.id} has no authored local position`)
  }

  // A town's plan is content: its wall and the places inside it must agree, or the
  // quarter draws a building outside the town it belongs to.
  const plan = destination.localPlan
  if (!plan) {
    fail(`${destination.id} has no local plan`)
  } else {
    if (plan.wall.length < 4) fail(`${destination.id} plans a wall with too few corners`)
    for (const place of destination.places) {
      // A harbor, landing or ford stands at the water, often past the wall on purpose.
      if (place.kind === 'harbour' || /ford|landing/i.test(place.id)) continue
      const point = place.mapPosition
      if (point && !insidePolygon(point, plan.wall)) {
        fail(`${destination.id} draws ${place.id} outside its own wall`)
      }
    }
  }

  const water = destination.localMap?.water
  const waterPlace = destination.places.filter(
    (place) => place.kind === 'harbour' || /^(the )?(upper |lower )?ford$/i.test(place.name.trim()),
  )
  if (destination.kind === 'port' || waterPlace.length > 0) {
    if (!water) fail(`${destination.id} has a port or landing but no local water`)
    else if (destination.kind === 'port' && water.kind !== 'sea') {
      fail(`${destination.id} is a port but its local water is ${water.kind}`)
    }
  }
  if (water && waterPlace.length === 0) {
    fail(`${destination.id} draws local water that no landing, harbour or ford uses`)
  }
  if (water && INLAND_QUARTERS.has(destination.id)) {
    fail(`${destination.id} is an inland quarter but draws a coast or river`)
  }
  if (water) {
    localWaters += 1
    const game = createInitialState({ seed: 'map-local', location: destination.id })
    const local = deriveLocalMap(game, index)
    if (!local) {
      fail(`${destination.id} has water but no local sketch`)
      continue
    }
    const waterView = local.water
    if (!waterView) {
      fail(`${destination.id} has water but no local water view`)
      continue
    }
    for (const place of destination.places) {
      if (!place.mapPosition) {
        fail(`${destination.id} ${place.id} has no authored local position`)
        continue
      }
      // Marks are authored 0–100 and drawn 25 units right of the country layer.
      const point = { x: place.mapPosition.x + 25, y: place.mapPosition.y }
      const nearWater = waterPlace.some((entry) => entry.id === place.id)
      const building = local?.buildings.find((entry) => entry.id === place.id)
      if (!building) {
        fail(`${destination.id} ${place.id} has no local footprint`)
        continue
      }
      const touchesWater = footprintTouchesWater(building, waterView)
      if (nearWater) {
        if (!touchesWater) fail(`${destination.id} ${place.id} has a quay that does not meet water`)
      } else if (inLocalWater(waterView, point) || touchesWater) {
        fail(`${destination.id} ${place.id} has a land mark in water`)
      }
    }

    for (const problem of shorelineProblems(destination.id, waterView)) fail(problem)
  }
}

// The fields outside the wall are ground, not architecture. Each one is a closed cubic
// path; a regression to a quadrilateral or a line-only outline fails here.
for (const problem of fieldProblems(LOCAL_FIELDS)) fail(problem)

// Water and ground are named from the same Natural Earth rings the sketch draws.
// Open water well away from any coast on the whole-world sheet: the Indian Ocean.
const sea = project({ lon: 70, lat: 0 })
if (waterKind(unproject(sea)) !== 'sea') fail('open sea is not named as sea')
const ugarit = index.destinations.get('dest.ugarit')
if (!ugarit?.geo) fail('Ugarit has no geography')
else if (waterKind(ugarit.geo) !== null) fail('Ugarit is named as water')
else if (terrainKind(ugarit.geo) !== 'plain') {
  // Ugarit is on the authored coastal plain; a missing plain means the overlay
  // and the places have drifted apart.
  fail('Ugarit is not on the authored plain')
}

const lake = GEO_LAKES.find((ring) => ring.length > 3)
if (!lake?.[0]) fail('no lake ring is drawn')
else {
  const centre = lake.reduce(
    (sum, point) => ({
      lon: sum.lon + point[0] / lake.length,
      lat: sum.lat + point[1] / lake.length,
    }),
    { lon: 0, lat: 0 },
  )
  if (waterKind(centre) !== 'lake') fail('a drawn lake is not named as lake')
}

for (const [index, patch] of TERRAIN_PATHS.entries()) {
  const ring = GEO_TERRAIN[index]?.points ?? []
  if (ring.length < 3) {
    fail(`${patch.kind} patch has no drawn ring`)
    continue
  }
  const centre = ring.reduce(
    (sum, point) => ({
      lon: sum.lon + point[0] / ring.length,
      lat: sum.lat + point[1] / ring.length,
    }),
    { lon: 0, lat: 0 },
  )
  if (terrainKind(centre) === null) fail(`${patch.kind} patch has no named ground`)
}

// The printed bar uses the authored distances and generated days, not a fixed grid.
const scale = deriveMapScale(state, index)
if (scale.leagues < 1 || scale.days < 1) fail('the printed scale has no leagues or days')
if (scale.leaguesPerUnit <= 0 || scale.daysPerUnit <= 0) {
  fail('the printed scale is not derived from distance and pace')
}
if (scale.days > scale.leagues * 2) fail('the printed days do not agree with the leagues')

// The fog grid is a deterministic read of saved knowledge, not hidden truth.
const fogBefore = deriveFogGrid(state, index)
const fogAgain = deriveFogGrid(state, index)
if (JSON.stringify(fogBefore) !== JSON.stringify(fogAgain))
  fail('the fog grid is not deterministic')
if (fogBefore.length === 0) fail('the fog grid has no unexplored cell')
// The grid is read off the view, so the tool learns its tile size from the view: every
// cell of the whole sketch fogged means no known ground at all.
const fogCell = fogBefore[0]?.size ?? 5
const fogTiles = Math.ceil(100 / fogCell) ** 2
if (fogBefore.length >= fogTiles) fail('the fog grid has no known ground')
if (fogCell > 2.5) fail('the fog grid is coarser than two and a half units a tile')
for (const cell of fogBefore) {
  if (cell.opacity > 0.98 || cell.opacity < 0.3) {
    fail('a fog cell is outside the haze range: fog is solid or see-through')
  }
}
for (const cell of fogBefore) {
  if (cell.x < 0 || cell.y < 0 || cell.x + cell.size > 100 || cell.y + cell.size > 100) {
    fail('a fog cell falls outside the sketch')
  }
}

const world = deriveWorldMap(state, index)
// A fogged region withholds its name until a destination in it is known; the
// terrain layer is drawn under the fog cells, so an unknown region has neither.
for (const region of world.regions) {
  if (region.known !== (region.name !== undefined)) {
    fail(`${region.id} does not agree with itself about whether it is known`)
  }
}
if (!world.regions.some((region) => region.known)) fail('no region is known at the start')
if (!world.regions.some((region) => !region.known)) fail('the start knows the whole world')
for (const route of world.routes) {
  if (!state.knowledge.knownRoutes.includes(route.id)) {
    fail(`${route.id} is drawn though it is not known`)
  }
}
if (JSON.stringify(world) !== JSON.stringify(deriveWorldMap(state, index))) {
  fail('the world map is not deterministic')
}
for (const place of world.places) {
  if (place.x < 0 || place.x > 100 || place.y < 0 || place.y > 100) {
    fail(`${place.id} has a mark outside the sketch`)
  }
}

for (const problem of problems) process.stdout.write(`map:accuracy ${problem}\n`)
process.stdout.write(
  `map:accuracy - ${index.destinations.size} places, ${localWaters} local waters, ` +
    `${TERRAIN_PATHS.length} terrain patches, ` +
    `${fogBefore.length} fog cells, ${problems.length} problems\n`,
)
if (problems.length > 0) process.exitCode = 1
