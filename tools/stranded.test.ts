import { describe, expect, it } from 'vitest'

import {
  auditStranded,
  DEFAULT_GRID,
  enumerateStates,
  holdsOf,
  representativeTimes,
  START_DAY,
} from './lib/stranded'
import { loadContent } from './simulate'
import { reduce } from '../src/engine/kernel'
import { cargoWeight } from '../src/engine/economy/inventory'
import { createInitialState, DEFAULT_CAPACITY } from '../src/engine/state'
import { runOver } from '../src/engine/state/run'

describe('the reachable-state audit', () => {
  it('finds no destination, body, purse, supply, hold or day with no way forward', async () => {
    const index = await loadContent()
    const stranded = auditStranded(index)

    expect(
      stranded.slice(0, 5).map((state) => ({
        destination: state.destination,
        day: state.day,
        health: state.health,
        money: state.money,
        food: state.food,
        water: state.water,
        hold: state.hold,
      })),
    ).toEqual([])
    expect(stranded).toHaveLength(0)
  }, 180_000)

  it('enumerates every good and the empty hold, plus heavy, full and mixed loads', async () => {
    const index = await loadContent()
    const holds = holdsOf(index)
    const labels = holds.map((hold) => hold.label)

    expect(holds.filter((hold) => hold.cargo.length === 0)).toHaveLength(1)
    for (const good of index.goods.keys()) expect(labels).toContain(`one ${good}`)
    expect(labels.some((label) => label.startsWith('heavy '))).toBe(true)
    expect(
      holds.some(
        (hold) =>
          hold.cargo.length > 1 &&
          hold.cargo.some((entry) => entry.item === 'good.grain') &&
          hold.cargo.some((entry) => entry.item === 'good.wine'),
      ),
    ).toBe(true)
    expect(holds.some((hold) => cargoWeightOf(index, hold) === DEFAULT_CAPACITY)).toBe(true)
  })

  it('weighs every hold with the engine rule, at or under the real capacity', async () => {
    const index = await loadContent()
    const states = enumerateStates(index)
    const seen = new Map<string, { item: string; quantity: number }[]>()
    for (const state of states) {
      if (seen.has(state.hold)) continue
      seen.set(state.hold, [...state.cargo])
    }

    for (const cargo of seen.values()) {
      const state = createInitialState({ seed: 'hold-check', location: 'dest.ugarit' })
      state.player.inventory = cargo.map((entry) => ({
        item: entry.item,
        quantity: entry.quantity,
      }))
      expect(cargoWeight(state, index)).toBeLessThanOrEqual(DEFAULT_CAPACITY)
    }
  })

  it('enumerates the clock: every season and region phase, at their own days', async () => {
    const index = await loadContent()
    const states = enumerateStates(index)
    const days = new Set(states.map((state) => state.day))
    const times = new Set(states.map((state) => `${state.season}|${state.phase}`))

    expect(days.size).toBeGreaterThan(1)
    for (const destination of index.destinations.values()) {
      const authored = representativeTimes(index, destination.region)
      for (const time of authored) {
        expect(times.has(`${time.season}|${time.phase}`)).toBe(true)
      }
    }
  })

  it('enumerates the full body, purse and supply grids the grid declares', async () => {
    const index = await loadContent()
    const states = enumerateStates(index)

    expect(new Set(states.map((state) => state.destination)).size).toBe(index.destinations.size)
    expect(new Set(states.map((state) => state.health)).size).toBe(DEFAULT_GRID.health.length)
    expect(new Set(states.map((state) => state.money)).size).toBe(DEFAULT_GRID.money.length)
    expect(new Set(states.map((state) => state.food)).size).toBe(DEFAULT_GRID.food.length)
    expect(new Set(states.map((state) => state.water)).size).toBe(DEFAULT_GRID.water.length)
    expect(Math.max(...DEFAULT_GRID.money)).toBeGreaterThanOrEqual(120)
    expect(states.every((state) => state.day >= START_DAY)).toBe(true)
  })

  it('treats a Perilous run at 0 health as an ending, not a dead end', async () => {
    const index = await loadContent()
    const state = createInitialState({
      seed: 'strand-audit',
      location: 'dest.ugarit',
      difficulty: 'perilous',
      health: 0,
      money: 10,
      day: START_DAY,
    })
    state.narrative.pending = null

    expect(runOver(state)).toBe(true)
    expect(reduce(state, { type: 'work', days: 1 }, index).rejected).toEqual({
      reason: expect.stringMatching(/ended|dead|run/i),
    })
  })

  it('keeps Kadesh survivable at one health with an empty purse and no water', async () => {
    const index = await loadContent()
    const state = createInitialState({
      seed: 'strand-audit',
      location: 'dest.kadesh',
      health: 1,
      money: 0,
      day: START_DAY,
    })
    state.narrative.pending = null
    state.player.water = 0

    // The leg that stranded the pass: no purse, no water, one health. The ford market
    // hires a day's labour, so the run has a legal way out without leaving the town.
    const worked = reduce(state, { type: 'work', days: 1 }, index)
    expect(worked.rejected).toBeUndefined()
    expect(worked.state.player.money).toBe(3)

    const watered = reduce(worked.state, { type: 'provision', supply: 'water', quantity: 1 }, index)
    expect(watered.rejected?.reason).toBeUndefined()

    // Grain costs five, so a second day of work is what buys the meal.
    const again = reduce(watered.state, { type: 'work', days: 1 }, index)
    expect(again.rejected?.reason).toBeUndefined()
    const fed = reduce(again.state, { type: 'buy', item: 'good.grain', quantity: 1 }, index)
    expect(fed.rejected?.reason).toBeUndefined()
    expect(fed.state.player.food).toBeGreaterThan(0)
  })

  it('plays the real reducer, not a copy of it', async () => {
    const index = await loadContent()
    const state = createInitialState({
      seed: 'strand-audit',
      location: 'dest.mycena',
      health: 1,
      money: 0,
      day: START_DAY,
    })
    state.narrative.pending = null

    const worked = reduce(state, { type: 'work', days: 1 }, index)

    expect(worked.rejected).toBeUndefined()
    expect(worked.state.player.money).toBe(3)
  })
})

function cargoWeightOf(
  index: Awaited<ReturnType<typeof loadContent>>,
  hold: { cargo: readonly { item: string; quantity: number }[] },
): number {
  const state = createInitialState({ seed: 'hold-check', location: 'dest.ugarit' })
  state.player.inventory = hold.cargo.map((entry) => ({
    item: entry.item,
    quantity: entry.quantity,
  }))
  return cargoWeight(state, index)
}
