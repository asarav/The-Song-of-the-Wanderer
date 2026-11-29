import { describe, expect, it } from 'vitest'

import { createInitialState } from '../state'
import { testContent } from '../testing'
import {
  deriveCharacterIndex,
  deriveCodex,
  deriveFactions,
  deriveJournal,
  deriveLanguages,
  formatRegard,
} from './readModels'

const index = testContent()

function state() {
  return createInitialState({
    seed: 'read-models-001',
    location: 'dest.ugarit',
    money: 10,
    capacity: 20,
    knownDestinations: ['dest.ugarit'],
    knownRoutes: [],
  })
}

describe('language read model', () => {
  it('lists a language the traveller only follows through a relative, as not studied', () => {
    const akkadian = index.languages.get('lang.akkadian')
    const ugaritic = index.languages.get('lang.ugaritic')
    if (!akkadian || !ugaritic) throw new Error('the test pack must keep both languages')
    const related = {
      ...index,
      languages: new Map(index.languages).set('lang.ugaritic', {
        ...ugaritic,
        related: [{ language: 'lang.akkadian', intelligibility: 0.5 }],
      }),
    }
    const game = state()
    game.player.languages = { 'lang.akkadian': { xp: 140, tier: 'fluent' } }

    const languages = deriveLanguages(game, related)
    expect(languages.map((entry) => entry.id)).toEqual(['lang.akkadian', 'lang.ugaritic'])
    expect(languages[1]).toMatchObject({
      tier: 'conversational',
      ownTier: 'unfamiliar',
      through: 'Akkadian',
      studied: false,
      xp: 0,
      nextTier: null,
    })
  })
})

describe('faction standing', () => {
  it('surfaces a dimension even when standing itself is still zero', () => {
    const game = state()
    game.narrative.factions['faction.ugarit.merchants'] = {
      trust: 1,
      favour: 0,
      obligation: 0,
      standing: 0,
      suspicion: 0,
    }

    const [merchants] = deriveFactions(game, index)
    expect(merchants?.standing).toBe(0)
    expect(merchants?.band).toBe('unproven')
    expect(merchants?.regard).toEqual([{ dimension: 'trust', label: 'trust', value: 1 }])
    expect(formatRegard(merchants?.regard ?? [])).toBe('trust +1')
  })

  it('shows every recorded dimension, so no outcome is hidden', () => {
    const game = state()
    game.narrative.factions['faction.ugarit.merchants'] = {
      trust: 2,
      favour: -1,
      obligation: 3,
      standing: 1,
      suspicion: 1,
    }

    const [merchants] = deriveFactions(game, index)
    const recorded = Object.entries(game.narrative.factions['faction.ugarit.merchants'] ?? {})
      .filter(([key, value]) => key !== 'standing' && key !== 'phase' && value !== 0)
      .map(([key]) => key)

    expect(merchants?.regard.map((entry) => entry.dimension).sort()).toEqual(recorded.sort())
    expect(formatRegard(merchants?.regard ?? [])).toBe(
      'trust +2 · favor -1 · obligation +3 · suspicion +1',
    )
  })

  it('says nothing about a faction that has not recorded a dimension', () => {
    const game = state()
    game.narrative.factions['faction.ugarit.merchants'] = {
      trust: 0,
      favour: 0,
      obligation: 0,
      standing: 0,
      suspicion: 0,
    }

    const [merchants] = deriveFactions(game, index)
    expect(merchants?.regard).toEqual([])
    expect(formatRegard(merchants?.regard ?? [])).toBe('')
  })
})

describe('journal order', () => {
  it('puts the newest entry first, where the reader opens the book', () => {
    const game = state()
    const ids = [...index.journal.keys()].slice(0, 2)
    if (ids.length < 2) throw new Error('test journal needs two entries')
    game.knowledge.journalEntries = [...ids]

    expect(deriveJournal(game, index).map((entry) => entry.id)).toEqual([...ids].reverse())
  })
})

describe('codex shelf', () => {
  it('says which shelf an entry sits on, so the index can group it', () => {
    const [entry] = deriveCodex(state(), index)
    expect(entry?.category).toBe('place')
  })
})

describe('people regard', () => {
  it('surfaces the obligation a person actually carries', () => {
    const game = state()
    game.knowledge.characterIndex['char.ugarit.amnit'] = {
      name: 'Amnit',
      notes: [],
    }
    game.narrative.relationships['char.ugarit.amnit'] = {
      trust: 1,
      affection: 0,
      obligation: 2,
      fear: 0,
      respect: 0,
    }

    const [amnit] = deriveCharacterIndex(game, index, (day) => `day ${day}`)
    expect(amnit?.regard).toEqual([
      { dimension: 'trust', label: 'trust', value: 1 },
      { dimension: 'obligation', label: 'obligation', value: 2 },
    ])
    expect(formatRegard(amnit?.regard ?? [])).toBe('trust +1 · obligation +2')
    // The People screen prints this word instead of the scores above.
    expect(amnit?.band).toBe('neutral')
  })
})
