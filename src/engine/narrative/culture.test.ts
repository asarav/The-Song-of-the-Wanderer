import { describe, expect, it } from 'vitest'

import type { ContentIndex } from '../content'
import {
  nameFitsCulture,
  validateCastCultures,
  validateNaming,
  validateUniqueNames,
} from './culture'

const elements = ['amn', 'belet', 'sib', 'tir', 'yad']

function indexWith(
  name: string,
  exceptions: { character: string; reason: string }[] = [],
): ContentIndex {
  return {
    characters: new Map([
      ['char.test.speaker', { id: 'char.test.speaker', name, culture: 'culture.test' }],
    ]),
    cultures: new Map([
      [
        'culture.test',
        {
          names: { order: 'given-first', elements, theophoric: [], pattern: 'short', exceptions },
        },
      ],
    ]),
  } as unknown as ContentIndex
}

describe('name fitting', () => {
  it('accepts a name built from the stock', () => {
    expect(nameFitsCulture('Amnit', elements)).toBe(true)
    expect(nameFitsCulture('Sibtu', elements)).toBe(true)
  })

  it('refuses a name from nowhere near the stock', () => {
    expect(nameFitsCulture('Kevin', elements)).toBe(false)
    expect(nameFitsCulture('', elements)).toBe(false)
  })

  it('ignores case and diacritics', () => {
    expect(nameFitsCulture('Bēlet', elements)).toBe(true)
  })
})

describe('naming validator', () => {
  it('passes a character whose name fits', () => {
    expect(validateNaming(indexWith('Yada'))).toEqual([])
  })

  it('fails an anachronistic name with the character and the culture', () => {
    const problems = validateNaming(indexWith('Kevin'))
    expect(problems).toHaveLength(1)
    expect(problems[0]).toContain('char.test.speaker')
    expect(problems[0]).toContain('culture.test')
  })

  it('accepts a listed exception, which must carry a reason', () => {
    const excused = indexWith('Kevin', [
      { character: 'char.test.speaker', reason: 'A name from the player, carried in from outside' },
    ])
    expect(validateNaming(excused)).toEqual([])
  })

  it('does not excuse a character it does not name', () => {
    const other = indexWith('Kevin', [
      { character: 'char.test.elseone', reason: 'Not this character' },
    ])
    expect(validateNaming(other)).toHaveLength(1)
  })
})

interface FixtureCharacter {
  id: string
  name: string
  born?: string
  family?: string
  culture?: string
  home?: string
}

function castIndex(
  characters: FixtureCharacter[],
  destinations: Record<string, { cultures?: string[] }> = {},
  cultures: string[] = ['culture.test'],
): ContentIndex {
  return {
    characters: new Map(
      characters.map((character) => [
        character.id,
        { home: 'dest.test', ...character },
      ]),
    ),
    cultures: new Map(cultures.map((culture) => [culture, { id: culture, names: undefined }])),
    destinations: new Map(Object.entries(destinations)),
  } as unknown as ContentIndex
}

describe('unique names', () => {
  it('fails two people who share a name without a numeral', () => {
    const problems = validateUniqueNames(
      castIndex([
        { id: 'a', name: 'Kinyras' },
        { id: 'b', name: 'Kinyras' },
      ]),
    )
    expect(problems).toHaveLength(1)
    expect(problems[0]).toContain('without a numeral')
  })

  it('accepts a numbered descendant in the same family, born later', () => {
    const problems = validateUniqueNames(
      castIndex([
        { id: 'a', name: 'Kinyras', born: '1230-01-01', family: 'family.smithy' },
        { id: 'b', name: 'Kinyras II', born: '1140-01-01', family: 'family.smithy' },
      ]),
    )
    expect(problems).toEqual([])
  })

  it('rejects a numeral whose ancestor does not exist', () => {
    const problems = validateUniqueNames(castIndex([{ id: 'a', name: 'Kinyras II' }]))
    expect(problems).toHaveLength(1)
    expect(problems[0]).toContain('no ancestor of the same name')
  })

  it('rejects a numbered descendant with no family link', () => {
    const problems = validateUniqueNames(
      castIndex([
        { id: 'a', name: 'Kinyras', born: '1230-01-01', family: 'family.smithy' },
        { id: 'b', name: 'Kinyras II', born: '1140-01-01' },
      ]),
    )
    expect(problems.some((problem) => problem.includes('shares no family'))).toBe(true)
  })

  it('rejects a second descendant numbered out of order', () => {
    const problems = validateUniqueNames(
      castIndex([
        { id: 'a', name: 'Kinyras', born: '1230-01-01', family: 'family.smithy' },
        { id: 'b', name: 'Kinyras III', born: '1140-01-01', family: 'family.smithy' },
      ]),
    )
    expect(problems.some((problem) => problem.includes('should be numbered II'))).toBe(true)
  })
})

describe('cast cultures', () => {
  const destinations = {
    'dest.test': { cultures: ['culture.test', 'culture.other'] },
  }

  it('fails a character with no culture', () => {
    const problems = validateCastCultures(
      castIndex([{ id: 'a', name: 'Amnit' }], destinations, ['culture.test', 'culture.other']),
    )
    expect(problems[0]).toContain('declares no culture')
  })

  it('fails a culture the town does not list', () => {
    const problems = validateCastCultures(
      castIndex(
        [{ id: 'a', name: 'Amnit', culture: 'culture.elsewhere' }],
        { 'dest.test': { cultures: ['culture.test'] } },
        ['culture.test', 'culture.elsewhere'],
      ),
    )
    expect(problems.some((problem) => problem.includes('does not list among its cultures'))).toBe(
      true,
    )
  })

  it('allows a listed minority but keeps the town culture a majority', () => {
    const people: FixtureCharacter[] = [
      { id: 'a', name: 'Amnit', culture: 'culture.test' },
      { id: 'b', name: 'Sibtu', culture: 'culture.test' },
      { id: 'c', name: 'Yada', culture: 'culture.test' },
      { id: 'd', name: 'Hannu', culture: 'culture.other' },
    ]
    expect(
      validateCastCultures(castIndex(people, destinations, ['culture.test', 'culture.other'])),
    ).toEqual([])
  })

  it('fails a town where the local culture is not the majority', () => {
    const people: FixtureCharacter[] = [
      { id: 'a', name: 'Amnit', culture: 'culture.test' },
      { id: 'b', name: 'Sibtu', culture: 'culture.test' },
      { id: 'c', name: 'Yada', culture: 'culture.other' },
      { id: 'd', name: 'Hannu', culture: 'culture.other' },
    ]
    const problems = validateCastCultures(
      castIndex(people, destinations, ['culture.test', 'culture.other']),
    )
    expect(problems.some((problem) => problem.includes('should hold three in four'))).toBe(true)
  })
})
