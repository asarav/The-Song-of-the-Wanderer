import { describe, expect, it } from 'vitest'

import { createInitialState, type GameState } from '../state'
import { SAVE_FORMAT_VERSION } from '../version'
import { deserialize, serialize } from './serialize'

const savedAt = '2026-11-26T00:00:00.000Z'

/** A real v11 save: the current state with the fields this version added taken back out. */
function v11Save(): { envelope: Record<string, unknown>; state: GameState } {
  const state = createInitialState({ seed: 'migration-v12', location: 'dest.ugarit', money: 30 })
  state.player.inventory.push({ item: 'good.grain', quantity: 2 })
  state.knowledge.entries.push({
    fact: 'ugarit.harbor-tax',
    learnedAt: 0,
    source: 'told',
    reliability: 0.5,
    belief: 'believed',
  })
  const envelope = structuredClone(serialize(state, { savedAt })) as unknown as {
    saveVersion: number
    state: {
      meta: { saveVersion: number }
      knowledge: Record<string, unknown>
      player: Record<string, unknown>
    }
  }

  envelope.saveVersion = 11
  envelope.state.meta.saveVersion = 11
  delete envelope.state.knowledge.cultures
  delete envelope.state.knowledge.powers
  delete envelope.state.knowledge.works
  delete envelope.state.player.knacks
  return { envelope, state }
}

describe('v11 to v12', () => {
  it('adds the knowledge fields and the knack ledger', () => {
    const { envelope } = v11Save()
    const loaded = deserialize(envelope)

    expect(loaded.ok).toBe(true)
    if (!loaded.ok) return
    expect(loaded.migratedFrom).toBe(11)
    expect(loaded.state.meta.saveVersion).toBe(SAVE_FORMAT_VERSION)
    expect(loaded.state.knowledge.cultures).toEqual([])
    expect(loaded.state.knowledge.powers).toEqual([])
    expect(loaded.state.knowledge.works).toEqual({})
    expect(loaded.state.player.knacks).toEqual([])
  })

  it('keeps everything the save already held', () => {
    const { envelope, state } = v11Save()
    const loaded = deserialize(envelope)

    expect(loaded.ok).toBe(true)
    if (!loaded.ok) return
    expect(loaded.state).toEqual(state)
  })

  it('round-trips as the current version after migrating', () => {
    const { envelope } = v11Save()
    const loaded = deserialize(envelope)
    if (!loaded.ok) throw new Error(loaded.error.message)

    const again = deserialize(serialize(loaded.state, { savedAt }))

    expect(again.ok).toBe(true)
    if (!again.ok) return
    expect(again.migratedFrom).toBeUndefined()
    expect(again.state).toEqual(loaded.state)
  })
})
