/**
 * Passes.
 *
 * A pass is a right the traveller carries: a letter, a seal, a token, a permit. It is not
 * a promise (a debt owed to a person) and not cargo (something weighed and priced). A gate
 * reads a pass; nothing else does. Granting is idempotent so a replayed save is stable.
 */

import type { KernelContext } from '../kernel'
import type { GameState, PassIssuer, PassKind, PassRecord } from '../state'

export interface GrantPassInput {
  id: string
  kind: PassKind
  text: string
  issuer?: PassIssuer | undefined
  authority?: string | undefined
}

type PassContext = Pick<KernelContext, 'state' | 'events'>

/** Whether the traveller holds this pass and has not had it taken back. */
export function passHeld(state: GameState, id: string): boolean {
  return state.narrative.passes.some((pass) => pass.id === id && pass.revokedDay === undefined)
}

/**
 * Record one pass. A second grant of the same id changes nothing, and a revoked pass is
 * not silently re-issued: a new right needs a new id, so the record keeps its history.
 */
export function grantPass(ctx: PassContext, input: GrantPassInput): PassRecord | null {
  if (ctx.state.narrative.passes.some((pass) => pass.id === input.id)) return null
  const pass: PassRecord = {
    id: input.id,
    kind: input.kind,
    text: input.text,
    ...(input.issuer === undefined ? {} : { issuer: { ...input.issuer } }),
    ...(input.authority === undefined ? {} : { authority: input.authority }),
    grantedDay: ctx.state.calendar.day,
  }
  ctx.state.narrative.passes.push(pass)
  ctx.events.push({ type: 'PassGranted', id: pass.id, kind: pass.kind })
  return pass
}

/** Take a pass back. Revoking one that is missing or already revoked changes nothing. */
export function revokePass(ctx: PassContext, id: string): boolean {
  const pass = ctx.state.narrative.passes.find((entry) => entry.id === id)
  if (!pass || pass.revokedDay !== undefined) return false
  pass.revokedDay = ctx.state.calendar.day
  ctx.events.push({ type: 'PassRevoked', id, day: pass.revokedDay })
  return true
}
