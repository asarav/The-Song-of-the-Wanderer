/**
 * Knowledge operations (ADR-0004, ADR-0023).
 *
 * The ledger is what is true; this is what one traveller holds. Entries are never
 * rewritten by the world — only by something that reaches the traveller: a new telling, a
 * correction they were given, or a source they stopped trusting. A false belief therefore
 * persists until the story corrects it, which is the point.
 */

import type { Belief, GameState, KnowledgeEntry } from '../state'

export interface LearnInput {
  fact: string
  source: KnowledgeEntry['source']
  reliability?: number
  belief?: Belief
  detail?: string
  rumor?: string
  learnedAt?: number
}

function keyOf(entry: Pick<KnowledgeEntry, 'fact' | 'rumor' | 'detail'>): string {
  return `${entry.fact}|${entry.rumor ?? entry.detail ?? ''}`
}

/**
 * Learn something. A telling already held is strengthened, never duplicated: the same
 * rumor arriving twice is one report. A different telling of the same fact is a second
 * entry, because competing accounts are a real state the interface can show.
 */
export function learnFact(
  state: GameState,
  input: LearnInput,
): { changed: boolean; entry: KnowledgeEntry } {
  const candidate: KnowledgeEntry = {
    fact: input.fact,
    learnedAt: input.learnedAt ?? state.calendar.day,
    source: input.source,
    reliability: Math.max(0, Math.min(1, input.reliability ?? 1)),
    belief: input.belief ?? 'believed',
    ...(input.detail === undefined ? {} : { detail: input.detail }),
    ...(input.rumor === undefined ? {} : { rumor: input.rumor }),
  }

  const key = keyOf(candidate)
  const existing = state.knowledge.entries.find((entry) => keyOf(entry) === key)
  if (existing) {
    existing.reliability = Math.max(existing.reliability, candidate.reliability)
    return { changed: false, entry: existing }
  }

  state.knowledge.entries.push(candidate)
  return { changed: true, entry: candidate }
}

/**
 * Correct (or confirm) what the traveller believes about a fact. Every entry for it
 * changes, including a rumor's telling: the belief is about the claim, not the wording.
 */
export function correctBelief(
  state: GameState,
  fact: string,
  belief: Belief,
  detail?: string,
): number {
  let changed = 0
  for (const entry of state.knowledge.entries) {
    if (entry.fact !== fact) continue
    entry.belief = belief
    if (detail !== undefined) entry.detail = detail
    changed += 1
  }
  return changed
}

/**
 * Stop trusting a source: every entry that came from it loses reliability. Used when a
 * character is caught lying; it does not erase what was learned, it devalues it.
 */
export function distrustSource(
  state: GameState,
  source: KnowledgeEntry['source'],
  factor: number,
): number {
  const keep = Math.max(0, Math.min(1, factor))
  let changed = 0
  for (const entry of state.knowledge.entries) {
    if (entry.source !== source) continue
    entry.reliability = Math.max(0, Math.min(1, entry.reliability * keep))
    changed += 1
  }
  return changed
}
