/**
 * Unknown travel audit.
 *
 * A fogged point is marked, resolved to authored geography, and either refused
 * with a reason (no auto-reroute) or begun on the same authored route, deck and
 * distance/pace derivation as a known crossing. The command carries a point, never
 * a bearing or a distance. Fog clears as saved knowledge.
 *
 * Usage: `pnpm explore:audit`
 */

import { COMMAND_SCHEMAS, commandNames, eventsOfType } from '../src/engine/kernel'
import { reduce } from '../src/engine/kernel/reduce'
import { deserialize, serialize } from '../src/engine/save'
import { createInitialState } from '../src/engine/state'
import { deriveFogGrid } from '../src/engine/views/map'
import { project, unproject, waterKind } from '../src/engine/geo'
import {
  exertionOf,
  journeyFare,
  plannedDays,
  quoteTravel,
  resolveUnknown,
  routeTolls,
} from '../src/engine/world'
import { loadContent } from './simulate'

const problems: string[] = []
const fail = (reason: string) => problems.push(reason)
const index = await loadContent()

// The seed holds the Cyprus crossing open. Weather is authored and can close a harbour
// for the day (2026-12-14: the old seed drew a gale on day 1), and this audit reads the
// fogged point and the authored route, not the forecast.
const atUgarit = () =>
  createInitialState({
    seed: 'explore',
    location: 'dest.ugarit',
    money: 60,
    knownDestinations: ['dest.ugarit'],
  })

const start = atUgarit()
// The opening crossing needs a word in Akkadian or a captain who knows the
// player. This is the same requirement a heard crossing reads.
start.player.flags['met.tiro'] = true

if (!commandNames().includes('explore')) fail('explore is not a registered command')
const exploreShape = COMMAND_SCHEMAS.explore
if (!exploreShape.safeParse({ type: 'explore', x: 20, y: 30, mode: 'foot' }).success) {
  fail('explore does not accept a marked point')
}
for (const forbidden of ['bearing', 'distance', 'heading']) {
  if (
    exploreShape.safeParse({
      type: 'explore',
      x: 20,
      y: 30,
      mode: 'foot',
      [forbidden]: 1,
    }).success
  ) {
    fail(`explore accepts ${forbidden}`)
  }
}

// Movement cost follows the ground: a road is faster than a river crossing, and
// a boat crosses water rather than land. The same `plannedDays` is used by both
// the world sketch and the journey.
const roadRoute = index.routes.get('route.ugarit-emar')
const caravan = roadRoute?.modes.find((mode) => mode.id === 'mode.caravan')
if (!roadRoute || !caravan) fail('the Ugarit–Emar road has no caravan mode')
else {
  const mode = { ...caravan, pace: 5, days: 2 }
  const withSegment = (kind: 'road' | 'river' | 'pass') => ({
    ...roadRoute,
    distance: 12,
    segments: [{ id: `segment.${kind}`, name: kind, kind, days: 1 }],
  })
  const roadDays = plannedDays(start, withSegment('road'), mode)
  const riverDays = plannedDays(start, withSegment('river'), mode)
  const passDays = plannedDays(start, withSegment('pass'), mode)
  if (!(roadDays < riverDays)) fail('a road is not faster than a river crossing')
  if (!(passDays > riverDays)) fail('a pass is not slower than a river crossing')
  const doubled = plannedDays(start, { ...withSegment('road'), distance: 24 }, mode)
  if (doubled !== roadDays * 2) fail('a doubled distance does not double the days')
  const faster = plannedDays(start, withSegment('road'), { ...mode, pace: 10 })
  if (faster * 2 !== roadDays) fail('a doubled pace does not halve the days')
  const fallback = plannedDays(start, withSegment('road'), {
    ...mode,
    pace: undefined,
    days: 7,
  })
  if (fallback !== 7) fail('an authored day count is not the fallback')
}

const cyprus = index.destinations.get('dest.cyprus')
const emar = index.destinations.get('dest.emar')
if (!cyprus?.geo) fail('Cyprus has no geography')
if (!emar?.geo) fail('Emar has no geography')

if (cyprus?.geo) {
  // A mark in open water south of Cyprus: the boat crosses water and the point
  // becomes the authored landfall at Cyprus.
  const waterMark = project({ lon: cyprus.geo.lon - 0.1, lat: cyprus.geo.lat - 0.8 })
  if (waterKind(unproject(waterMark)) !== 'sea') fail('the sea mark is not open water')
  const sea = resolveUnknown(start, index, waterMark, 'boat')
  if ('reason' in sea) fail(`unknown sea refused: ${sea.reason}`)
  else {
    if (sea.landfall.id !== 'dest.cyprus') fail('unknown sea did not resolve to Cyprus')
    if (sea.route.id !== 'route.ugarit-cyprus')
      fail('unknown sea did not use the authored crossing')
    if (sea.route.encounters.length < 12) fail('unknown sea has no generated deck')
    const result = reduce(
      start,
      { type: 'explore', x: waterMark.x, y: waterMark.y, mode: 'boat' },
      index,
    )
    if (result.rejected) fail(`unknown sea command refused: ${result.rejected.reason}`)
    else {
      const journey = result.state.narrative.journey
      if (!journey) fail('unknown sea did not start a journey')
      if (!result.state.knowledge.knownDestinations.includes('dest.cyprus')) {
        fail('unknown sea did not save the landfall as knowledge')
      }
      if (!result.state.knowledge.knownRoutes.includes('route.ugarit-cyprus')) {
        fail('unknown sea did not save the route as knowledge')
      }
      if (deriveFogGrid(result.state, index).length >= deriveFogGrid(start, index).length) {
        fail('unknown sea did not clear fog as saved knowledge')
      }
      const saved = deserialize(
        JSON.parse(JSON.stringify(serialize(result.state, { savedAt: 'audit' }))),
      )
      if (!saved.ok) fail('the unknown journey does not survive a save round-trip')
      else if (
        deriveFogGrid(saved.state, index).length !== deriveFogGrid(result.state, index).length
      ) {
        fail('fog knowledge does not survive a save round-trip')
      }
      if (
        saved.ok &&
        saved.state.player.flags['map.markedPoint'] !==
          `${waterMark.x.toFixed(2)},${waterMark.y.toFixed(2)}`
      ) {
        fail('the marked point does not survive a save round-trip')
      }
      if (journey) {
        const route = index.routes.get('route.ugarit-cyprus')
        const mode = route?.modes.find((candidate) => candidate.id === journey.mode)
        if (!route || !mode) fail('unknown sea journey has no authored mode')
        else if (journey.arrivesAt - journey.departedAt !== plannedDays(start, route, mode)) {
          fail('unknown sea does not use the distance and pace days')
        }
        if (journey.legs.length === 0) fail('unknown sea has no generated legs')
      }

      // Parity: a fogged point is not a discount. The heard crossing is quoted on a
      // state that knows the route, using the same fare, open tolls and exertion the
      // travel command pays; the marked point must cost exactly that.
      const known = structuredClone(start)
      if (!known.knowledge.knownRoutes.includes(sea.route.id)) {
        known.knowledge.knownRoutes.push(sea.route.id)
      }
      if (!known.knowledge.knownDestinations.includes(sea.landfall.id)) {
        known.knowledge.knownDestinations.push(sea.landfall.id)
      }
      const quote = quoteTravel(known, sea.route.id, sea.mode.id, index)
      if (!quote.ok || !quote.mode) {
        fail(`the heard crossing is not quotable: ${quote.reason ?? 'no mode'}`)
      } else {
        const tolls = routeTolls(known, sea.route, index).reduce(
          (sum, toll) => sum + toll.amount,
          0,
        )
        const fare = journeyFare(known, quote.mode)
        const exertion = exertionOf(quote.mode)
        const marked = reduce(
          start,
          { type: 'explore', x: waterMark.x, y: waterMark.y, mode: 'boat' },
          index,
        )
        if (marked.rejected) {
          fail(`parity explore refused: ${marked.rejected.reason}`)
        } else {
          const paid = start.player.money - marked.state.player.money
          const spent = start.player.health - marked.state.player.health
          if (paid !== fare + tolls) {
            fail(`a fogged point paid ${paid}; the heard crossing costs ${fare + tolls}`)
          }
          if (spent !== exertion) {
            fail(`a fogged point spent ${spent} health; the heard crossing spends ${exertion}`)
          }
          const paidTolls = eventsOfType(marked.events, 'TollPaid').reduce(
            (sum, event) => sum + event.amount,
            0,
          )
          if (paidTolls !== tolls) {
            fail(`a fogged point paid ${paidTolls} in tolls; the heard crossing pays ${tolls}`)
          }
        }
      }
    }
  }
}

if (emar?.geo) {
  // A land mark at Emar: the foot line is on land, and the authored crossing is
  // the one a heard journey would use.
  const landMark = project(emar.geo)
  const land = resolveUnknown(start, index, landMark, 'foot')
  if ('reason' in land) fail(`unknown land refused: ${land.reason}`)
  else {
    if (land.landfall.id !== 'dest.emar') fail('unknown land did not resolve to Emar')
    if (land.route.id !== 'route.ugarit-emar') {
      fail('unknown land did not use the authored crossing')
    }
    if (!land.route.encounters || land.route.encounters.length < 12) {
      fail('unknown land has no generated deck')
    }
    const result = reduce(
      start,
      { type: 'explore', x: landMark.x, y: landMark.y, mode: 'foot' },
      index,
    )
    if (result.rejected) fail(`unknown land command refused: ${result.rejected.reason}`)
    else {
      const journey = result.state.narrative.journey
      if (!journey) fail('unknown land did not start a journey')
      if (land.route.encounters.length < 12) fail('unknown land has no generated deck')
      if (journey && journey.legs.length === 0) fail('unknown land has no generated legs')
    }
  }
}

if (cyprus?.geo) {
  // A foot mark at a sea landfall crosses open water. It is refused, the previous
  // state is untouched, and the player must mark a new point: no reroute.
  const seaMark = project({ lon: cyprus.geo.lon, lat: cyprus.geo.lat })
  const before = deriveFogGrid(start, index).length
  const refused = reduce(
    start,
    { type: 'explore', x: seaMark.x, y: seaMark.y, mode: 'foot' },
    index,
  )
  if (!refused.rejected) fail('a foot mark across the sea was not refused')
  if (refused.state.narrative.journey !== start.narrative.journey) {
    fail('a refused mark rerouted the journey')
  }
  if (deriveFogGrid(refused.state, index).length !== before) {
    fail('a refused mark changed fog knowledge')
  }

  // Re-marking after the refusal reaches the authored landfall.
  const reMarked = emar?.geo ? project(emar.geo) : null
  if (reMarked) {
    const result = reduce(
      start,
      { type: 'explore', x: reMarked.x, y: reMarked.y, mode: 'foot' },
      index,
    )
    if (result.rejected) fail(`re-marked journey refused: ${result.rejected.reason}`)
    else if (!result.state.narrative.journey) fail('re-marked journey did not start')
  }
}

for (const problem of problems) process.stdout.write(`explore:audit ${problem}\n`)
process.stdout.write(
  `explore:audit - ${commandNames().length} commands, ${problems.length} problems\n`,
)
if (problems.length > 0) process.exitCode = 1
