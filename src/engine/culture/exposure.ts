/**
 * Living among speakers (spec §11.2): exposure learning.
 *
 * Time in a place where a language is spoken adds a small, fixed amount of experience per
 * day, capped per language. The cap is what keeps waiting from becoming a grind: once the
 * authored allowance is spent, only study, work, ritual or documents teach more.
 *
 * The caller owns the draft, like an effect: `advanceDaysLearning` mutates the state it is
 * handed. It is the single wrapper around `advanceDays` for engine call sites that know
 * their content, so no path advances the calendar without the exposure rule.
 */

import type { DslContent } from '../dsl'
import type { GameState, LanguageTier } from '../state'
import { advanceDays } from '../time'
import { addLanguageXp, thresholdsOrDefault } from './language'

export interface ExposureGain {
  language: string
  amount: number
  xp: number
  tier: LanguageTier
  tierChanged: boolean
}

export interface LearnContext {
  state: GameState
  content: DslContent
}

/** Award the authored exposure allowance for `days` spent at the current destination. */
export function accrueLanguageExposure(
  state: GameState,
  days: number,
  content: DslContent,
): ExposureGain[] {
  if (days <= 0) return []
  const languages = content.destinationLanguages(state.player.location)
  if (languages.length === 0) return []

  const gained: ExposureGain[] = []
  for (const languageId of languages) {
    const plan = content.languageExposure(languageId)
    if (!plan || plan.xpPerDay <= 0 || plan.cap <= 0) continue

    const spent = state.player.languageExposure[languageId] ?? 0
    const room = plan.cap - spent
    if (room <= 0) continue

    const amount = Math.min(room, plan.xpPerDay * days)
    if (amount <= 0) continue

    const current = state.player.languages[languageId] ?? { xp: 0, tier: 'unfamiliar' as const }
    const thresholds = thresholdsOrDefault(content.languageThresholds(languageId))
    const progress = addLanguageXp(current, amount, thresholds)
    state.player.languages[languageId] = progress.language
    state.player.languageExposure[languageId] = spent + amount
    gained.push({
      language: languageId,
      amount,
      xp: progress.language.xp,
      tier: progress.language.tier,
      tierChanged: progress.tierChanged,
    })
  }
  return gained
}

/** Advance the clock and let the place teach what it teaches. */
export function advanceDaysLearning(ctx: LearnContext, days: number): ExposureGain[] {
  ctx.state = advanceDays(ctx.state, days)
  return accrueLanguageExposure(ctx.state, days, ctx.content)
}
