import { describe, expect, it } from 'vitest'

import { createInitialState } from '../state'
import { testContent } from '../testing'
import { assertFact, contradictions, factAt, history, valueAt } from './facts'

const index = testContent()

function state() {
  return createInitialState({ seed: 'facts-001', location: 'dest.ugarit' })
}

describe('the facts ledger', () => {
  it('asserts a declared fact and reads it only inside its validity window', () => {
    const at = state()
    expect(assertFact(at, index, 'ugarit.gate-count', 'test', 10)).toBeNull()

    expect(factAt(at, 'ugarit.gate-count', 9)).toBeUndefined()
    expect(factAt(at, 'ugarit.gate-count', 10)).toBeDefined()
    expect(factAt(at, 'ugarit.gate-count', 999)).toBeDefined()
    expect(valueAt(at, index, 'dest.ugarit', 'gates', 10)).toBe(7)
    expect(valueAt(at, index, 'dest.ugarit', 'gates', 9)).toBeNull()
  })

  it('treats re-asserting the same fact as a no-op', () => {
    const at = state()
    assertFact(at, index, 'ugarit.gate-count', 'first', 10)
    assertFact(at, index, 'ugarit.gate-count', 'second', 12)

    expect(at.world.facts).toHaveLength(1)
    expect(at.world.facts[0]?.source).toBe('first')
  })

  it('closes the earlier record the day before a revision', () => {
    const at = state()
    index.facts.set('ugarit.gate-count-8', {
      ...(index.facts.get('ugarit.gate-count') as NonNullable<ReturnType<typeof index.facts.get>>),
      id: 'ugarit.gate-count-8',
      value: 8,
    })

    assertFact(at, index, 'ugarit.gate-count', 'old', 10)
    assertFact(at, index, 'ugarit.gate-count-8', 'new', 20)

    expect(at.world.facts).toHaveLength(2)
    expect(factAt(at, 'ugarit.gate-count', 19)?.validTo).toBe(19)
    expect(factAt(at, 'ugarit.gate-count-8', 20)).toBeDefined()
    expect(valueAt(at, index, 'dest.ugarit', 'gates', 25)).toBe(8)
    expect(history(at, index, 'dest.ugarit', 'gates')).toHaveLength(2)
  })

  it('refuses an undeclared fact with a reason instead of throwing', () => {
    const at = state()
    expect(assertFact(at, index, 'nobody.declared-this', 'test', 1)).toMatch(/undeclared/)
    expect(at.world.facts).toEqual([])
  })

  it('reports a contradiction rather than resolving it silently', () => {
    const at = state()
    const definition = index.facts.get('ugarit.gate-count')
    if (!definition) throw new Error('fixture fact missing')
    index.facts.set('ugarit.gate-count-alt', {
      ...definition,
      id: 'ugarit.gate-count-alt',
      value: 9,
    })

    // Hand-written records can overlap; the ledger must say so.
    at.world.facts.push(
      { fact: 'ugarit.gate-count', validFrom: 0, source: 'a' },
      { fact: 'ugarit.gate-count-alt', validFrom: 5, source: 'b' },
    )

    expect(contradictions(at, index, 10).join('\n')).toMatch(/two live facts/)
  })

  it('reports an exclusive pair holding at once', () => {
    const at = state()
    const definition = index.facts.get('ugarit.gate-count')
    if (!definition) throw new Error('fixture fact missing')
    index.facts.set('dest.ugarit.alive', {
      ...definition,
      id: 'dest.ugarit.alive',
      predicate: 'alive',
      value: true,
    })
    index.facts.set('dest.ugarit.dead', {
      ...definition,
      id: 'dest.ugarit.dead',
      predicate: 'dead',
      value: true,
    })
    at.world.facts.push(
      { fact: 'dest.ugarit.alive', validFrom: 0, source: 'a' },
      { fact: 'dest.ugarit.dead', validFrom: 0, source: 'b' },
    )

    expect(contradictions(at, index, 1).join('\n')).toMatch(/both alive and dead/)
  })
})
