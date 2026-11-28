import { describe, expect, it } from 'vitest'

import { createInitialState } from '../state'
import { testContent } from '../testing'
import { deriveRumors, variantFor } from '../world'

const index = testContent()

function state() {
  return createInitialState({ seed: 'rumors-001', location: 'dest.ugarit' })
}

describe('deriveRumors', () => {
  it('shows only what the traveller was told, with its source and reliability', () => {
    const at = state()
    at.knowledge.entries.push({
      fact: 'ugarit.gate-count',
      learnedAt: 4,
      source: 'rumor',
      reliability: 0.6,
      belief: 'doubted',
      detail: 'A carter says the gate has seven doors.',
      rumor: 'rumor.test',
    })
    index.rumors.set('rumor.test', {
      id: 'rumor.test',
      aboutKind: 'fact',
      about: 'ugarit.gate-count',
      variants: [{ text: 'A carter says the gate has seven doors.', distortion: 0 }],
      baseDelayDays: 1,
      hops: [{ destination: 'dest.ugarit', delayDays: 1 }],
      provenance: { confidence: 'fictional', sources: [] },
    })

    const views = deriveRumors(at, index)
    expect(views).toHaveLength(1)
    expect(views[0]).toMatchObject({
      id: 'rumor.test',
      text: 'A carter says the gate has seven doors.',
      reliability: 0.6,
      belief: 'doubted',
      aboutKind: 'fact',
    })
  })

  it('is not a narration of the truth: a witnessed fact is not a rumor', () => {
    const at = state()
    at.knowledge.entries.push({
      fact: 'ugarit.gate-count',
      learnedAt: 1,
      source: 'witnessed',
      reliability: 1,
      belief: 'believed',
    })

    expect(deriveRumors(at, index)).toEqual([])
  })

  it('suppresses a duplicate telling of the same report', () => {
    const at = state()
    for (const day of [2, 3]) {
      at.knowledge.entries.push({
        fact: 'ugarit.gate-count',
        learnedAt: day,
        source: 'rumor',
        reliability: 0.5,
        belief: 'believed',
        detail: 'The same words.',
        rumor: 'rumor.test',
      })
    }
    index.rumors.set('rumor.test', {
      id: 'rumor.test',
      aboutKind: 'fact',
      about: 'ugarit.gate-count',
      variants: [{ text: 'The same words.', distortion: 0 }],
      baseDelayDays: 1,
      hops: [{ destination: 'dest.ugarit', delayDays: 1 }],
      provenance: { confidence: 'fictional', sources: [] },
    })

    expect(deriveRumors(at, index)).toHaveLength(1)
  })
})

describe('variantFor', () => {
  it('picks deterministically and respects a requirement', () => {
    const rumor = {
      id: 'rumor.test',
      aboutKind: 'fact' as const,
      about: 'ugarit.gate-count',
      variants: [
        { text: 'Faithful.', distortion: 0, requires: { season: 'season.winter' } as const },
        { text: 'Wild.', distortion: 0.8 },
      ],
      baseDelayDays: 0,
      hops: [],
      provenance: { confidence: 'fictional' as const, sources: [] },
    }

    expect(variantFor(rumor, 0, () => false).text).toBe('Wild.')
    expect(variantFor(rumor, 0, () => true).text).toBe('Faithful.')
    expect(variantFor(rumor, 0.99, () => false).text).toBe('Wild.')
  })
})
