/**
 * Authored-character validation (M6-T01).
 *
 * A character definition is data, so its references are checked at build time rather than
 * discovered when someone walks into a scene. Every problem names the character and the
 * reference that is wrong; the caller decides whether to fail a gate or report.
 */

import type { ContentIndex } from '../content'
import { REACTION_MOMENTS } from '../content'

/** The most a tier may place in one region. A minimum is a design target, not a rule. */
export const TIER_BUDGET: Record<string, number> = {
  major: 5,
  recurring: 15,
  local: 40,
  ambient: Number.POSITIVE_INFINITY,
}

export function validateCharacters(index: ContentIndex): string[] {
  const problems: string[] = []
  const counts = new Map<string, Map<string, number>>()

  for (const character of index.characters.values()) {
    const at = character.home
    if (!index.destinations.has(at)) {
      problems.push(`character "${character.id}" lives at unknown destination "${at}"`)
    }
    for (const language of character.languages) {
      if (!index.languages.has(language)) {
        problems.push(`character "${character.id}" speaks unknown language "${language}"`)
      }
    }
    for (const pair of character.interpreter?.pairs ?? []) {
      if (pair.from === pair.to) {
        problems.push(`character "${character.id}" has an interpreter pair in one language`)
        continue
      }
      for (const language of [pair.from, pair.to]) {
        if (!index.languages.has(language)) {
          problems.push(
            `character "${character.id}" interprets unknown language "${language}"`,
          )
        }
      }
    }
    if (character.interpreter && character.interpreter.fee < 0) {
      problems.push(`character "${character.id}" charges a negative interpreter fee`)
    }
    if (character.culture && !index.cultures.has(character.culture)) {
      problems.push(`character "${character.id}" belongs to unknown culture "${character.culture}"`)
    }
    for (const tie of character.ties ?? []) {
      if (!index.characters.has(tie.character)) {
        problems.push(`character "${character.id}" is tied to unknown character "${tie.character}"`)
      }
    }
    for (const entry of character.itinerary ?? []) {
      const place = entry.location
      if (place !== 'at-sea' && place !== 'on-road' && !index.destinations.has(place)) {
        problems.push(`character "${character.id}" is placed at unknown location "${place}"`)
      }
      if (entry.to !== undefined && entry.to < entry.from) {
        problems.push(`character "${character.id}" has an itinerary entry that ends before it starts`)
      }
      if (entry.route && !index.routes.has(entry.route)) {
        problems.push(`character "${character.id}" travels by unknown route "${entry.route}"`)
      }
    }
    for (const rule of character.reactionRules ?? []) {
      const moment = (REACTION_MOMENTS as readonly string[]).includes(rule.trigger)
      const known = index.events.has(rule.trigger) || index.facts.has(rule.trigger)
      if (!moment && !known) {
        problems.push(
          `character "${character.id}" reacts to "${rule.trigger}", which is neither a moment, an event nor a fact`,
        )
      }
      if (rule.memory && !index.facts.has(rule.memory.fact)) {
        problems.push(
          `character "${character.id}" remembers undeclared fact "${rule.memory.fact}"`,
        )
      }
    }

    const region = index.destinations.get(at)?.region ?? at
    const byRegion = counts.get(region) ?? new Map<string, number>()
    byRegion.set(character.tier, (byRegion.get(character.tier) ?? 0) + 1)
    counts.set(region, byRegion)
  }

  for (const [region, tiers] of counts) {
    for (const [tier, count] of tiers) {
      const budget = TIER_BUDGET[tier] ?? Number.POSITIVE_INFINITY
      if (count > budget) {
        problems.push(`region "${region}" has ${count} ${tier} characters; the budget is ${budget}`)
      }
    }
  }

  return problems
}
