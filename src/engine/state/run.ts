/**
 * The stakes ladder ends the run on Perilous (ADR-0016, Act I rev 6 decision 4).
 *
 * Zero health is not a new meter and not persisted: it is a derived reading of the
 * one difficulty and the one health track. On Gentle and Wanderer the road returns
 * the traveller to the last port; on Perilous there is no road back.
 */

import { HEALTH_MAX, type GameState } from './schema'

export function runOver(state: GameState): boolean {
  return state.meta.difficulty === 'perilous' && state.player.health === 0
}

/**
 * Where a scene's damage stops. A fight or a ford cannot take the last point on Gentle or
 * Wanderer: it leaves the traveller beaten at 1 health. On Perilous there is no floor, and the
 * run ends at 0 (ADR-0016, ADR-0092).
 */
export function sceneFloor(state: GameState): number {
  return state.meta.difficulty === 'perilous' ? 0 : 1
}

/**
 * Spend health, clamped at both ends, and mark the road as spent when the last of it goes
 * while the traveller is on a leg (ADR-0092).
 *
 * Every caller that can take a traveller to zero goes through here. Before this, only the
 * authored `health` effect raised the flag, so damage from a conflict left the road drawing
 * scenes at 0/8 and the return to the last port never happened (C35). The flag is read by
 * `continueJourney`, which hands the traveller back to the port they left.
 *
 * `minimum` is the floor a caller will not cross. A scene passes `sceneFloor`, so a lost fight
 * leaves the traveller at 1 health and the road goes on; the prices that can still take the last
 * point (thirst, hazard, an authored effect) keep 0.
 */
export function spendHealth(state: GameState, amount: number, minimum = 0): number {
  const floor = state.meta.difficulty === 'perilous' ? 0 : minimum
  const after = Math.min(HEALTH_MAX, Math.max(floor, state.player.health + amount))
  state.player.health = after
  if (after === 0 && state.narrative.journey) state.player.flags['road.exhausted'] = true
  return after
}
