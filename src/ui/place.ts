/** Copy and destination for the actions a place actually affords. */

import type { PlaceAction } from '@engine/content'
import type { GateView } from '@engine/society'

export interface PlaceActionView {
  screen: 'market' | 'map'
  label: string
}

export function placeActionFor(action: PlaceAction): PlaceActionView {
  if (action === 'trade') return { screen: 'market', label: 'Trade at the market' }
  return { screen: 'map', label: 'Choose a road on the map' }
}

export interface ShutGateNote {
  /** The gate that refuses, so the screen can attach its sentence to it. */
  id: string
  note: string
}

/** The authored sentence of each shut gate here, once each, in authored order. */
export function gateNotes(gates: readonly GateView[]): ShutGateNote[] {
  const seen = new Set<string>()
  return gates.flatMap((gate) => {
    if (gate.open || !gate.note || seen.has(gate.note)) return []
    seen.add(gate.note)
    return [{ id: gate.id, note: gate.note }]
  })
}
