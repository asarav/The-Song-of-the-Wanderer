/**
 * Language proficiency (spec §11).
 *
 * Five tiers. Exposure and study add XP; the tier is derived from XP, never stored
 * independently of it. A language may author its own thresholds, so a trade language and
 * an unrelated island tongue do not advance at the same pace (M7-T04).
 *
 * Comprehension of a related language is derived at read time from the intelligibility
 * matrix: it is never written into `player.languages`, so the player cannot silently
 * become fluent in a language they never studied (ADR-0034).
 */

import { LANGUAGE_TIERS, type LanguageState, type LanguageTier } from '../state'

export interface LanguageThresholds {
  basic: number
  conversational: number
  fluent: number
  deep: number
}

/** The default XP table, used by any language that does not author its own. */
export const LANGUAGE_THRESHOLDS: LanguageThresholds = {
  basic: 20,
  conversational: 60,
  fluent: 140,
  deep: 300,
}

/** Merge an optional authored table with the defaults; missing tiers keep the default. */
export function thresholdsOrDefault(thresholds?: Partial<LanguageThresholds>): LanguageThresholds {
  return { ...LANGUAGE_THRESHOLDS, ...thresholds }
}

export function tierForXp(
  xp: number,
  thresholds: LanguageThresholds = LANGUAGE_THRESHOLDS,
): LanguageTier {
  const safeXp = Math.max(0, Math.trunc(xp))
  if (safeXp >= thresholds.deep) return 'deep'
  if (safeXp >= thresholds.fluent) return 'fluent'
  if (safeXp >= thresholds.conversational) return 'conversational'
  if (safeXp >= thresholds.basic) return 'basic'
  return 'unfamiliar'
}

export function tierRank(tier: LanguageTier): number {
  return LANGUAGE_TIERS.indexOf(tier)
}

/** The next tier, or `null` at the top. */
export function nextTier(tier: LanguageTier): LanguageTier | null {
  const index = tierRank(tier)
  const next = LANGUAGE_TIERS[index + 1]
  return next ?? null
}

export function xpToNextTier(
  state: LanguageState,
  thresholds: LanguageThresholds = LANGUAGE_THRESHOLDS,
): number | null {
  const next = nextTier(state.tier)
  if (!next) return null
  return Math.max(0, thresholds[next as keyof LanguageThresholds] - state.xp)
}

export interface LanguageProgress {
  language: LanguageState
  tierChanged: boolean
}

/** Add XP and recompute the tier. XP never goes below zero. */
export function addLanguageXp(
  state: LanguageState,
  amount: number,
  thresholds: LanguageThresholds = LANGUAGE_THRESHOLDS,
): LanguageProgress {
  const xp = Math.max(0, state.xp + Math.trunc(amount))
  const tier = tierForXp(xp, thresholds)
  return { language: { xp, tier }, tierChanged: tier !== state.tier }
}

/** One authored intelligibility edge. Values run 0 (unrelated) to 1 (the same tongue). */
export interface RelatedLanguage {
  language: string
  intelligibility: number
}

/**
 * How many tiers a related language's proficiency is reduced by.
 *
 * 0.75 and above keeps the tier (dialects of one speech), 0.41–0.74 drops one tier, and
 * 0.40 or below drops two. A related language never grants more than the language it was
 * learned from; it never becomes a free fluent reading of an unstudied tongue.
 */
export function relatedTierDrop(intelligibility: number): number {
  if (intelligibility >= 0.75) return 0
  if (intelligibility >= 0.41) return 1
  return 2
}

export interface LanguageComprehension {
  /** What the player actually understands, own study or related language included. */
  tier: LanguageTier
  /** The own tier, before any related language helps. */
  own: LanguageTier
  /** The related language that supplied the better reading, or null. */
  source: string | null
}

/** Derive comprehension of one language, own tier first, related languages second. */
export function comprehensionFor(
  state: { player: { languages: Record<string, LanguageState> } },
  languageId: string,
  related: readonly RelatedLanguage[] = [],
): LanguageComprehension {
  const own = state.player.languages[languageId]?.tier ?? 'unfamiliar'
  let tier = own
  let source: string | null = null

  for (const edge of related) {
    if (edge.language === languageId) continue
    const known = state.player.languages[edge.language]?.tier
    if (!known) continue
    const derivedRank = Math.max(0, tierRank(known) - relatedTierDrop(edge.intelligibility))
    const derived = LANGUAGE_TIERS[derivedRank] ?? 'unfamiliar'
    if (tierRank(derived) > tierRank(tier)) {
      tier = derived
      source = edge.language
    }
  }

  return { tier, own, source }
}

/** The best comprehension the player has among a set of languages, with its source. */
export function bestComprehension(
  state: { player: { languages: Record<string, LanguageState> } },
  languageIds: readonly string[],
  relatedFor: (languageId: string) => readonly RelatedLanguage[],
): { language: string | null; tier: LanguageTier; source: string | null } {
  let best: { language: string | null; tier: LanguageTier; source: string | null } = {
    language: null,
    tier: 'unfamiliar',
    source: null,
  }
  for (const languageId of languageIds) {
    const comprehension = comprehensionFor(state, languageId, relatedFor(languageId))
    if (comprehension.tier !== 'unfamiliar' && tierRank(comprehension.tier) > tierRank(best.tier)) {
      best = { language: languageId, tier: comprehension.tier, source: comprehension.source }
    }
  }
  return best
}

/**
 * A rough, player-facing comprehension band used by price transparency and dialogue
 * gating. It reads the derived tier, not the stored one.
 */
export function comprehension(tier: LanguageTier): 'none' | 'fragments' | 'ordinary' | 'full' {
  switch (tier) {
    case 'unfamiliar':
      return 'none'
    case 'basic':
      return 'fragments'
    case 'conversational':
      return 'ordinary'
    case 'fluent':
    case 'deep':
      return 'full'
  }
}
