import { describe, expect, it } from 'vitest'

import type { CharacterDef, ContentIndex, EventDef } from '../content'
import { newGame } from '../kernel'
import { testContent } from '../testing'
import { auditRecurrence, validateDisplacements } from './audit'
import type { GameState } from '../state'

function character(overrides: Partial<CharacterDef> & Pick<CharacterDef, 'id'>): CharacterDef {
  return {
    name: overrides.id,
    languages: ['lang.akkadian'],
    home: 'dest.ugarit',
    tier: 'recurring',
    roles: ['merchant'],
    provenance: { confidence: 'fictional', sources: [] },
    ...overrides,
  }
}

function displacementEvent(characters: string[], to: string): EventDef {
  return {
    id: 'evt.test.displacement',
    pack: 'pack.test',
    contentVersion: 1,
    kind: 'storylet',
    title: 'A household moves',
    scope: { destinations: ['dest.ugarit'] },
    conditions: { all: [] },
    major: false,
    priority: 10,
    pool: 'market',
    tags: ['migration'],
    effects: [{ migration: { group: 'migration.test', from: 'dest.ugarit', to, characters } }],
    provenance: { confidence: 'fictional', sources: [] },
  } as EventDef
}

function withEvent(event: EventDef): ContentIndex {
  const base = testContent()
  return { ...base, events: new Map([...base.events, [event.id, event]]) }
}

function indexWith(extra: CharacterDef[]): ContentIndex {
  const base = testContent()
  return {
    ...base,
    characters: new Map([...base.characters, ...extra.map((entry) => [entry.id, entry] as const)]),
  }
}

function stateAt(index: ContentIndex, day = 0): GameState {
  return newGame({ seed: 'audit', location: 'dest.ugarit', day }, index).state
}

describe('recurrence auditor', () => {
  it('fails a dead person the itinerary still places today', () => {
    const dead = character({
      id: 'char.test.dead',
      itinerary: [{ from: '1230-01-01', location: 'dest.ugarit', reason: 'resident' }],
    })
    const index = indexWith([dead])
    const state = stateAt(index)
    state.narrative.characterStates[dead.id] = {
      status: 'dead',
      location: 'dest.ugarit',
      age: 'unknown',
      relationships: {},
      flags: {},
    }
    expect(auditRecurrence(state, index).hard).toContain(
      'character "char.test.dead" is dead but the itinerary places them at "dest.ugarit"',
    )
  })

  it('fails a move the route cannot make in the time between entries', () => {
    const traveller = character({
      id: 'char.test.traveller',
      itinerary: [
        { from: '1230-01-01', location: 'dest.ugarit', reason: 'resident' },
        {
          from: '1230-01-02',
          location: 'dest.cyprus',
          reason: 'trade',
          route: 'route.ugarit-cyprus',
        },
      ],
    })
    const index = indexWith([traveller])
    expect(auditRecurrence(stateAt(index), index).hard).toContain(
      'character "char.test.traveller" moves from "dest.ugarit" to "dest.cyprus" in 1 days; "route.ugarit-cyprus" takes at least 3',
    )
  })

  it('fails a person who appears before their birth and an age the calendar denies', () => {
    const unborn = character({ id: 'char.test.unborn', born: '1200-01-01' })
    const aged = character({ id: 'char.test.aged', born: '1230-01-01' })
    const index = indexWith([unborn, aged])
    const state = stateAt(index)
    state.narrative.characterStates[unborn.id] = {
      status: 'alive',
      location: 'dest.ugarit',
      age: 'unknown',
      relationships: {},
      flags: {},
    }
    state.narrative.characterStates[aged.id] = {
      status: 'alive',
      location: 'dest.ugarit',
      age: 40,
      relationships: {},
      flags: {},
    }

    const report = auditRecurrence(state, index)
    expect(report.hard).toContain('character "char.test.unborn" appears before their birth')
    expect(report.hard).toContain('character "char.test.aged" is 40; the calendar makes them 0')
  })

  it('reports overuse and an orphaned introduction softly', () => {
    const busy = character({
      id: 'char.test.busy',
      appearances: [
        'dlg.test.one',
        'dlg.test.two',
        'dlg.test.three',
        'dlg.test.four',
        'dlg.test.five',
      ],
    })
    const major = character({ id: 'char.test.major', tier: 'major', appearances: [] })
    const index = indexWith([busy, major])
    const report = auditRecurrence(stateAt(index), index)
    expect(report.soft).toContain('character "char.test.busy" appears in 5 scenes without an arc')
    expect(report.soft).toContain(
      'major character "char.test.major" has no scene after their introduction',
    )
    expect(report.hard).toEqual([])
  })
})

describe('displacement content', () => {
  it('accepts a migration that names a known person and destinations', () => {
    const index = withEvent(displacementEvent(['char.ugarit.amnit'], 'dest.cyprus'))
    expect(validateDisplacements(index)).toEqual([])
  })

  it('rejects a migration that names an unknown person or destination', () => {
    const index = withEvent(displacementEvent(['char.nobody'], 'dest.nowhere'))
    const problems = validateDisplacements(index)
    expect(problems).toContain(
      'event "evt.test.displacement" displaces unknown character "char.nobody"',
    )
    expect(problems).toContain(
      'event "evt.test.displacement" displaces people to unknown destination "dest.nowhere"',
    )
  })
})
