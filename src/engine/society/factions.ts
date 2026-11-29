/** Institutional definitions and the queries a faction view needs. */

import type { ContentIndex, FactionDef } from '../content'

/** The factions a faction contains, in authored order. Unknown children are ignored. */
export function factionCurrents(index: ContentIndex, id: string): FactionDef[] {
  const faction = index.factions.get(id)
  return (faction?.currents ?? [])
    .map((current) => index.factions.get(current))
    .filter((current): current is FactionDef => current !== undefined)
}

/**
 * The parent chain from the root institution to this faction. A malformed cycle stops at
 * the repeated id rather than looping forever; content validation reports it separately.
 */
export function factionLineage(index: ContentIndex, id: string): FactionDef[] {
  const lineage: FactionDef[] = []
  const seen = new Set<string>()
  let cursor = index.factions.get(id)
  while (cursor && !seen.has(cursor.id)) {
    seen.add(cursor.id)
    lineage.unshift(cursor)
    cursor = cursor.parent ? index.factions.get(cursor.parent) : undefined
  }
  return lineage
}

export interface FactionConflictView {
  faction: string
  goal: string
  text?: string
  goalText?: string
}

/**
 * Read a faction's authored conflicts. This is a report, not a resolution: no state,
 * standing, control or war is changed by calling it.
 */
export function factionConflicts(index: ContentIndex, id: string): FactionConflictView[] {
  const faction = index.factions.get(id)
  return (faction?.conflicts ?? []).map((conflict) => {
    const target = index.factions.get(conflict.faction)
    const goal = target?.goals?.find((entry) => entry.id === conflict.goal)
    return {
      faction: conflict.faction,
      goal: conflict.goal,
      ...(conflict.text ? { text: conflict.text } : {}),
      ...(goal ? { goalText: goal.text } : {}),
    }
  })
}
