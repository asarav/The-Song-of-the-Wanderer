/**
 * The pure wild-place engine (ADR-0061): open a place, pick an authored variant from
 * clamped conditions, resolve one gather with a seeded spread, apply the yield. No
 * conflict is ever forced and no runtime content is generated.
 */

import { project } from '../geo'
import type { ContentIndex } from '../content'
import type { GameState } from '../state'
import { SUPPLY_MAX } from '../state'
import type { RngCursor } from '../rng'
import {
  WILD_ACTIONS_TABLE,
  type WildAction,
  type WildPlaceDef,
  type WildScene,
  type WildYield,
} from './schema'

export type Holds = (condition: unknown) => boolean

/**
 * The wild places a travelled line passes close enough to see. It reads the authored
 * position through the one map projection, so the chart and the reveal agree on where a
 * ruin is (ADR-0061). Knowledge of them is written by the caller into `knownDestinations`.
 */
export function wildsAlong(
  index: ContentIndex,
  points: readonly { x: number; y: number }[],
  radius = 2.5,
): string[] {
  const found: string[] = []
  for (const def of index.wilds.values()) {
    const at = project(def.geo)
    if (points.some((point) => Math.hypot(point.x - at.x, point.y - at.y) <= radius)) {
      found.push(def.id)
    }
  }
  return found
}

/** The actions this place offers; nothing beyond the authored list. */
export function wildOffers(def: WildPlaceDef): WildAction[] {
  return [...def.actions]
}

/** One authored variant whose clamped conditions hold, by weight; always one. */
export function pickWildVariant(cursor: RngCursor, def: WildPlaceDef, holds: Holds): string {
  const holding = def.variants.filter((variant) => !variant.when || holds(variant.when))
  const pool = holding.length > 0 ? holding : def.variants
  const picked = cursor.weightedPick(
    'encounters',
    pool.map((variant) => ({ value: variant.id, weight: variant.weight })),
  )
  return picked ?? def.variants[0]?.id ?? def.id
}

/** A place opens without violence: it holds the variant and no conflict. */
export function openWild(
  cursor: RngCursor,
  def: WildPlaceDef,
  holds: Holds,
): { variant: string; state: WildScene } {
  const variant = pickWildVariant(cursor, def, holds)
  return { variant, state: { place: def.id, variant, taken: 0 } }
}

/**
 * Entering a place is knowing it: the chart draws it from the same list it reads for every
 * other mark. The `wild` effect and the harbor's own door share this one step, so a place
 * opens the same way whichever way the traveller came to it (ADR-0090).
 */
export function enterWildPlace(
  state: GameState,
  cursor: RngCursor,
  def: WildPlaceDef,
  holds: Holds,
): string {
  const opened = openWild(cursor, def, holds)
  state.narrative.wild = opened.state
  if (!state.knowledge.knownDestinations.includes(def.id)) {
    state.knowledge.knownDestinations.push(def.id)
  }
  return opened.variant
}

/** One gather: the authored base plus a seeded spread, never a fresh global roll. */
export function resolveWildAction(
  def: WildPlaceDef,
  action: WildAction,
  cursor: RngCursor,
): WildYield {
  const row = WILD_ACTIONS_TABLE[action]
  const roll = (): number => cursor.nextInt('hazard', 0, row.spread)
  const yieldOut: WildYield = {}
  if (row.food !== undefined) yieldOut.food = row.food + roll()
  if (row.water !== undefined) yieldOut.water = row.water + roll()
  if (row.silver !== undefined) yieldOut.silver = row.silver + roll()
  if (row.goods !== undefined && def.goods) {
    yieldOut.goods = [{ item: def.goods, quantity: row.goods }]
  }
  return yieldOut
}

/** Feeds, pays or carries the yield; knowledge and a thread only the first time. */
export function applyWildYield(
  state: GameState,
  def: WildPlaceDef,
  scene: WildScene,
  yieldOut: WildYield,
): void {
  if (yieldOut.food !== undefined) {
    state.player.food = Math.min(SUPPLY_MAX, state.player.food + yieldOut.food)
  }
  if (yieldOut.water !== undefined) {
    state.player.water = Math.min(SUPPLY_MAX, state.player.water + yieldOut.water)
  }
  if (yieldOut.silver !== undefined) state.player.money += yieldOut.silver
  for (const entry of yieldOut.goods ?? []) {
    const held = state.player.inventory.find((cargo) => cargo.item === entry.item)
    if (held) held.quantity += entry.quantity
    else state.player.inventory.push({ item: entry.item, quantity: entry.quantity })
  }
  if (scene.taken === 0 && def.knowledge) {
    if (!state.knowledge.journalEntries.includes(def.knowledge)) {
      state.knowledge.journalEntries.push(def.knowledge)
    }
  }
  if (scene.taken === 0 && def.thread) state.player.flags['wild.thread'] = def.thread
}
