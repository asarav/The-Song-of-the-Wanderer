/**
 * Player-facing labels for values the engine stores as ids.
 *
 * Content ids, enum values and field names keep the spelling they were authored with
 * (`harbour`, `favour`, `travelled`) because renaming them changes saves or breaks
 * lookups. The words on screen are American (`CONTENT.md` §4), so every raw enum that
 * reaches a player goes through one of these maps.
 */

import type { PlaceDef } from '@engine/content'
import type { DeedKind } from '@engine/state'

const PLACE_KIND_LABELS: Record<PlaceDef['kind'], string> = {
  market: 'market',
  harbour: 'harbor',
  palace: 'palace',
  temple: 'temple',
  quarter: 'quarter',
  workshop: 'workshop',
  archive: 'archive',
}

const DEED_KIND_LABELS: Record<DeedKind, string> = {
  traded: 'traded',
  bargained: 'bargained',
  helped: 'helped',
  refused: 'refused',
  learned: 'learned',
  preserved: 'preserved',
  assaulted: 'drew on the watch',
  defended: 'stood against outlaws',
  betrayed: 'betrayed',
  stole: 'stole',
  robbed: 'robbed',
  murdered: 'murdered',
  witnessed: 'witnessed',
  travelled: 'traveled',
}

/**
 * The visible word for a place kind, e.g. `harbour` → "harbor". Views type some map
 * kinds as plain strings, so an unknown value falls back to itself rather than throwing.
 */
export function placeKindLabel(kind: string): string {
  return PLACE_KIND_LABELS[kind as PlaceDef['kind']] ?? kind
}

const WILD_KIND_LABELS: Record<string, string> = {
  ruin: 'a ruin',
  cave: 'a cave',
  tomb: 'a tomb',
  mountain: 'a high pass',
  forest: 'a wood',
  canyon: 'a canyon',
}

/** The visible word for a wild place, e.g. `ruin` → "a ruin". */
export function wildKindLabel(kind: string): string {
  return WILD_KIND_LABELS[kind] ?? 'wild ground'
}

const WILD_ACTION_LABELS: Record<string, string> = {
  forage: 'Forage',
  hunt: 'Hunt',
  mine: 'Mine',
  harvest: 'Harvest',
}

/** The visible word for a gather, e.g. `forage` → "Forage". */
export function wildActionLabel(action: string): string {
  return WILD_ACTION_LABELS[action] ?? action
}

/** The visible word for a deed kind, e.g. `travelled` → "traveled". */
export function deedKindLabel(kind: string): string {
  return DEED_KIND_LABELS[kind as DeedKind] ?? kind
}

/** The plan a marked point shows above its buttons: days, food, water, and any gap. */
export function exploreQuoteLine(quote: {
  days: number | null
  landfall: string | null
  food: number
  water: number
  grain: number
  shortFood: number
  shortWater: number
  fare: number
}): string {
  if (quote.days === null) return 'no way'
  const days = `${quote.days} ${quote.days === 1 ? 'day' : 'days'} to ${quote.landfall}`
  const store = quote.grain > 0 ? ` (${quote.grain} from grain)` : ''
  const cost = `${quote.food} food${store}, ${quote.water} water`
  // The fare is the money the crossing takes at the rail, so it is named with the days
  // and the supplies rather than left for the purse to discover.
  const fare = quote.fare > 0 ? `, ${quote.fare} ${quote.fare === 1 ? 'shekel' : 'shekels'}` : ''
  const short: string[] = []
  if (quote.shortFood > 0) short.push(`${quote.shortFood} food`)
  if (quote.shortWater > 0) short.push(`${quote.shortWater} water`)
  // The gap is named with the same numbers the passage will charge, before the walk.
  return short.length > 0
    ? `${days} · ${cost}${fare} · short ${short.join(' and ')}`
    : `${days} · ${cost}${fare}`
}
