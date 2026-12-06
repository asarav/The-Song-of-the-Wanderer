import { describe, expect, it } from 'vitest'

import { createInitialState, SUPPLY_START } from '@engine/state'
import { planLegs } from '@engine/world'
import { loadContentIndex } from '@store/content'

const index = loadContentIndex()

/** The day a day-count reaches zero, or Infinity when it lasts the crossing. */
function firstEmpty(
  start: number,
  spends: { day: number; cost: number }[],
): number {
  let left = start
  for (const spend of spends) {
    left -= spend.cost
    if (left <= 0) return spend.day
  }
  return Number.POSITIVE_INFINITY
}

describe('the road provisions water more thinly than food', () => {
  it('costs more water than food on every leg the traveller provisions', () => {
    const selfSupplied = [...index.routes.values()].flatMap((route) =>
      route.modes
        .filter((mode) => mode.suppliedBy !== 'carrier')
        .map((mode) => ({ route, mode })),
    )

    // A carrier passage spends neither: it is the master's responsibility. Every
    // other passage spends the traveller's own two day-counts, and water runs out
    // first because the traveller can carry less of it.
        expect(selfSupplied.length).toBeGreaterThan(0)
    for (const { route, mode } of selfSupplied) {
      const supplies = mode.supplies ?? { food: 0, water: 0 }
      expect(
        supplies.water,
        `${route.id} ${mode.id} spends no more water than food`,
      ).toBeGreaterThan(supplies.food)
    }
  })

  it('empties the water count before the food count on the inland road', () => {
    const state = createInitialState({ seed: 'supplies', location: 'dest.ugarit' })
    const route = index.routes.get('route.ugarit-emar')
    const mode = route?.modes.find((candidate) => candidate.id === 'mode.caravan')
    if (!route || !mode) throw new Error('the pack is missing the inland caravan')

    const legs = planLegs(state, route, mode, 0)
    // A leg's supplies are spent when that leg begins: departure for the first,
    // and each earlier leg's last day for the next one.
    const days = [0, ...legs.slice(0, -1).map((leg) => leg.endsAt)]
    const water = firstEmpty(
      SUPPLY_START,
      legs.map((leg, index) => ({ day: days[index] ?? 0, cost: leg.supplies.water })),
    )
    const food = firstEmpty(
      SUPPLY_START,
      legs.map((leg, index) => ({ day: days[index] ?? 0, cost: leg.supplies.food })),
    )

    expect(water).toBeLessThan(food)
    expect(water).toBeLessThan(mode.days)
    expect(food).toBe(Number.POSITIVE_INFINITY)
  })
})
