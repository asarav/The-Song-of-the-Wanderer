import { describe, expect, it } from 'vitest'

import type { CharacterDef } from '../content'
import { testContent } from '../testing'
import { isAt, itineraryProblems, placementOn, whereIs, whoIsAt } from './itinerary'

function amnit(overrides: Partial<CharacterDef> = {}): CharacterDef {
  const base = testContent().characters.get('char.ugarit.amnit')
  if (!base) throw new Error('the test pack must keep Amnit')
  return { ...base, ...overrides }
}

describe('itineraries', () => {
  it('places a resident at home when no entry was written', () => {
    const character = amnit({ itinerary: undefined })
    expect(whereIs(character, 90)).toBe('dest.ugarit')
    expect(isAt(character, 'dest.ugarit', 90)).toBe(true)
    expect(isAt(character, 'dest.cyprus', 90)).toBe(false)
  })

  it('places a visitor where the entry says, between its dates', () => {
    const character = amnit({
      itinerary: [
        {
          from: '1230-04-01',
          to: '1230-04-20',
          location: 'dest.cyprus',
          reason: 'trade',
          route: 'route.ugarit-cyprus',
        },
      ],
    })
    expect(whereIs(character, 100)).toBe('dest.cyprus')
    expect(placementOn(character, 100)?.reason).toBe('trade')
    expect(isAt(character, 'dest.cyprus', 100)).toBe(true)
    expect(isAt(character, 'dest.ugarit', 100)).toBe(false)
  })

  it('treats time at sea as absent from every destination', () => {
    const character = amnit({
      itinerary: [{ from: '1230-04-01', to: '1230-04-10', location: 'at-sea', reason: 'trade' }],
    })
    expect(isAt(character, 'dest.ugarit', 95)).toBe(false)
    expect(isAt(character, 'dest.cyprus', 95)).toBe(false)
  })

  it('falls back to home after the last authored entry ends', () => {
    const character = amnit({
      itinerary: [
        { from: '1230-04-01', to: '1230-04-10', location: 'dest.cyprus', reason: 'trade' },
      ],
    })
    expect(whereIs(character, 200)).toBe('dest.ugarit')
  })

  it('reports two entries covering the same day', () => {
    const problems = itineraryProblems(
      amnit({
        itinerary: [
          { from: '1230-04-01', to: '1230-04-20', location: 'dest.cyprus', reason: 'trade' },
          { from: '1230-04-10', to: '1230-04-30', location: 'dest.ugarit', reason: 'family' },
        ],
      }),
    )
    expect(problems.some((problem) => problem.includes('in two places on the same day'))).toBe(true)
  })

  it('lists who is present at a destination on a day, in id order', () => {
    const index = testContent()
    const present = whoIsAt(index, 'dest.ugarit', 90).map((character) => character.id)
    expect(present.length).toBeGreaterThan(0)
    expect([...present].sort()).toEqual(present)
    for (const character of whoIsAt(index, 'dest.ugarit', 90)) {
      expect(isAt(character, 'dest.ugarit', 90)).toBe(true)
    }
  })
})
