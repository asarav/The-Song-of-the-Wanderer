import { describe, expect, it } from 'vitest'

import { createInitialState } from './index'
import { bodyOf, presenceOf, statOf, witsOf } from './stats'

function base() {
  return createInitialState({ seed: 'stats', location: 'dest.ugarit' })
}

describe('derived conflict stats', () => {
  it('reads Body from health in the same steps the bar shows', () => {
    const state = base()
    state.player.health = 8
    expect(bodyOf(state)).toBe(4)
    state.player.health = 1
    expect(bodyOf(state)).toBe(1)
  })

  it('reads Presence from honor, in tenths of the band', () => {
    const state = base()
    state.player.honor = 50
    expect(presenceOf(state)).toBe(5)
    state.player.honor = 0
    expect(presenceOf(state)).toBe(1)
    state.player.honor = 100
    expect(presenceOf(state)).toBe(10)
  })

  it('reads Wits from fluent languages and learned deeds', () => {
    const state = base()
    expect(witsOf(state)).toBe(1)
    state.player.languages['lang.akkadian'] = { xp: 80, tier: 'fluent' }
    expect(witsOf(state)).toBe(2)
    state.player.deeds.push({
      id: 'deed.a',
      kind: 'learned',
      day: 0,
      place: 'dest.ugarit',
      subject: 'char.ugarit.amnit',
      witnesses: [],
      knowledge: [],
    })
    state.player.deeds.push({
      id: 'deed.b',
      kind: 'learned',
      day: 0,
      place: 'dest.ugarit',
      subject: 'char.ugarit.amnit',
      witnesses: [],
      knowledge: [],
    })
    expect(witsOf(state)).toBe(3)
  })

  it('dispatches by stat name', () => {
    const state = base()
    state.player.health = 6
    state.player.honor = 70
    expect(statOf(state, 'body')).toBe(3)
    expect(statOf(state, 'presence')).toBe(7)
    expect(statOf(state, 'wits')).toBe(1)
  })
})
