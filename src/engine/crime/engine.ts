/**
 * The pure crime engine (ADR-0065).
 *
 * The act always moves the one honor axis; a witness is an authored condition, not a
 * die. A witnessed crime also lowers the faction's standing one band, leaves the
 * existing witness record, opens that faction's authored guard conflict, raises a
 * rival's standing one band and opens its favour. An unwitnessed crime leaves no
 * standing consequence. Nothing here bypasses the stakes ladder, and no gate becomes
 * a wall: honor escapes are untouched.
 */

import { openConflict } from '../conflict'
import { evaluateCondition } from '../dsl'
import type { Condition, DslContent } from '../dsl'
import type { DomainEvent } from '../kernel'
import type { RngCursor } from '../rng'
import type { Witness } from '../honor'
import {
  REPUTATION_BANDS,
  honorAfterDeed,
  runOver,
  type GameState,
  type ReputationBand,
} from '../state'
import { CRIME_DEEDS } from './schema'

export interface CrimeContext {
  state: GameState
  events: DomainEvent[]
  content: DslContent
  rng: RngCursor
}

export interface CrimeOutcome {
  crime: string
  witnessed: boolean
  honor: number
  /** The faction band after a witnessed crime, or null when nothing changed. */
  standing: ReputationBand | null
  witness: Witness | null
  /** The rival whose favour the answer opened, or null. */
  rival: string | null
  /** The authored conflict the guards opened, or null. */
  encounter: string | null
}

export type CrimeResult = { outcome: CrimeOutcome } | { reason: string }

function refuse(reason: string): CrimeResult {
  return { reason }
}

/** One band down, never below `unknown`. Faction standing is the same record. */
function lowerBand(band: ReputationBand): ReputationBand {
  const index = REPUTATION_BANDS.indexOf(band)
  return REPUTATION_BANDS[Math.max(0, index - 1)] ?? band
}

/** One band up toward `honoured`; a rival's favour never jumps to `suspect`. */
function raiseBand(band: ReputationBand): ReputationBand {
  const index = REPUTATION_BANDS.indexOf(band)
  const top = REPUTATION_BANDS.indexOf('honoured')
  return REPUTATION_BANDS[Math.min(top, index + 1)] ?? band
}

function holds(ctx: CrimeContext, condition: Condition): boolean {
  return evaluateCondition(condition, ctx)
}

/**
 * Commit one authored crime. The caller owns the clone and the event sequence; this
 * returns a reason instead of throwing, so a scene can show it.
 */
export function commitCrime(ctx: CrimeContext, id: string): CrimeResult {
  const state = ctx.state
  if (runOver(state)) return refuse('The run is over.')

  const entry = ctx.content.crime(id)
  if (!entry) return refuse('That is not a crime anyone here has heard of.')
  if (entry.when && !holds(ctx, entry.when as Condition)) {
    return refuse(entry.text)
  }

  const wild = state.narrative.wild
  const wildKind = wild ? ctx.content.wild(wild.place)?.kind : undefined
  const inDestination = entry.destinations?.includes(state.player.location) ?? false
  const inWild = wildKind !== undefined && (entry.wilds?.includes(wildKind) ?? false)
  if (!inDestination && !inWild) return refuse('This is not the place for it.')

  const day = state.calendar.day
  /*
   * One attempt a day. A theft that paid on every press was the crime pillar's hole: the
   * stall was a slot machine. The first press is the act; the second is the same act again
   * with the square already watching (M9r-T03). The day is kept in the flag record, so the
   * rule costs no save field and replays exactly.
   */
  if (state.player.flags[`crime.day:${entry.id}`] === day) {
    return refuse(entry.repeat ?? 'Not twice in one day, with the square watching.')
  }
  state.player.flags[`crime.day:${entry.id}`] = day

  const witnessed = holds(ctx, entry.witnessed as Condition)
  state.player.honor = honorAfterDeed(state.player.honor, CRIME_DEEDS[entry.kind])

  const outcome: CrimeOutcome = {
    crime: entry.id,
    witnessed,
    honor: state.player.honor,
    standing: null,
    witness: null,
    rival: null,
    encounter: null,
  }

  if (witnessed) {
    const before = state.player.reputation[entry.faction]
    if (before) {
      const next = lowerBand(before)
      state.player.reputation[entry.faction] = next
      outcome.standing = next
    }
    const witness: Witness = { deed: entry.id, faction: entry.faction, day }
    state.narrative.witness = witness
    outcome.witness = witness

    const rival = entry.response.rival
    if (rival && rival !== entry.faction) {
      const band = state.player.reputation[rival] ?? 'unknown'
      state.player.reputation[rival] = raiseBand(band)
      state.player.flags[`crime.rival-favour:${rival}`] = true
      outcome.rival = rival
    }

    const def = ctx.content.conflict(entry.response.encounter)
    if (def) {
      const opened = openConflict(
        { state, rng: ctx.rng },
        def,
        (condition) => holds(ctx, condition as Condition),
        entry.response.variant,
      )
      state.narrative.conflict = opened.state
      ctx.events.push({
        type: 'ConflictOpened',
        encounter: def.id,
        variant: opened.variant,
      })
      outcome.encounter = def.id
    }
  }

  const payoff = entry.payoff
  if (payoff?.silver !== undefined) {
    state.player.money += payoff.silver
    ctx.events.push({
      type: 'MoneyChanged',
      delta: payoff.silver,
      money: state.player.money,
    })
  }
  for (const entryGood of payoff?.goods ?? []) {
    const held = state.player.inventory.find((cargo) => cargo.item === entryGood.item)
    if (held) held.quantity += entryGood.quantity
    else state.player.inventory.push({ ...entryGood })
    ctx.events.push({
      type: 'ItemChanged',
      item: entryGood.item,
      delta: entryGood.quantity,
      quantity: held?.quantity ?? entryGood.quantity,
    })
  }

  ctx.events.push({
    type: 'CrimeCommitted',
    crime: entry.id,
    witnessed,
    ...(witnessed ? { faction: entry.faction } : {}),
  })
  return { outcome }
}
