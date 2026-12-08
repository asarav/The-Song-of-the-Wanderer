import { describe, expect, it } from 'vitest'

import { createInitialState } from '../state'
import { migrateOnce } from './migrations'

describe('v24 → v25 thread knowledge', () => {
  it('marks existing arc states known so old saves keep their ledger rows', () => {
    const state = createInitialState({ seed: 'migrate-v25', location: 'dest.ugarit', day: 12 })
    state.narrative.arcStates['arc.ugarit.hannu-gate'] = {
      arc: 'arc.ugarit.hannu-gate',
      owner: 'char.ugarit.hannu',
      current: 'opening',
      flags: { 'hannu.met': true },
      lastAdvanced: 4,
      visibility: 'offscreen',
      stranded: false,
    }

    const raw = {
      saveVersion: 24,
      state: JSON.parse(JSON.stringify(state)) as Record<string, unknown> & {
        meta: Record<string, unknown>
        narrative: { arcStates: Record<string, { flags: Record<string, unknown> }> }
      },
    }
    raw.state.meta.saveVersion = 24

    const migrated = migrateOnce(raw, 24)
    expect(migrated?.saveVersion).toBe(25)
    const arc = (
      migrated?.state as {
        narrative: { arcStates: Record<string, { flags: Record<string, unknown> }> }
      }
    ).narrative.arcStates['arc.ugarit.hannu-gate']
    if (!arc) throw new Error('the migrated arc is missing')
    expect(arc.flags['thread.known']).toBe(true)
    expect(arc.flags['hannu.met']).toBe(true)
  })

  it('leaves a save with no arc states valid', () => {
    const state = createInitialState({ seed: 'migrate-v25-empty', location: 'dest.ugarit', day: 0 })
    const raw = {
      saveVersion: 24,
      state: JSON.parse(JSON.stringify(state)) as Record<string, unknown>,
    }

    const migrated = migrateOnce(raw, 24)
    expect(migrated?.saveVersion).toBe(25)
  })
})
