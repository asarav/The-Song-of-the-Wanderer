/**
 * Authored reactions (M6-T05).
 *
 * A character answers an event, a fact or a structural moment through a closed vocabulary
 * of responses. Nothing is generated: the rule names the trigger, the conditions and the
 * effects, and the engine only decides whether the rule applies today. Firing writes the
 * role's memory, so a later arc beat or recognition can read what the person now believes.
 */

import { applyEffects, evaluateCondition } from '../dsl'
import { REACTION_MOMENTS } from '../content'
import type { ContentIndex, ReactionRule } from '../content'
import type { KernelContext } from '../kernel'
import type { GameState, Belief } from '../state'

export interface ReactionMatch {
  character: string
  rule: ReactionRule
}

/** Whether a rule's trigger names this moment, event or fact. */
export function triggerMatches(
  rule: ReactionRule,
  matter: { moment?: string; eventId?: string; factId?: string },
): boolean {
  const structural = (REACTION_MOMENTS as readonly string[]).includes(rule.trigger)
  if (matter.moment && structural) return rule.trigger === matter.moment
  if (matter.eventId) return rule.trigger === matter.eventId
  if (matter.factId) return rule.trigger === matter.factId
  return false
}

/** Every authored rule that would fire, after its conditions are evaluated. */
export function reactionsFor(
  ctx: KernelContext,
  matter: { moment?: string; eventId?: string; factId?: string; character?: string },
  index: ContentIndex = ctx.index,
  state: GameState = ctx.state,
): ReactionMatch[] {
  const matches: ReactionMatch[] = []
  for (const character of index.characters.values()) {
    if (matter.character && character.id !== matter.character) continue
    for (const rule of character.reactionRules ?? []) {
      if (!triggerMatches(rule, matter)) continue
      if (
        rule.conditions &&
        !evaluateCondition(rule.conditions, { state, content: ctx.content, rng: ctx.rng })
      ) {
        continue
      }
      matches.push({ character: character.id, rule })
    }
  }
  return matches.sort((a, b) =>
    `${a.character}:${a.rule.id}`.localeCompare(`${b.character}:${b.rule.id}`),
  )
}

function memoryFor(state: GameState, character: string, index: ContentIndex) {
  const existing = state.narrative.characterStates[character]
  if (existing) {
    existing.memory ??= { knows: [], believes: {} }
    return existing.memory
  }
  const definition = index.characters.get(character)
  if (!definition) return null
  state.narrative.characterStates[character] = {
    status: 'alive',
    location: definition.home,
    age: 'unknown',
    relationships: {},
    flags: {},
    memory: { knows: [], believes: {} },
  }
  return state.narrative.characterStates[character]?.memory ?? null
}

/** Write what a character now knows or believes. Never writes world truth. */
export function remember(
  state: GameState,
  index: ContentIndex,
  character: string,
  fact: string,
  belief: Belief = 'believed',
): boolean {
  const memory = memoryFor(state, character, index)
  if (!memory) return false
  if (!memory.knows.includes(fact)) memory.knows.push(fact)
  memory.believes[fact] = belief
  return true
}

/**
 * Fire every applicable reaction, in character then rule order. Each firing records a
 * `CharacterReacted` event, applies the authored effects, and stores the rule's memory.
 */
export function runReactions(
  ctx: KernelContext,
  matter: { moment?: string; eventId?: string; factId?: string; character?: string },
): ReactionMatch[] {
  const fired = reactionsFor(ctx, matter)
  for (const match of fired) {
    if (match.rule.effects) applyEffects(match.rule.effects, ctx)
    if (match.rule.memory) {
      remember(
        ctx.state,
        ctx.index,
        match.character,
        match.rule.memory.fact,
        match.rule.memory.belief,
      )
    }
    ctx.events.push({
      type: 'CharacterReacted',
      character: match.character,
      rule: match.rule.id,
      response: match.rule.response,
    })
  }
  return fired
}
