import { join } from 'node:path'
import { beforeAll, describe, expect, it } from 'vitest'

import { buildContentIndex, type ContentIndex } from '../engine/content'
import { reduce } from '../engine/kernel'
import type { Command } from '../engine/kernel/commands'
import { createInitialState, type GameState } from '../engine/state'
import { loadPacks } from '../../tools/content-lint'

let index: ContentIndex

beforeAll(async () => {
  const { packs } = await loadPacks(join(process.cwd(), 'src', 'content'))
  index = buildContentIndex(packs).index
})

function play(state: GameState, command: Command) {
  const result = reduce(state, command, index)
  expect(result.rejected).toBeUndefined()
  return result
}

function talk(state: GameState) {
  return play(state, { type: 'talkTo', character: 'char.kadesh.ahat-milku' })
}

function choose(state: GameState, choiceId: string) {
  return play(state, { type: 'chooseChoice', choiceId })
}

describe('the authored honor hook', () => {
  it('earns a deed and passes the gate through the reducer', () => {
    let { state } = talk(
      createInitialState({ seed: 'honor-hook', location: 'dest.kadesh', money: 20 }),
    )
    expect(state.narrative.pending?.dialogue).toBe('dlg.kadesh.ahat-milku')
    expect(state.narrative.pending?.node).toBe('greet')

    ;({ state } = choose(state, 'offer-a-hand'))
    ;({ state } = choose(state, 'take-the-count'))
    expect(state.player.flags['kadesh.crossing-rights.met']).toBe(true)

    const deed = choose(state, 'help-the-porter')
    state = deed.state
    expect(deed.events.some((entry) => entry.event.type === 'HonorDeed')).toBe(true)
    expect(state.player.honor).toBeGreaterThan(0)
    // The good turn is a record a player can read, not only a score (C34).
    expect(state.player.deeds).toContainEqual(
      expect.objectContaining({ id: 'deed.honor.help.stranger', kind: 'helped' }),
    )
    expect(state.narrative.pending).toBeNull()

    const before = state.player.money
    const opened = talk(state)
    state = opened.state
    expect(state.narrative.pending?.node).toBe('close')
    const gate = choose(state, 'pay-for-the-postern')
    state = gate.state
    expect(gate.events).toContainEqual(
      expect.objectContaining({
        event: expect.objectContaining({
          type: 'HonorGatePassed',
          gate: 'honor.gate.gate-watch',
          via: 'restitution',
        }),
      }),
    )
    expect(state.player.flags['honor.gate.gate-watch']).toBe('restitution')
    expect(state.player.money).toBe(before - 6)

    // Content reads the flag: the gate that opened is a thing Ahat-milku has heard.
    const after = talk(state)
    expect(after.state.narrative.pending?.node).toBe('postern')
  })

  it('does not pay the same deed twice when the scene is replayed', () => {
    let { state } = talk(
      createInitialState({ seed: 'honor-hook-twice', location: 'dest.kadesh', money: 20 }),
    )
    ;({ state } = choose(state, 'offer-a-hand'))
    ;({ state } = choose(state, 'take-the-count'))
    ;({ state } = choose(state, 'help-the-porter'))
    expect(state.player.honor).toBe(54)

    // Entering again re-opens the closing node through the remembered entry.
    state.narrative.pending = null
    ;({ state } = talk(state))
    expect(state.narrative.pending?.node).toBe('close')
    const again = choose(state, 'help-the-porter')
    state = again.state
    expect(again.events).toContainEqual(
      expect.objectContaining({
        event: expect.objectContaining({
          type: 'EffectSkipped',
          effect: 'honorDeed',
          reason: 'that deed has already been done',
        }),
      }),
    )
    expect(state.player.honor).toBe(54)
  })
})
