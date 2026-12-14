/**
 * The pure honor engine (ADR-0062): a deed moves honor, a caught deed also lowers the
 * faction's standing and leaves a witness, and a gate is passed by honor or by one of
 * its authored ways around. No gate is ever a wall and no second scoreboard exists.
 */

import type { GameState } from '../state'
import { honorAfterDeed } from '../state'
import { REPUTATION_BANDS, type ReputationBand } from '../state'
import type { HonorDeedEntry, HonorEscape, HonorEscapeKind, HonorGateEntry } from './schema'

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
export function escapeRefusal(state: GameState, escape: HonorEscape): string | null {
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

/**
 * Pays an authored escape's price. A gate is never free, and never closed. A debt is
 * returned in days rather than written to the clock here: only the caller knows what a
 * day in its own scene brings, and a bare `calendar.day +=` would skip all of it.
 */
export function payHonorEscape(state: GameState, escape: HonorEscape): number {
  if (escape.kind === 'restitution') {
    state.player.money -= escape.silver ?? 0
    return 0
  }
  if (escape.kind === 'debt') return escape.days ?? 0
  if (escape.kind === 'blame') {
    for (const relationship of Object.values(state.narrative.relationships)) {
      if (relationship.trust > 0) {
        relationship.trust -= 1
        break
      }
    }
  }
  return 0
}

/** The flag a passed gate records: the gate's own id, so content can ask for it. */
export function gateFlagKey(gate: HonorGateEntry): string {
  return gate.id
}

/** The flag a done deed records, so the same good turn cannot be farmed. */
export function deedFlagKey(id: string): string {
  return `honor.deed.${id}`
}

export function honorDeedRecorded(state: GameState, id: string): boolean {
  return Boolean(state.player.flags[deedFlagKey(id)])
}

export function recordHonorDeed(state: GameState, id: string): void {
  state.player.flags[deedFlagKey(id)] = 'done'
}

/** What happened when an authored gate was tried, in the one rule both callers share. */
export type HonorGateOutcome =
  { opened: true; via: 'honor' | HonorEscapeKind; days: number } | { opened: false; reason: string }

/**
 * The one gate rule (ADR-0062): an open gate, honor alone, or one authored way around.
 * It records how the gate opened and pays that escape. The days a debt costs come back
 * to the caller, because the clock is the caller's to move.
 */
export function resolveHonorGate(
  state: GameState,
  gate: HonorGateEntry,
  escapeId?: string,
): HonorGateOutcome {
  const key = gateFlagKey(gate)
  if (state.player.flags[key]) return { opened: false, reason: 'that gate is already open' }
  if (honorGatePasses(state, gate)) {
    state.player.flags[key] = 'honor'
    return { opened: true, via: 'honor', days: 0 }
  }
  if (!escapeId) return { opened: false, reason: 'honor is not enough here' }

  const escape = gate.escapes.find((entry) => entry.id === escapeId)
  if (!escape) return { opened: false, reason: `no escape ${escapeId}` }
  const refusal = escapeRefusal(state, escape)
  if (refusal) return { opened: false, reason: refusal }

  const days = payHonorEscape(state, escape)
  state.player.flags[key] = escape.kind
  return { opened: true, via: escape.kind, days }
}
