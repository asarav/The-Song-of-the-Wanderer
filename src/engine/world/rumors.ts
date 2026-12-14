/**
 * Rumors as knowledge, never narration (ADR-0004).
 *
 * A rumor arrives as a reported sentence with a source, a day and a reliability. This view
 * collects the entries the traveller actually holds and pairs each with its authored
 * variant, so the interface can render "a man at the mole says…" and never a narrator
 * telling the player what happened.
 */

import type { ContentIndex, RumorDef } from '../content'
import type { GameState, KnowledgeEntry } from '../state'

export interface RumorView {
  id: string
  /** Reported speech, exactly as it was told. */
  text: string
  about: string
  aboutKind: RumorDef['aboutKind']
  reliability: number
  belief: KnowledgeEntry['belief']
  learnedAt: number
  /** Where the traveller was told it. */
  heardAt: string | null
}

export function deriveRumors(state: GameState, index: ContentIndex): RumorView[] {
  const views: RumorView[] = []
  const seen = new Set<string>()

  for (const entry of state.knowledge.entries) {
    if (entry.source !== 'rumor' || !entry.rumor) continue
    const rumor = index.rumors.get(entry.rumor)
    if (!rumor) continue
    // The same rumor arriving twice is one report, not two: the first telling stands.
    const key = `${rumor.id}|${entry.detail ?? ''}`
    if (seen.has(key)) continue
    seen.add(key)
    views.push({
      id: rumor.id,
      text: entry.detail ?? rumor.variants[0]?.text ?? '',
      about: rumor.about,
      aboutKind: rumor.aboutKind,
      reliability: entry.reliability,
      belief: entry.belief,
      learnedAt: entry.learnedAt,
      heardAt: null,
    })
  }

  return views.sort((a, b) =>
    a.learnedAt === b.learnedAt ? a.id.localeCompare(b.id) : b.learnedAt - a.learnedAt,
  )
}

/** Pick the variant a telling uses. Deterministic: the same telling always reads the same. */
export function variantFor(
  rumor: RumorDef,
  roll: number,
  holds: (condition: NonNullable<RumorDef['variants'][number]['requires']>) => boolean,
): RumorDef['variants'][number] {
  const available = rumor.variants.filter((variant) => !variant.requires || holds(variant.requires))
  const pool = available.length > 0 ? available : rumor.variants
  const at = Math.min(pool.length - 1, Math.max(0, Math.floor(roll * pool.length)))
  return pool[at] as RumorDef['variants'][number]
}
