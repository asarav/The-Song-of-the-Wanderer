import { describe, expect, it } from 'vitest'

import type { ContentIndex } from '../content'
import { createInitialState } from '../state'
import { addressFor, speakerPresentAt } from './address'

const forms = {
  characters: new Map([
    ['char.test.speaker', { culture: 'culture.test' }],
    ['char.test.bare', {}],
  ]),
  cultures: new Map([
    [
      'culture.test',
      {
        address: [
          {
            id: 'address.test.stranger',
            audience: 'stranger',
            text: 'A stranger.',
            register: 'plain',
          },
          { id: 'address.test.guest', audience: 'guest', text: 'A guest.', register: 'formal' },
          {
            id: 'address.test.household',
            audience: 'household',
            text: 'One of ours.',
            register: 'familiar',
          },
        ],
      },
    ],
  ]),
} as unknown as ContentIndex

function fresh(location = 'dest.ugarit') {
  return createInitialState({ seed: 'address', location })
}

describe('address forms', () => {
  it('uses the form the culture authored for this audience', () => {
    const state = fresh()

    expect(addressFor(state, forms, 'char.test.speaker', 'guest')).toBe('A guest.')
    expect(addressFor(state, forms, 'char.test.speaker', 'stranger')).toBe('A stranger.')
  })

  it('says something different to a stranger and to a guest', () => {
    const state = fresh()

    expect(addressFor(state, forms, 'char.test.speaker', 'stranger')).not.toBe(
      addressFor(state, forms, 'char.test.speaker', 'guest'),
    )
  })

  it('falls back to the familiar register for someone trusted, and plain otherwise', () => {
    const state = fresh()
    // No form for this audience: a stranger gets the plain register.
    expect(addressFor(state, forms, 'char.test.speaker', 'peer')).toBe('A stranger.')

    state.narrative.relationships['char.test.speaker'] = {
      trust: 4,
      affection: 0,
      obligation: 0,
      fear: 0,
      respect: 0,
    }
    expect(addressFor(state, forms, 'char.test.speaker', 'peer')).toBe('One of ours.')
  })

  it('returns nothing for a speaker with no culture or no forms', () => {
    const state = fresh()
    expect(addressFor(state, forms, 'char.nobody', 'guest')).toBeNull()
    expect(addressFor(state, forms, 'char.test.bare', 'guest')).toBeNull()
  })
})

describe('who is here to be addressed', () => {
  it('shows a line only where the speaker actually is', () => {
    const present = {
      characters: new Map([['char.test.speaker', { home: 'dest.ugarit' }]]),
    } as unknown as ContentIndex

    expect(speakerPresentAt(fresh('dest.ugarit'), present, 'char.test.speaker')).toBe(true)
    expect(speakerPresentAt(fresh('dest.cyprus'), present, 'char.test.speaker')).toBe(false)
    expect(speakerPresentAt(fresh(), present, 'char.nobody')).toBe(false)
  })

  it('does not address the dead', () => {
    const state = fresh()
    state.narrative.characterStates['char.test.speaker'] = { status: 'dead' } as never
    const present = {
      characters: new Map([['char.test.speaker', { home: 'dest.ugarit' }]]),
    } as unknown as ContentIndex

    expect(speakerPresentAt(state, present, 'char.test.speaker')).toBe(false)
  })
})
