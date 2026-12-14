/**
 * Recognition and local names (M6-T07, ADR-0025).
 *
 * A character places the traveller through an authored rule with a mundane basis: a face,
 * a family story, an object, a name, a resemblance, or a ritual. The engine checks whether
 * the rule can fire today, records how they placed the traveller, and lets the effects say
 * what that changes. No recognition confirms divinity; a `claims-divine` rule is a claim
 * the content has to record the ambiguity of.
 */

import { applyEffects, evaluateCondition, parseCondition, parseEffects } from '../dsl'
import type { CharacterDef, ContentIndex, RecognitionRule } from '../content'
import type { KernelContext } from '../kernel'
import type { CharacterRuntimeState, GameState } from '../state'
import { isBorn } from './families'
import { placementOn } from './itinerary'
import { remember } from './reactions'

/** Where a person can be met today, or null when they are not anywhere the player can be. */
export function presentAt(
  state: GameState,
  index: ContentIndex,
  characterId: string,
): string | null {
  const character = index.characters.get(characterId)
  if (!character) return null
  if (!isBorn(character, state.calendar.day)) return null
  const runtime = state.narrative.characterStates[characterId]
  if (runtime) {
    if (runtime.status === 'dead' || runtime.status === 'missing' || runtime.status === 'unknown') {
      return null
    }
    if (runtime.location === 'travelling') return null
    if (runtime.location) return runtime.location
  }
  return placementOn(character, state.calendar.day)?.location ?? character.home
}

/** The first authored rule that can fire today, in authored order. */
export function recognitionFor(
  ctx: KernelContext,
  character: CharacterDef,
): RecognitionRule | null {
  for (const rule of character.recognitionRules ?? []) {
    if (rule.minYearsSinceMeeting !== undefined) {
      const metDay = ctx.state.narrative.characterStates[character.id]?.metDay
      if (metDay === undefined) continue
      const years = Math.floor((ctx.state.calendar.day - metDay) / 360)
      if (years < rule.minYearsSinceMeeting) continue
    }
    if (
      rule.requires &&
      !evaluateCondition(rule.requires, {
        state: ctx.state,
        content: ctx.content,
        rng: ctx.rng,
      })
    ) {
      continue
    }
    return rule
  }
  return null
}

function ensureRuntime(
  state: GameState,
  index: ContentIndex,
  characterId: string,
): CharacterRuntimeState | null {
  const existing = state.narrative.characterStates[characterId]
  if (existing) return existing
  const definition = index.characters.get(characterId)
  if (!definition) return null
  const created: CharacterRuntimeState = {
    status: 'alive',
    location: definition.home,
    age: 'unknown',
    relationships: {},
    flags: {},
  }
  state.narrative.characterStates[characterId] = created
  return created
}

/**
 * Run recognitions for everyone the player can meet where they are. One rule per person;
 * a person who has already placed the traveller keeps that placement.
 */
export function recognise(ctx: KernelContext): string[] {
  const location = ctx.state.player.location
  if (!ctx.index.destinations.has(location)) return []

  const fired: string[] = []
  const characters = [...ctx.index.characters.values()].sort((a, b) => a.id.localeCompare(b.id))
  for (const character of characters) {
    if ((character.recognitionRules ?? []).length === 0) continue
    if (presentAt(ctx.state, ctx.index, character.id) !== location) continue
    const runtime = ctx.state.narrative.characterStates[character.id]
    if (runtime?.flags['recognised']) continue
    const rule = recognitionFor(ctx, character)
    if (!rule) continue

    const target = ensureRuntime(ctx.state, ctx.index, character.id)
    if (target) {
      target.flags['recognised'] = rule.id
      target.flags['recognition'] = rule.outcome
    }
    if (rule.effects) applyEffects(rule.effects, ctx)
    if (rule.memory) {
      remember(ctx.state, ctx.index, character.id, rule.memory.fact, rule.memory.belief)
    }
    ctx.events.push({
      type: 'CharacterRecognised',
      character: character.id,
      rule: rule.id,
      outcome: rule.outcome,
    })
    fired.push(rule.id)
  }
  return fired
}

/** Every recognition has a mundane basis, and a divine claim records its ambiguity. */
export function validateRecognition(index: ContentIndex): string[] {
  const problems: string[] = []

  for (const character of index.characters.values()) {
    const ids = new Set<string>()
    for (const rule of character.recognitionRules ?? []) {
      const path = `character "${character.id}" recognition "${rule.id}"`
      if (ids.has(rule.id)) {
        problems.push(`character "${character.id}" has two recognition rules named "${rule.id}"`)
      }
      ids.add(rule.id)

      if (rule.outcome === 'claims-divine' && !rule.ambiguity) {
        problems.push(`${path} claims divinity without recording the ambiguity it rests on`)
      }
      if (rule.basis === 'family-story' || rule.basis === 'token') {
        if (!rule.via?.fact && !rule.via?.item) {
          problems.push(`${path} has a ${rule.basis} basis but names no fact or object`)
        }
      }
      if (rule.minYearsSinceMeeting !== undefined && rule.basis !== 'met-before') {
        problems.push(`${path} counts years since a meeting without a met-before basis`)
      }
      if (rule.via?.fact && !index.facts.has(rule.via.fact)) {
        problems.push(`${path} rests on undeclared fact "${rule.via.fact}"`)
      }
      if (rule.via?.item && !index.goods.has(rule.via.item)) {
        problems.push(`${path} rests on unknown object "${rule.via.item}"`)
      }
      if (rule.memory && !index.facts.has(rule.memory.fact)) {
        problems.push(`${path} remembers undeclared fact "${rule.memory.fact}"`)
      }
      if (rule.requires) {
        const parsed = parseCondition(rule.requires)
        if (!parsed.ok) problems.push(`${path} conditions: ${parsed.issues.join('; ')}`)
      }
      if (rule.effects) {
        const parsed = parseEffects(rule.effects)
        if (!parsed.ok) problems.push(`${path} effects: ${parsed.issues.join('; ')}`)
      }
    }
  }

  return problems
}
