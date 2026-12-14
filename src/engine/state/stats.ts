/**
 * The conflict stats (ADR-0057).
 *
 * Body, Wits and Presence are derived, never saved: they are read from health, cargo,
 * language knowledge, deeds and honor. Equipment and knacks change them through the
 * authored encounter's own numbers, not through a stat block.
 *
 * The numbers are small on purpose: an encounter's thresholds live in its content, in the
 * range these functions return.
 */

import type { GameState } from './schema'

export const CONFLICT_STATS = ['body', 'wits', 'presence'] as const
export type ConflictStat = (typeof CONFLICT_STATS)[number]

export const CONFLICT_STAT_LABELS: Record<ConflictStat, string> = {
  body: 'Body',
  wits: 'Wits',
  presence: 'Presence',
}

function withinOneToTen(value: number): number {
  return Math.min(10, Math.max(1, Math.round(value)))
}

/** Strength at hand: health, read in the same steps the Health bar shows. */
export function bodyOf(state: GameState): number {
  return withinOneToTen(Math.ceil(state.player.health / 2))
}

/** What the traveller can follow and say: languages and learned or witnessed deeds. */
export function witsOf(state: GameState): number {
  const fluent = Object.values(state.player.languages).filter(
    (language) => language.tier === 'fluent' || language.tier === 'deep',
  ).length
  const learned = state.player.deeds.filter(
    (deed) => deed.kind === 'learned' || deed.kind === 'witnessed',
  ).length
  return withinOneToTen(1 + fluent + Math.floor(learned / 2))
}

/** How the traveller carries themself: honor, read in the same tenths the band uses. */
export function presenceOf(state: GameState): number {
  return withinOneToTen(state.player.honor / 10)
}

export function statOf(state: GameState, stat: ConflictStat): number {
  if (stat === 'body') return bodyOf(state)
  if (stat === 'wits') return witsOf(state)
  return presenceOf(state)
}
