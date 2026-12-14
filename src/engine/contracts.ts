/**
 * Contracts: a player-facing ledger beside promises and obligations (ADR-0037).
 *
 * This module owns the record and its lifecycle. It deliberately imports neither the DSL
 * nor the content registry: the effect layer looks up the definition, selects the terms and
 * applies the authored consequences, then calls these idempotent mutations. That keeps the
 * DSL -> society edge one-way.
 */

import type { KernelContext } from './kernel'
import type { ContractState, GameState } from './state'

type ContractContext = Pick<KernelContext, 'state' | 'events'>

export interface ContractTermSnapshot {
  reward: number
  deadlineDays: number
  penalty?: number
  /** Days from acceptance after which an open contract fails (ADR-0054). */
  pointOfNoReturnDays?: number | undefined
  /** How the contract comes out of the collapse (ADR-0056). */
  postCollapseFate?: 'kept' | 'lost' | 'changed' | undefined
}

export type ContractGoalRule =
  | { goods: { item: string; quantity: number }[]; destination: string; recipient: string }
  | { character: string; destination: string }
  | { pass: string; recipient: string; destination: string }
  | { goods: { item: string; quantity: number }[]; buyer: string; destination: string }

export type ContractLifecycleRule = {
  kind: 'delivery' | 'procurement' | 'escort' | 'letter' | 'find-buyer'
  goal: ContractGoalRule
}

export function findContract(state: GameState, id: string): ContractState | undefined {
  return state.narrative.contracts.find((entry) => entry.contract === id)
}

export function contractStatus(
  state: GameState,
  id: string,
  status?: ContractState['status'],
): boolean {
  const record = findContract(state, id)
  if (!record) return false
  return status === undefined || record.status === status
}

/** Accept one contract with the caller's already-selected terms. Idempotent. */
export function acceptContract(
  ctx: ContractContext,
  id: string,
  terms: ContractTermSnapshot,
): ContractState | null {
  if (findContract(ctx.state, id)) return null
  const record: ContractState = {
    contract: id,
    status: 'open',
    acceptedDay: ctx.state.calendar.day,
    dueDay: ctx.state.calendar.day + terms.deadlineDays,
    reward: terms.reward,
    ...(terms.penalty === undefined ? {} : { penalty: terms.penalty }),
    ...(terms.pointOfNoReturnDays === undefined
      ? {}
      : { pointOfNoReturnDay: ctx.state.calendar.day + terms.pointOfNoReturnDays }),
    ...(terms.postCollapseFate === undefined ? {} : { fate: terms.postCollapseFate }),
  }
  ctx.state.narrative.contracts.push(record)
  ctx.events.push({
    type: 'ContractAccepted',
    contract: id,
    dueDay: record.dueDay,
    reward: record.reward,
  })
  return record
}

function cargoEntry(state: GameState, item: string) {
  return state.player.inventory.find((entry) => entry.item === item)
}

function ordinaryQuantity(state: GameState, item: string): number {
  const entry = cargoEntry(state, item)
  return entry && !entry.protected ? entry.quantity : 0
}

function goalMet(ctx: ContractContext, def: ContractLifecycleRule): boolean {
  if (ctx.state.player.location !== def.goal.destination) return false
  const goal = def.goal
  if ('goods' in goal) {
    return goal.goods.every((good) => ordinaryQuantity(ctx.state, good.item) >= good.quantity)
  }
  if (def.kind === 'letter') {
    if (!('pass' in goal)) return false
    return ctx.state.narrative.passes.some(
      (pass) => pass.id === goal.pass && pass.revokedDay === undefined,
    )
  }
  if (def.kind === 'escort') {
    if (!('character' in goal)) return false
    const character = ctx.state.narrative.characterStates[goal.character]
    return character?.status === 'alive'
  }
  return false
}

/** Remove ordinary cargo, keeping the remaining stack's cost basis proportional. */
function consumeGoods(
  state: GameState,
  goods: readonly { item: string; quantity: number }[],
): void {
  for (const good of goods) {
    const entry = cargoEntry(state, good.item)
    if (!entry) continue
    const before = entry.quantity
    const removed = Math.min(before, good.quantity)
    entry.quantity = before - removed
    if (entry.costBasis !== null && entry.costBasis !== undefined && before > 0) {
      entry.costBasis = Math.round((entry.costBasis * entry.quantity) / before)
    }
  }
  state.player.inventory = state.player.inventory.filter((entry) => entry.quantity > 0)
}

/** Pay or charge silver, clamped at zero, and report the movement. */
function settleMoney(ctx: ContractContext, delta: number): void {
  const before = ctx.state.player.money
  const after = Math.max(0, before + delta)
  ctx.state.player.money = after
  ctx.events.push({ type: 'MoneyChanged', delta: after - before, money: after })
  if (after - before !== delta) {
    ctx.events.push({
      type: 'EffectClamped',
      effect: 'contract.penalty',
      requested: delta,
      applied: after - before,
      reason: 'money cannot fall below zero',
    })
  }
}

function fail(
  ctx: ContractContext,
  record: ContractState,
  reason: 'deadline' | 'abandoned' | 'point-of-no-return' | 'collapse',
): void {
  record.status = reason === 'abandoned' ? 'abandoned' : 'failed'
  record.closedDay = ctx.state.calendar.day
  if (record.penalty !== undefined && record.penalty > 0) settleMoney(ctx, -record.penalty)
  ctx.events.push({ type: 'ContractFailed', contract: record.contract, reason })
}

/**
 * Fail an open contract at its authored point of no return (ADR-0054). A contract
 * without a point does not fail: the deadline still prices it, and only the authored
 * point closes the story.
 */
export function failContractAtPoint(ctx: ContractContext, id: string): boolean {
  const record = findContract(ctx.state, id)
  if (!record || record.status !== 'open') return false
  if (record.pointOfNoReturnDay === undefined) return false
  fail(ctx, record, 'point-of-no-return')
  ctx.events.push({
    type: 'ContractFailedAtPoint',
    contract: record.contract,
    pointOfNoReturnDay: record.pointOfNoReturnDay,
  })
  return true
}

/** Hand in one open contract whose goal is met. Pays once and consumes what it takes. */
export function completeContract(
  ctx: ContractContext,
  id: string,
  def: ContractLifecycleRule,
): boolean {
  const record = findContract(ctx.state, id)
  if (!record || record.status !== 'open' || !goalMet(ctx, def)) return false

  const goal = def.goal
  if ('goods' in goal) consumeGoods(ctx.state, goal.goods)
  if (def.kind === 'letter') {
    if (!('pass' in goal)) return false
    const letter = ctx.state.narrative.passes.find((pass) => pass.id === goal.pass)
    if (letter) letter.revokedDay = ctx.state.calendar.day
  }
  if (def.kind === 'escort') {
    if (!('character' in goal)) return false
    const character = ctx.state.narrative.characterStates[goal.character]
    if (character) character.location = goal.destination
  }

  record.status = 'completed'
  record.closedDay = ctx.state.calendar.day
  if (record.reward > 0) settleMoney(ctx, record.reward)
  ctx.events.push({ type: 'ContractCompleted', contract: id, reward: record.reward })
  return true
}

/**
 * Clear a closed record so a repeatable definition can be signed again (ADR-0103).
 * An open record is never cleared: one job cannot be run twice at once. Returns true
 * when a record was removed.
 */
export function reopenContract(ctx: ContractContext, id: string): boolean {
  const record = findContract(ctx.state, id)
  if (!record || record.status === 'open') return false
  ctx.state.narrative.contracts = ctx.state.narrative.contracts.filter((entry) => entry !== record)
  return true
}

/** Give up an open contract. The effect layer applies its authored failure consequences. */
export function abandonContract(ctx: ContractContext, id: string): boolean {
  const record = findContract(ctx.state, id)
  if (!record || record.status !== 'open') return false
  fail(ctx, record, 'abandoned')
  return true
}

/** Fail every open contract whose due day is behind us. Returns the ids that changed. */
export function expireContracts(ctx: ContractContext): string[] {
  const today = ctx.state.calendar.day
  const failed: string[] = []
  for (const record of ctx.state.narrative.contracts) {
    if (record.status !== 'open') continue
    // A point of no return closes the story before the deadline prices it (ADR-0054).
    if (record.pointOfNoReturnDay !== undefined && today > record.pointOfNoReturnDay) {
      fail(ctx, record, 'point-of-no-return')
      ctx.events.push({
        type: 'ContractFailedAtPoint',
        contract: record.contract,
        pointOfNoReturnDay: record.pointOfNoReturnDay,
      })
      failed.push(record.contract)
      continue
    }
    if (today <= record.dueDay) continue
    fail(ctx, record, 'deadline')
    failed.push(record.contract)
  }
  return failed
}
