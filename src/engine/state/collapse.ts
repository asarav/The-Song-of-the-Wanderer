/**
 * The collapse is a reset (ADR-0056).
 *
 * One authored moment breaks the network. Stats carry; what the traveller built does
 * not. Every pre-collapse thread declares its fate: `kept`, `lost` or `changed`.
 *
 * The engine enforces the declaration and never invents one. A thread with no
 * declared fate is left as it is and reported as skipped, so a content gap is visible
 * instead of silently reset.
 */

import type { DomainEvent } from '../kernel'
import type { CollapseEntity } from '../collapse/schema'
import type { GameState, PostCollapseFate } from './schema'

interface CollapseContext {
  state: GameState
  events: DomainEvent[]
}

export interface CollapsePlan {
  day: number
  region: string
  lost: string[]
  changed: string[]
  undeclared: string[]
  closed: string[]
  opened: string[]
  scattered: string[]
  reformed: string[]
}

function fateOf(fate: PostCollapseFate | undefined): PostCollapseFate | 'undeclared' {
  return fate ?? 'undeclared'
}

/**
 * Apply the collapse once. A second trigger changes nothing and is reported, because
 * the reset happens one time and its losses are not repeated.
 *
 * Content decides *when* it happens (`{ collapse: { region } }`) and which routes
 * close; this function only applies the fates of the threads that are still open.
 */
export function collapseCame(
  ctx: CollapseContext,
  region: string,
  entry?: CollapseEntity,
): CollapsePlan | null {
  if (ctx.state.narrative.collapse) {
    ctx.events.push({
      type: 'EffectSkipped',
      effect: 'collapse',
      reason: 'the collapse already came',
    })
    return null
  }

  const day = ctx.state.calendar.day
  ctx.state.narrative.collapse = {
    day,
    region,
    closed: [],
    opened: [],
    scattered: [],
    reformed: [],
    lostSilver: 0,
    lostGoods: [],
  }
  const plan: CollapsePlan = {
    day,
    region,
    lost: [],
    changed: [],
    undeclared: [],
    closed: [],
    opened: [],
    scattered: [],
    reformed: [],
  }

  for (const promise of ctx.state.narrative.promises) {
    if (promise.status !== 'open') continue
    const fate = fateOf(promise.fate)
    if (fate === 'undeclared') {
      plan.undeclared.push(promise.id)
      continue
    }
    if (fate === 'kept') continue
    if (fate === 'changed') {
      // Changed: it returns under new conditions. The flag is content's to read; the
      // thread itself stays open so the new conditions can offer it again.
      ctx.state.player.flags[`collapse.changed:${promise.id}`] = true
      plan.changed.push(promise.id)
      continue
    }
    promise.status = 'broken'
    promise.closedDay = day
    plan.lost.push(promise.id)
  }

  for (const contract of ctx.state.narrative.contracts) {
    if (contract.status !== 'open') continue
    const fate = fateOf(contract.fate)
    if (fate === 'undeclared') {
      plan.undeclared.push(contract.contract)
      continue
    }
    if (fate === 'kept') continue
    if (fate === 'changed') {
      ctx.state.player.flags[`collapse.changed:${contract.contract}`] = true
      plan.changed.push(contract.contract)
      continue
    }
    contract.status = 'failed'
    contract.closedDay = day
    plan.lost.push(contract.contract)
  }

  // The authored reset: roads, losses, scattered relationships, reformed factions.
  const state = ctx.state
  if (entry) {
    const record = state.narrative.collapse
    if (record) {
      for (const route of entry.closes) {
        record.closed.push(route)
        plan.closed.push(route)
      }
      for (const route of entry.opens) {
        record.opened.push(route)
        plan.opened.push(route)
      }
      const silver = entry.loses.silver ?? 0
      if (silver > 0) {
        state.player.money = Math.max(0, state.player.money - silver)
        record.lostSilver = silver
      }
      for (const loss of entry.loses.goods ?? []) {
        const held = state.player.inventory.find((cargo) => cargo.item === loss.item)
        if (held) {
          held.quantity -= loss.quantity
          if (held.quantity <= 0) {
            state.player.inventory = state.player.inventory.filter((cargo) => cargo.quantity > 0)
          }
        }
        record.lostGoods.push(loss)
      }
      for (const character of entry.scatters) {
        const relationship = state.narrative.relationships[character]
        if (relationship) {
          relationship.trust = 0
          relationship.affection = 0
          relationship.obligation = 0
          relationship.fear = 0
          relationship.respect = 0
        }
        record.scattered.push(character)
        plan.scattered.push(character)
      }
      for (const faction of entry.reforms) {
        state.player.reputation[faction] = 'unknown'
        record.reformed.push(faction)
        plan.reformed.push(faction)
      }
      for (const thread of entry.threads) {
        const contract = state.narrative.contracts.find(
          (record) => record.contract === thread.thread,
        )
        if (!contract) continue
        if (contract.status !== 'open') continue
        if (thread.fate === 'kept') continue
        if (thread.fate === 'changed') {
          state.player.flags[`collapse.changed:${thread.thread}`] = true
          if (!plan.changed.includes(thread.thread)) plan.changed.push(thread.thread)
          continue
        }
        contract.status = 'failed'
        contract.closedDay = day
        if (!plan.lost.includes(thread.thread)) plan.lost.push(thread.thread)
      }
    }
  }

  ctx.events.push({
    type: 'CollapseCame',
    day,
    region,
    lost: plan.lost,
    changed: plan.changed,
  })
  return plan
}
