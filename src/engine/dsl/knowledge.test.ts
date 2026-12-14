import { describe, expect, it } from 'vitest'

import { RngCursor } from '../rng'
import { createInitialState, type GameState } from '../state'
import { stubContent } from '../testing'
import { evaluateCondition } from './conditions'
import { runEffects } from './effects'
import type { Effect } from './types'

const content = stubContent()

function fresh(): GameState {
  return createInitialState({ seed: 'dsl-knowledge', location: 'dest.ugarit' })
}

function run(effects: Effect[], state = fresh()) {
  return runEffects(state, effects, content, new RngCursor(state.rng))
}

/** State with the knowledge that the effect is allowed to change put back. */
function withoutKnowledge(state: GameState, before: GameState): GameState {
  return {
    ...state,
    knowledge: before.knowledge,
    player: { ...state.player, knacks: before.player.knacks },
  }
}

describe('learning a power', () => {
  it('changes knowledge and nothing else, and says so', () => {
    const state = fresh()
    const before = structuredClone(state)
    const result = run([{ learnPower: 'power.levant.baal' }], state)

    expect(result.state.knowledge.powers).toEqual(['power.levant.baal'])
    expect(result.events).toEqual([{ type: 'PowerLearned', power: 'power.levant.baal' }])
    // Strip the two things the effect is allowed to touch: the rest must be untouched.
    expect(withoutKnowledge(result.state, before)).toEqual(before)
  })

  it('is idempotent: a second hearing adds nothing and says nothing', () => {
    const first = run([{ learnPower: 'power.levant.baal' }])
    const again = run([{ learnPower: 'power.levant.baal' }], first.state)

    expect(again.state.knowledge.powers).toEqual(['power.levant.baal'])
    expect(again.events).toEqual([])
  })

  it('unlocks the codex entry that cites it', () => {
    const state = fresh()
    const locked = evaluateCondition(
      { powerKnown: 'power.levant.baal' },
      {
        state,
        content,
        rng: new RngCursor(state.rng),
      },
    )
    const learned = run([{ learnPower: 'power.levant.baal' }], state)
    const unlocked = evaluateCondition(
      { powerKnown: 'power.levant.baal' },
      {
        state: learned.state,
        content,
        rng: new RngCursor(learned.state.rng),
      },
    )

    expect(locked).toBe(false)
    expect(unlocked).toBe(true)
  })
})

describe('learning a culture', () => {
  it('is idempotent and knowledge-only', () => {
    const first = run([{ learnCulture: 'culture.levant.coastal' }])
    expect(first.state.knowledge.cultures).toEqual(['culture.levant.coastal'])
    expect(first.events).toEqual([{ type: 'CultureLearned', culture: 'culture.levant.coastal' }])

    const again = run([{ learnCulture: 'culture.levant.coastal' }], first.state)
    expect(again.events).toEqual([])
    expect(again.state.knowledge.cultures).toEqual(['culture.levant.coastal'])
  })
})

describe('hearing a work', () => {
  it('remembers which variant was heard, and the day', () => {
    const state = fresh()
    state.calendar.day = 12
    const result = run(
      [{ learnWork: { work: 'work.levant.hymn-ninshubur', variant: 'long' } }],
      state,
    )

    expect(result.state.knowledge.works['work.levant.hymn-ninshubur']).toEqual({
      learnedDay: 12,
      variant: 'long',
    })
    expect(result.events).toEqual([
      {
        type: 'WorkLearned',
        work: 'work.levant.hymn-ninshubur',
        variant: 'long',
        misquoted: false,
      },
    ])
  })

  it('keeps a misquote as a misquote, and lets a correct hearing correct it', () => {
    const heard = run([
      { learnWork: { work: 'work.levant.hymn-ninshubur', variant: 'short', misquoted: true } },
    ])
    expect(heard.state.knowledge.works['work.levant.hymn-ninshubur']?.misquoted).toBe(true)

    const corrected = run(
      [{ learnWork: { work: 'work.levant.hymn-ninshubur', variant: 'short', misquoted: false } }],
      heard.state,
    )
    expect(corrected.state.knowledge.works['work.levant.hymn-ninshubur']).toEqual({
      learnedDay: 0,
      variant: 'short',
    })
    expect(corrected.events).toEqual([])
  })

  it('never rewrites a remembered variant silently', () => {
    const heard = run([{ learnWork: { work: 'work.levant.hymn-ninshubur', variant: 'long' } }])
    const second = run(
      [{ learnWork: { work: 'work.levant.hymn-ninshubur', variant: 'short' } }],
      heard.state,
    )

    expect(second.state.knowledge.works['work.levant.hymn-ninshubur']?.variant).toBe('long')
    expect(second.events).toEqual([])
  })
})

describe('granting a knack', () => {
  it('records the reason and the day, and says so', () => {
    const state = fresh()
    state.calendar.day = 7
    const result = run(
      [{ grantKnack: { id: 'knack.customs', reason: 'Belet taught you the order of things' } }],
      state,
    )

    expect(result.state.player.knacks).toEqual([
      { id: 'knack.customs', day: 7, reason: 'Belet taught you the order of things' },
    ])
    expect(result.events).toEqual([
      {
        type: 'KnackGranted',
        knack: 'knack.customs',
        reason: 'Belet taught you the order of things',
      },
    ])
  })

  it('is idempotent, so a repeated beat cannot stack it', () => {
    const first = run([{ grantKnack: { id: 'knack.customs', reason: 'The temple' } }])
    const again = run([{ grantKnack: { id: 'knack.customs', reason: 'The temple' } }], first.state)

    expect(again.state.player.knacks).toHaveLength(1)
    expect(again.events).toEqual([])
  })

  it('is what hasKnack reads', () => {
    const before = fresh()
    const after = run([{ grantKnack: { id: 'knack.bargain', reason: 'The shrine' } }], before)
    const reads = (state: GameState) =>
      evaluateCondition(
        { hasKnack: 'knack.bargain' },
        {
          state,
          content,
          rng: new RngCursor(state.rng),
        },
      )

    expect(reads(before)).toBe(false)
    expect(reads(after.state)).toBe(true)
  })
})
