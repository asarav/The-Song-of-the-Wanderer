/**
 * Generated travel audit (M9f).
 *
 * Travel is generated from authored archetypes: twelve to sixteen of them, three to five
 * variants each, drawn one or two per leg from a three-to-five-archetype deck. This gate
 * measures the deck breadth, the per-leg draw bounds, the ground each variant belongs to,
 * the patrol placement rule and the thread that authorises a scripted encounter. It also
 * drives real journeys across seeds and an unknown crossing, so the numbers come from the
 * generator rather than from a table in this file.
 *
 * Usage: `pnpm road:audit`
 */

import { createDslContent } from '../src/engine/content'
import { CARAVAN_MODE, deriveService, serviceOffered } from '../src/engine/economy'
import { project } from '../src/engine/geo'
import type { KernelContext } from '../src/engine/kernel'
import { startJourney } from '../src/engine/narrative/journey'
import type { Journey } from '../src/engine/state'
import { RngCursor } from '../src/engine/rng'
import { createInitialState } from '../src/engine/state'
import type { GameState } from '../src/engine/state'
import { deserialize, serialize } from '../src/engine/save'
import { SAVE_FORMAT_VERSION } from '../src/engine/version'
import { resolveUnknown } from '../src/engine/world'
import type { EventDef, RouteDef } from '../src/engine/content'
import { loadContent } from './simulate'

const problems: string[] = []
const fail = (reason: string): void => {
  problems.push(reason)
}

const index = await loadContent()
const content = createDslContent(index)
const serviceState = createInitialState({ seed: 'road-audit-services', location: 'dest.ugarit' })

const PATROL_GROUNDS = new Set(['coast', 'approach', 'river'])
const THREAD_ATOMS = new Set(['contractStatus', 'promiseOpen'])
const PRESSURE_ATOMS = new Set(['itemAtLeast', 'factionStanding', 'moneyAtLeast'])

function atoms(condition: unknown): string[] {
  if (!condition || typeof condition !== 'object') return []
  if (Array.isArray(condition)) return condition.flatMap(atoms)
  return Object.entries(condition as Record<string, unknown>).flatMap(([key, value]) => {
    if (key === 'all' || key === 'any' || key === 'not') return atoms(value)
    return [key, ...atoms(value)]
  })
}

const deckEvents = (route: RouteDef): EventDef[] =>
  route.encounters
    .map((entry) => index.events.get(entry.event))
    .filter((event): event is EventDef => Boolean(event))

const routeDeck = new Map<string, EventDef[]>()
for (const [id, route] of index.routes) routeDeck.set(id, deckEvents(route))

// --- the old fixed scripts are gone ----------------------------------------------
for (const id of [...index.events.keys(), ...index.dialogues.keys()]) {
  if (id.startsWith('evt.travel.') || id.startsWith('dlg.travel.')) {
    fail(`${id} is an old fixed travel script and is still loaded`)
  }
}
for (const [routeId, events] of routeDeck) {
  for (const event of events) {
    if (event.id.startsWith('evt.travel.')) fail(`${routeId} still draws ${event.id}`)
    if (event.scene?.startsWith('dlg.travel.')) {
      fail(`${routeId} still opens ${event.scene}`)
    }
  }
}

// A toll is the only gate a crossing keeps; no waypoint carries its own scene.
const tollRoutes = new Set<string>()
for (const [id, route] of index.routes) {
  for (const gate of route.gates ?? []) {
    if (gate.kind === 'toll') tollRoutes.add(id)
  }
  for (const waypoint of route.waypoints ?? []) {
    if ('event' in waypoint && waypoint.event)
      fail(`${id}/${waypoint.id} still holds a fixed event`)
  }
}
if (!tollRoutes.has('route.ugarit-cyprus')) fail('the Cyprus crossing lost its toll gate')

// A resident caravan belongs to a settlement whose authored size is large. A small
// place may show one only as a merchant passing through, and that merchant must say
// where it is and when it is there. The offer decision belongs to the engine predicate;
// this audit asserts against it instead of keeping a second size list.
for (const [routeId, route] of index.routes) {
  for (const service of route.services ?? []) {
    if (service.mode !== CARAVAN_MODE) continue
    const view = deriveService(serviceState, route, service, index)
    if (!service.passing) {
      for (const end of [route.from, route.to]) {
        const destination = index.destinations.get(end)
        if (!destination) {
          fail(`${routeId}/${service.id} ends at unknown destination ${end}`)
        } else if (!serviceOffered(view, end, destination.size)) {
          fail(
            `${routeId}/${service.id} is a resident caravan but ${end} is authored ${destination.size}`,
          )
        }
      }
      continue
    }
    if (!service.origin) {
      fail(`${routeId}/${service.id} is passing but names no endpoint`)
    } else if (service.origin !== route.from && service.origin !== route.to) {
      fail(`${routeId}/${service.id} is passing from a place off its route`)
    } else {
      const away = service.origin === route.from ? route.to : route.from
      const destination = index.destinations.get(away)
      if (destination && serviceOffered(view, away, destination.size)) {
        fail(`${routeId}/${service.id} is offered at ${away}, away from its origin`)
      }
    }
    if (!service.availableWhen) {
      fail(`${routeId}/${service.id} is passing but never says when it is present`)
    }
  }
}

// --- archetype breadth ------------------------------------------------------------
const byArchetype = new Map<string, EventDef[]>()
for (const events of routeDeck.values()) {
  for (const event of events) {
    if (!event.archetype) continue
    const list = byArchetype.get(event.archetype) ?? []
    if (!list.some((entry) => entry.id === event.id)) list.push(event)
    byArchetype.set(event.archetype, list)
  }
}
if (byArchetype.size < 12 || byArchetype.size > 16) {
  fail(`the road has ${byArchetype.size} archetypes, not twelve to sixteen`)
}
for (const [archetype, events] of [...byArchetype].sort((a, b) => a[0].localeCompare(b[0]))) {
  const variants = new Set(events.map((event) => event.variant))
  if (variants.size < 3 || variants.size > 5) {
    fail(`${archetype} has ${variants.size} variants, not three to five`)
  }
  for (const event of events) {
    if (!event.ground?.length) fail(`${event.id} names no ground`)
    if (!event.scene) fail(`${event.id} names no scene`)
    const dialogue = event.scene ? index.dialogues.get(event.scene) : undefined
    if (!dialogue) fail(`${event.id} opens missing scene ${event.scene}`)
    else if (event.sceneNode && !dialogue.nodes[event.sceneNode]) {
      fail(`${event.id} opens missing node ${event.scene}.${event.sceneNode}`)
    }
  }
}
const priorities = new Set([...byArchetype.values()].flat().map((event) => event.priority))
if (priorities.size > 1) {
  fail('road variants carry more than one priority, which reads as a draw priority')
}

// Placement rules are authored, not restated by the generator.
for (const event of [...byArchetype.values()].flat()) {
  if (event.placement === 'patrol') {
    for (const ground of event.ground ?? []) {
      if (!PATROL_GROUNDS.has(ground)) fail(`${event.id} offers a patrol on ${ground}`)
    }
    if (!atoms(event.conditions).some((atom) => PRESSURE_ATOMS.has(atom))) {
      fail(`${event.id} is a patrol with no pressure or contraband`)
    }
  }
  if (event.placement === 'scripted') {
    const conditionAtoms = atoms(event.conditions)
    if (!conditionAtoms.some((atom) => THREAD_ATOMS.has(atom))) {
      fail(`${event.id} is scripted but names no open thread`)
    }
  }
}

// --- each route's deck ------------------------------------------------------------
for (const [id, route] of index.routes) {
  const events = routeDeck.get(id) ?? []
  const archetypes = new Set(events.map((event) => event.archetype).filter(Boolean))
  if (archetypes.size < 3 || archetypes.size > 5) {
    fail(`${id} has ${archetypes.size} archetypes in its deck, not three to five`)
  }
  if (events.length === 0) fail(`${id} has no authored variants`)
  const { min, max } = route.encountersPerJourney
  if (min < 1 || max > 2) fail(`${id} draws ${min}-${max} encounters, not one to two`)
  for (const kind of new Set((route.segments ?? []).map((segment) => segment.kind))) {
    const eligible = new Set(
      events
        .filter(
          (event) => !event.placement || event.placement !== 'patrol' || PATROL_GROUNDS.has(kind),
        )
        .filter((event) => !event.ground || event.ground.includes(kind))
        .map((event) => event.archetype),
    )
    if (eligible.size < 2) fail(`${id} has ${eligible.size} archetypes for a ${kind} leg`)
  }
}

// --- drive real journeys ----------------------------------------------------------
function context(seed: string, mutate?: (state: GameState) => void): KernelContext {
  const state = createInitialState({
    seed,
    location: 'dest.ugarit',
    money: 120,
    capacity: 20,
    languages: { 'lang.akkadian': { xp: 25, tier: 'basic' } },
    knownRoutes: ['route.ugarit-cyprus'],
    knownDestinations: ['dest.ugarit', 'dest.cyprus'],
  })
  mutate?.(state)
  return { state, index, content, rng: new RngCursor(state.rng), events: [] }
}

function legOf(journey: Journey, day: number): number {
  for (const [index, leg] of journey.legs.entries()) {
    if (day <= leg.endsAt) return index
  }
  return journey.legs.length - 1
}

function decksAcrossSeeds(route: RouteDef, seeds: number, state?: (state: GameState) => void) {
  const mode = route.modes[0]
  if (!mode) throw new Error(`${route.id} has no mode`)
  const results: { journey: Journey; events: string[] }[] = []
  for (let seed = 0; seed < seeds; seed += 1) {
    const ctx = context(`road-audit-${route.id}-${seed}`, state)
    const journey = startJourney(ctx, route, mode.id)
    results.push({ journey, events: journey.slots.map((slot) => slot.event) })
  }
  return results
}

for (const routeId of ['route.ugarit-cyprus', 'route.ugarit-emar'] as const) {
  const route = index.routes.get(routeId)
  if (!route) {
    fail(`${routeId} is missing`)
    continue
  }
  const deck = new Set((routeDeck.get(routeId) ?? []).map((event) => event.id))
  const runs = decksAcrossSeeds(route, 24)
  const shapes = new Set<string>()
  for (const { journey, events } of runs) {
    shapes.add([...events].sort().join(','))
    if (events.length !== new Set(events).size) fail(`${routeId} repeated a scene on one crossing`)
    const perLeg = new Map<number, number>()
    for (const slot of journey.slots) {
      const event = index.events.get(slot.event)
      if (!event) {
        fail(`${routeId} drew unknown event ${slot.event}`)
        continue
      }
      // The setting-out beat comes from the authored pool, not from a route's deck: it
      // opens the crossing on its first day and is not a leg scene, so neither the deck
      // rule nor the per-leg scene count applies to it.
      if (event.archetype === 'archetype.departure') {
        if (slot.atDay !== journey.departedAt) {
          fail(`${routeId} drew a setting-out beat on day ${slot.atDay}`)
        }
        continue
      }
      const leg = legOf(journey, slot.atDay)
      perLeg.set(leg, (perLeg.get(leg) ?? 0) + 1)
      if (!deck.has(event.id)) fail(`${routeId} drew ${event.id} outside its deck`)
      const kind = route.segments?.[leg]?.kind
      if (kind && event.ground && !event.ground.includes(kind)) {
        fail(`${routeId} drew ${event.id} on a ${kind} leg it does not belong to`)
      }
      if (event.placement === 'patrol' && kind && !PATROL_GROUNDS.has(kind)) {
        fail(`${routeId} offered a patrol on a ${kind} leg`)
      }
      if (event.placement === 'scripted') {
        fail(`${routeId} drew a scripted encounter with no thread open`)
      }
    }
    for (let leg = 0; leg < journey.legs.length; leg += 1) {
      const count = perLeg.get(leg) ?? 0
      // The leg's days set the budget: one beat for every two days, at least one and at
      // most four (src/engine/narrative/journey.ts). A short deck may draw fewer.
      const previous = leg === 0 ? journey.departedAt : journey.legs[leg - 1]!.endsAt
      const days = Math.max(1, (journey.legs[leg]?.endsAt ?? journey.arrivesAt) - previous)
      const budget = Math.min(4, Math.max(1, Math.ceil(days / 2)))
      if (count < 1) fail(`${routeId} leg ${leg} drew no scenes on a ${days}-day leg`)
      if (count > budget) {
        fail(
          `${routeId} leg ${leg} drew ${count} scenes on ${days} days, over its budget of ${budget}`,
        )
      }
    }
  }
  if (shapes.size < 2) fail(`${routeId} produced only one deck order across 24 seeds`)
}

// A patrol appears where it may, and only under pressure.
const patrolRoute = index.routes.get('route.cyprus-byblos')
if (patrolRoute) {
  const runs = decksAcrossSeeds(patrolRoute, 24, (state) => {
    state.player.inventory.push({ item: 'good.copper', quantity: 2 })
  })
  let patrols = 0
  for (const { journey } of runs) {
    for (const slot of journey.slots) {
      const event = index.events.get(slot.event)
      if (event?.placement !== 'patrol') continue
      patrols += 1
      const kind = patrolRoute.segments?.[legOf(journey, slot.atDay)]?.kind
      if (kind && !PATROL_GROUNDS.has(kind)) fail(`a patrol appeared on a ${kind} leg`)
    }
  }
  if (patrols === 0) fail('no patrol was drawn in 24 pressured crossings')
} else {
  fail('route.cyprus-byblos is missing, so the patrol cannot be measured')
}

// A scripted encounter waits for the thread that authored it.
const scriptedRoute = index.routes.get('route.ugarit-emar')
if (scriptedRoute) {
  let found: string | undefined
  for (let seed = 0; seed < 80 && !found; seed += 1) {
    const ctx = context(`road-audit-thread-${seed}`, (state) => {
      state.narrative.promises.push({
        id: 'promise.amnit.witness',
        character: 'char.ugarit.amnit',
        kind: 'promise',
        owedBy: 'player',
        text: 'The witness the road promised.',
        openedDay: 0,
        status: 'open',
      })
    })
    const journey = startJourney(ctx, scriptedRoute, scriptedRoute.modes[0]!.id)
    found = journey.slots
      .map((slot) => index.events.get(slot.event))
      .find((event) => event?.placement === 'scripted')?.id
  }
  if (!found) fail('an open thread never produced a scripted encounter in 80 crossings')
}

// --- the crossing starts known, and the save keeps it ------------------------------
{
  const route = index.routes.get('route.ugarit-cyprus')
  const ctx = context('road-audit-save')
  if (route) startJourney(ctx, route, route.modes[0]!.id)
  if (!ctx.state.knowledge.knownRoutes.includes('route.ugarit-cyprus')) {
    fail('a started crossing is not learned as a known route')
  }
  const envelope = serialize(ctx.state, { savedAt: 'road-audit' })
  if (envelope.saveVersion !== SAVE_FORMAT_VERSION) {
    fail(`the save is not at the current version ${SAVE_FORMAT_VERSION}`)
  }
  const saved = deserialize(JSON.parse(JSON.stringify(envelope)))
  if (!saved.ok) fail('the crossing does not survive a save round-trip')
  else {
    if (!saved.state.knowledge.knownRoutes.includes('route.ugarit-cyprus')) {
      fail('the known crossing is lost on reload')
    }
    const before = ctx.state.narrative.journey?.slots.map((slot) => slot.event).join(',')
    const after = saved.state.narrative.journey?.slots.map((slot) => slot.event).join(',')
    if (before !== after) fail('the generated deck changes on reload')
  }
}

// --- unknown travel draws the same deck -------------------------------------------
{
  const cyprus = index.destinations.get('dest.cyprus')
  const route = index.routes.get('route.ugarit-cyprus')
  if (!cyprus?.geo || !route) fail('Cyprus or its crossing is missing')
  else {
    const ctx = context('road-audit-unknown')
    ctx.state.player.flags['met.tiro'] = true
    const mark = project({ lon: cyprus.geo.lon - 0.1, lat: cyprus.geo.lat - 0.8 })
    const resolved = resolveUnknown(ctx.state, index, mark, 'boat')
    if ('reason' in resolved) fail(`unknown sea refused: ${resolved.reason}`)
    else {
      const knownDeck = route.encounters.map((entry) => `${entry.event}:${entry.weight}`).join(',')
      const unknownDeck = resolved.route.encounters
        .map((entry) => `${entry.event}:${entry.weight}`)
        .join(',')
      if (knownDeck !== unknownDeck) fail('the unknown crossing draws a different deck')
      const journey = startJourney(ctx, resolved.route, resolved.mode.id)
      const deck = new Set(resolved.route.encounters.map((entry) => entry.event))
      const drawn = journey.slots.filter(
        (slot) => index.events.get(slot.event)?.archetype !== 'archetype.departure',
      )
      if (!drawn.every((slot) => deck.has(slot.event))) {
        fail('the unknown crossing drew outside the authored deck')
      }
    }
  }
}

for (const problem of problems) process.stdout.write(`road:audit ${problem}\n`)
process.stdout.write(
  `road:audit - ${byArchetype.size} archetypes, ${[...byArchetype.values()].flat().length} variants, ` +
    `${index.routes.size} routes, ${problems.length} problems\n`,
)
if (problems.length > 0) process.exitCode = 1
