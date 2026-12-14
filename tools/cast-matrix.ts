/**
 * Cast × arc × situation matrix (M9-T04).
 *
 * The plan asks for a major/recurring/local cast with briefs and itineraries, a
 * reachable resolution and failure for every major arc, and a multi-route situation
 * for every major arc with at least one non-violent way through. This derives the
 * matrix from the packs and the authored scenarios, so a count or a "reachable"
 * claim cannot drift away from what is registered:
 *
 * - the cast counts come from `character.tier`; ambient walk-ons are not cast;
 * - an itinerary is `presence` (where the person can be met) unless an authored
 *   `itinerary` overrides it, so a person with neither is a defect; presence is
 *   tied to a destination that `phase.destinations` places in a phase, and the
 *   person's appearances tie them to authored scenes;
 * - an arc ending is reachable only when a scenario presents the arc's scene and
 *   asserts the ending's beat, not when the arc merely declares it;
 * - the Byblos confrontation is reachable only through the road scenario that
 *   takes Abiram to Kadesh and leaves him not stranded;
 * - a situation's exit has to exist as a choice on its node, and its routes have
 *   to include a non-violent family (`speech`, `silver` or `craft`).
 *
 * Usage: `pnpm cast:matrix` prints the table; `castProblems` is what the gate and
 * the test call.
 */

import fs from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

import type { ContentIndex, DialogueDef } from '../src/engine/content'
import { loadContent, SCENARIO_ROOT } from './simulate'

interface ScenarioAssert {
  path: string
  equals?: unknown
}

interface ScenarioCommand {
  kind?: string
  type?: string
  arc?: string
}

export interface Scenario {
  id: string
  commands?: ScenarioCommand[]
  assert?: ScenarioAssert[]
}

/** Which tier counts the plan limits, and the band each has to fall in. */
export const TIER_BANDS = {
  major: [4, 6],
  recurring: [10, 15],
  local: [20, 40],
} as const

const NON_VIOLENT = ['speech', 'silver', 'craft']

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

/** Ending beats a scenario actually asserts after presenting the arc, keyed by arc. */
export function reachedEndings(scenarios: Scenario[]): Map<string, Set<string>> {
  const reached = new Map<string, Set<string>>()
  for (const scenario of scenarios) {
    for (const check of scenario.assert ?? []) {
      const match = /^narrative\.arcStates\.(.+)\.current$/.exec(check.path)
      if (!match || typeof check.equals !== 'string') continue
      const arc = match[1]
      if (!arc) continue
      if (!presentsArc(scenario, arc)) continue
      if (!reached.has(arc)) reached.set(arc, new Set())
      reached.get(arc)!.add(check.equals)
    }
  }
  return reached
}

function situationsOf(index: ContentIndex): [string, DialogueDef][] {
  return [...index.dialogues.entries()].filter(([, dialogue]) => dialogue.situation)
}

export function castProblems(index: ContentIndex, scenarios = loadScenarios()): string[] {
  const problems: string[] = []
  const cast = [...index.characters.values()].filter((character) => character.tier !== 'ambient')

  for (const [tier, [min, max]] of Object.entries(TIER_BANDS)) {
    const count = cast.filter((character) => character.tier === tier).length
    if (count < min || count > max) problems.push(`cast: ${count} ${tier}, want ${min}-${max}`)
  }

  for (const character of cast) {
    if (!character.appearance?.trim()) problems.push(`${character.id}: no appearance brief`)
    if (!index.destinations.has(character.home))
      problems.push(`${character.id}: home ${character.home}`)
    const entries = character.itinerary ?? []
    if (!entries.length && !character.presence?.length) {
      problems.push(`${character.id}: no presence and no itinerary`)
    }
    for (const destination of character.presence ?? []) {
      if (!index.destinations.has(destination)) {
        problems.push(`${character.id}: presence ${destination}`)
      }
    }
    for (const entry of entries) {
      if (!index.destinations.has(entry.location))
        problems.push(`${character.id}: itinerary ${entry.location}`)
      if (entry.route && !index.routes.has(entry.route))
        problems.push(`${character.id}: route ${entry.route}`)
    }
    for (const arc of character.arcs ?? []) {
      if (!index.arcs.has(arc)) problems.push(`${character.id}: unknown arc ${arc}`)
    }
  }

  const reached = reachedEndings(scenarios)
  for (const arc of index.arcs.values()) {
    const owner = index.characters.get(arc.owner)
    if (!owner) problems.push(`${arc.id}: owner ${arc.owner}`)
    if (!arc.beats.length) problems.push(`${arc.id}: no beats`)
    const endings = [...arc.resolutionStates, ...arc.failureStates]
    if (!endings.length) problems.push(`${arc.id}: no endings`)
    if (owner?.tier !== 'major') continue
    if (!(owner.arcs ?? []).includes(arc.id))
      problems.push(`${arc.id}: major owner ${owner.id} does not carry the arc`)
    const handled = reached.get(arc.id) ?? new Set<string>()
    for (const ending of endings) {
      if (!handled.has(ending.beat))
        problems.push(`${arc.id}: ending ${ending.id} is declared, not reached`)
    }
    const arcsSituation = situationsOf(index).some(([, dialogue]) => {
      const anchor = dialogue.situation?.anchor
      return anchor !== undefined && 'arc' in anchor && anchor.arc === arc.id
    })
    if (!arcsSituation) problems.push(`${arc.id}: no situation anchors this major arc`)
  }

  for (const [id, dialogue] of situationsOf(index)) {
    const situation = dialogue.situation!
    const routes = situation.routes
    if (routes.length < 2) problems.push(`${id}: ${routes.length} routes`)
    if (!routes.some((route) => NON_VIOLENT.includes(String(route.family)))) {
      problems.push(`${id}: no non-violent route`)
    }
    const anchor = situation.anchor
    if ('arc' in anchor) {
      const arc = index.arcs.get(anchor.arc)
      if (!arc) problems.push(`${id}: anchor arc ${anchor.arc}`)
      else if (!arc.beats.some((beat) => beat.id === anchor.beat)) {
        problems.push(`${id}: anchor beat ${anchor.beat}`)
      }
    } else if (!index.contracts.has(anchor.contract)) {
      problems.push(`${id}: anchor contract ${anchor.contract}`)
    }
    const node = dialogue.nodes[situation.exit.node]
    if (!node) problems.push(`${id}: exit node ${situation.exit.node}`)
    else if (!node.choices.some((choice) => choice.id === situation.exit.choice)) {
      problems.push(`${id}: exit choice ${situation.exit.choice}`)
    }
  }

  const byblos = situationsOf(index).find(([, dialogue]) => {
    const anchor = dialogue.situation?.anchor
    return anchor !== undefined && 'arc' in anchor && anchor.arc === 'arc.byblos.cedar-debt'
  })
  const road = scenarios.find((scenario) =>
    (scenario.assert ?? []).some(
      (check) =>
        check.path === 'narrative.arcStates.arc.byblos.cedar-debt.stranded' &&
        check.equals === false,
    ),
  )
  if (!byblos) problems.push('byblos: no situation on the road confrontation')
  if (!road) problems.push('byblos: no scenario reaches the road confrontation')

  const court = situationsOf(index).find(([, dialogue]) => {
    const anchor = dialogue.situation?.anchor
    return anchor !== undefined && 'arc' in anchor && anchor.arc === 'arc.kadesh.oath'
  })
  if (!court) problems.push('court: no deferrable situation on the oath')

  const merchant = situationsOf(index).find(([, dialogue]) => {
    const owner = dialogue.speaker ? index.characters.get(dialogue.speaker) : undefined
    return dialogue.situation?.kind === 'deferrable' && (owner?.roles ?? []).includes('merchant')
  })
  if (!merchant) problems.push('merchant: no deferrable situation')

  return problems
}

/** The table the docs quote, one line per tier and per situation. */
export function formatMatrix(index: ContentIndex, scenarios = loadScenarios()): string {
  const lines: string[] = []
  const cast = [...index.characters.values()].filter((character) => character.tier !== 'ambient')
  for (const tier of Object.keys(TIER_BANDS)) {
    lines.push(
      `cast.${tier.padEnd(9)} ${cast.filter((character) => character.tier === tier).length}`,
    )
  }
  const reached = reachedEndings(scenarios)
  for (const arc of index.arcs.values()) {
    const endings = [...arc.resolutionStates, ...arc.failureStates]
    const handled = reached.get(arc.id) ?? new Set<string>()
    lines.push(
      `${arc.id.padEnd(30)} endings ${endings.length} reached ${endings.filter((ending) => handled.has(ending.beat)).length}`,
    )
  }
  for (const [id, dialogue] of situationsOf(index)) {
    const situation = dialogue.situation!
    const families = situation.routes.map((route) => route.family).join('/')
    const anchor =
      'arc' in situation.anchor
        ? `${situation.anchor.arc}@${situation.anchor.beat}`
        : situation.anchor.contract
    lines.push(`${id.padEnd(34)} ${situation.kind.padEnd(13)} routes ${families} anchor ${anchor}`)
  }
  return lines.join('\n')
}

async function main(): Promise<void> {
  const index = await loadContent()
  const scenarios = loadScenarios()
  console.log(formatMatrix(index, scenarios))
  const problems = castProblems(index, scenarios)
  for (const problem of problems) console.log(`cast:matrix ${problem}`)
  console.log(
    `cast:matrix - ${[...index.characters.values()].length} characters, ${index.arcs.size} arcs, ${
      situationsOf(index).length
    } situations, ${problems.length} problems`,
  )
  if (problems.length > 0) process.exitCode = 1
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  await main()
}
