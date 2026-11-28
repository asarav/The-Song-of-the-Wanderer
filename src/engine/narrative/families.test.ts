import { describe, expect, it } from 'vitest'

import { createDslContent } from '../content'
import type { CharacterDef, ContentIndex, FamilyDef } from '../content'
import { newGame } from '../kernel'
import type { KernelContext } from '../kernel'
import { RngCursor } from '../rng'
import { advanceDays } from '../time'
import { testContent } from '../testing'
import { advanceGenerations, isBorn, validateFamilies } from './families'

const DESCENDANT = 'char.cyprus.descendant'
const STORY = 'ugarit.gate-count'

function descendant(): CharacterDef {
  return {
    id: DESCENDANT,
    name: 'Kinyras',
    languages: ['lang.akkadian'],
    home: 'dest.cyprus',
    tier: 'local',
    roles: ['smith'],
    family: 'family.test.smithy',
    born: '1160-03-01',
    provenance: { confidence: 'fictional', sources: [] },
  }
}

function family(overrides: Partial<FamilyDef> = {}): FamilyDef {
  return {
    id: 'family.test.smithy',
    pack: 'pack.test',
    contentVersion: 1,
    name: 'The test smiths',
    home: 'dest.cyprus',
    generations: [
      { index: 1, members: ['char.cyprus.kinyras'], from: '1230-01-01' },
      { index: 2, members: [DESCENDANT], from: '1140-01-01' },
    ],
    inheritance: [
      {
        id: 'smithy.name',
        kind: 'name',
        from: 'char.cyprus.kinyras',
        to: DESCENDANT,
        value: 'Kinyras',
        effects: [{ money: 5 }],
        memory: { fact: STORY, belief: 'believed' },
      },
    ],
    provenance: { confidence: 'fictional', sources: [] },
    ...overrides,
  }
}

function indexWith(entry: FamilyDef): ContentIndex {
  const base = testContent()
  return {
    ...base,
    characters: new Map([...base.characters, [DESCENDANT, descendant()]]),
    families: new Map([...base.families, [entry.id, entry]]),
  }
}

function context(index: ContentIndex): KernelContext {
  const state = newGame({ seed: 'families', location: 'dest.ugarit', day: 0 }, index).state
  return { state, index, content: createDslContent(index), rng: new RngCursor(state.rng), events: [] }
}

describe('families and generations', () => {
  it('activates an authored descendant after a hundred years and applies inheritance once', () => {
    const ctx = context(indexWith(family()))
    const before = ctx.state.player.money
    expect(ctx.state.narrative.characterStates[DESCENDANT]).toBeUndefined()

    ctx.state = advanceDays(ctx.state, 36_000) // 1230 → 1130, past the 1140 generation
    const activated = advanceGenerations(ctx)

    expect(activated).toBe(1)
    const runtime = ctx.state.narrative.characterStates[DESCENDANT]
    expect(runtime?.status).toBe('alive')
    expect(runtime?.flags['family.generation']).toBe(2)
    expect(runtime?.flags['inherited.name']).toBe('Kinyras')
    expect(runtime?.memory?.knows).toContain(STORY)
    expect(ctx.state.player.money).toBe(before + 5)
    expect(ctx.events.filter((event) => event.type === 'InheritanceApplied')).toHaveLength(1)

    const again = advanceGenerations(ctx)
    expect(again).toBe(0)
    expect(ctx.state.player.money).toBe(before + 5)
    expect(ctx.events.filter((event) => event.type === 'InheritanceApplied')).toHaveLength(1)
  })

  it('leaves a later generation unborn until its authored day', () => {
    const ctx = context(indexWith(family()))
    ctx.state = advanceDays(ctx.state, 100)
    expect(advanceGenerations(ctx)).toBe(0)
    expect(ctx.state.narrative.characterStates[DESCENDANT]).toBeUndefined()
    expect(isBorn(descendant(), ctx.state.calendar.day)).toBe(false)
    expect(isBorn(descendant(), ctx.state.calendar.day + 40_000)).toBe(true)
  })

  it('rejects members, generations and inheritance the family cannot carry', () => {
    const problems = validateFamilies(
      indexWith(
        family({
          generations: [
            { index: 1, members: ['char.cyprus.kinyras', 'char.cyprus.nobody'] },
            { index: 3, members: [DESCENDANT] },
          ],
          inheritance: [
            {
              id: 'backwards',
              kind: 'debt',
              from: DESCENDANT,
              to: 'char.cyprus.kinyras',
            },
          ],
        }),
      ),
    )

    expect(problems).toContain(
      'family "family.test.smithy" generation 1 names unknown character "char.cyprus.nobody"',
    )
    expect(problems).toContain(
      'family "family.test.smithy" numbers its generations 1..2; found 3',
    )
    expect(problems).toContain('family "family.test.smithy" generation 3 has no start date')
    expect(problems).toContain(
      'family "family.test.smithy" inheritance "backwards" does not move to a later generation',
    )
  })

  it('refuses an inheritance that comes from outside the family', () => {
    const problems = validateFamilies(
      indexWith(
        family({
          inheritance: [
            { id: 'outside', kind: 'name', from: 'char.ugarit.amnit', to: DESCENDANT },
          ],
        }),
      ),
    )
    expect(problems).toContain(
      'family "family.test.smithy" inheritance "outside" comes from someone outside the family',
    )
  })
})
