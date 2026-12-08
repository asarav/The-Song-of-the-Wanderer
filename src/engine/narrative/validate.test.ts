import { describe, expect, it } from 'vitest'

import { testContent } from '../testing'
import { validateCharacters } from './validate'

function brokenCharacter(patch: Record<string, unknown>) {
  const base = testContent().characters.get('char.ugarit.amnit')
  if (!base) throw new Error('the test pack must keep Amnit')
  return {
    ...testContent(),
    characters: new Map([
      ...testContent().characters,
      ['char.test.broken', { ...base, id: 'char.test.broken', ...patch }],
    ]),
  }
}

describe('character validation', () => {
  it('passes the authored test pack', () => {
    expect(validateCharacters(testContent())).toEqual([])
  })

  it('rejects a home that is not a destination', () => {
    const problems = validateCharacters(brokenCharacter({ home: 'dest.nowhere' }))
    expect(problems).toContain(
      'character "char.test.broken" lives at unknown destination "dest.nowhere"',
    )
  })

  it('rejects a language nobody speaks in this world', () => {
    const problems = validateCharacters(brokenCharacter({ languages: ['lang.nowhere'] }))
    expect(problems).toContain(
      'character "char.test.broken" speaks unknown language "lang.nowhere"',
    )
  })

  it('rejects an interpreter pair in one language or in a language that does not exist', () => {
    const same = validateCharacters(
      brokenCharacter({
        interpreter: {
          pairs: [{ from: 'lang.akkadian', to: 'lang.akkadian' }],
          fee: 2,
        },
      }),
    )
    expect(same).toContain('character "char.test.broken" has an interpreter pair in one language')

    const unknown = validateCharacters(
      brokenCharacter({
        interpreter: {
          pairs: [{ from: 'lang.akkadian', to: 'lang.nowhere' }],
          fee: 2,
        },
      }),
    )
    expect(unknown).toContain(
      'character "char.test.broken" interprets unknown language "lang.nowhere"',
    )
  })

  it('rejects a reaction to a trigger that is neither a moment nor an event', () => {
    const problems = validateCharacters(
      brokenCharacter({
        reactionRules: [{ id: 'react.test', trigger: 'evt.nowhere', response: 'warn' }],
      }),
    )
    expect(problems).toContain(
      'character "char.test.broken" reacts to "evt.nowhere", which is neither a moment, an event nor a fact',
    )
  })

  it('accepts a reaction to a structural moment and to a declared event', () => {
    const problems = validateCharacters(
      brokenCharacter({
        reactionRules: [
          { id: 'react.arrive', trigger: 'player-arrives', response: 'welcome' },
          { id: 'react.event', trigger: 'evt.ugarit.market-rumour', response: 'report' },
        ],
      }),
    )
    expect(problems.filter((problem) => problem.includes('react.'))).toEqual([])
  })

  it('rejects an itinerary that ends before it starts', () => {
    const problems = validateCharacters(
      brokenCharacter({
        itinerary: [
          { from: '1230-06-01', to: '1230-05-01', location: 'dest.cyprus', reason: 'trade' },
        ],
      }),
    )
    expect(problems).toContain(
      'character "char.test.broken" has an itinerary entry that ends before it starts',
    )
  })

  it('reports a tier over budget rather than a small cast under it', () => {
    const base = testContent().characters.get('char.ugarit.amnit')
    if (!base) throw new Error('the test pack must keep Amnit')
    const crowded = new Map(testContent().characters)
    for (let index = 0; index < 6; index += 1) {
      crowded.set(`char.test.major-${index}`, {
        ...base,
        id: `char.test.major-${index}`,
        tier: 'major' as const,
      })
    }
    const problems = validateCharacters({ ...testContent(), characters: crowded })
    expect(
      problems.some((problem) => /has \d+ major characters; the budget is 5/.test(problem)),
    ).toBe(true)
  })
})

describe('reaction vocabulary', () => {
  it('accepts the promise-broken moment, because promises are part of the world', () => {
    const problems = validateCharacters(
      brokenCharacter({
        reactionRules: [{ id: 'react.betrayal', trigger: 'promise-broken', response: 'refuse' }],
      }),
    )
    expect(problems.filter((problem) => problem.includes('promise-broken'))).toEqual([])
  })

  it('rejects a response outside the closed vocabulary at parse time', async () => {
    const { CharacterSchema } = await import('../content')
    const base = testContent().characters.get('char.ugarit.amnit')
    if (!base) throw new Error('the test pack must keep Amnit')
    const parsed = CharacterSchema.safeParse({
      ...base,
      reactionRules: [{ id: 'react.sing', trigger: 'player-arrives', response: 'sing' }],
    })
    expect(parsed.success).toBe(false)
    if (!parsed.success) {
      expect(parsed.error.issues.some((issue) => issue.path.includes('response'))).toBe(true)
    }
  })
})
