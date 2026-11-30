import { describe, expect, it } from 'vitest'

import { createDslContent, type ContentIndex } from '@engine/content'
import { evaluateCondition } from '@engine/dsl'
import { reduce } from '@engine/kernel'
import { RngCursor } from '@engine/rng'
import { createInitialState, SELF_UNDERSTANDINGS, type GameState } from '@engine/state'
import { deriveSelf } from '@engine/views'
import { loadContentIndex } from '@store/content'

const index: ContentIndex = loadContentIndex()
const CYPRIOT = 'dlg.cyprus.temple-votive'

const choices = {
  embraced: 'let-the-smoke-hear-yes',
  rejected: 'i-am-not-an-offering',
  investigating: 'watch-before-i-answer',
  undecided: 'i-do-not-know-what-i-am',
} as const

function state(): GameState {
  const game = createInitialState({ seed: 'stance', location: 'dest.cyprus' })
  game.narrative.pending = { kind: 'dialogue', dialogue: CYPRIOT, node: 'shrine' }
  return game
}

describe('M7b the protagonist\'s own account', () => {
  it('reaches every stance through one existing scene', () => {
    for (const stance of SELF_UNDERSTANDINGS) {
      const result = reduce(state(), { type: 'chooseChoice', choiceId: choices[stance] }, index)
      expect(result.rejected).toBeUndefined()
      expect(result.state.player.identity.selfUnderstanding.stance).toBe(stance)
      expect(result.state.player.identity.selfUnderstanding.reason.length).toBeGreaterThan(0)
      if (stance !== 'undecided') {
        expect(result.events.some((event) => event.event.type === 'StanceTaken')).toBe(true)
      }
    }
  })

  it('is idempotent and emits nothing when the stance already holds', () => {
    const first = reduce(state(), { type: 'chooseChoice', choiceId: choices.embraced }, index)
    const second = reduce(
      first.state,
      { type: 'chooseChoice', choiceId: choices.embraced },
      index,
    )
    expect(second.state.player.identity.selfUnderstanding).toEqual(
      first.state.player.identity.selfUnderstanding,
    )
    expect(second.events.some((event) => event.event.type === 'StanceTaken')).toBe(false)
  })

  it('shows one status band in the protagonist\'s voice, not a score', () => {
    const first = reduce(state(), { type: 'chooseChoice', choiceId: choices.investigating }, index)
    const view = deriveSelf(first.state, index)
    expect(view.understanding.stance).toBe('investigating')
    expect(view.understanding.label).toBe('Investigating')
    expect(view.understanding.reason).toContain('test')
    expect(view.understanding.since.length).toBeGreaterThan(0)
  })

  it('is readable by content and moves no language or reputation value', () => {
    const before = state()
    const result = reduce(before, { type: 'chooseChoice', choiceId: choices.rejected }, index)
    expect(result.state.player.languages).toEqual(before.player.languages)
    expect(result.state.player.reputation).toEqual(before.player.reputation)
    expect(
      evaluateCondition(
        { selfUnderstanding: 'rejected' },
        {
          state: result.state,
          content: createDslContent(index),
          rng: new RngCursor(result.state.rng),
        },
      ),
    ).toBe(true)
  })
})
