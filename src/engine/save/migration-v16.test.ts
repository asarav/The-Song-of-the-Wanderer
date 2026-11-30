import { describe, expect, it } from 'vitest'

import { createInitialState } from '../state'
import { migrateOnce } from './migrations'

describe('v15 → v16 object state', () => {
  it('adds empty object truth and knowledge without inventing either', () => {
    const state = createInitialState({ seed: 'migrate-v16', location: 'dest.ugarit' })
    const raw = { saveVersion: 15, state: JSON.parse(JSON.stringify(state)) }
    delete raw.state.world.objects
    delete raw.state.knowledge.objects

    const migrated = migrateOnce(raw, 15)
    const next = migrated?.state as {
      world: { objects: unknown[] }
      knowledge: { objects: Record<string, unknown> }
    }

    expect(migrated?.saveVersion).toBe(16)
    expect(next.world.objects).toEqual([])
    expect(next.knowledge.objects).toEqual({})
  })
})
