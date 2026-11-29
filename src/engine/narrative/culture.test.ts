import { describe, expect, it } from 'vitest'

import type { ContentIndex } from '../content'
import { nameFitsCulture, validateNaming } from './culture'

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
