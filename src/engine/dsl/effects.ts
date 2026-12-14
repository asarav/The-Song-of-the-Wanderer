/**
 * Effect atoms.
 *
 * Every effect clamps rather than throwing: a save must never fail because a contract
 * paid more than the player had. Each clamp emits `EffectClamped` so the interface and
 * tests can see what happened. Effects are applied in array order (ADR-0002).
 */

import { z } from 'zod'

import type { DomainEvent } from '../kernel'
import { addLanguageXp } from '../culture'
import { openObligation, settleObligation } from '../society/obligations'
import { abandonContract, acceptContract, completeContract, reopenContract } from '../contracts'
import { collapseCame } from '../state'
import { takePower } from '../power'
import { openConflict } from '../conflict'
import { commitCrime } from '../crime'
import { enterWildPlace } from '../wild'
import { grantPass, revokePass } from '../society/passes'
import { applyHonorDeed, honorDeedRecorded, recordHonorDeed, resolveHonorGate } from '../honor'
import { createInitialState, markArcPresented, spendHealth } from '../state'
import {
  cloneState,
  CHARACTER_STATUSES,
  KNACKS,
  DEED_KINDS,
  DIMENSION_MAX,
  DIMENSION_MIN,
  AFFLICTION_MAX,
  FACTION_DIMENSIONS,
  KNOWLEDGE_SOURCES,
  BELIEFS,
  RELATIONSHIP_DIMENSIONS,
  REPUTATION_BANDS,
  SUPPLY_MAX,
  clampHonor,
  honorBand,
  regardBand,
  type CharacterRuntimeState,
  type FactionState,
  type GameState,
  type ObjectRecord,
  type Relationship,
  type ReputationBand,
} from '../state'
import { advanceDaysLearning } from '../culture'
import { MAX_EFFECTS } from './limits'
import { evaluateCondition } from './conditions'
import type { Effect, EffectAtom, EffectContext, DslContent, ContractRule } from './types'

/**
 * The first authored term whose condition holds; the registry guarantees a default. The scene
 * reads an offer's forfeit through this same function, so an offer and its acceptance price
 * the same term (C38).
 */
export function contractTerms(
  def: ContractRule,
  ctx: EffectContext,
): { reward: number; deadlineDays: number; penalty?: number } | null {
  for (const term of def.terms) {
    if (term.when && !evaluateCondition(term.when, ctx)) continue
    return {
      reward: term.reward,
      deadlineDays: term.deadlineDays,
      ...(term.penalty === undefined ? {} : { penalty: term.penalty }),
    }
  }
  return null
}
import type { RngCursor } from '../rng'

const relationshipDimensionSchema = z.enum(RELATIONSHIP_DIMENSIONS)
const factionDimensionSchema = z.enum(FACTION_DIMENSIONS)

function clampDimension(value: number): number {
  return Math.min(DIMENSION_MAX, Math.max(DIMENSION_MIN, value))
}

export function zeroRelationship(): Relationship {
  return { trust: 0, affection: 0, obligation: 0, fear: 0, respect: 0 }
}

export function zeroFaction(): FactionState {
  return { trust: 0, favour: 0, obligation: 0, standing: 0, suspicion: 0 }
}

function ensureRelationship(ctx: EffectContext, characterId: string): Relationship {
  const existing = ctx.state.narrative.relationships[characterId]
  if (existing) return existing
  const created = zeroRelationship()
  ctx.state.narrative.relationships[characterId] = created
  return created
}

function ensureFaction(ctx: EffectContext, factionId: string): FactionState {
  const existing = ctx.state.narrative.factions[factionId]
  if (existing) return existing
  const created = zeroFaction()
  ctx.state.narrative.factions[factionId] = created
  return created
}

function ensureCharacter(ctx: EffectContext, characterId: string): CharacterRuntimeState {
  const existing = ctx.state.narrative.characterStates[characterId]
  if (existing) return existing

  const created: CharacterRuntimeState = {
    status: 'alive',
    location: ctx.content.characterHome(characterId) ?? 'unknown',
    age: 'unknown',
    relationships: {},
    flags: {},
  }
  ctx.state.narrative.characterStates[characterId] = created
  return created
}

/**
 * The cargo a scene means when it says "the load": fragile goods first, then the largest
 * unprotected stack, ties broken by item id so the same state always loses the same thing.
 * Fragility is the one inventory property the engine reads (spec §9.4): a pot breaks before
 * a bale goes over the side, and the arrival report says which cargo went.
 */
export function pickCargoItem(
  inventory: readonly { item: string; quantity: number; protected?: boolean | undefined }[],
  isFragile: (item: string) => boolean = () => false,
): string | undefined {
  const candidates = inventory.filter((entry) => entry.quantity > 0 && !entry.protected)
  const fragile = candidates.filter((entry) => isFragile(entry.item))
  const pool = fragile.length > 0 ? fragile : candidates
  let best: { item: string; quantity: number } | undefined
  for (const entry of pool) {
    if (
      !best ||
      entry.quantity > best.quantity ||
      (entry.quantity === best.quantity && entry.item.localeCompare(best.item) < 0)
    ) {
      best = { item: entry.item, quantity: entry.quantity }
    }
  }
  return best?.item
}

/** Removes cargo the player actually holds, clamping and reporting shortfalls. */
function removeCargo(ctx: EffectContext, item: string, quantity: number, effect: string): void {
  const current = inventoryQuantity(ctx.state, item)
  const entry = ctx.state.player.inventory.find((cargo) => cargo.item === item)
  const wanted = Math.min(current, Math.abs(quantity))
  const removable = entry?.protected ? 0 : wanted
  if (removable < Math.abs(quantity)) {
    ctx.events.push(
      clampEvent(
        effect,
        -quantity,
        -removable,
        entry?.protected ? 'protected cargo cannot be lost' : 'not enough cargo to remove',
      ),
    )
  }
  if (removable > 0 && entry) {
    // Cost follows the units that leave the hold. A null basis is unknown, so it stays
    // unknown; omitting it means known zero (gift or starting cargo).
    if (entry.costBasis !== null && entry.costBasis !== undefined) {
      const removedBasis = Math.round((entry.costBasis * removable) / current)
      entry.costBasis = entry.costBasis - removedBasis
    }
    entry.quantity -= removable
    if (entry.quantity <= 0) {
      ctx.state.player.inventory = ctx.state.player.inventory.filter((cargo) => cargo.item !== item)
    }
    if (item === GRAIN_ITEM) refreshHunger(ctx)
    ctx.events.push({
      type: 'ItemChanged',
      item,
      delta: -removable,
      quantity: current - removable,
    })
  }
}

function inventoryQuantity(state: GameState, item: string): number {
  const entry = state.player.inventory.find((cargo) => cargo.item === item)
  return entry?.quantity ?? 0
}

/** The one cargo good that keeps hunger away when prepared Food reaches zero. */
const GRAIN_ITEM = 'good.grain'

/** Hunger means no Food and no grain reserve, not merely an empty prepared-food skin. */
function refreshHunger(ctx: EffectContext): void {
  if (ctx.state.player.food > 0) return
  if (inventoryQuantity(ctx.state, GRAIN_ITEM) > 0) return
  if (ctx.state.player.afflictions.some((entry) => entry.id === 'aff.hunger')) return
  const add = EFFECT_ATOMS.affliction
  if (add) add.apply({ id: 'aff.hunger', source: 'no food or grain left' }, ctx)
}

function usedCapacity(state: GameState, content: DslContent): number {
  return state.player.inventory.reduce(
    (total, entry) => total + entry.quantity * content.itemWeight(entry.item),
    0,
  )
}

function clampEvent(
  effect: string,
  requested: number,
  applied: number,
  reason: string,
): DomainEvent {
  return { type: 'EffectClamped', effect, requested, applied, reason }
}

/** Closed vocabulary of remedies. A new tag needs an engine path that supplies it. */
export const TREATMENT_TAGS = [
  'town',
  'rest',
  'water',
  'food',
  'healer',
  'antidote',
  'shrine',
] as const

export const EFFECT_ATOMS: Record<string, EffectAtom> = {
  money: {
    schema: z.int(),
    apply: (payload, ctx) => {
      const delta = payload as number
      const before = ctx.state.player.money
      const after = before + delta
      if (after < 0) {
        ctx.state.player.money = 0
        ctx.events.push(clampEvent('money', delta, -before, 'money cannot fall below zero'))
      } else {
        ctx.state.player.money = after
      }
      ctx.events.push({ type: 'MoneyChanged', delta, money: ctx.state.player.money })
    },
  },

  /** The one light-survival track. Clamped, reported, and never below zero. */
  health: {
    schema: z.int(),
    apply: (payload, ctx) => {
      const delta = payload as number
      const before = ctx.state.player.health
      // The one spend walks the same rule a conflict's damage does: the last of the strength
      // on a leg marks the road spent, and the journey hands the traveller back (ADR-0092).
      const after = spendHealth(ctx.state, delta)
      ctx.events.push({ type: 'HealthChanged', delta: after - before, health: after })
      if (after - before !== delta) {
        ctx.events.push(
          clampEvent('health', delta, after - before, 'health cannot leave its range'),
        )
      }
    },
  },

  /**
   * Moves honor, one axis, clamped at both ends (ADR-0055). The event carries the band
   * so the interface can say how people will meet the traveller next.
   */
  conflict: {
    schema: z.object({ encounter: z.string().min(1) }).strict(),
    apply: (payload, ctx) => {
      const { encounter } = payload as { encounter: string }
      if (ctx.state.narrative.conflict) {
        ctx.events.push({
          type: 'EffectSkipped',
          effect: 'conflict',
          reason: 'a scene is already open',
        })
        return
      }
      const def = ctx.content.conflict(encounter)
      if (!def) {
        ctx.events.push({
          type: 'EffectSkipped',
          effect: 'conflict',
          reason: `no conflict ${encounter}`,
        })
        return
      }
      const opened = openConflict(ctx, def, (condition) =>
        evaluateCondition(condition as never, ctx),
      )
      ctx.state.narrative.conflict = opened.state
      ctx.events.push({ type: 'ConflictOpened', encounter: def.id, variant: opened.variant })
    },
  },

  /**
   * Enters an authored wild place (ADR-0061). It opens the scene and never a
   * conflict; without one open it is skipped, never invented.
   */
  wild: {
    schema: z.object({ place: z.string().min(1) }).strict(),
    apply: (payload, ctx) => {
      const { place } = payload as { place: string }
      if (ctx.state.narrative.wild) {
        ctx.events.push({
          type: 'EffectSkipped',
          effect: 'wild',
          reason: 'a wild place is already open',
        })
        return
      }
      const def = ctx.content.wild(place)
      if (!def) {
        ctx.events.push({ type: 'EffectSkipped', effect: 'wild', reason: `no wild place ${place}` })
        return
      }
      const variant = enterWildPlace(ctx.state, ctx.rng, def, (condition) =>
        evaluateCondition(condition as never, ctx),
      )
      ctx.events.push({ type: 'WildEntered', place: def.id, variant })
    },
  },

  honor: {
    schema: z.int(),
    apply: (payload, ctx) => {
      const delta = payload as number
      const before = ctx.state.player.honor
      const after = clampHonor(before + delta)
      ctx.state.player.honor = after
      ctx.events.push({
        type: 'HonorChanged',
        delta: after - before,
        honor: after,
        band: honorBand(after),
      })
      if (after - before !== delta) {
        ctx.events.push(clampEvent('honor', delta, after - before, 'honor cannot leave its range'))
      }
    },
  },

  /** An authored deed calls the one honor engine; it never invents a second scoreboard. */
  honorDeed: {
    schema: z
      .object({
        entry: z.string().min(1),
        caught: z.boolean().optional(),
        /** Who or what the deed was done for, as a content id; the place by default. */
        subject: z.string().min(1).optional(),
      })
      .strict(),
    apply: (payload, ctx) => {
      const {
        entry,
        caught,
        subject: forSubject,
      } = payload as { entry: string; caught?: boolean; subject?: string }
      const def = ctx.content.honor(entry)
      if (!def || def.kind !== 'deed') {
        ctx.events.push({ type: 'EffectSkipped', effect: 'honorDeed', reason: `no deed ${entry}` })
        return
      }
      // A deed is something the traveller did once. The same answer taken again is
      // reported, not paid again, so a returning conversation cannot farm honor.
      if (honorDeedRecorded(ctx.state, def.id)) {
        ctx.events.push({
          type: 'EffectSkipped',
          effect: 'honorDeed',
          reason: 'that deed has already been done',
        })
        return
      }
      const applied = applyHonorDeed(ctx.state, def, caught ?? false)
      recordHonorDeed(ctx.state, def.id)
      // The deed is also a record a player can read (C34). Honor alone is a band of words; the
      // Record's Deeds list is where a good turn is named, with the place and the day.
      const deedId = `deed.${def.id}`
      if (!ctx.state.player.deeds.some((record) => record.id === deedId)) {
        const subject = forSubject ?? def.faction ?? ctx.state.player.location
        ctx.state.player.deeds.push({
          id: deedId,
          kind: def.deed,
          day: ctx.state.calendar.day,
          place: ctx.state.player.location,
          subject,
          witnesses: applied.witness ? [applied.witness.faction] : [],
          knowledge: [],
          consequence: def.title,
        })
        ctx.events.push({ type: 'DeedRecorded', deed: deedId, kind: def.deed, subject })
      }
      ctx.events.push({ type: 'HonorDeed', entry: def.id, honor: applied.honor })
      if (applied.witness) {
        ctx.events.push({
          type: 'HonorWitnessed',
          entry: def.id,
          faction: applied.witness.faction,
        })
      }
    },
  },

  /** The authored gate uses the same pass-or-escape rules as the kernel command. */
  honorGate: {
    schema: z.object({ gate: z.string().min(1), escape: z.string().optional() }).strict(),
    apply: (payload, ctx) => {
      const { gate, escape } = payload as { gate: string; escape?: string }
      const def = ctx.content.honor(gate)
      if (!def || def.kind !== 'gate') {
        ctx.events.push({ type: 'EffectSkipped', effect: 'honorGate', reason: `no gate ${gate}` })
        return
      }
      const outcome = resolveHonorGate(ctx.state, def, escape)
      if (!outcome.opened) {
        ctx.events.push({ type: 'EffectSkipped', effect: 'honorGate', reason: outcome.reason })
        return
      }
      // A debt is days, and days are the same clock an authored `advanceTime` moves.
      if (outcome.days > 0) {
        advanceDaysLearning(ctx, outcome.days)
        ctx.events.push({
          type: 'TimeAdvanced',
          days: outcome.days,
          day: ctx.state.calendar.day,
        })
      }
      ctx.events.push({ type: 'HonorGatePassed', gate: def.id, via: outcome.via })
    },
  },

  /**
   * The authored collapse (ADR-0056). It happens once; a second trigger is reported
   * and changes nothing, because the reset does not repeat.
   */
  collapse: {
    schema: z.object({ region: z.string().min(1) }).strict(),
    apply: (payload, ctx) => {
      const { region } = payload as { region: string }
      collapseCame(ctx, region, ctx.content.collapse(region))
    },
  },

  /**
   * Changes one value of the open scene (ADR-0057): distance, the enemy's morale or its
   * condition. An authored encounter only; with no scene open it is skipped, not invented.
   */
  power: {
    schema: z.object({ id: z.string().min(1) }).strict(),
    apply: (payload, ctx) => {
      takePower(ctx, (payload as { id: string }).id, (effects) => applyEffects(effects, ctx))
    },
  },

  var: {
    schema: z
      .object({ name: z.string().min(1), set: z.int().optional(), delta: z.int().optional() })
      .strict(),
    apply: (payload, ctx) => {
      const { name, set, delta } = payload as { name: string; set?: number; delta?: number }
      const pending = ctx.state.narrative.pending
      if (!pending) {
        ctx.events.push({ type: 'EffectSkipped', effect: 'var', reason: 'no scene is open' })
        return
      }
      const vars = (pending.vars ??= {})
      vars[name] = set ?? (vars[name] ?? 0) + (delta ?? 0)
    },
  },

  /** Days of food. Spent only at a leg boundary or in an authored scene. */
  food: {
    schema: z.int(),
    apply: (payload, ctx) => supplyChanged('food', payload as number, ctx),
  },

  /** Days of water, the same day-count currency as food. */
  water: {
    schema: z.int(),
    apply: (payload, ctx) => supplyChanged('water', payload as number, ctx),
  },

  /** A lasting condition. Adding is idempotent; removing a missing one is a no-op. */
  affliction: {
    schema: z
      .object({
        id: z.string().min(1),
        source: z.string().optional(),
      })
      .strict(),
    apply: (payload, ctx) => {
      const { id, source } = payload as {
        id: string
        source?: string
      }
      const existing = ctx.state.player.afflictions.find((entry) => entry.id === id)
      if (existing) return
      if (ctx.state.player.afflictions.length >= AFFLICTION_MAX) {
        ctx.events.push(clampEvent('affliction', 1, 0, 'too many afflictions are already active'))
        return
      }
      ctx.state.player.afflictions.push({
        id,
        sinceDay: ctx.state.calendar.day,
        ...(source === undefined ? {} : { source }),
      })
      ctx.events.push({ type: 'AfflictionChanged', id, active: true })
    },
  },

  /** A treatment tag. A town day, a rest, a healer or a shrine applies one. */
  treatment: {
    schema: z.enum(TREATMENT_TAGS),
    apply: (payload, ctx) => {
      const tag = payload as string
      const removed = ctx.state.player.afflictions
        .filter((entry) => ctx.content.afflictionTreatments(entry.id).includes(tag))
        .map((entry) => entry.id)
      if (removed.length === 0) return
      ctx.state.player.afflictions = ctx.state.player.afflictions.filter(
        (entry) => !removed.includes(entry.id),
      )
      for (const id of removed) {
        ctx.events.push({ type: 'AfflictionChanged', id, active: false })
      }
      ctx.events.push({ type: 'Treated', treatment: tag, removed })
    },
  },

  items: {
    schema: z
      .object({
        item: z.string().min(1),
        quantity: z.int(),
        /** Total silver paid for the added quantity; omitted means no cash cost. */
        cost: z.int().min(0).optional(),
      })
      .strict(),
    apply: (payload, ctx) => {
      const { item, quantity, cost } = payload as {
        item: string
        quantity: number
        cost?: number
      }
      if (quantity === 0) return
      const current = inventoryQuantity(ctx.state, item)
      const entry = ctx.state.player.inventory.find((cargo) => cargo.item === item)

      if (quantity > 0) {
        const weight = ctx.content.itemWeight(item)
        const free = Math.max(0, ctx.state.player.capacity - usedCapacity(ctx.state, ctx.content))
        const allowed = weight <= 0 ? quantity : Math.floor(free / weight)
        const applied = Math.min(quantity, allowed)
        if (applied < quantity) {
          ctx.events.push(clampEvent('items', quantity, applied, 'not enough carrying capacity'))
        }
        if (applied > 0) {
          const costPart = cost === undefined ? undefined : Math.round((cost * applied) / quantity)
          if (entry) {
            entry.quantity += applied
            if (costPart !== undefined && entry.costBasis !== null) {
              entry.costBasis = (entry.costBasis ?? 0) + costPart
            }
          } else {
            ctx.state.player.inventory.push({
              item,
              quantity: applied,
              ...(costPart === undefined ? {} : { costBasis: costPart }),
            })
          }
          ctx.events.push({
            type: 'ItemChanged',
            item,
            delta: applied,
            quantity: current + applied,
          })
        }
        return
      }

      removeCargo(ctx, item, quantity, 'items')
    },
  },

  loseCargo: {
    schema: z.object({ quantity: z.int().min(1) }).strict(),
    apply: (payload, ctx) => {
      const { quantity } = payload as { quantity: number }
      const item = pickCargoItem(ctx.state.player.inventory, (id) => ctx.content.goodFragile(id))
      if (!item) {
        ctx.events.push(clampEvent('loseCargo', -quantity, 0, 'nothing in the hold to lose'))
        return
      }
      removeCargo(ctx, item, quantity, 'loseCargo')
    },
  },

  advanceTime: {
    schema: z.object({ days: z.int().min(0) }).strict(),
    apply: (payload, ctx) => {
      const { days } = payload as { days: number }
      if (days === 0) return
      advanceDaysLearning(ctx, days)
      ctx.events.push({ type: 'TimeAdvanced', days, day: ctx.state.calendar.day })
    },
  },

  relationship: {
    schema: z
      .object({
        character: z.string().min(1),
        dimension: relationshipDimensionSchema.optional(),
        delta: z.int(),
      })
      .strict(),
    apply: (payload, ctx) => {
      const { character, dimension, delta } = payload as {
        character: string
        dimension?: (typeof RELATIONSHIP_DIMENSIONS)[number]
        delta: number
      }
      const key = dimension ?? 'trust'
      const relationship = ensureRelationship(ctx, character)
      const before = relationship[key]
      const beforeBand = regardBand(relationship)
      const after = clampDimension(before + delta)
      relationship[key] = after
      ctx.events.push({
        type: 'RelationshipChanged',
        character,
        dimension: key,
        delta: after - before,
        value: after,
      })
      const afterBand = regardBand(relationship)
      if (afterBand !== beforeBand) {
        ctx.events.push({
          type: 'RegardChanged',
          character,
          from: beforeBand,
          to: afterBand,
        })
      }
      if (after - before !== delta) {
        ctx.events.push(
          clampEvent(`relationship.${key}`, delta, after - before, 'dimension capped'),
        )
      }
    },
  },

  faction: {
    schema: z
      .object({
        faction: z.string().min(1),
        dimension: factionDimensionSchema.optional(),
        delta: z.int(),
      })
      .strict(),
    apply: (payload, ctx) => {
      const { faction, dimension, delta } = payload as {
        faction: string
        dimension?: (typeof FACTION_DIMENSIONS)[number]
        delta: number
      }
      const key = dimension ?? 'standing'
      const state = ensureFaction(ctx, faction)
      const before = state[key]
      const after = clampDimension(before + delta)
      state[key] = after
      ctx.events.push({
        type: 'FactionChanged',
        faction,
        dimension: key,
        delta: after - before,
        value: after,
      })
      if (after - before !== delta) {
        ctx.events.push(clampEvent(`faction.${key}`, delta, after - before, 'dimension capped'))
      }
    },
  },

  promise: {
    schema: z
      .object({
        id: z.string().min(1),
        character: z.string().min(1),
        kind: z.enum(['promise', 'debt']),
        owedBy: z.enum(['player', 'character']),
        text: z.string().min(1),
        dueDay: z.int().min(0).optional(),
        pointOfNoReturnDays: z.int().min(1).optional(),
        fate: z.enum(['kept', 'lost', 'changed']).optional(),
      })
      .strict(),
    apply: (payload, ctx) => {
      const { id, character, kind, owedBy, text, dueDay, pointOfNoReturnDays, fate } = payload as {
        id: string
        character: string
        kind: 'promise' | 'debt'
        owedBy: 'player' | 'character'
        text: string
        dueDay?: number
        pointOfNoReturnDays?: number
        fate?: 'kept' | 'lost' | 'changed'
      }
      if (ctx.state.narrative.promises.some((entry) => entry.id === id)) return
      ctx.state.narrative.promises.push({
        id,
        character,
        kind,
        owedBy,
        text,
        openedDay: ctx.state.calendar.day,
        ...(dueDay === undefined ? {} : { dueDay }),
        ...(pointOfNoReturnDays === undefined
          ? {}
          : { pointOfNoReturnDay: ctx.state.calendar.day + pointOfNoReturnDays }),
        ...(fate === undefined ? {} : { fate }),
        status: 'open',
      })
      ctx.events.push({
        type: 'PromiseOpened',
        id,
        character,
        kind,
        text,
        owedBy,
        ...(dueDay === undefined ? {} : { dueDay }),
      })
    },
  },

  settlePromise: {
    schema: z
      .object({ id: z.string().min(1), status: z.enum(['settled', 'broken']).optional() })
      .strict(),
    apply: (payload, ctx) => {
      const { id, status = 'settled' } = payload as {
        id: string
        status?: 'settled' | 'broken'
      }
      const promise = ctx.state.narrative.promises.find((entry) => entry.id === id)
      if (!promise || promise.status !== 'open') return
      promise.status = status
      promise.closedDay = ctx.state.calendar.day
      ctx.events.push({
        type: 'PromiseSettled',
        id,
        character: promise.character,
        status,
      })
    },
  },

  /** A right the traveller now carries. Granting the same id twice changes nothing. */
  /** Rewrite the one stance. Taking the stance already held changes nothing. */
  takeStance: {
    schema: z
      .object({
        stance: z.enum(['embraced', 'rejected', 'investigating', 'undecided']),
        reason: z.string().min(1),
      })
      .strict(),
    apply: (payload, ctx) => {
      const { stance, reason } = payload as {
        stance: 'embraced' | 'rejected' | 'investigating' | 'undecided'
        reason: string
      }
      const current = ctx.state.player.identity.selfUnderstanding
      if (current.stance === stance) return
      const from = current.stance
      ctx.state.player.identity.selfUnderstanding = {
        stance,
        sinceDay: ctx.state.calendar.day,
        reason,
      }
      ctx.events.push({ type: 'StanceTaken', from, to: stance, reason })
    },
  },

  /** Move an authored object and, optionally, let the traveller see it. */
  object: {
    schema: z
      .object({
        id: z.string().min(1),
        holder: z
          .object({
            kind: z.enum(['player', 'character', 'faction', 'place']),
            id: z.string().min(1).optional(),
          })
          .strict()
          .refine((holder) => holder.kind === 'player' || holder.id !== undefined, {
            message: 'a non-player holder needs an id',
          })
          .optional(),
        location: z.string().min(1).optional(),
        condition: z.enum(['sound', 'worn', 'damaged', 'broken']).optional(),
        learn: z.boolean().optional(),
      })
      .strict()
      .refine((payload) => !(payload.holder !== undefined && payload.location !== undefined), {
        message: 'an object is held or placed, not both',
      }),
    apply: (payload, ctx) => {
      const { id, holder, location, condition, learn } = payload as {
        id: string
        holder?: { kind: 'player' | 'character' | 'faction' | 'place'; id?: string }
        location?: string
        condition?: 'sound' | 'worn' | 'damaged' | 'broken'
        learn?: boolean
      }
      if (!ctx.content.hasObject(id)) {
        ctx.events.push({ type: 'EffectSkipped', effect: 'object', reason: 'unknown object' })
        return
      }

      const existing = ctx.state.world.objects.find((entry) => entry.id === id)
      const initial = ctx.content.objectInitial(id)
      const next: ObjectRecord = existing ?? { id }
      if (holder !== undefined) {
        next.holder = { ...holder }
        delete next.location
      } else if (location !== undefined) {
        next.location = location
        delete next.holder
      } else if (!existing && initial) {
        if (initial.holder) next.holder = { ...initial.holder }
        if (initial.location) next.location = initial.location
      }
      if (condition !== undefined) next.condition = condition
      if (!existing) ctx.state.world.objects.push(next)

      const holderLabel = next.holder
        ? next.holder.kind === 'player'
          ? 'player'
          : `${next.holder.kind}:${next.holder.id ?? ''}`
        : `place:${next.location ?? 'unknown'}`
      ctx.events.push({
        type: 'ObjectMoved',
        object: id,
        holder: holderLabel,
        ...(next.condition === undefined ? {} : { condition: next.condition }),
      })

      if (learn === true && ctx.state.knowledge.objects[id] === undefined) {
        ctx.state.knowledge.objects[id] = {
          learnedAt: ctx.state.calendar.day,
          source: 'witnessed',
        }
        ctx.events.push({ type: 'ObjectLearned', object: id, source: 'witnessed' })
      }
    },
  },

  grantPass: {
    schema: z
      .object({
        id: z.string().min(1),
        kind: z.enum(['letter', 'seal', 'token', 'permit']),
        text: z.string().min(1),
        issuer: z
          .object({ kind: z.enum(['faction', 'character']), id: z.string().min(1) })
          .strict()
          .optional(),
        authority: z.string().min(1).optional(),
      })
      .strict(),
    apply: (payload, ctx) => {
      const { id, kind, text, issuer, authority } = payload as {
        id: string
        kind: 'letter' | 'seal' | 'token' | 'permit'
        text: string
        issuer?: { kind: 'faction' | 'character'; id: string }
        authority?: string
      }
      grantPass(ctx, { id, kind, text, issuer, authority })
    },
  },

  revokePass: {
    schema: z.string().min(1),
    apply: (payload, ctx) => {
      revokePass(ctx, payload as string)
    },
  },

  /** One institution or person now owes another. Idempotent by id. */
  openObligation: {
    schema: z
      .object({
        id: z.string().min(1),
        debtor: z
          .object({ kind: z.enum(['faction', 'character']), id: z.string().min(1) })
          .strict(),
        creditor: z
          .object({ kind: z.enum(['faction', 'character']), id: z.string().min(1) })
          .strict(),
        kind: z.enum(['duty', 'debt', 'favour']),
        text: z.string().min(1),
        dueDay: z.int().min(0).optional(),
      })
      .strict(),
    apply: (payload, ctx) => {
      const input = payload as {
        id: string
        debtor: { kind: 'faction' | 'character'; id: string }
        creditor: { kind: 'faction' | 'character'; id: string }
        kind: 'duty' | 'debt' | 'favour'
        text: string
        dueDay?: number
      }
      openObligation(ctx, input)
    },
  },

  settleObligation: {
    schema: z.object({ id: z.string().min(1) }).strict(),
    apply: (payload, ctx) => {
      settleObligation(ctx, (payload as { id: string }).id)
    },
  },

  acceptContract: {
    schema: z.object({ contract: z.string().min(1) }).strict(),
    apply: (payload, ctx) => {
      const { contract } = payload as { contract: string }
      const def = ctx.content.contract(contract)
      if (!def) return
      // A repeatable job clears its own closed row before it is signed again (ADR-0103).
      if (def.repeatable === true) reopenContract(ctx, contract)
      const terms = contractTerms(def, ctx)
      if (!terms) return
      const snapshot = {
        reward: terms.reward,
        deadlineDays: terms.deadlineDays,
        ...(terms.penalty === undefined ? {} : { penalty: terms.penalty }),
        ...(def.pointOfNoReturnDays === undefined
          ? {}
          : { pointOfNoReturnDays: def.pointOfNoReturnDays }),
        ...(def.postCollapseFate === undefined ? {} : { postCollapseFate: def.postCollapseFate }),
      }
      if (!acceptContract(ctx, contract, snapshot)) return
      applyEffects(def.onAccept ?? [], ctx)
    },
  },

  completeContract: {
    schema: z.object({ contract: z.string().min(1) }).strict(),
    apply: (payload, ctx) => {
      const { contract } = payload as { contract: string }
      const def = ctx.content.contract(contract)
      if (!def || !completeContract(ctx, contract, def)) return
      applyEffects(def.onComplete ?? [], ctx)
    },
  },

  abandonContract: {
    schema: z.object({ contract: z.string().min(1) }).strict(),
    apply: (payload, ctx) => {
      const { contract } = payload as { contract: string }
      const def = ctx.content.contract(contract)
      if (!def || !abandonContract(ctx, contract)) return
      applyEffects(def.onFail ?? [], ctx)
    },
  },

  /** A local band, never a score: the traveller is now 'noted', 'suspect', or unknown. */
  reputation: {
    schema: z.object({ key: z.string().min(1), band: z.enum(REPUTATION_BANDS) }).strict(),
    apply: (payload, ctx) => {
      const { key, band } = payload as { key: string; band: ReputationBand }
      ctx.state.player.reputation[key] = band
      ctx.events.push({ type: 'ReputationSet', key, band })
    },
  },

  /** Teaches a culture's customs. Knowledge only: no number moves. */
  learnCulture: {
    schema: z.string().min(1),
    apply: (payload, ctx) => {
      const culture = payload as string
      if (ctx.state.knowledge.cultures.includes(culture)) return
      ctx.state.knowledge.cultures.push(culture)
      ctx.events.push({ type: 'CultureLearned', culture })
    },
  },

  /** Learns about one local power. It is a codex entry, not a favour. */
  learnPower: {
    schema: z.string().min(1),
    apply: (payload, ctx) => {
      const power = payload as string
      if (ctx.state.knowledge.powers.includes(power)) return
      ctx.state.knowledge.powers.push(power)
      ctx.events.push({ type: 'PowerLearned', power })
    },
  },

  /** Hears a work, and remembers which variant was heard. A misquote stays a misquote. */
  learnWork: {
    schema: z
      .object({
        work: z.string().min(1),
        variant: z.string().min(1),
        misquoted: z.boolean().optional(),
      })
      .strict(),
    apply: (payload, ctx) => {
      const { work, variant, misquoted } = payload as {
        work: string
        variant: string
        misquoted?: boolean
      }
      const known = ctx.state.knowledge.works[work]
      if (known) {
        // A second, correct hearing of the same variant clears the misquote; it never
        // rewrites the variant silently.
        if (known.variant === variant && misquoted === false) delete known.misquoted
        return
      }
      ctx.state.knowledge.works[work] = {
        learnedDay: ctx.state.calendar.day,
        variant,
        ...(misquoted ? { misquoted: true } : {}),
      }
      ctx.events.push({ type: 'WorkLearned', work, variant, misquoted: misquoted ?? false })
    },
  },

  /** An authored edge, granted by a story beat. Idempotent and never by repetition. */
  grantKnack: {
    schema: z.object({ id: z.enum(KNACKS), reason: z.string().min(1) }).strict(),
    apply: (payload, ctx) => {
      const { id, reason } = payload as { id: (typeof KNACKS)[number]; reason: string }
      if (ctx.state.player.knacks.some((knack) => knack.id === id)) return
      ctx.state.player.knacks.push({ id, day: ctx.state.calendar.day, reason })
      ctx.events.push({ type: 'KnackGranted', knack: id, reason })
    },
  },

  markTopic: {
    schema: z.object({ character: z.string().min(1), topic: z.string().min(1) }).strict(),
    apply: (payload, ctx) => {
      const { character, topic } = payload as { character: string; topic: string }
      const state = ensureCharacter(ctx, character)
      state.topics = state.topics ?? []
      if (state.topics.includes(topic)) return
      state.topics.push(topic)
      ctx.events.push({ type: 'TopicMarked', character, topic })
    },
  },

  flag: {
    schema: z.union([
      z.string().min(1),
      z
        .object({
          name: z.string().min(1),
          value: z.union([z.boolean(), z.int(), z.string()]),
        })
        .strict(),
    ]),
    apply: (payload, ctx) => {
      const parsed =
        typeof payload === 'string'
          ? { name: payload, value: true }
          : (payload as { name: string; value: boolean | number | string })
      ctx.state.player.flags[parsed.name] = parsed.value
      ctx.events.push({ type: 'FlagSet', name: parsed.name, value: parsed.value })
    },
  },

  schedule: {
    schema: z.object({ event: z.string().min(1), inDays: z.int().min(0) }).strict(),
    apply: (payload, ctx) => {
      const { event, inDays } = payload as { event: string; inDays: number }
      const dueDay = ctx.state.calendar.day + inDays
      ctx.state.world.scheduled.push({ event, dueDay })
      ctx.events.push({ type: 'EventScheduled', event, dueDay })
    },
  },

  journal: {
    schema: z.object({ entry: z.string().min(1) }).strict(),
    apply: (payload, ctx) => {
      const { entry } = payload as { entry: string }
      if (!ctx.state.knowledge.journalEntries.includes(entry)) {
        ctx.state.knowledge.journalEntries.push(entry)
      }
      ctx.events.push({ type: 'JournalEntryAdded', entry })
    },
  },

  languageXp: {
    schema: z.object({ language: z.string().min(1), amount: z.int() }).strict(),
    apply: (payload, ctx) => {
      const { language, amount } = payload as { language: string; amount: number }
      const current = ctx.state.player.languages[language] ?? { xp: 0, tier: 'unfamiliar' as const }
      const progress = addLanguageXp(current, amount)
      ctx.state.player.languages[language] = progress.language
      const applied = progress.language.xp - current.xp
      if (applied !== amount) {
        ctx.events.push(clampEvent('languageXp', amount, applied, 'xp cannot fall below zero'))
      }
      ctx.events.push({
        type: 'LanguageXpGained',
        language,
        amount,
        xp: progress.language.xp,
        tier: progress.language.tier,
        tierChanged: progress.tierChanged,
      })
    },
  },

  moveCharacter: {
    schema: z.object({ character: z.string().min(1), to: z.string().min(1) }).strict(),
    apply: (payload, ctx) => {
      const { character, to } = payload as { character: string; to: string }
      const state = ensureCharacter(ctx, character)
      const from = state.location
      state.location = to
      if (state.status === 'displaced' || state.status === 'missing') state.status = 'alive'
      ctx.events.push({ type: 'CharacterMoved', character, from, to })
    },
  },

  characterStatus: {
    schema: z.object({ character: z.string().min(1), status: z.enum(CHARACTER_STATUSES) }).strict(),
    apply: (payload, ctx) => {
      const { character, status } = payload as {
        character: string
        status: (typeof CHARACTER_STATUSES)[number]
      }
      const state = ensureCharacter(ctx, character)
      state.status = status
      ctx.events.push({ type: 'CharacterStatusChanged', character, status })
    },
  },

  unlockRoute: {
    schema: z.string().min(1),
    apply: (payload, ctx) => {
      const route = payload as string
      ctx.state.world.routeStates[route] = 'open'
      // A route someone has told you about is knowledge as well as world state;
      // otherwise the map and travel screens still say you have never heard of it.
      if (!ctx.state.knowledge.knownRoutes.includes(route)) {
        ctx.state.knowledge.knownRoutes.push(route)
        // The grant is a beat the player can see, not only a new row on the Roads sheet.
        ctx.events.push({ type: 'RouteLearned', route })
      }
      // A crossing someone has told you about names both coasts. Learning the road
      // is learning where it lands, so the fog at those marks clears as knowledge.
      const ends = ctx.content.routeEnds(route)
      for (const end of [ends?.from, ends?.to]) {
        if (!end) continue
        if (ctx.state.knowledge.knownDestinations.includes(end)) continue
        ctx.state.knowledge.knownDestinations.push(end)
      }
      ctx.events.push({ type: 'RouteStateChanged', route, state: 'open' })
    },
  },

  closeRoute: {
    schema: z.string().min(1),
    apply: (payload, ctx) => {
      const route = payload as string
      ctx.state.world.routeStates[route] = 'closed'
      ctx.events.push({ type: 'RouteStateChanged', route, state: 'closed' })
    },
  },

  destinationState: {
    schema: z
      .object({
        destination: z.string().min(1),
        state: z.string().min(1),
        active: z.boolean().optional(),
      })
      .strict(),
    apply: (payload, ctx) => {
      const {
        destination,
        state: name,
        active = true,
      } = payload as {
        destination: string
        state: string
        active?: boolean
      }
      const current = ctx.state.world.destinationStates[destination] ?? []
      const next = active
        ? Array.from(new Set([...current, name]))
        : current.filter((entry) => entry !== name)
      ctx.state.world.destinationStates[destination] = next
      ctx.events.push({ type: 'DestinationStateChanged', destination, state: name, active })
    },
  },

  migration: {
    schema: z
      .object({
        group: z.string().min(1),
        from: z.string().min(1),
        to: z.string().min(1),
        outcome: z.string().optional(),
        characters: z.array(z.string().min(1)).optional(),
      })
      .strict(),
    apply: (payload, ctx) => {
      const { group, from, to, outcome, characters } = payload as {
        group: string
        from: string
        to: string
        outcome?: string
        characters?: string[]
      }
      ctx.state.world.migrations.push({
        group,
        from,
        to,
        day: ctx.state.calendar.day,
        outcome,
      })
      ctx.events.push({ type: 'MigrationRecorded', group, from, to })
      // People move as the group moves: the record is the reason, not a teleport.
      for (const character of characters ?? []) {
        const state = ensureCharacter(ctx, character)
        const before = state.location
        state.location = to
        state.status = 'displaced'
        ctx.events.push({ type: 'CharacterMoved', character, from: before, to })
        ctx.events.push({ type: 'CharacterStatusChanged', character, status: 'displaced' })
      }
    },
  },

  arc: {
    schema: z
      .object({ arc: z.string().min(1), beat: z.string().min(1), owner: z.string().min(1) })
      .strict(),
    apply: (payload, ctx) => {
      const { arc, beat, owner } = payload as { arc: string; beat: string; owner: string }
      const existing = ctx.state.narrative.arcStates[arc]
      const runtime = {
        arc,
        owner: existing?.owner ?? owner,
        current: beat,
        flags: existing?.flags ?? {},
        lastAdvanced: ctx.state.calendar.day,
        visibility: existing?.visibility ?? 'player-present',
        stranded: false,
      }
      if (runtime.visibility === 'player-present') markArcPresented(runtime)
      ctx.state.narrative.arcStates[arc] = runtime
      ctx.events.push({ type: 'ArcAdvanced', arc, beat })
    },
  },

  deed: {
    schema: z
      .object({
        id: z.string().min(1),
        kind: z.enum(DEED_KINDS),
        subject: z.string().min(1),
        witnesses: z.array(z.string()).optional(),
        consequence: z.string().optional(),
      })
      .strict(),
    apply: (payload, ctx) => {
      const { id, kind, subject, witnesses, consequence } = payload as {
        id: string
        kind: (typeof DEED_KINDS)[number]
        subject: string
        witnesses?: string[]
        consequence?: string
      }
      if (ctx.state.player.deeds.some((deed) => deed.id === id)) return
      ctx.state.player.deeds.push({
        id,
        kind,
        day: ctx.state.calendar.day,
        place: ctx.state.player.location,
        subject,
        witnesses: witnesses ?? [],
        knowledge: [],
        consequence,
      })
      ctx.events.push({ type: 'DeedRecorded', deed: id, kind, subject })
    },
  },

  /**
   * A local name. The traveller is known as this in the region, and optionally under this
   * name by one character. A name changes how a person speaks, never whether they will.
   */
  localName: {
    schema: z
      .object({
        region: z.string().min(1),
        name: z.string().min(1),
        character: z.string().min(1).optional(),
      })
      .strict(),
    apply: (payload, ctx) => {
      const { region, name, character } = payload as {
        region: string
        name: string
        character?: string
      }
      const names = ctx.state.player.identity.localNames[region] ?? []
      if (!names.includes(name)) names.push(name)
      ctx.state.player.identity.localNames[region] = names
      if (character) {
        const state = ensureCharacter(ctx, character)
        state.nameUsedByPlayer = state.nameUsedByPlayer ?? []
        if (!state.nameUsedByPlayer.includes(name)) state.nameUsedByPlayer.push(name)
      }
    },
  },

  /**
   * Repeats a fact the way the named character holds it. Their belief becomes the
   * traveller's report: a rumor can be doubted or disbelieved at the source.
   */
  tell: {
    schema: z
      .object({
        character: z.string().min(1),
        fact: z.string().min(1),
        reliability: z.number().min(0).max(1).optional(),
        detail: z.string().min(1).optional(),
      })
      .strict(),
    apply: (payload, ctx) => {
      const {
        character,
        fact,
        reliability = 0.6,
        detail,
      } = payload as {
        character: string
        fact: string
        reliability?: number
        detail?: string
      }
      const memory = ctx.state.narrative.characterStates[character]?.memory
      const belief = memory?.believes[fact]
      if (!memory || !memory.knows.includes(fact) || !belief) {
        // A character who does not hold the fact cannot repeat it.
        ctx.events.push({
          type: 'EffectSkipped',
          effect: 'tell',
          reason: 'the character does not know this',
        })
        return
      }
      ctx.state.knowledge.entries.push({
        fact,
        learnedAt: ctx.state.calendar.day,
        source: 'rumor',
        reliability,
        belief,
        ...(detail === undefined ? {} : { detail }),
      })
      ctx.events.push({ type: 'KnowledgeLearned', fact, source: 'rumor', belief })
    },
  },

  /** Fame is stored as a delta, clamped to the readable range. */
  fame: {
    schema: z
      .object({ character: z.string().min(1), key: z.string().min(1), delta: z.int() })
      .strict(),
    apply: (payload, ctx) => {
      const { character, key, delta } = payload as {
        character: string
        key: string
        delta: number
      }
      const state = ensureCharacter(ctx, character)
      state.fame = state.fame ?? {}
      const before = state.fame[key] ?? 0
      const after = Math.max(-5, Math.min(5, before + delta))
      state.fame[key] = after
      if (after - before !== delta) {
        ctx.events.push(clampEvent(`fame.${key}`, delta, after - before, 'fame capped'))
      }
    },
  },

  /**
   * A price the traveller was told for a market they may not have stood in. It is
   * knowledge, never market truth: the teller may be wrong, so the reliability and the
   * day are recorded with the figure.
   */
  hearPrice: {
    schema: z
      .object({
        destination: z.string().min(1),
        item: z.string().min(1),
        price: z.int().min(1),
        source: z.enum(KNOWLEDGE_SOURCES).optional(),
        reliability: z.number().min(0).max(1).optional(),
      })
      .strict(),
    apply: (payload, ctx) => {
      const {
        destination,
        item,
        price,
        source = 'told',
        reliability = 0.6,
      } = payload as {
        destination: string
        item: string
        price: number
        source?: (typeof KNOWLEDGE_SOURCES)[number]
        reliability?: number
      }
      const byGood = ctx.state.knowledge.prices[destination] ?? {}
      byGood[item] = { price, day: ctx.state.calendar.day, source, reliability }
      ctx.state.knowledge.prices[destination] = byGood
      ctx.events.push({ type: 'PriceHeard', destination, item, price, source })
    },
  },

  knowledge: {
    schema: z
      .object({
        fact: z.string().min(1),
        source: z.enum(KNOWLEDGE_SOURCES).optional(),
        reliability: z.number().min(0).max(1).optional(),
        belief: z.enum(BELIEFS).optional(),
        detail: z.string().optional(),
      })
      .strict(),
    apply: (payload, ctx) => {
      const {
        fact,
        source = 'told',
        reliability = 0.9,
        belief = 'believed',
        detail,
      } = payload as {
        fact: string
        source?: (typeof KNOWLEDGE_SOURCES)[number]
        reliability?: number
        belief?: (typeof BELIEFS)[number]
        detail?: string
      }
      ctx.state.knowledge.entries.push({
        fact,
        learnedAt: ctx.state.calendar.day,
        source,
        reliability,
        belief,
        detail,
      })
      ctx.events.push({ type: 'KnowledgeLearned', fact, source, belief })
    },
  },

  /**
   * One authored crime (ADR-0065). The engine decides what the act costs and who
   * saw it; a refused act is a skipped effect, never an exception.
   */
  crime: {
    schema: z.object({ entry: z.string().min(1) }).strict(),
    apply: (payload, ctx) => {
      const { entry } = payload as { entry: string }
      const result = commitCrime(ctx, entry)
      if ('reason' in result) {
        ctx.events.push({ type: 'EffectSkipped', effect: 'crime', reason: result.reason })
      }
    },
  },
}

const effectSchemas: z.ZodType[] = Object.entries(EFFECT_ATOMS).map(([name, atom]) =>
  z.object({ [name]: atom.schema }).strict(),
)

export const effectSchema: z.ZodType<Effect> = z.lazy(
  () =>
    z.union(
      effectSchemas as unknown as [z.ZodType, ...z.ZodType[]],
    ) as unknown as z.ZodType<Effect>,
)

export interface EffectParseResult {
  ok: boolean
  effects?: Effect[]
  issues: string[]
}

export function parseEffects(input: unknown): EffectParseResult {
  const parsed = z.array(effectSchema).safeParse(input)
  if (!parsed.success) {
    return {
      ok: false,
      issues: parsed.error.issues.map(
        (issue) => `${issue.path.join('.') || '(root)'}: ${issue.message}`,
      ),
    }
  }
  if (parsed.data.length > MAX_EFFECTS) {
    return { ok: false, issues: [`${parsed.data.length} effects (limit ${MAX_EFFECTS})`] }
  }
  return { ok: true, effects: parsed.data, issues: [] }
}

function atomNameOf(effect: Effect): string | undefined {
  return Object.keys(effect as unknown as Record<string, unknown>)[0]
}

/** Apply effects in order to a mutable draft. Never throws for authored content. */
export function applyEffects(effects: readonly Effect[], ctx: EffectContext): void {
  const list = effects.slice(0, MAX_EFFECTS)
  if (effects.length > MAX_EFFECTS) {
    ctx.events.push(
      clampEvent('effects', effects.length, list.length, `limit is ${MAX_EFFECTS} effects`),
    )
  }

  for (const effect of list) {
    const name = atomNameOf(effect)
    if (!name) continue
    const atom = EFFECT_ATOMS[name]
    if (!atom) {
      ctx.events.push({ type: 'EffectSkipped', effect: name, reason: 'unknown effect' })
      continue
    }
    const payload = (effect as unknown as Record<string, unknown>)[name]
    const validated = atom.schema.safeParse(payload)
    if (!validated.success) {
      ctx.events.push({ type: 'EffectSkipped', effect: name, reason: 'invalid payload' })
      continue
    }
    atom.apply(validated.data, ctx)
  }
}

function supplyChanged(which: 'food' | 'water', delta: number, ctx: EffectContext): void {
  const before = ctx.state.player[which]
  const after = Math.min(SUPPLY_MAX, Math.max(0, before + delta))
  ctx.state.player[which] = after
  if (after - before !== delta) {
    ctx.events.push(clampEvent(which, delta, after - before, `${which} cannot leave its range`))
  }

  if (after === 0 && before > 0) {
    if (which === 'food') refreshHunger(ctx)
    else if (!ctx.state.player.afflictions.some((entry) => entry.id === 'aff.thirst')) {
      const add = EFFECT_ATOMS.affliction
      if (add) add.apply({ id: 'aff.thirst', source: 'the road' }, ctx)
    }
  }
  // Health is lost by an authored outcome, never by this supply arithmetic. The
  // condition is the stake; it is up to a scene to say what it costs.
  if (after > 0 && before === 0) {
    const treat = EFFECT_ATOMS.treatment
    if (treat) treat.apply(which, ctx)
  }

  ctx.events.push({
    type: 'SuppliesChanged',
    food: ctx.state.player.food,
    water: ctx.state.player.water,
    deltaFood: which === 'food' ? after - before : 0,
    deltaWater: which === 'water' ? after - before : 0,
  })
}

export interface RunEffectsResult {
  state: GameState
  events: DomainEvent[]
}

/**
 * Apply effects to a clone of the state. The convenience entry point for the reducer,
 * tests, and the scenario runner.
 */
export function runEffects(
  state: GameState,
  effects: readonly Effect[],
  content: DslContent,
  rng: RngCursor,
): RunEffectsResult {
  const draft = cloneState(state)
  const ctx: EffectContext = { state: draft, content, rng, events: [] }
  applyEffects(effects, ctx)
  return { state: ctx.state, events: ctx.events }
}

/** A blank state, for content validation and unit tests that need a derive target. */
export function emptyState(seed = 'dsl'): GameState {
  return createInitialState({ seed, location: 'dest.nowhere' })
}

export function effectAtomNames(): string[] {
  return Object.keys(EFFECT_ATOMS).sort()
}
