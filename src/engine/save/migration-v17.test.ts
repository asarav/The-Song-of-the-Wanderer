import { describe, expect, it } from 'vitest'

import { createInitialState } from '../state'
import { migrateOnce } from './migrations'

describe('v16 → v17 self-understanding', () => {
  it('opens an older run undecided on its saved day, not on day zero', () => {
    const state = createInitialState({ seed: 'migrate-v17', location: 'dest.ugarit', day: 42 })
    const raw = { saveVersion: 16, state: JSON.parse(JSON.stringify(state)) }
    delete raw.state.player.identity.selfUnderstanding

    const migrated = migrateOnce(raw, 16)
    expect(migrated?.saveVersion).toBe(17)
    expect(
      (migrated?.state as { player: { identity: { selfUnderstanding: unknown } } }).player.identity
        .selfUnderstanding,
    ).toEqual({
      stance: 'undecided',
      sinceDay: 42,
      reason: 'You have not put it into words yet.',
    })
  })
})
