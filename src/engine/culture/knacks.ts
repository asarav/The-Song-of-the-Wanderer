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
    text: 'One step better at the beam, whatever language you are speaking — and every bargain you strike at a counter teaches the next form, up to the top.',
  },
  'knack.customs': {
    name: 'The way in',
    // The forms themselves live here now that the stranger line is not shown on screen:
    // a traveller taught the customs is told what the three greetings are, and is met
    // with the guest's.
    text: 'You know the forms of a house here: a stranger is named by trade, a guest is fed before business, an office is named before the man. Where the forms are known, you are received.',
  },
  'knack.reference': {
    name: 'A story that travels',
    text: 'A story about you is worth a reference at a gate or an inn.',
  },
  'knack.foraging': {
    name: 'The road feeds you',
    text: 'Every leg of the road asks one day less of food.',
  },
  'knack.wayfinding': {
    name: 'A head for the water',
    text: 'Every leg of the road asks one day less of water.',
  },
  'knack.pace': {
    name: 'A pace that holds',
    text: 'You keep a steadier pace on foot or with a horse, so the same road takes fewer days.',
  },
}

export function knackHeld(state: GameState, id: KnackId): boolean {
  return state.player.knacks.some((knack) => knack.id === id)
}

/**
 * How many tiers the knack lifts the best language spoken at this market. One for the
 * knack itself, then one for each bargain the traveller has struck.
 *
 * A bargain is a deed like any other thing the traveller did, so an authored counter
 * records one with the ordinary `deed` effect (kind `bargained`, id and subject written by
 * the scene). The engine keeps no list of counters: it counts the distinct bargained deeds
 * in the ledger. A later region adds a counter with content only, and striking the same
 * counter twice still counts once, because the deed ledger records it once (spec §16.4:
 * earned, never ground out). Nothing counts without the knack: the edge is the knack, not
 * the haggling.
 */
export function bargainSteps(state: GameState): number {
  if (!knackHeld(state, 'knack.bargain')) return 0
  const struck = new Set(
    state.player.deeds.filter((deed) => deed.kind === 'bargained').map((deed) => deed.id),
  ).size
  return 1 + struck
}

export function isKnack(id: string): id is KnackId {
  return (KNACKS as readonly string[]).includes(id)
}
