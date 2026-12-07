/**
 * The stakes ladder ends the run on Perilous (ADR-0016, Act I rev 6 decision 4).
 *
 * Zero health is not a new meter and not persisted: it is a derived reading of the
 * one difficulty and the one health track. On Gentle and Wanderer the road returns
 * the traveller to the last port; on Perilous there is no road back.
 */

import type { GameState } from './schema'

export function runOver(state: GameState): boolean {
  return state.meta.difficulty === 'perilous' && state.player.health === 0
}
