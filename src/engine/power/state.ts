/**
 * The epilogue power is spent once (ADR-0059, ADR-0064).
 *
 * Order of refusals, so the player is told the truest reason first:
 * 1. no such power;
 * 2. only in the epilogue (after the Act V emergence, never before);
 * 3. once per run, irreversible;
 * 4. the cost must be payable in full, never silently clamped.
 *
 * It never changes Body, Wits, Presence, health, a weapon or conflict odds, and it
 * never confirms or denies the divine mystery. The gate `pnpm power:budget` proves it.
 */

import type { DomainEvent } from '../kernel'
import type { DslContent, Effect } from '../dsl'
import { advanceDaysLearning } from '../culture'
import { DIMENSION_MIN, type GameState } from '../state'
import { EPILOGUE_FLAG, POWER_ACT } from './record'

export interface PowerContext {
  state: GameState
  events: DomainEvent[]
  content: DslContent
}

export interface PowerPlan {
  id: string
  act: typeof POWER_ACT
  day: number
  silver: number
  days: number
  relationship?: { character: string; dimension: string; before: number; after: number }
}

function skip(ctx: PowerContext, reason: string): null {
  ctx.events.push({ type: 'EffectSkipped', effect: 'power', reason })
  return null
}

/**
 * Spend the authored power. `apply` runs the power's own authored effects through the
 * ordinary pipeline; it is passed in so this module never imports the effect registry.
 */
export function takePower(
  ctx: PowerContext,
  id: string,
  apply: (effects: readonly Effect[]) => void,
): PowerPlan | null {
  const entry = ctx.content.power(id)
  if (!entry) return skip(ctx, `no epilogue power is authored as ${id}`)
  if (entry.act !== POWER_ACT) return skip(ctx, `${id} is not an epilogue power`)
  if (ctx.state.player.flags[EPILOGUE_FLAG] !== true) {
    return skip(ctx, 'the power is only offered in the epilogue')
  }
  if (ctx.state.narrative.power !== null) {
    return skip(ctx, 'the power is spent once and cannot be taken again')
  }

  const silver = entry.costs.silver ?? 0
  const days = entry.costs.days ?? 0
  const relationship = entry.costs.relationship
  if (ctx.state.player.money < silver) return skip(ctx, 'the silver cost cannot be paid')
  if (relationship) {
    const held = ctx.state.narrative.relationships[relationship.character]
    if (!held) return skip(ctx, 'the relationship cost cannot be paid')
    const before = held[relationship.dimension]
    // Refused rather than clamped: a cost that cannot be paid in full is not paid at all.
    if (before + relationship.delta < DIMENSION_MIN) {
      return skip(ctx, 'the relationship cost cannot be paid')
    }
  }

  const day = ctx.state.calendar.day
  ctx.state.player.money -= silver
  if (silver > 0) {
    ctx.events.push({ type: 'MoneyChanged', delta: -silver, money: ctx.state.player.money })
  }
  if (days > 0) {
    advanceDaysLearning(ctx, days)
    ctx.events.push({ type: 'TimeAdvanced', days, day: ctx.state.calendar.day })
  }
  const plan: PowerPlan = { id, act: POWER_ACT, day, silver, days }
  if (relationship) {
    const held = ctx.state.narrative.relationships[relationship.character]
    if (held) {
      const before = held[relationship.dimension]
      const after = before + relationship.delta
      held[relationship.dimension] = after
      ctx.events.push({
        type: 'RelationshipChanged',
        character: relationship.character,
        dimension: relationship.dimension,
        delta: after - before,
        value: after,
      })
      plan.relationship = {
        character: relationship.character,
        dimension: relationship.dimension,
        before,
        after,
      }
    }
  }

  // Recorded before the authored effects run, so a nested power effect is refused.
  ctx.state.narrative.power = { id, act: POWER_ACT, day }
  ctx.events.push({ type: 'PowerTaken', id, day })
  apply((entry.effects ?? []) as readonly Effect[])
  return plan
}
