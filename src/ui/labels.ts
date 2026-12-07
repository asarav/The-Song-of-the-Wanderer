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

/** The visible word for a deed kind, e.g. `travelled` → "traveled". */
export function deedKindLabel(kind: string): string {
  return DEED_KIND_LABELS[kind as DeedKind] ?? kind
}
