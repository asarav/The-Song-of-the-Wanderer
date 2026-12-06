import { describe, expect, it } from 'vitest'

import { loadContentIndex } from '@store/content'

import { portraitBriefProblems } from './portraitBriefs'

const index = loadContentIndex()
const real = [...index.characters.values()].map((character) => ({
  id: character.id,
  destination: character.home,
  culture: character.culture,
  appearance: character.appearance ?? '',
}))

describe('portrait briefs', () => {
  it('names hair, garment, fastening, hands and culture for every character', () => {
    expect(portraitBriefProblems(real)).toEqual([])
  })

  it('fails on a duplicated brief', () => {
    const twin = real[0]!
    const problems = portraitBriefProblems([
      twin,
      { ...twin, id: 'char.test.copy' },
    ])
    expect(problems.some((problem) => problem.includes('shares a brief'))).toBe(true)
  })

  it('fails when two people in one destination share a head and garment', () => {
    const problems = portraitBriefProblems([
      {
        id: 'a',
        destination: 'dest.test',
        appearance:
          'A head-cloth and a fringed linen tunic pinned at the shoulders, holding a clay cup.',
      },
      {
        id: 'b',
        destination: 'dest.test',
        appearance:
          'A head-cloth and a coarse wool tunic tied with a cord, holding a clay cup.',
      },
    ])
    expect(problems.some((problem) => problem.includes('same head and garment'))).toBe(true)
  })

  it('fails a Hittite brief with no Hittite dress', () => {
    const problems = portraitBriefProblems([
      {
        id: 'h',
        destination: 'dest.hattusa',
        culture: 'culture.anatolia.hittite',
        appearance:
          'A shaved head and a plain linen tunic pinned with a bone pin, holding a clay cup.',
      },
    ])
    expect(problems.some((problem) => problem.includes('culture.anatolia.hittite'))).toBe(true)
  })

  it('fails a brief with no separating feature', () => {
    const problems = portraitBriefProblems([
      {
        id: 'plain',
        destination: 'dest.test',
        appearance: 'A head-cloth and a linen tunic pinned at the shoulder, one hand at rest.',
      },
    ])
    expect(problems).toContain('plain: brief names no separating feature')
  })

  it('fails a brief with no hair or no garment', () => {
    const problems = portraitBriefProblems([
      { id: 'x', destination: 'dest.test', appearance: 'A tall person.' },
    ])
    expect(problems).toContain('x: brief names no hair or headwear')
    expect(problems).toContain('x: brief names no garment')
  })

  it('fails a brief that names modern hardware instead of the period substitute', () => {
    const problems = portraitBriefProblems([
      {
        id: 'm',
        destination: 'dest.test',
        appearance:
          'A head-cloth and a linen tunic with bone buttons and a leather belt buckle, holding a pencil.',
      },
    ])
    expect(problems).toContain('m: brief names a modern button')
    expect(problems).toContain('m: brief names a modern buttons')
    expect(problems).toContain('m: brief names a modern buckle')
    expect(problems).toContain('m: brief names a modern pencil')
  })

  it('fails a brief that never says how the garment is closed', () => {
    const problems = portraitBriefProblems([
      {
        id: 'f',
        destination: 'dest.test',
        appearance: 'A head-cloth and a fringed linen tunic, holding a clay cup.',
      },
    ])
    expect(problems).toContain('f: brief does not say how the garment is closed')
  })

  it('fails a brief that gives the hands nothing to do', () => {
    const problems = portraitBriefProblems([
      {
        id: 'p',
        destination: 'dest.test',
        appearance: 'A head-cloth and a linen tunic tied with a cord at the waist.',
      },
    ])
    expect(problems).toContain('p: brief gives the hands nothing to do')
  })
})
