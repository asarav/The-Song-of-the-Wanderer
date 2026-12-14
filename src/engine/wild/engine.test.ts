import { describe, expect, it } from 'vitest'

import { RngCursor } from '../rng'
import { createInitialState } from '../state'
import { WildPlaceSchema, type WildScene } from './schema'
import { applyWildYield, openWild, resolveWildAction } from './engine'

const def = WildPlaceSchema.parse({
  id: 'wild.test',
  name: 'The test place',
  geo: { lon: 35.6, lat: 35.6 },
  title: 'A test wood',
  kind: 'forest',
  actions: ['forage', 'hunt'],
  variants: [
    { id: 'variant.wild.test.day', weight: 2, title: 'Under the pines', text: 'Quiet.' },
    {
      id: 'variant.wild.test.collapse',
      weight: 1,
      when: { collapsed: true },
      title: 'After the collapse',
      text: 'No carts on this road.',
    },
  ],
})

const scene = (seed: string): WildScene => ({
  ...openWild(new RngCursor(start(seed).rng), def, () => true).state,
})

function start(seed: string) {
  const state = createInitialState({ seed, location: 'dest.ugarit' })
  state.narrative.pending = null
  return state
}

describe('wild places', () => {
  it('picks one authored variant the same way twice, from clamped conditions', () => {
    const first = openWild(new RngCursor(start('wild-open-1').rng), def, () => false)
    const second = openWild(new RngCursor(start('wild-open-1').rng), def, () => false)

    // The collapse variant is clamped out, so the open day is the only pool.
    expect(first.variant).toBe('variant.wild.test.day')
    expect(second).toEqual(first)
    expect(first.state.taken).toBe(0)
  })

  it('never opens a conflict', () => {
    const state = start('wild-open-2')
    state.narrative.wild = scene('wild-open-2')

    expect(state.narrative.conflict).toBeNull()
  })

  it('forage feeds and hunt sells, the same way twice', () => {
    const foraged = resolveWildAction(def, 'forage', new RngCursor(start('wild-gather-1').rng))
    const foragedAgain = resolveWildAction(def, 'forage', new RngCursor(start('wild-gather-1').rng))
    const hunted = resolveWildAction(def, 'hunt', new RngCursor(start('wild-gather-1').rng))

    expect(foraged).toEqual(foragedAgain)
    expect(foraged.food).toBeGreaterThan(0)
    expect(hunted.silver).toBeGreaterThan(0)

    const state = start('wild-gather-1')
    const beforeFood = state.player.food
    const beforeMoney = state.player.money
    const sceneState = scene('wild-gather-1')
    applyWildYield(state, def, sceneState, foraged)
    applyWildYield(state, def, sceneState, hunted)

    expect(state.player.food).toBeGreaterThan(beforeFood)
    expect(state.player.money).toBeGreaterThan(beforeMoney)
    expect(state.narrative.conflict).toBeNull()
  })

  it('gives knowledge only on the first gather', () => {
    const gift = WildPlaceSchema.parse({ ...def, knowledge: 'journal.slice.aim-crossing' })
    const state = start('wild-gift')
    const sceneState = scene('wild-gift')

    applyWildYield(state, gift, sceneState, { food: 1 })
    const first = state.knowledge.journalEntries.length
    applyWildYield(state, gift, { ...sceneState, taken: 1 }, { food: 1 })

    expect(first).toBe(1)
    expect(state.knowledge.journalEntries).toHaveLength(1)
  })
})
