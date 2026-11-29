/**
 * Institutional obligations.
 *
 * Personal promises remain in `narrative.promises` (M6). This ledger is for obligations
 * where either side may be a faction or a character, so a palace can owe a merchant house
 * without making the traveller a party. Opening, settling and expiry are deterministic
 * mutations of the kernel's draft state, like the promise ledger beside them.
 */

import type { KernelContext } from '../kernel'
import type { Obligation, ObligationKind, ObligationParty } from '../state'

export interface OpenObligationInput {
  id: string
  debtor: ObligationParty
  creditor: ObligationParty
  kind: ObligationKind
  text: string
  dueDay?: number
}

type ObligationContext = Pick<KernelContext, 'state' | 'events'>

/** Open one record. A duplicate id is left untouched, so replay is idempotent. */
export function openObligation(
  ctx: ObligationContext,
  input: OpenObligationInput,
  openedDay = ctx.state.calendar.day,
): Obligation | null {
  if (ctx.state.narrative.obligations.some((entry) => entry.id === input.id)) return null
  const obligation: Obligation = {
    id: input.id,
    debtor: { ...input.debtor },
    creditor: { ...input.creditor },
    kind: input.kind,
    text: input.text,
    openedDay,
    ...(input.dueDay === undefined ? {} : { dueDay: input.dueDay }),
    status: 'open',
  }
  ctx.state.narrative.obligations.push(obligation)
  ctx.events.push({
    type: 'ObligationOpened',
    id: obligation.id,
    debtor: obligation.debtor.id,
    creditor: obligation.creditor.id,
    kind: obligation.kind,
    ...(obligation.dueDay === undefined ? {} : { dueDay: obligation.dueDay }),
  })
  return obligation
}

/** Close an open obligation. Settling one that is already closed changes nothing. */
export function settleObligation(
  ctx: ObligationContext,
  id: string,
  status: 'settled' | 'broken' = 'settled',
): boolean {
  const obligation = ctx.state.narrative.obligations.find((entry) => entry.id === id)
  if (!obligation || obligation.status !== 'open') return false
  obligation.status = status
  obligation.closedDay = ctx.state.calendar.day
  ctx.events.push({ type: 'ObligationSettled', id, status })
  return true
}

/** Break every open obligation whose due day is behind us. Returns how many broke. */
export function expireObligations(ctx: ObligationContext): number {
  const today = ctx.state.calendar.day
  let broken = 0
  for (const obligation of ctx.state.narrative.obligations) {
    if (obligation.status !== 'open' || obligation.dueDay === undefined) continue
    if (today <= obligation.dueDay) continue
    obligation.status = 'broken'
    obligation.closedDay = today
    ctx.events.push({ type: 'ObligationExpired', id: obligation.id, dueDay: obligation.dueDay })
    broken += 1
  }
  return broken
}

/**
 * Turn authored faction obligations into runtime records at the start of a run. The
 * definition is never mutated and a duplicate id is skipped.
 */
export function seedFactionObligations(
  ctx: Pick<KernelContext, 'state' | 'events' | 'index'>,
): number {
  let opened = 0
  for (const faction of ctx.index.factions.values()) {
    for (const entry of faction.obligations ?? []) {
      const self: ObligationParty = { kind: 'faction', id: faction.id }
      const debtor = entry.direction === 'owes' ? self : entry.counterpart
      const creditor = entry.direction === 'owes' ? entry.counterpart : self
      const dueDay =
        entry.dueInDays === undefined ? undefined : ctx.state.calendar.day + entry.dueInDays
      const record = openObligation(ctx, {
        id: entry.id,
        debtor,
        creditor,
        kind: entry.kind,
        text: entry.text,
        ...(dueDay === undefined ? {} : { dueDay }),
      })
      if (record) opened += 1
    }
  }
  return opened
}
