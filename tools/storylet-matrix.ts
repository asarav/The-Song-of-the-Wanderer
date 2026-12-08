/**
 * Storylet × scenario × coverage matrix (M9-T06).
 *
 * The task asks for destination-specific arrival, market, road/harbour, temple and
 * evening pools; one scenario per major arc covering settlement, refusal, deferral
 * and return; and proof that the full travel chain and a no-mystery persona path
 * are playable. This derives all of it from the packs and the authored scenarios:
 *
 * - every destination draws all five pools from its own storylets; a storylet that
 *   is not scoped to a destination would be the shared pool again;
 * - the five `evt.act1.road-*` pools stay gone;
 * - a settled scenario asserts the arc's resolution beat, and a defer→return→refuse
 *   scenario asserts the failure beat, the deferred flag and the refused flag;
 * - the travel chain asserts all seven destinations and no main-mystery journal entry;
 * - each persona finishes a fixed run with no main-mystery journal entry.
 *
 * Usage: `pnpm storylet:matrix` prints the table; `storyletProblems` is what the
 * gate and the test call.
 */

import fs from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

import type { ContentIndex } from '../src/engine/content'
import { PERSONAS, runLongRun, type PersonaId } from '../src/engine/qa'
import { loadContent, SCENARIO_ROOT } from './simulate'

const POOLS = ['arrival', 'market', 'harbor', 'temple', 'evening'] as const
const SHARED_ROAD = [
  'evt.act1.road-arrival',
  'evt.act1.road-evening',
  'evt.act1.road-harbour',
  'evt.act1.road-market',
  'evt.act1.road-temple',
]

interface ScenarioAssert {
  path: string
  equals?: unknown
  contains?: unknown
  notContains?: unknown
}

interface ScenarioCommand {
  kind?: string
  type?: string
  arc?: string
  route?: string
}

export interface Scenario {
  id: string
  commands?: ScenarioCommand[]
  assert?: ScenarioAssert[]
}

export function loadScenarios(root = SCENARIO_ROOT): Scenario[] {
  return fs
    .readdirSync(root)
    .filter((file) => file.endsWith('.json'))
    .map((file) => JSON.parse(fs.readFileSync(join(root, file), 'utf8')) as Scenario)
}

function presentsArc(scenario: Scenario, arc: string): boolean {
  return (scenario.commands ?? []).some(
    (command) => command.kind === 'presentArcScene' && command.arc === arc,
  )
}

function asserts(scenario: Scenario, path: string, value: unknown): boolean {
  return (scenario.assert ?? []).some((check) => check.path === path && check.equals === value)
}

export function poolCounts(index: ContentIndex): Map<string, Map<string, number>> {
  const counts = new Map<string, Map<string, number>>()
  for (const destination of index.destinations.keys()) {
    counts.set(destination, new Map(POOLS.map((pool) => [pool, 0])))
  }
  for (const event of index.events.values()) {
    if (event.kind !== 'storylet') continue
    const pool = (event as { pool?: string }).pool
    if (!pool || !POOLS.includes(pool as (typeof POOLS)[number])) continue
    for (const destination of event.scope?.destinations ?? []) {
      const own = counts.get(destination)
      if (own) own.set(pool, (own.get(pool) ?? 0) + 1)
    }
  }
  return counts
}

export function storyletProblems(index: ContentIndex, scenarios = loadScenarios()): string[] {
  const problems: string[] = []
  // Generated road variants are placed by the route decks, not by an event's own
  // route list: the deck is the authored home of a variant.
  const decked = new Set(
    [...index.routes.values()].flatMap((route) => route.encounters.map((entry) => entry.event)),
  )

  const counts = poolCounts(index)
  for (const [destination, pools] of counts) {
    for (const pool of POOLS) {
      if ((pools.get(pool) ?? 0) === 0) problems.push(`${destination}: no ${pool} storylet`)
    }
  }

  for (const event of index.events.values()) {
    if (event.kind !== 'storylet') continue
    if (SHARED_ROAD.includes(event.id)) problems.push(`${event.id}: the shared road pool is back`)
    const pool = (event as { pool?: string }).pool
    const destinations = event.scope?.destinations ?? []
    const routes = event.scope?.routes ?? []
    if (pool === 'road') {
      if (!routes.length && !decked.has(event.id)) {
        problems.push(`${event.id}: a road storylet on no route deck`)
      }
      for (const route of routes)
        if (!index.routes.has(route)) problems.push(`${event.id}: route ${route}`)
    } else if (!destinations.length) {
      problems.push(`${event.id}: a storylet with no destination`)
    }
  }

  for (const arc of index.arcs.values()) {
    const owner = index.characters.get(arc.owner)
    if (owner?.tier !== 'major') continue
    const settled = scenarios.find(
      (scenario) =>
        presentsArc(scenario, arc.id) &&
        arc.resolutionStates.some((ending) =>
          asserts(scenario, `narrative.arcStates.${arc.id}.current`, ending.beat),
        ),
    )
    if (!settled) problems.push(`${arc.id}: no settled scenario`)
    const deferred = scenarios.find(
      (scenario) =>
        presentsArc(scenario, arc.id) &&
        arc.failureStates.some((ending) =>
          asserts(scenario, `narrative.arcStates.${arc.id}.current`, ending.beat),
        ) &&
        (scenario.assert ?? []).some(
          (check) => check.path.endsWith('.deferred') && check.equals === true,
        ) &&
        (scenario.assert ?? []).some(
          (check) => check.path.endsWith('.refused') && check.equals === true,
        ),
    )
    if (!deferred) problems.push(`${arc.id}: no defer→return→refuse scenario`)
  }

  const road = scenarios.find((scenario) => scenario.id === 'scenario.m9.act1-road')
  if (!road) problems.push('travel: no scenario.m9.act1-road')
  else {
    if (!asserts(road, 'player.location', 'dest.mycena')) {
      problems.push('travel: the chain does not reach Mycenae')
    }
    for (const destination of [
      'byblos',
      'kadesh',
      'hattusa',
      'rhodes',
      'knossos',
      'pylos',
      'mycena',
    ]) {
      if (!asserts(road, `player.flags.act1.seen.${destination}`, true)) {
        problems.push(`travel: ${destination} is not proven visited`)
      }
    }
    const noMystery = (road.assert ?? []).some(
      (check) =>
        check.path === 'knowledge.journalEntries' && check.notContains === 'journal.slice.mystery',
    )
    if (!noMystery) problems.push('travel: the chain can engage the main mystery')
  }

  for (const persona of Object.keys(PERSONAS) as PersonaId[]) {
    const report = runLongRun({ seed: `storylet-matrix-${persona}`, persona, years: 1 }, index)
    if (!report.ok) problems.push(`persona ${persona}: the run did not finish ok`)
    if (report.journalEntryIds.includes('journal.slice.mystery')) {
      problems.push(`persona ${persona}: the run engages the main mystery`)
    }
  }

  return problems
}

/** The table the docs quote. */
export function formatMatrix(index: ContentIndex, scenarios = loadScenarios()): string {
  const lines: string[] = []
  const counts = poolCounts(index)
  for (const [destination, pools] of counts) {
    lines.push(
      `${destination.padEnd(12)} ${POOLS.map((pool) => `${pool} ${pools.get(pool) ?? 0}`).join(' ')}`,
    )
  }
  const road = [...index.events.values()].filter(
    (event) => event.kind === 'storylet' && (event as { pool?: string }).pool === 'road',
  )
  lines.push(
    `storylets ${[...index.events.values()].filter((event) => event.kind === 'storylet').length}, road ${road.length}`,
  )
  for (const arc of index.arcs.values()) {
    const owner = index.characters.get(arc.owner)
    if (owner?.tier !== 'major') continue
    const own = scenarios.filter((scenario) => presentsArc(scenario, arc.id))
    lines.push(`${arc.id.padEnd(30)} scenarios ${own.length}`)
  }
  lines.push(`scenarios ${scenarios.length}`)
  return lines.join('\n')
}

async function main(): Promise<void> {
  const index = await loadContent()
  const scenarios = loadScenarios()
  console.log(formatMatrix(index, scenarios))
  const problems = storyletProblems(index, scenarios)
  for (const problem of problems) console.log(`storylet:matrix ${problem}`)
  console.log(
    `storylet:matrix - ${index.destinations.size} destinations, ${scenarios.length} scenarios, ${problems.length} problems`,
  )
  if (problems.length > 0) process.exitCode = 1
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  await main()
}
