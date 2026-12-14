import { beforeAll, describe, expect, it } from 'vitest'

import type { ContentIndex } from '../src/engine/content'
import { createInitialState } from '../src/engine/state'
import type { GameState } from '../src/engine/state'
import { reduce } from '../src/engine/kernel/reduce'
import { project } from '../src/engine/geo'
import { isUnknownGround, quoteExplore } from '../src/engine/world'
import { loadContent } from './simulate'

/**
 * The chart quotes a marked point both ways before the mark is taken. The walk takes the
 * landfall over land, the boat takes it over water, and each has its own pace, so the two
 * quotations differ for the same point rather than sharing one number.
 */
// Marks are lon/lat projected by the same sheet the chart draws, so a wider sheet does
// not move the test's points off the ground they were chosen for.
// Open water south-west of Cyprus, clear of the Cilician coast road that Tarsus draws.
const SEA_NEAR_CYPRUS = project({ lon: 32.2, lat: 35.9 })
const INLAND_NEAR_EMAR = project({ lon: 37.92, lat: 35.28 })
const BYBLOS_MARK = project({ lon: 36, lat: 34 })
const UGARIT_MARK = project({ lon: 35.78, lat: 35.6 })
// The same Taurus wall, one range west of the Cilician gates and off every drawn road.
const HIGH_GROUND = project({ lon: 32, lat: 36 })

let index: ContentIndex
let state: GameState

beforeAll(async () => {
  index = await loadContent()
  state = createInitialState({
    seed: 'quote-test',
    location: 'dest.ugarit',
    money: 40,
    capacity: 20,
    languages: { 'lang.akkadian': { xp: 25, tier: 'basic' } },
    knownDestinations: ['dest.ugarit', 'dest.cyprus', 'dest.emar'],
    knownRoutes: [],
  })
})

describe('a marked point, quoted both ways', () => {
  it('reaches a landfall over water only by boat, in its own days', () => {
    const quote = quoteExplore(state, index, SEA_NEAR_CYPRUS)
    expect(quote.boat.days).toBeGreaterThan(0)
    expect(quote.boat.landfall).toBe('The Cypriot harbor')
    expect(quote.foot.days).toBeNull()
    expect(quote.foot.reason).toMatch(/water/i)
  })

  it('reaches a landfall over land only on foot, in its own days', () => {
    const quote = quoteExplore(state, index, INLAND_NEAR_EMAR)
    expect(quote.foot.days).toBeGreaterThan(0)
    expect(quote.foot.landfall).toBe('Emar')
    expect(quote.boat.days).toBeNull()
    expect(quote.boat.reason).toMatch(/land/i)
  })

  it('quotes fewer days by boat than on foot where both ways are drawn', () => {
    // Byblos has a coast road and a sea lane from Ugarit, so one land mark is reached
    // both ways and the two quotations are the same journey at two paces.
    const quote = quoteExplore(state, index, BYBLOS_MARK)
    expect(quote.foot.landfall).toBe('Byblos')
    expect(quote.boat.landfall).toBe('Byblos')
    expect(quote.foot.days).toBeGreaterThan(0)
    expect(quote.boat.days).toBeGreaterThan(0)
    expect(quote.boat.days!).toBeLessThan(quote.foot.days!)
  })

  it('refuses a line over high ground with no known pass', () => {
    const inland = createInitialState({
      seed: 'quote-mountain',
      location: 'dest.hattusa',
      money: 40,
      capacity: 20,
      languages: { 'lang.akkadian': { xp: 25, tier: 'basic' } },
      knownDestinations: ['dest.hattusa', 'dest.kadesh'],
      knownRoutes: [],
    })
    const quote = quoteExplore(inland, index, HIGH_GROUND)
    expect(quote.foot.days).toBeNull()
    expect(quote.foot.reason).toMatch(/high ground/i)
  })

  it('tells seen ground from a point in the fog', () => {
    expect(isUnknownGround(state, index, UGARIT_MARK)).toBe(false)
    expect(isUnknownGround(state, index, { x: 10, y: 90 })).toBe(true)
  })

  it('spends exactly the days it quoted, both ways, and lands at that landfall', () => {
    for (const mode of ['boat', 'foot'] as const) {
      const start = createInitialState({
        seed: `quote-spend-${mode}`,
        location: 'dest.ugarit',
        money: 40,
        capacity: 20,
        languages: { 'lang.akkadian': { xp: 25, tier: 'basic' } },
        knownDestinations: ['dest.ugarit', 'dest.byblos'],
        knownRoutes: [],
      })
      // The opening crossing needs a captain who knows the traveller.
      start.player.flags['met.tiro'] = true
      const quote = quoteExplore(start, index, BYBLOS_MARK)[mode]
      expect(quote.days).not.toBeNull()

      const result = reduce(start, { type: 'explore', ...BYBLOS_MARK, mode }, index)
      expect(result.rejected?.reason).toBeUndefined()

      // The plan the command starts is the number the chart quoted, to the day.
      const journey = result.state.narrative.journey
      expect(journey).not.toBeNull()
      expect(journey!.arrivesAt - journey!.departedAt).toBe(quote.days)

      // A scene on the road pauses the passage, so drive it to the rail the way the
      // screen does: answer what is in front of you, then let the days run.
      let current = result.state
      for (let step = 0; step < 24 && current.narrative.journey; step += 1) {
        const command = current.narrative.pending
          ? ({ type: 'resolveEncounter', choice: 0 } as const)
          : ({ type: 'advanceTime', days: 1 } as const)
        const next = reduce(current, command, index)
        if (next.rejected) throw new Error(`${mode}: ${next.rejected.reason}`)
        current = next.state
      }
      expect(current.narrative.journey).toBeNull()
      const spent = current.calendar.day - start.calendar.day
      expect(spent, `${mode} spent a different count than it quoted`).toBe(quote.days)
      expect(current.player.location).toBe('dest.byblos')
    }
  })

  it('quotes the food and water the passage spends, and spends exactly that', () => {
    // The bread the departure buys: the one authored food grant a crossing opens with.
    const departure = index.dialogues.get('dlg.road.departure')
    const bread = Math.max(
      0,
      ...Object.values(departure?.nodes ?? {}).flatMap((node) =>
        node.choices.map((choice) =>
          (choice.effects ?? []).reduce(
            (sum, effect) => sum + ('food' in effect ? (effect.food ?? 0) : 0),
            0,
          ),
        ),
      ),
    )
    for (const mode of ['boat', 'foot'] as const) {
      // These seeds draw only road scenes that leave the jar alone, so the difference
      // between departure and arrival is the passage itself.
      const start = createInitialState({
        seed: mode === 'boat' ? 'quiet-boat-1' : 'quiet-foot-0',
        location: 'dest.ugarit',
        money: 40,
        capacity: 20,
        languages: { 'lang.akkadian': { xp: 25, tier: 'basic' } },
        knownDestinations: ['dest.ugarit', 'dest.byblos'],
        // The sea lane is drawn for the boat; the coast road is drawn for both.
        knownRoutes: mode === 'boat' ? ['route.ugarit-byblos-sea'] : [],
      })
      start.player.flags['met.tiro'] = true
      // Enough in the jar that a passage is affordable and no grain is opened, and no
      // more than the jar holds, so nothing is clamped away under the test.
      start.player.food = 8
      start.player.water = 8

      const quote = quoteExplore(start, index, BYBLOS_MARK)[mode]
      expect(quote.days).not.toBeNull()
      expect(quote.food).toBeGreaterThan(0)
      expect(quote.water).toBeGreaterThan(0)
      expect(quote.shortFood).toBe(0)
      expect(quote.shortWater).toBe(0)

      const result = reduce(start, { type: 'explore', ...BYBLOS_MARK, mode }, index)
      expect(result.rejected?.reason).toBeUndefined()
      const legs = result.state.narrative.journey?.legs ?? []
      const planned = legs.reduce(
        (sum, leg) => ({
          food: sum.food + leg.supplies.food,
          water: sum.water + leg.supplies.water,
        }),
        { food: 0, water: 0 },
      )
      // The quote prices the very legs the command starts.
      expect(quote.food).toBe(planned.food)
      expect(quote.water).toBe(planned.water)
      // Departure charges the legs it reaches at once, so the jar never goes below the
      // plan it was quoted, and the whole plan is paid by the time the crossing ends.
      expect(start.player.food - result.state.player.food).toBeLessThanOrEqual(quote.food)
      expect(start.player.water - result.state.player.water).toBeLessThanOrEqual(quote.water)

      let current = result.state
      for (let step = 0; step < 24 && current.narrative.journey; step += 1) {
        const command = current.narrative.pending
          ? ({ type: 'resolveEncounter', choice: 0 } as const)
          : ({ type: 'advanceTime', days: 1 } as const)
        const next = reduce(current, command, index)
        if (next.rejected) throw new Error(`${mode}: ${next.rejected.reason}`)
        current = next.state
      }
      expect(current.narrative.journey).toBeNull()
      // The plan is paid in full over the crossing, and the road's own scenes may spend
      // more. One authored scene puts food back: the setting-out beat buys bread (R9), so
      // the jar may finish that much above the plan the quote priced, and no higher.
      expect(
        start.player.food - current.player.food,
        `${mode} food charged`,
      ).toBeGreaterThanOrEqual(quote.food - bread)
      expect(
        start.player.water - current.player.water,
        `${mode} water charged`,
      ).toBeGreaterThanOrEqual(quote.water)
      // No later scene puts food in the jar either, except the same bread the first one bought.
      expect(current.player.food).toBeLessThanOrEqual(result.state.player.food + bread)
      expect(current.player.water).toBeLessThanOrEqual(result.state.player.water)
    }
  })

  it('calls out a shortfall before the traveller leaves', () => {
    const poor = createInitialState({
      seed: 'quote-short',
      location: 'dest.ugarit',
      money: 40,
      capacity: 20,
      languages: { 'lang.akkadian': { xp: 25, tier: 'basic' } },
      knownDestinations: ['dest.ugarit', 'dest.byblos'],
      knownRoutes: [],
    })
    poor.player.food = 1
    poor.player.water = 0

    const quote = quoteExplore(poor, index, BYBLOS_MARK).foot
    expect(quote.days).not.toBeNull()
    // The gap is named with the same numbers the plan will charge, not hidden.
    expect(quote.shortFood).toBe(Math.max(0, quote.food - 1))
    expect(quote.shortWater).toBe(quote.water)
    expect(quote.shortWater).toBeGreaterThan(0)
  })

  it('refuses the ground underfoot both ways', () => {
    const quote = quoteExplore(state, index, UGARIT_MARK)
    expect(quote.foot.reason).toMatch(/standing on/i)
    expect(quote.boat.reason).toMatch(/standing on/i)
  })
})
