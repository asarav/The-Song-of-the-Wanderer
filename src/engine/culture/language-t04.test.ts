import { describe, expect, it } from 'vitest'

import { createInitialState, type LanguageState } from '../state'
import { evaluateCondition, type DslContent } from '../dsl'
import { RngCursor } from '../rng'
import {
  addLanguageXp,
  bestComprehension,
  comprehensionFor,
  relatedTierDrop,
  tierForXp,
  xpToNextTier,
} from './language'
import { accrueLanguageExposure } from './exposure'

const AKT = { basic: 15, conversational: 45, fluent: 110, deep: 240 }
const CYP = { basic: 30, conversational: 90, fluent: 200, deep: 400 }

function stateWith(
  languages: Record<
    string,
    { xp: number; tier: 'unfamiliar' | 'basic' | 'conversational' | 'fluent' | 'deep' }
  >,
) {
  const state = createInitialState({ seed: 'lang-t04', location: 'dest.ugarit' })
  state.player.languages = languages
  return state
}

const ugariticEdge = [{ language: 'lang.akkadian', intelligibility: 0.35 }]
const closeEdge = [{ language: 'lang.akkadian', intelligibility: 0.6 }]
const dialectEdge = [{ language: 'lang.akkadian', intelligibility: 0.8 }]

describe('per-language thresholds', () => {
  it('advances a trade language faster than an unrelated island tongue', () => {
    const a = addLanguageXp({ xp: 0, tier: 'unfamiliar' }, 20, AKT)
    const c = addLanguageXp({ xp: 0, tier: 'unfamiliar' }, 20, CYP)
    expect(a.language.tier).toBe('basic')
    expect(c.language.tier).toBe('unfamiliar')
    expect(c.language.xp).toBe(20)
  })

  it('moves through all five tiers at the authored thresholds', () => {
    let progress: LanguageState = { xp: 0, tier: 'unfamiliar' }
    const seen: string[] = ['unfamiliar']
    for (const [amount, tier] of [
      [15, 'basic'],
      [30, 'conversational'],
      [65, 'fluent'],
      [130, 'deep'],
    ] as const) {
      const step = addLanguageXp(progress, amount, AKT)
      progress = { xp: step.language.xp, tier: step.language.tier }
      seen.push(progress.tier)
      expect(progress.tier).toBe(tier)
    }
    expect(seen).toEqual(['unfamiliar', 'basic', 'conversational', 'fluent', 'deep'])
    expect(xpToNextTier(progress, AKT)).toBeNull()
  })

  it('reports the distance to the next tier against the authored table', () => {
    expect(xpToNextTier({ xp: 20, tier: 'basic' }, CYP)).toBe(70)
    expect(xpToNextTier({ xp: 20, tier: 'basic' }, AKT)).toBe(25)
    expect(tierForXp(110, AKT)).toBe('fluent')
    expect(tierForXp(109, AKT)).toBe('conversational')
  })
})

describe('related-language comprehension', () => {
  it('drops two tiers for a distant relative, one for a close one, none for a dialect', () => {
    expect(relatedTierDrop(0.2)).toBe(2)
    expect(relatedTierDrop(0.35)).toBe(2)
    expect(relatedTierDrop(0.6)).toBe(1)
    expect(relatedTierDrop(0.8)).toBe(0)
  })

  it('follows Ugaritic through Akkadian at a reduced tier and names its source', () => {
    const state = stateWith({ 'lang.akkadian': { xp: 140, tier: 'fluent' } })
    const understood = comprehensionFor(state, 'lang.ugaritic', ugariticEdge)
    expect(understood.tier).toBe('basic')
    expect(understood.own).toBe('unfamiliar')
    expect(understood.source).toBe('lang.akkadian')
  })

  it('never grants more than the related language itself', () => {
    const state = stateWith({ 'lang.akkadian': { xp: 25, tier: 'basic' } })
    expect(comprehensionFor(state, 'lang.ugaritic', dialectEdge).tier).toBe('basic')
    expect(comprehensionFor(state, 'lang.ugaritic', closeEdge).tier).toBe('unfamiliar')
  })

  it('keeps study ahead of a lucky relation', () => {
    const state = stateWith({
      'lang.akkadian': { xp: 140, tier: 'fluent' },
      'lang.ugaritic': { xp: 60, tier: 'conversational' },
    })
    const understood = comprehensionFor(state, 'lang.ugaritic', ugariticEdge)
    expect(understood.tier).toBe('conversational')
    expect(understood.source).toBeNull()
  })

  it('does not stack two related languages into a better reading', () => {
    const state = stateWith({
      'lang.akkadian': { xp: 60, tier: 'conversational' },
      'lang.hurrian': { xp: 140, tier: 'fluent' },
    })
    const understood = comprehensionFor(state, 'lang.ugaritic', [
      { language: 'lang.akkadian', intelligibility: 0.5 },
      { language: 'lang.hurrian', intelligibility: 0.6 },
    ])
    // Conversational Akkadian drops one tier to basic; fluent Hurrian drops one to
    // conversational. The best single edge wins; nothing adds them together.
    expect(understood.tier).toBe('conversational')
    expect(understood.source).toBe('lang.hurrian')
  })

  it('chooses the best of several spoken languages', () => {
    const state = stateWith({ 'lang.akkadian': { xp: 140, tier: 'fluent' } })
    const best = bestComprehension(state, ['lang.cypriot', 'lang.ugaritic'], (id) =>
      id === 'lang.ugaritic' ? ugariticEdge : [],
    )
    expect(best.language).toBe('lang.ugaritic')
    expect(best.tier).toBe('basic')
    expect(best.source).toBe('lang.akkadian')
  })
})

function exposureContent(): DslContent {
  return {
    hasCharacter: () => false,
    characterHome: () => undefined,
    characterAllegiance: () => undefined,
    routeExists: () => false,
    routeClosedWhen: () => undefined,
    routeEnds: () => undefined,
    itemWeight: () => 1,
    goodFragile: () => false,
    afflictionTreatments: () => [],
    seasonAt: () => undefined,
    phaseOf: () => undefined,
    languageRelated: () => [],
    languageThresholds: (id) => (id === 'lang.akkadian' ? AKT : undefined),
    languageExposure: (id) => (id === 'lang.akkadian' ? { xpPerDay: 2, cap: 30 } : null),
    destinationLanguages: (id) => (id === 'dest.ugarit' ? ['lang.akkadian'] : []),
    contract: () => undefined,
    conflict: () => undefined,
    wild: () => undefined,
    honor: () => undefined,
    collapse: () => undefined,
    power: () => undefined,
    crime: () => undefined,
    hasObject: () => false,
    objectInitial: () => undefined,
  }
}

describe('exposure learning', () => {
  it('teaches a little for every day spent there, then stops at the cap', () => {
    const state = stateWith({})
    const first = accrueLanguageExposure(state, 10, exposureContent())
    expect(first).toHaveLength(1)
    expect(state.player.languages['lang.akkadian']).toEqual({ xp: 20, tier: 'basic' })
    expect(state.player.languageExposure['lang.akkadian']).toBe(20)

    const second = accrueLanguageExposure(state, 20, exposureContent())
    expect(second[0]?.amount).toBe(10)
    expect(state.player.languages['lang.akkadian']?.xp).toBe(30)

    expect(accrueLanguageExposure(state, 5, exposureContent())).toEqual([])
    expect(state.player.languages['lang.akkadian']?.xp).toBe(30)
  })

  it('teaches nothing while on a route', () => {
    const state = stateWith({})
    state.player.location = 'route.ugarit-cyprus'
    expect(accrueLanguageExposure(state, 10, exposureContent())).toEqual([])
    expect(state.player.languageExposure).toEqual({})
  })

  it('is deterministic for the same days and content', () => {
    const a = stateWith({})
    const b = stateWith({})
    accrueLanguageExposure(a, 7, exposureContent())
    accrueLanguageExposure(b, 7, exposureContent())
    expect(a.player.languages).toEqual(b.player.languages)
    expect(a.player.languageExposure).toEqual(b.player.languageExposure)
  })
})

describe('languageAtLeast reads comprehension, not the stored tier', () => {
  it('accepts a related language at its reduced tier', () => {
    const state = stateWith({ 'lang.akkadian': { xp: 140, tier: 'fluent' } })
    const content = { ...exposureContent(), languageRelated: () => ugariticEdge }
    const ctx = { state, content, rng: new RngCursor(state.rng) }
    expect(
      evaluateCondition({ languageAtLeast: { language: 'lang.ugaritic', tier: 'basic' } }, ctx),
    ).toBe(true)
    expect(
      evaluateCondition(
        { languageAtLeast: { language: 'lang.ugaritic', tier: 'conversational' } },
        ctx,
      ),
    ).toBe(false)
  })
})
