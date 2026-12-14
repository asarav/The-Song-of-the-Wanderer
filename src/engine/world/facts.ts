/**
 * The facts ledger (`docs/WORLD_MODEL.md` §5.1, ADR-0023).
 *
 * A fact definition says what a claim is about. A fact record says when the world held it.
 * Only records are saved. Knowledge and rumors cite the definition; nothing player-facing
 * reads this module directly (ADR-0004).
 */

import type { ContentIndex, FactDef } from '../content'
import type { FactRecord, GameState } from '../state'

/** The record in force for a declared fact on a day, if any. */
export function factAt(state: GameState, factId: string, day: number): FactRecord | undefined {
  return state.world.facts.find(
    (record) =>
      record.fact === factId &&
      record.validFrom <= day &&
      (record.validTo === undefined || day <= record.validTo),
  )
}

/** The definition behind an id. */
export function factDefinition(index: ContentIndex, factId: string): FactDef | undefined {
  return index.facts.get(factId)
}

/**
 * The value of a subject's predicate on a day. Two live records for the same predicate is a
 * contradiction, not a tie: the first one in the ledger wins so a read is deterministic,
 * and `contradictions` reports the problem.
 */
export function valueAt(
  state: GameState,
  index: ContentIndex,
  subject: string,
  predicate: string,
  day: number,
): string | number | boolean | null {
  for (const record of state.world.facts) {
    if (record.validFrom > day) continue
    if (record.validTo !== undefined && day > record.validTo) continue
    const definition = index.facts.get(record.fact)
    if (!definition) continue
    if (definition.subject === subject && definition.predicate === predicate)
      return definition.value
  }
  return null
}

/** Every record for a subject and predicate, oldest first. Revisions are the point. */
export function history(
  state: GameState,
  index: ContentIndex,
  subject: string,
  predicate: string,
): { record: FactRecord; definition: FactDef }[] {
  const entries: { record: FactRecord; definition: FactDef }[] = []
  for (const record of state.world.facts) {
    const definition = index.facts.get(record.fact)
    if (!definition) continue
    if (definition.subject !== subject || definition.predicate !== predicate) continue
    entries.push({ record, definition })
  }
  return entries.sort((a, b) => a.record.validFrom - b.record.validFrom)
}

/**
 * Assert a declared fact from a day. Re-asserting the same fact is a no-op; asserting a
 * different value for the same subject and predicate closes the earlier record the day
 * before. A record that would close before the calendar opens is dropped.
 *
 * Returns a reason instead of throwing when the fact is not declared: content is authored,
 * and a missing definition is a content bug the linter already reports.
 */
export function assertFact(
  state: GameState,
  index: ContentIndex,
  factId: string,
  source: string,
  day: number,
): string | null {
  const definition = index.facts.get(factId)
  if (!definition) return `undeclared fact "${factId}"`

  const live = state.world.facts.find(
    (record) =>
      record.fact === factId &&
      record.validFrom <= day &&
      (record.validTo === undefined || day <= record.validTo),
  )
  if (live) return null

  const previous = state.world.facts.filter((record) => {
    if (record.validTo !== undefined && record.validTo < day) return false
    const other = index.facts.get(record.fact)
    return (
      other !== undefined &&
      other.subject === definition.subject &&
      other.predicate === definition.predicate &&
      record.validFrom <= day
    )
  })
  for (const record of previous) {
    if (record.validTo === undefined || record.validTo >= day) {
      if (day - 1 >= record.validFrom) record.validTo = day - 1
      else {
        const at = state.world.facts.indexOf(record)
        if (at >= 0) state.world.facts.splice(at, 1)
      }
    }
  }

  state.world.facts.push({ fact: factId, validFrom: day, source })
  return null
}

/** Predicates that cannot both hold for one subject at once. */
const EXCLUSIVE_PAIRS: [string, string][] = [
  ['alive', 'dead'],
  ['open', 'closed'],
  ['inhabited', 'abandoned'],
]

/**
 * Contradictions in the ledger: two live records for one predicate, or an exclusive pair
 * both asserted. Returns readable findings so a tool or the studio can report them.
 */
export function contradictions(state: GameState, index: ContentIndex, day: number): string[] {
  const problems: string[] = []
  const live = state.world.facts
    .filter(
      (record) =>
        record.validFrom <= day && (record.validTo === undefined || day <= record.validTo),
    )
    .flatMap((record) => {
      const definition = index.facts.get(record.fact)
      return definition ? [{ record, definition }] : []
    })

  const byPredicate = new Map<string, { record: FactRecord; definition: FactDef }[]>()
  for (const entry of live) {
    const key = `${entry.definition.subject}|${entry.definition.predicate}`
    const list = byPredicate.get(key) ?? []
    list.push(entry)
    byPredicate.set(key, list)
  }
  for (const [key, list] of byPredicate) {
    if (list.length <= 1) continue
    problems.push(`two live facts for ${key}: ${list.map((entry) => entry.record.fact).join(', ')}`)
  }

  for (const [left, right] of EXCLUSIVE_PAIRS) {
    const subjects = new Set(live.map((entry) => entry.definition.subject))
    for (const subject of subjects) {
      const predicates = new Set(
        live
          .filter((entry) => entry.definition.subject === subject)
          .map((entry) => entry.definition.predicate),
      )
      if (predicates.has(left) && predicates.has(right)) {
        problems.push(`subject "${subject}" is both ${left} and ${right}`)
      }
    }
  }

  return problems
}
