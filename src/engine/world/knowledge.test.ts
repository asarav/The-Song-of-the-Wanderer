import { describe, expect, it } from 'vitest'

import { createInitialState } from '../state'
import { testContent } from '../testing'
import { correctBelief, distrustSource, learnFact } from './knowledge'
import { deriveDayContext } from './dayContext'
import { deriveDestination } from '../views'
import { deriveRumors } from './rumors'

const index = testContent()

function state() {
  return createInitialState({ seed: 'knowledge-001', location: 'dest.ugarit' })
}

describe('learning', () => {
  it('records what was told, by whom and how reliably', () => {
    const at = state()
    const { changed, entry } = learnFact(at, {
      fact: 'ugarit.gate-count',
      source: 'told',
      reliability: 0.6,
      detail: 'Seven gates, he said.',
    })

    expect(changed).toBe(true)
    expect(entry).toMatchObject({
      fact: 'ugarit.gate-count',
      source: 'told',
      reliability: 0.6,
      belief: 'believed',
    })
    expect(at.knowledge.entries).toHaveLength(1)
  })

  it('strengthens a telling it already holds rather than duplicating it', () => {
    const at = state()
    learnFact(at, {
      fact: 'ugarit.gate-count',
      source: 'rumor',
      reliability: 0.4,
      rumor: 'rumor.x',
    })
    const second = learnFact(at, {
      fact: 'ugarit.gate-count',
      source: 'rumor',
      reliability: 0.8,
      rumor: 'rumor.x',
    })

    expect(second.changed).toBe(false)
    expect(at.knowledge.entries).toHaveLength(1)
    expect(at.knowledge.entries[0]?.reliability).toBe(0.8)
  })

  it('keeps a competing account as its own entry', () => {
    const at = state()
    learnFact(at, {
      fact: 'ugarit.gate-count',
      source: 'rumor',
      reliability: 0.5,
      detail: 'Seven.',
    })
    learnFact(at, {
      fact: 'ugarit.gate-count',
      source: 'rumor',
      reliability: 0.5,
      detail: 'None left.',
    })

    expect(at.knowledge.entries).toHaveLength(2)
  })
})

describe('belief and trust', () => {
  it('a false belief persists until it is corrected', () => {
    const at = state()
    learnFact(at, {
      fact: 'ugarit.gate-count',
      source: 'told',
      reliability: 0.9,
      belief: 'doubted',
    })

    expect(at.knowledge.entries[0]?.belief).toBe('doubted')
    expect(correctBelief(at, 'ugarit.gate-count', 'disbelieved')).toBe(1)
    expect(at.knowledge.entries[0]?.belief).toBe('disbelieved')
  })

  it('distrusting a source lowers what came from it and nothing else', () => {
    const at = state()
    learnFact(at, { fact: 'ugarit.gate-count', source: 'told', reliability: 0.8 })
    learnFact(at, { fact: 'market.talk-of-the-road-inland', source: 'witnessed', reliability: 0.8 })

    expect(distrustSource(at, 'told', 0.5)).toBe(1)
    expect(
      at.knowledge.entries.find((entry) => entry.fact === 'ugarit.gate-count')?.reliability,
    ).toBe(0.4)
    expect(
      at.knowledge.entries.find((entry) => entry.fact === 'market.talk-of-the-road-inland')
        ?.reliability,
    ).toBe(0.8)
  })
})

describe('no truth leak', () => {
  it('a scheduled event the traveller never learned of is not on the day screen', () => {
    const at = state()
    const event = [...index.events.keys()][0]
    if (!event) throw new Error('fixture event missing')
    at.world.scheduled.push({ event, dueDay: 0, source: 'test' })

    expect(deriveDayContext(at, 'region.levant', index).activeEvents).toEqual([])
  })

  it('a route the traveller never learned of is not on the destination screen', () => {
    const at = state()
    const destination = deriveDestination(at, 'dest.ugarit', index)
    expect(destination?.routes).toEqual([])
  })

  it('witnessed truth is not presented as a rumor', () => {
    const at = state()
    learnFact(at, { fact: 'ugarit.gate-count', source: 'witnessed', reliability: 1 })
    expect(deriveRumors(at, index)).toEqual([])
  })

  it('the ledger value itself is not in any read model text', () => {
    const at = state()
    at.world.facts.push({ fact: 'ugarit.gate-count', validFrom: 0, source: 'test' })

    const serialized = JSON.stringify(deriveDestination(at, 'dest.ugarit', index))
    expect(serialized).not.toContain('"value":7')
    expect(serialized).not.toContain('ugarit.gate-count')
  })
})
