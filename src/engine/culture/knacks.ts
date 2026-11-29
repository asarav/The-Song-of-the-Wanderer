/**
 * Knacks: the modest edges the road has taught (spec §16.3).
 *
 * A knack is granted by an authored beat, never by repeating an action (spec §16.4). It
 * has no level, does not stack, and touches one existing system. The set is closed here;
 * adding one is an engine change and a test, not content.
 */

import { KNACKS, type GameState, type KnackId } from '../state'

export const KNACK_NAMES: Record<KnackId, { name: string; text: string }> = {
  'knack.road-fare': {
    name: 'The fare before the asking',
    text: 'Masters quote you a shekel under what they would ask a stranger.',
  },
  'knack.bargain': {
    name: 'A tongue for the scale',
    text: 'One step better at the beam, whatever language you are speaking.',
  },
  'knack.customs': {
    name: 'The way in',
    text: 'You have been taught how people here are greeted, and it opens lines others do not get.',
  },
  'knack.reference': {
    name: 'A story that travels',
    text: 'A story about you is worth a reference at a gate or an inn.',
  },
}

export function knackHeld(state: GameState, id: KnackId): boolean {
  return state.player.knacks.some((knack) => knack.id === id)
}

export function isKnack(id: string): id is KnackId {
  return (KNACKS as readonly string[]).includes(id)
}
