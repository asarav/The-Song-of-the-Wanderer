/**
 * The recurrence auditor (M6-T10).
 *
 * It answers a narrow question: could this person really be here, today? A dead or missing
 * person may not be placed by an authored itinerary; a move between two entries must allow
 * the route's fastest crossing; a person may not be older than the calendar permits, and a
 * descendant may not arrive before they are born. Soft findings are reports, not failures:
 * a character used too often, a major person never met, a family with no later generation.
 */

import type { CharacterDef, ContentIndex, ItineraryEntry } from '../content'
import type { GameState } from '../state'
import { tryParseDate } from '../time'
import { isBorn } from './families'
import { placementOn } from './itinerary'

export interface RecurrenceReport {
  hard: string[]
  soft: string[]
}

function entryDay(value: string): number | null {
  return tryParseDate(value)
}

/** The fastest authored crossing of a route, in days. */
function fastestCrossing(index: ContentIndex, routeId: string): number | null {
  const route = index.routes.get(routeId)
  if (!route || route.modes.length === 0) return null
  return Math.min(...route.modes.map((mode) => mode.days))
}

function itineraryProblems(character: CharacterDef, index: ContentIndex): string[] {
  const problems: string[] = []
  const entries = [...(character.itinerary ?? [])]
    .map((entry) => ({ entry, from: entryDay(entry.from) }))
    .filter((item): item is { entry: ItineraryEntry; from: number } => item.from !== null)
    .sort((a, b) => a.from - b.from)

  for (let offset = 1; offset < entries.length; offset += 1) {
    const previous = entries[offset - 1]
    const current = entries[offset]
    if (!previous || !current) continue
    const route = current.entry.route
    if (!route) continue
    const fastest = fastestCrossing(index, route)
    if (fastest === null) continue
    const available = current.from - previous.from
    if (available < fastest) {
      problems.push(
        `character "${character.id}" moves from "${previous.entry.location}" to "${current.entry.location}" in ${available} days; "${route}" takes at least ${fastest}`,
      )
    }
  }

  return problems
}

export function validateDisplacements(index: ContentIndex): string[] {
  const problems: string[] = []
  const seen = new Set<string>()

  for (const event of index.events.values()) {
    for (const effect of event.effects) {
      const migration = (
        effect as { migration?: { from?: string; to?: string; characters?: string[] } }
      ).migration
      if (!migration) continue
      const key = `${event.id}:${migration.from}:${migration.to}`
      if (seen.has(key)) continue
      seen.add(key)
      if (typeof migration.from === 'string' && !index.destinations.has(migration.from)) {
        problems.push(
          `event "${event.id}" displaces people from unknown destination "${migration.from}"`,
        )
      }
      if (typeof migration.to === 'string' && !index.destinations.has(migration.to)) {
        problems.push(
          `event "${event.id}" displaces people to unknown destination "${migration.to}"`,
        )
      }
      for (const character of migration.characters ?? []) {
        if (!index.characters.has(character)) {
          problems.push(`event "${event.id}" displaces unknown character "${character}"`)
        }
      }
    }
  }

  return problems
}

export function auditRecurrence(state: GameState, index: ContentIndex): RecurrenceReport {
  const hard: string[] = []
  const soft: string[] = []
  const day = state.calendar.day

  for (const character of index.characters.values()) {
    const runtime = state.narrative.characterStates[character.id]
    const placement = placementOn(character, day)

    if (!isBorn(character, day) && runtime) {
      hard.push(`character "${character.id}" appears before their birth`)
    }

    if (runtime?.status === 'dead' || runtime?.status === 'missing') {
      if (placement) {
        hard.push(
          `character "${character.id}" is ${runtime.status} but the itinerary places them at "${placement.location}"`,
        )
      }
    }

    if (typeof runtime?.age === 'number' && character.born) {
      const born = entryDay(character.born)
      if (born !== null) {
        const expected = Math.max(0, Math.floor((day - born) / 360))
        if (Math.abs(expected - runtime.age) > 1) {
          hard.push(
            `character "${character.id}" is ${runtime.age}; the calendar makes them ${expected}`,
          )
        }
      }
    }

    hard.push(...itineraryProblems(character, index))

    const appearances = character.appearances?.length ?? 0
    if (appearances > 4 && (character.arcs ?? []).length === 0) {
      soft.push(`character "${character.id}" appears in ${appearances} scenes without an arc`)
    }
    if (character.tier === 'major' && appearances === 0) {
      soft.push(`major character "${character.id}" has no scene after their introduction`)
    }
  }

  for (const family of index.families.values()) {
    const later = family.generations.filter((generation) => generation.index > 1)
    if (later.length === 0) {
      soft.push(`family "${family.id}" has only one generation`)
    }
    for (const generation of later) {
      if (generation.from === undefined) {
        soft.push(`family "${family.id}" generation ${generation.index} has no authored start`)
      }
    }
  }

  return { hard, soft }
}
