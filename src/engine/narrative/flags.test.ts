import { describe, expect, it } from 'vitest'

import { newGame } from '../kernel'
import { testContent } from '../testing'
import { characterFlag, characterSlug } from './flags'

function state() {
  return newGame({ seed: 'flags', location: 'dest.ugarit' }, testContent()).state
}

describe('character flags', () => {
  it('reads the local part of a character id', () => {
    expect(characterSlug('char.ugarit.amnit')).toBe('amnit')
  })

  it('falls back to the player flag the slice authored', () => {
    const game = state()
    game.player.flags['amnit.harbour'] = true
    expect(characterFlag(game, 'char.ugarit.amnit', 'harbour')).toBe(true)
  })

  it('prefers the character’s own flag when both are set', () => {
    const game = state()
    game.player.flags['amnit.harbour'] = false
    game.narrative.characterStates['char.ugarit.amnit'] = {
      status: 'alive',
      location: 'dest.ugarit',
      age: 'unknown',
      relationships: {},
      flags: { harbour: true },
      memory: { knows: [], believes: {} },
    }
    expect(characterFlag(game, 'char.ugarit.amnit', 'harbour')).toBe(true)
  })

  it('answers undefined when neither is set', () => {
    expect(characterFlag(state(), 'char.ugarit.amnit', 'unknown-flag')).toBeUndefined()
  })
})
