/**
 * Character-scoped flags, with the slice's player-global spelling as a fallback.
 *
 * Authored dialogue says `flag: "amnit.harbour"` and the engine stores that on the player.
 * A character's own state can now carry the same fact under its local name (`harbour`);
 * the fallback keeps old content and old saves meaning exactly what they meant.
 */

import type { GameState } from '../state'

export type FlagValue = boolean | number | string

/** The local part of a character id: `char.ugarit.amnit` → `amnit`. */
export function characterSlug(characterId: string): string {
  return characterId.split('.').pop() ?? characterId
}

/** A flag set on a character, falling back to `<slug>.<flag>` on the player. */
export function characterFlag(
  state: GameState,
  characterId: string,
  flag: string,
): FlagValue | undefined {
  const scoped = state.narrative.characterStates[characterId]?.flags[flag]
  if (scoped !== undefined) return scoped
  return state.player.flags[`${characterSlug(characterId)}.${flag}`]
}
