/**
 * Character memory (M6-T09).
 *
 * A character learns from events they were part of, and repeats what they believe rather
 * than what the world holds. Memory is written by shared scenes, authored reaction rules,
 * arc beats and recognition; it is read by conditions, rumors and dialogue.
 */

import type { ContentIndex, EventDef } from '../content'
import type { KernelContext } from '../kernel'
import type { Belief, GameState } from '../state'
import { remember } from './reactions'

/** The facts an event carries as knowledge effects. */
export function eventFacts(event: EventDef): string[] {
  const facts: string[] = []
  for (const effect of event.effects) {
    const knowledge = (effect as unknown as { knowledge?: { fact?: unknown } }).knowledge
    if (typeof knowledge?.fact === 'string' && !facts.includes(knowledge.fact)) {
      facts.push(knowledge.fact)
    }
  }
  return facts
}

/**
 * Everyone named in an event's cast learns the facts it shares. This is how a character
 * who was present can later say what happened; absence teaches nothing.
 */
export function shareEventKnowledge(ctx: KernelContext, event: EventDef): number {
  const cast = event.cast ?? []
  if (cast.length === 0) return 0
  const facts = eventFacts(event)
  if (facts.length === 0) return 0

  let written = 0
  for (const character of cast) {
    for (const fact of facts) {
      if (remember(ctx.state, ctx.index, character, fact, 'believed')) written += 1
    }
  }
  return written
}

/** How a character holds a fact, or undefined when they have never heard of it. */
export function beliefOf(
  state: GameState,
  character: string,
  fact: string,
): Belief | undefined {
  return state.narrative.characterStates[character]?.memory?.believes[fact]
}

/** Whether a character has heard of a fact at all. */
export function knows(state: GameState, character: string, fact: string): boolean {
  return state.narrative.characterStates[character]?.memory?.knows.includes(fact) ?? false
}

/**
 * What a character would repeat about a fact: their belief, and the words of the first
 * authored rumor variant about it when there is one. Never the world's own record.
 */
export function tellingOf(
  state: GameState,
  index: ContentIndex,
  character: string,
  fact: string,
): { fact: string; belief: Belief; text: string } | null {
  const belief = beliefOf(state, character, fact)
  if (!belief) return null
  const rumor = [...index.rumors.values()].find((entry) => entry.about === fact)
  const text = rumor?.variants[0]?.text ?? fact
  return { fact, belief, text }
}
