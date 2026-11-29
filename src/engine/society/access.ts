/**
 * Gates.
 *
 * A gate is one authored condition on a place or a route, with the sentence shown when it
 * refuses. Evaluating it changes nothing: a closed gate is a shut door, never a war, a
 * standing loss or a new record (ADR-0027).
 */

import { evaluateCondition } from '../dsl'
import { createDslContent, type ContentIndex, type GateDef, type PlaceAction } from '../content'
import { RngCursor } from '../rng'
import type { GameState } from '../state'

export interface GateView {
  id: string
  kind: GateDef['kind']
  /** The place action this gate closes, if it closes one. */
  action?: PlaceAction
  open: boolean
  /** The authored sentence shown when the gate is shut. */
  note?: string
  fee?: number
}

/** Whether the authored condition holds today. A gate never resolves anything itself. */
export function gateOpen(state: GameState, index: ContentIndex, gate: GateDef): boolean {
  return evaluateCondition(gate.when, {
    state,
    content: createDslContent(index),
    rng: new RngCursor(state.rng),
  })
}

/** Every gate on a host, read for this state. Unknown conditions read as shut. */
export function gateViews(
  state: GameState,
  index: ContentIndex,
  gates: readonly GateDef[] | undefined,
): GateView[] {
  return (gates ?? []).map((gate) => {
    const open = gateOpen(state, index, gate)
    return {
      id: gate.id,
      kind: gate.kind,
      ...(gate.action === undefined ? {} : { action: gate.action }),
      open,
      ...(open || gate.note.length === 0 ? {} : { note: gate.note }),
      ...(gate.fee === undefined ? {} : { fee: gate.fee }),
    }
  })
}

/** The first shut gate standing in front of a place action, if any. */
export function blockingGate(
  state: GameState,
  index: ContentIndex,
  gates: readonly GateDef[] | undefined,
  action: PlaceAction,
): GateView | undefined {
  return gateViews(state, index, gates).find((gate) => !gate.open && gate.action === action)
}
