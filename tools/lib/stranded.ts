/**
 * A reachable-state audit: is there any state at a destination where no legal command
 * moves the traveller forward?
 *
 * The enumeration covers every dimension a traveller can arrive with:
 *
 * - the destination (all ten Act 1 settlements);
 * - the body and the purse (health 0–8, money 0–120 — past the old cap, because a
 *   contract payout or a starting stake reaches it);
 * - the supplies (food and water 0–2);
 * - the hold: the empty hold, one measure of every good, a heavy single-good load, the
 *   full-capacity hold and holds that mix grain, oil, wine and cloth, all weighed with the
 *   engine's own `itemWeight` against `DEFAULT_CAPACITY`;
 * - the clock: one day for every distinct (season, region phase) pair the packs define for
 *   that destination, because the market multiplier, route closure, observances and weather
 *   all key off `calendar.day`. Day and night are not reducer state: the interface derives
 *   them from where the traveller stands, so they cannot change what a command does.
 *
 * For each state it plays the real reducer with the commands the interface offers (a day's
 * work, a rest, a market buy, a sell of anything in the hold, a provision, a passage) and
 * asks whether any of them changes the purse, the body, the supplies, the hold, the place or
 * the clock. A state with no such command is a dead end. A state where `runOver` is true is
 * an ending, not a dead end, and is not reported.
 */

import { reduce, type Command } from '../../src/engine/kernel'
import { itemWeight } from '../../src/engine/economy/inventory'
import {
  DEFAULT_CAPACITY,
  createInitialState,
  type CargoEntry,
  type GameState,
} from '../../src/engine/state'
import { runOver } from '../../src/engine/state/run'
import { phaseAt, seasonAt } from '../../src/engine/time'
import type { ContentIndex } from '../../src/engine/content'

export interface StrandHold {
  /** A readable name for the report: `empty`, `one good.grain`, `heavy good.cedar ×3`. */
  label: string
  cargo: readonly CargoEntry[]
}

export interface StrandedReport {
  destination: string
  day: number
  season: string
  phase: string
  health: number
  money: number
  food: number
  water: number
  hold: string
  cargo: readonly CargoEntry[]
  refusals: string[]
}

export interface StrandState {
  destination: string
  day: number
  season: string
  phase: string
  health: number
  money: number
  food: number
  water: number
  hold: string
  cargo: readonly CargoEntry[]
}

export interface StrandGrid {
  health: readonly number[]
  money: readonly number[]
  food: readonly number[]
  water: readonly number[]
}

/** The resource grid for the base and capacity sweeps. */
export const DEFAULT_GRID: StrandGrid = {
  health: [0, 1, 2, 3, 4, 5, 6, 7, 8],
  money: [0, 1, 2, 3, 6, 10, 20, 120],
  food: [0, 1, 2],
  water: [0, 1, 2],
}

/** The narrower grid for the time sweep, so every season and phase is still played. */
const TIME_GRID: StrandGrid = {
  health: [0, 1, 3, 8],
  money: [0, 3, 10, 120],
  food: [0, 1],
  water: [0, 1],
}

/** The days a time sweep may use; the audit starts at day 90 (1230-04-01) like a run. */
export const START_DAY = 90

/**
 * Every hold the audit plays, weighed with the engine's own goods weights:
 * the empty hold, one measure of each good, a heavy single-good load, the full-capacity
 * hold and mixed loads. Duplicates (a heavy grain hold is also a full grain hold) collapse.
 */
export function holdsOf(index: ContentIndex, capacity = DEFAULT_CAPACITY): StrandHold[] {
  const goods = [...index.goods.keys()].sort()
  const holds = new Map<string, StrandHold>()
  const add = (cargo: CargoEntry[]) => {
    const key = cargo
      .map((entry) => `${entry.item}x${entry.quantity}`)
      .sort()
      .join('|')
    if (!key) return holds.set('empty', { label: 'empty', cargo: [] })
    const weight = weightOf(index, cargo)
    if (weight > capacity) throw new Error(`hold ${key} weighs ${weight}, over ${capacity}`)
    const label =
      cargo.length === 1
        ? cargo[0]?.quantity === 1
          ? `one ${cargo[0].item}`
          : `heavy ${cargo[0]?.item} ×${cargo[0]?.quantity}`
        : `mixed ${cargo.map((entry) => `${entry.item} ×${entry.quantity}`).join(' + ')}`
    holds.set(key, { label, cargo })
  }

  add([])
  for (const id of goods) add([{ item: id, quantity: 1 }])
  for (const id of goods) {
    const weight = itemWeight(index, id)
    if (weight <= 0) continue
    const quantity = Math.floor(capacity / weight)
    if (quantity < 2) continue
    add([{ item: id, quantity }])
  }
  const combos: [string, number][][] = [
    [
      ['good.grain', 4],
      ['good.wine', 4],
    ],
    [
      ['good.cedar', 2],
      ['good.grain', 4],
    ],
    [
      ['good.textile', 10],
      ['good.grain', 5],
    ],
    [
      ['good.copper', 2],
      ['good.olive-oil', 2],
      ['good.grain', 3],
    ],
    [
      ['good.tin', 3],
      ['good.bronze', 1],
      ['good.textile', 4],
      ['good.incense', 1],
    ],
    [
      ['good.grain', 2],
      ['good.wine', 2],
    ],
    [
      ['good.grain', 1],
      ['good.olive-oil', 1],
      ['good.wine', 1],
    ],
  ]
  for (const combo of combos) {
    add(combo.map(([item, quantity]) => ({ item, quantity })))
  }
  return [...holds.values()]
}

function weightOf(index: ContentIndex, cargo: readonly CargoEntry[]): number {
  return cargo.reduce((sum, entry) => sum + itemWeight(index, entry.item) * entry.quantity, 0)
}

/** The holds the base sweep uses: the empty hold and one measure of each good. */
function singleHolds(index: ContentIndex): StrandHold[] {
  return holdsOf(index).filter(
    (hold) => hold.cargo.length <= 1 && (hold.cargo[0]?.quantity ?? 0) <= 1,
  )
}

/** The holds the capacity sweep uses: heavy, full and mixed loads. */
function loadedHolds(index: ContentIndex): StrandHold[] {
  return holdsOf(index).filter(
    (hold) => (hold.cargo[0]?.quantity ?? 0) > 1 || hold.cargo.length > 1,
  )
}

/**
 * One representative day for every distinct (season, region phase) pair in a year. If the
 * packs author no phase for the region the key is just the season, and if they author no
 * season either the key is empty and the start day is the only time point.
 */
export function representativeTimes(
  index: ContentIndex,
  region: string,
): { day: number; season: string; phase: string }[] {
  const seen = new Map<string, { day: number; season: string; phase: string }>()
  for (let day = START_DAY; day < START_DAY + 366; day++) {
    const season = seasonAt(index, day)?.id ?? ''
    const phase = phaseAt(index, region, day)?.id ?? ''
    const key = `${season}|${phase}`
    if (seen.has(key)) continue
    seen.set(key, { day, season, phase })
  }
  return [...seen.values()]
}

function touched(state: GameState, next: GameState): boolean {
  return (
    next.player.money !== state.player.money ||
    next.player.health !== state.player.health ||
    next.player.location !== state.player.location ||
    next.narrative.journey !== state.narrative.journey ||
    next.calendar.day !== state.calendar.day ||
    !sameHold(next.player.inventory, state.player.inventory) ||
    next.player.food !== state.player.food ||
    next.player.water !== state.player.water
  )
}

function sameHold(a: readonly CargoEntry[], b: readonly CargoEntry[]): boolean {
  if (a.length !== b.length) return false
  return a.every((entry, at) => entry.item === b[at]?.item && entry.quantity === b[at]?.quantity)
}

/** The commands a traveller can try from a settled place with no scene open. */
function candidates(state: GameState, index: ContentIndex): Command[] {
  const commands: Command[] = [
    { type: 'work', days: 1 },
    { type: 'rest', days: 1 },
    // A day passed is always accepted and changes only the clock, so it is not a candidate:
    // waiting is not a way forward, and counting it would hide every wall behind it.
    { type: 'buy', item: 'good.grain', quantity: 1 },
    { type: 'provision', supply: 'food', quantity: 1 },
    { type: 'provision', supply: 'water', quantity: 1 },
  ]
  for (const cargo of state.player.inventory) {
    commands.push({ type: 'sell', item: cargo.item, quantity: 1 })
  }
  for (const route of index.routes.values()) {
    if (route.from !== state.player.location && route.to !== state.player.location) continue
    for (const mode of route.modes) {
      commands.push({ type: 'travel', route: route.id, mode: mode.id })
    }
  }
  return commands
}

function buildState(routes: ReturnType<typeof routesOf>, point: StrandState): GameState {
  const state = createInitialState({
    seed: 'strand-audit',
    location: point.destination,
    health: point.health,
    money: point.money,
    day: point.day,
  })
  state.player.food = point.food
  state.player.water = point.water
  state.narrative.pending = null
  for (const entry of point.cargo) {
    state.player.inventory.push({ item: entry.item, quantity: entry.quantity })
  }
  state.knowledge.knownDestinations = destinationsOn(routes, point.destination)
  state.knowledge.knownRoutes = routes
    .filter((route) => route.from === point.destination || route.to === point.destination)
    .map((route) => route.id)
  return state
}

function routesOf(index: ContentIndex) {
  return [...index.routes.values()]
}

function addPoint(
  states: Map<string, StrandState>,
  base: Omit<StrandState, 'health' | 'money' | 'food' | 'water' | 'hold' | 'cargo'>,
  grid: StrandGrid,
  hold: StrandHold,
): void {
  for (const health of grid.health) {
    for (const money of grid.money) {
      for (const food of grid.food) {
        for (const water of grid.water) {
          const point: StrandState = {
            ...base,
            health,
            money,
            food,
            water,
            hold: hold.label,
            cargo: hold.cargo,
          }
          states.set(keyOf(point), point)
        }
      }
    }
  }
}

/**
 * Every state the audit plays: the base sweep (empty and single-measure holds, full
 * resource and purse grid), the capacity sweep (heavy, full and mixed holds) and the time
 * sweep (one day per season and phase). Deduplicated by appointment.
 */
export function enumerateStates(
  index: ContentIndex,
  grid: StrandGrid = DEFAULT_GRID,
): StrandState[] {
  const states = new Map<string, StrandState>()
  for (const destination of index.destinations.values()) {
    const time = {
      destination: destination.id,
      day: START_DAY,
      season: seasonAt(index, START_DAY)?.id ?? '',
      phase: phaseAt(index, destination.region, START_DAY)?.id ?? '',
    }
    for (const hold of singleHolds(index)) addPoint(states, time, grid, hold)
    for (const hold of loadedHolds(index)) addPoint(states, time, grid, hold)
  }

  const all = holdsOf(index)
  const timeHolds = [
    all.find((hold) => hold.label === 'empty'),
    all.find((hold) => hold.label === 'one good.grain'),
    all.find((hold) => hold.label === 'one good.wine'),
    all.find((hold) => hold.label.startsWith('heavy good.cedar')),
  ].filter((hold): hold is StrandHold => hold !== undefined)

  for (const destination of index.destinations.values()) {
    for (const time of representativeTimes(index, destination.region)) {
      for (const hold of timeHolds) {
        addPoint(states, { destination: destination.id, ...time }, TIME_GRID, hold)
      }
    }
  }

  return [...states.values()]
}

function keyOf(point: StrandState): string {
  return [
    point.destination,
    point.day,
    point.health,
    point.money,
    point.food,
    point.water,
    point.hold,
    point.cargo.map((entry) => `${entry.item}x${entry.quantity}`).join(','),
  ].join('|')
}

export function auditStranded(
  index: ContentIndex,
  grid: StrandGrid = DEFAULT_GRID,
): StrandedReport[] {
  const stranded: StrandedReport[] = []
  const routes = routesOf(index)

  for (const point of enumerateStates(index, grid)) {
    const state = buildState(routes, point)
    // A run that has ended is an ending, not a dead end. The Perilous difficulty owns it.
    if (runOver(state)) continue

    const refusals: string[] = []
    let advanced = false
    for (const command of candidates(state, index)) {
      const result = reduce(state, command, index)
      if (result.rejected) {
        refusals.push(`${command.type}: ${result.rejected.reason}`)
        continue
      }
      if (touched(state, result.state)) {
        advanced = true
        break
      }
    }
    if (!advanced) stranded.push({ ...point, refusals })
  }

  return stranded
}

function destinationsOn(routes: readonly { from: string; to: string }[], here: string): string[] {
  const known = new Set([here])
  for (const route of routes) {
    if (route.from === here) known.add(route.to)
    if (route.to === here) known.add(route.from)
  }
  return [...known]
}
