/**
 * The pure honor engine (ADR-0062): a deed moves honor, a caught deed also lowers the
 * faction's standing and leaves a witness, and a gate is passed by honor or by one of
 * its authored ways around. No gate is ever a wall and no second scoreboard exists.
 */

import type { GameState } from '../state'
import { honorAfterDeed } from '../state'
import { REPUTATION_BANDS, type ReputationBand } from '../state'
import type { HonorDeedEntry, HonorEscape, HonorGateEntry } from './schema'

export interface Witness {
  deed: string
  faction: string
  day: number
}

/** A deed moves honor; a caught deed drops standing one band and names a witness. */
export function applyHonorDeed(
  state: GameState,
  entry: HonorDeedEntry,
  caught: boolean,
): { honor: number; witness: Witness | null; standing: ReputationBand | null } {
  state.player.honor = honorAfterDeed(state.player.honor, entry.deed)
  if (!caught || !entry.faction) return { honor: state.player.honor, witness: null, standing: null }

  const before = state.player.reputation[entry.faction]
  if (!before) return { honor: state.player.honor, witness: null, standing: null }

  const index = REPUTATION_BANDS.indexOf(before)
  const next = REPUTATION_BANDS[Math.max(0, index - 1)] ?? before
  state.player.reputation[entry.faction] = next
  const witness: Witness = { deed: entry.id, faction: entry.faction, day: state.calendar.day }
  state.narrative.witness = witness
  return { honor: state.player.honor, witness, standing: next }
}

/** Whether honor alone opens the gate. */
export function honorGatePasses(state: GameState, gate: HonorGateEntry): boolean {
  return state.player.honor >= gate.requires
}

/** Why an authored escape is not open, or null when it is. */
export function escapeRefusal(
  state: GameState,
  escape: HonorEscape,
): string | null {
  if (escape.kind === 'restitution') {
    const cost = escape.silver ?? 0
    if (state.player.money < cost) return `Restitution costs ${cost} silver.`
  }
  if (escape.kind === 'blame') {
    const ally = Object.values(state.narrative.relationships).some(
      (relationship) => relationship.trust > 0,
    )
    if (!ally) return 'No companion will take the blame.'
  }
  return null
}

/** Pays an authored escape's price. A gate is never free, and never closed. */
export function payHonorEscape(
  state: GameState,
  escape: HonorEscape,
): void {
  if (escape.kind === 'restitution') state.player.money -= escape.silver ?? 0
  if (escape.kind === 'debt') state.calendar.day += escape.days ?? 0
  if (escape.kind === 'blame') {
    for (const relationship of Object.values(state.narrative.relationships)) {
      if (relationship.trust > 0) {
        relationship.trust -= 1
        break
      }
    }
  }
}
