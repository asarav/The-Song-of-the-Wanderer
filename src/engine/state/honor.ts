/**
 * Honor, one axis (ADR-0055).
 *
 * The player never reads the number; they read a band of words. A deed moves the number,
 * so no deed is silent: the table below names the movement for every deed kind, and a
 * content pass cannot forget one without failing `pnpm honor:audit`.
 *
 * This module is pure: it reads a number and the deed table, and it imports only the
 * state schema's constants.
 */

import { HONOR_MAX, type DeedKind, type HonorBand } from './schema'

/** A band's player-facing words. One line, no number. */
export const HONOR_BAND_LABELS: Record<HonorBand, string> = {
  remembered: 'A name a gate remembers',
  trusted: 'A person people trust',
  ordinary: 'An ordinary traveler',
  watched: 'A person to count the goods after',
  kept: 'A name a market keeps',
}

/** The five bands, lowest first. The edges are inclusive. */
export function honorBand(honor: number): HonorBand {
  const value = clampHonor(honor)
  if (value >= 90) return 'remembered'
  if (value >= 70) return 'trusted'
  if (value >= 45) return 'ordinary'
  if (value >= 25) return 'watched'
  return 'kept'
}

export function clampHonor(honor: number): number {
  return Math.min(HONOR_MAX, Math.max(0, honor))
}

/**
 * What a deed does to honor. Every kind has an entry, including the kinds that move
 * nothing, so a new deed kind fails the type check until it names its movement.
 *
 * The values are pinned in `docs/design/honor.md`; a change here changes the game and
 * needs the doc to say so.
 */
export const DEED_HONOR: Record<DeedKind, number> = {
  traded: 0,
  bargained: 0,
  helped: 4,
  refused: -2,
  learned: 1,
  preserved: 3,
  assaulted: -6,
  defended: 4,
  betrayed: -8,
  stole: -6,
  robbed: -10,
  murdered: -25,
  witnessed: 0,
  travelled: 0,
}

export function honorAfterDeed(honor: number, kind: DeedKind): number {
  return clampHonor(honor + DEED_HONOR[kind])
}
