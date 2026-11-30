import { describe, expect, it } from 'vitest'

import {
  applyBaseline,
  emptyBaseline,
  findingKey,
  isoDay,
  nextEntries,
  renderBaseline,
  type BaselineEntry,
  type FindingLike,
} from './lib/quality-baseline'

const accepted: FindingLike = {
  level: 'warning',
  rule: 'character',
  entity: 'char.test',
  message: 'has no wants',
}

function baselineOf(entries: BaselineEntry[]): { version: 1; entries: BaselineEntry[] } {
  return { version: 1, entries }
}

function entry(overrides: Partial<BaselineEntry> = {}): BaselineEntry {
  return {
    tool: 'coverage',
    rule: 'character',
    entity: 'char.test',
    message: 'has no wants',
    reason: 'Accepted for the test.',
    reviewBy: '2027-01-01',
    ...overrides,
  }
}

describe('quality baseline', () => {
  it('keys a finding by tool, rule, entity, node and message', () => {
    expect(findingKey('coverage', accepted)).toBe('coverage|character|char.test||has no wants')
    expect(findingKey('copy', { ...accepted, node: 'greet' })).toBe(
      'copy|character|char.test|greet|has no wants',
    )
  })

  it('passes accepted findings and fails a new one', () => {
    const result = applyBaseline('coverage', [accepted], baselineOf([entry()]))
    expect(result.accepted).toEqual([accepted])
    expect(result.unexpected).toEqual([])

    const injected = applyBaseline(
      'coverage',
      [accepted, { ...accepted, entity: 'char.new' }],
      baselineOf([entry()]),
    )
    expect(injected.unexpected).toEqual([{ ...accepted, entity: 'char.new' }])
  })

  it('does not accept a warning baselined for another tool', () => {
    const result = applyBaseline('copy', [accepted], baselineOf([entry()]))
    expect(result.unexpected).toEqual([accepted])
  })

  it('reports a baseline entry whose finding is gone as stale, without failing', () => {
    const result = applyBaseline('coverage', [], baselineOf([entry()]))
    expect(result.stale).toEqual([entry()])
    expect(result.unexpected).toEqual([])
  })

  it('keeps an existing reason and date, and dates a new entry', () => {
    const existing = entry({ reason: 'The reviewed reason.' })
    const entries = nextEntries(
      'coverage',
      [accepted, { ...accepted, entity: 'char.new' }],
      baselineOf([existing]),
      'The new reason.',
    )
    const same = entries.find((candidate) => candidate.entity === 'char.test')
    const added = entries.find((candidate) => candidate.entity === 'char.new')
    expect(same?.reason).toBe('The reviewed reason.')
    expect(same?.reviewBy).toBe('2027-01-01')
    expect(added?.reason).toBe('The new reason.')
    expect(added?.reviewBy).toBe(isoDay(180))
  })

  it('never baselines errors', () => {
    const entries = nextEntries(
      'coverage',
      [{ ...accepted, level: 'error' }],
      emptyBaseline(),
      'reason',
    )
    expect(entries).toEqual([])
  })

  it('writes a stable, sorted file', () => {
    const entries = nextEntries(
      'coverage',
      [
        { ...accepted, entity: 'char.b' },
        { ...accepted, entity: 'char.a' },
      ],
      emptyBaseline(),
      'reason',
    )
    const text = renderBaseline({ version: 1, entries })
    expect(text.endsWith('\n')).toBe(true)
    expect(text.indexOf('char.a')).toBeLessThan(text.indexOf('char.b'))
    expect(JSON.parse(text).version).toBe(1)
  })
})
