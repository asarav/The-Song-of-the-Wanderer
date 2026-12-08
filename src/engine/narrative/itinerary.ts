/**
 * Itineraries: where a person is, and why (M6-T02).
 *
 * A character's location is data. A resident has a default entry; a visitor has an
 * explicit one. Time away is authored, never improvised, and two entries may not cover
 * the same day — that is a person in two places at once.
 */

import type { CharacterDef } from '../content'
import type { ItineraryEntry } from '../content'
import type { ContentIndex } from '../content'
import { tryParseDate } from '../time'
import { isBorn } from './families'

export interface Placement {
  location: string
  reason: ItineraryEntry['reason']
  /** Set when the person is between places on an authored route. */
  route?: string | undefined
  entry: ItineraryEntry
}

function span(entry: ItineraryEntry): { from: number; to: number } | null {
  const from = tryParseDate(entry.from)
  if (from === null) return null
  const to = entry.to === undefined ? Number.POSITIVE_INFINITY : tryParseDate(entry.to)
  if (to === null) return null
  return { from, to }
}

/** The authored entry covering this day, or null when nobody wrote one. */
export function placementOn(character: CharacterDef, day: number): Placement | null {
  for (const entry of character.itinerary ?? []) {
    const range = span(entry)
    if (!range) continue
    if (day >= range.from && day <= range.to) {
      return { location: entry.location, reason: entry.reason, route: entry.route, entry }
    }
  }
  return null
}

/** Where a character is on a day: the authored entry, or their home as a resident. */
export function whereIs(character: CharacterDef, day: number): string {
  return placementOn(character, day)?.location ?? character.home
}

/** Whether a character can be met at a destination on a day. */
export function isAt(character: CharacterDef, destinationId: string, day: number): boolean {
  // A descendant authored for a later generation is not present before they are born.
  if (!isBorn(character, day)) return false
  const placement = placementOn(character, day)
  if (!placement) return character.home === destinationId
  if (placement.location === 'at-sea' || placement.location === 'on-road') return false
  return placement.location === destinationId
}

/** Everyone whose authored itinerary places them at this destination, in id order. */
export function whoIsAt(index: ContentIndex, destinationId: string, day: number): CharacterDef[] {
  return [...index.characters.values()]
    .filter((character) => isAt(character, destinationId, day))
    .sort((a, b) => a.id.localeCompare(b.id))
}

/** Two entries covering the same day, an unreadable date, or a route that does not exist. */
export function itineraryProblems(character: CharacterDef, index?: ContentIndex): string[] {
  const problems: string[] = []
  const entries = [...(character.itinerary ?? [])]
    .map((entry) => ({ entry, range: span(entry) }))
    .filter(
      (item): item is { entry: ItineraryEntry; range: { from: number; to: number } } =>
        item.range !== null,
    )
    .sort((a, b) => a.range.from - b.range.from)

  for (let index = 1; index < entries.length; index += 1) {
    const previous = entries[index - 1]
    const current = entries[index]
    if (!previous || !current) continue
    if (current.range.from <= previous.range.to) {
      problems.push(
        `character "${character.id}" is in two places on the same day ("${previous.entry.location}" and "${current.entry.location}")`,
      )
    }
  }

  for (const entry of character.itinerary ?? []) {
    if (!span(entry))
      problems.push(`character "${character.id}" has an itinerary entry with an unreadable date`)
    if (entry.route && index && !index.routes.has(entry.route)) {
      problems.push(`character "${character.id}" travels by unknown route "${entry.route}"`)
    }
  }

  return problems
}
