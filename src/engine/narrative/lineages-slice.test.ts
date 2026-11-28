/**
 * The slice's families across a hundred years (M6-T06, M6-T10).
 *
 * The synthetic run uses the shipped pack: three authored households, one of which has a
 * second generation. Advancing a hundred years activates that generation, applies its
 * inheritance exactly once, and leaves the first generation's people where they were.
 */

import { beforeAll, describe, expect, it } from 'vitest'

import { createDslContent } from '../content'
import type { ContentIndex } from '../content'
import { newGame } from '../kernel'
import type { KernelContext } from '../kernel'
import { RngCursor } from '../rng'
import { advanceDays } from '../time'
import { loadContent } from '../../../tools/simulate'
import { advanceGenerations, isBorn } from './families'

const HUNDRED_YEARS = 36_000 // 360-day years (START_YEAR_BCE 1230 → 1130)
const HEIR = 'char.cyprus.kinyras.ii'

let index: ContentIndex

beforeAll(async () => {
  index = await loadContent()
  expect(index.families.size).toBe(3)
})

function context(): KernelContext {
  const state = newGame({ seed: 'lineages', location: 'dest.ugarit', day: 0 }, index).state
  return {
    state,
    index,
    content: createDslContent(index),
    rng: new RngCursor(state.rng),
    events: [],
  }
}

describe('the slice families', () => {
  it('activates the authored second generation and applies its inheritance once', () => {
    const ctx = context()
    expect(ctx.state.narrative.characterStates[HEIR]).toBeUndefined()

    ctx.state = advanceDays(ctx.state, HUNDRED_YEARS)
    const activated = advanceGenerations(ctx)
    expect(activated).toBe(1)

    const heir = ctx.state.narrative.characterStates[HEIR]
    expect(heir?.flags['family.generation']).toBe(2)
    expect(heir?.flags['inherited.name']).toBe('Kinyras')
    expect(heir?.flags['inherited.trade']).toBe('smith')
    expect(heir?.flags['inherited.object']).toBe('good.palace-seal')
    expect(heir?.memory?.knows).toContain('cyprus.ada.blade-for-a-votive')
    expect(heir?.memory?.believes['cyprus.ada.blade-for-a-votive']).toBe('believed')
    expect(isBorn(index.characters.get(HEIR) ?? {}, ctx.state.calendar.day)).toBe(true)

    // A second pass is a no-op: an inheritance is applied to a person once.
    expect(advanceGenerations(ctx)).toBe(0)
    expect(
      ctx.events.filter((event) => event.type === 'InheritanceApplied').length,
    ).toBeGreaterThan(0)
  })

  it('leaves the household generation the traveller can meet in place', () => {
    const ctx = context()
    advanceGenerations(ctx)
    for (const [familyId, member] of [
      ['family.cyprus.smithy', 'char.cyprus.kinyras'],
      ['family.cyprus.shipti', 'char.cyprus.shipti'],
      ['family.ugarit.amnit', 'char.ugarit.amnit'],
    ] as const) {
      expect(index.families.get(familyId)).toBeDefined()
      expect(ctx.state.narrative.characterStates[member]?.flags['family.generation']).toBe(1)
    }
  })
})
