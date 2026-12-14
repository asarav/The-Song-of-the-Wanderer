/**
 * Cargo arithmetic: quantity and weight only (spec §9.4).
 *
 * Every function here is a read over the save and the pack, so the tests set the save and
 * read the answer: no capacity puzzle, no item condition, and no weight a good does not
 * declare.
 */

import { describe, expect, it } from 'vitest'

import { createInitialState } from '../state'
import { testContent } from '../testing'
import {
  cargoEntry,
  cargoQuantity,
  cargoWeight,
  fits,
  freeCapacity,
  itemWeight,
  sellableQuantity,
} from './inventory'

function state() {
  return createInitialState({ seed: 'inventory', location: 'dest.ugarit', capacity: 20 })
}

describe('cargo reads', () => {
  it('reports nothing for an item the traveller does not carry', () => {
    const current = state()
    expect(cargoQuantity(current, 'good.grain')).toBe(0)
    expect(cargoEntry(current, 'good.grain')).toBeUndefined()
  })

  it('reads the entry and quantity that are actually in the hold', () => {
    const current = state()
    current.player.inventory = [{ item: 'good.grain', quantity: 3 }]

    expect(cargoEntry(current, 'good.grain')).toEqual({ item: 'good.grain', quantity: 3 })
    expect(cargoQuantity(current, 'good.grain')).toBe(3)
  })

  it('takes a good weight from the pack and treats an unknown good as one unit', () => {
    const index = testContent()
    expect(itemWeight(index, 'good.grain')).toBe(2)
    expect(itemWeight(index, 'good.unlisted')).toBe(1)
  })

  it('weighs the whole hold, ignoring what is not carried', () => {
    const index = testContent()
    const current = state()
    current.player.inventory = [
      { item: 'good.grain', quantity: 3 },
      { item: 'good.copper', quantity: 1 },
    ]

    // Grain is 2 a unit, copper 4.
    expect(cargoWeight(current, index)).toBe(10)
    expect(freeCapacity(current, index)).toBe(10)
  })

  it('never reports negative free capacity, however overloaded the hold', () => {
    const index = testContent()
    const current = state()
    current.player.inventory = [{ item: 'good.copper', quantity: 9 }]

    expect(cargoWeight(current, index)).toBe(36)
    expect(freeCapacity(current, index)).toBe(0)
  })
})

describe('what fits', () => {
  it('counts whole units the remaining capacity holds', () => {
    const index = testContent()
    const current = state()
    current.player.inventory = [{ item: 'good.grain', quantity: 3 }]

    // 20 capacity, 6 carried by the grain; three oils at 3 each fit in the 14 left.
    expect(fits(current, index, 'good.oil', 1)).toBe(4)
  })

  it('does not divide by a weightless good; the asked quantity fits whole', () => {
    const index = testContent()
    index.goods.set('good.feather', {
      id: 'good.feather',
      pack: 'pack.test',
      contentVersion: 1,
      name: 'A feather',
      art: 'art.good.feather',
      category: 'food',
      weight: 0,
      provenance: { confidence: 'fictional', sources: [], notes: 'Inventory fixture.' },
    })
    const current = state()

    expect(fits(current, index, 'good.feather', 7)).toBe(7)
  })
})

describe('what can be sold', () => {
  it('sells plain cargo and refuses a protected entry', () => {
    const current = state()
    current.player.inventory = [
      { item: 'good.grain', quantity: 2 },
      { item: 'obj.test.letter', quantity: 1, protected: true },
    ]

    expect(sellableQuantity(current, 'good.grain')).toBe(2)
    expect(sellableQuantity(current, 'obj.test.letter')).toBe(0)
    expect(sellableQuantity(current, 'good.copper')).toBe(0)
  })
})
