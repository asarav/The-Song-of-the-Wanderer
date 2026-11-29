import { describe, expect, it } from 'vitest'

import { createInitialState, type GameState } from '../state'
import { SAVE_FORMAT_VERSION } from '../version'
import { deserialize, serialize } from './serialize'

const savedAt = '2026-11-29T00:00:00.000Z'

/** A real v14 save: the current state with the passage booking taken back out. */
function v14Save(): { envelope: Record<string, unknown>; state: GameState } {
  const state = createInitialState({ seed: 'migration-v15', location: 'dest.ugarit', money: 30 })
  state.player.inventory.push({ item: 'good.grain', quantity: 2 })
  const envelope = structuredClone(serialize(state, { savedAt })) as unknown as {
    saveVersion: number
    state: {
      meta: { saveVersion: number }
      narrative: Record<string, unknown>
    }
  }

  envelope.saveVersion = 14
  envelope.state.meta.saveVersion = 14
  delete envelope.state.narrative.booking
  return { envelope, state }
}

describe('v14 to v15', () => {
  it('opens with no place taken aboard a passage', () => {
    const { envelope } = v14Save()
    const loaded = deserialize(envelope)

    expect(loaded.ok).toBe(true)
    if (!loaded.ok) return
    expect(loaded.migratedFrom).toBe(14)
    expect(loaded.state.meta.saveVersion).toBe(SAVE_FORMAT_VERSION)
    expect(loaded.state.narrative.booking).toBeNull()
  })

  it('keeps everything the save already held', () => {
    const { envelope, state } = v14Save()
    const loaded = deserialize(envelope)

    expect(loaded.ok).toBe(true)
    if (!loaded.ok) return
    expect(loaded.state).toEqual(state)
  })

  it('round-trips as the current version after migrating', () => {
    const { envelope } = v14Save()
    const loaded = deserialize(envelope)
    if (!loaded.ok) throw new Error(loaded.error.message)

    const again = deserialize(serialize(loaded.state, { savedAt }))

    expect(again.ok).toBe(true)
    if (!again.ok) return
    expect(again.migratedFrom).toBeUndefined()
    expect(again.state).toEqual(loaded.state)
  })
})
