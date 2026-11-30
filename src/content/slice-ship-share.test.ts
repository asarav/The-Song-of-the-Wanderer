import { describe, expect, it } from 'vitest'

import type { ContentIndex } from '@engine/content'
import { reduce } from '@engine/kernel'
import { createInitialState, type GameState } from '@engine/state'
import { loadContentIndex } from '@store/content'

const DIALOGUE = 'dlg.cyprus.kinyras.meeting'
const SHARE = 'pass.cyprus.copper-share'
const index: ContentIndex = loadContentIndex()

function state(money = 20): GameState {
  const game = createInitialState({ seed: 'ship-share', location: 'dest.cyprus', money })
  game.narrative.pending = { kind: 'dialogue', dialogue: DIALOGUE, node: 'again' }
  return game
}

describe('M7-T12d ship share', () => {
  it('buys one share for ten shekels and records it as a pass, not income', () => {
    const opened = reduce(
      state(),
      { type: 'chooseChoice', choiceId: 'what-would-a-share' },
      index,
    )
    expect(opened.rejected).toBeUndefined()
    expect(opened.state.narrative.pending).toMatchObject({ dialogue: DIALOGUE, node: 'share' })

    const bought = reduce(
      opened.state,
      { type: 'chooseChoice', choiceId: 'ten-shekels-count-me' },
      index,
    )
    expect(bought.rejected).toBeUndefined()
    expect(bought.state.player.money).toBe(10)
    expect(bought.state.narrative.passes).toContainEqual(
      expect.objectContaining({
        id: SHARE,
        kind: 'token',
        issuer: { kind: 'character', id: 'char.cyprus.kinyras' },
      }),
    )
    expect(bought.state.knowledge.journalEntries).toContain('journal.slice.ship-share')
    expect(bought.state.player.flags['ship-share.income']).toBeUndefined()
  })

  it('refuses the purchase without ten shekels', () => {
    const poor = reduce(
      state(4),
      { type: 'chooseChoice', choiceId: 'what-would-a-share' },
      index,
    )
    expect(poor.rejected).toBeDefined()
    expect(poor.state.narrative.passes).toEqual([])
    expect(poor.state.player.money).toBe(4)
  })

  it('never pays the share holder a daily or background sum', () => {
    const opened = reduce(
      state(),
      { type: 'chooseChoice', choiceId: 'what-would-a-share' },
      index,
    )
    const bought = reduce(
      opened.state,
      { type: 'chooseChoice', choiceId: 'ten-shekels-count-me' },
      index,
    )
    const waited = reduce(bought.state, { type: 'advanceTime', days: 30 }, index)
    expect(waited.state.player.money).toBe(10)
  })
})
