import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { serialize } from '@engine/save'
import { createInitialState } from '@engine/state'

import { AUTOSAVE_KEY, SAVE_KEY, resumeFromQuery, useGameStore } from './gameStore'

/**
 * A checkpoint page writes a normal save and opens the game with `?resume=1`. G20 in the
 * 2026-12-13 pass was that the game then sat on the title, so the loaded checkpoint did
 * not open at the moment it promised.
 */
describe('a checkpoint opened with ?resume=1', () => {
  const store = new Map<string, string>()

  beforeEach(() => {
    store.clear()
    vi.stubGlobal('window', {
      localStorage: {
        getItem: (key: string) => store.get(key) ?? null,
        setItem: (key: string, value: string) => void store.set(key, value),
        removeItem: (key: string) => void store.delete(key),
      },
    })
    useGameStore.setState({ state: null, screen: 'title', feedback: null })
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('opens the saved run instead of the title', () => {
    const state = createInitialState({ seed: 'resume-test', location: 'dest.ugarit' })
    store.set(SAVE_KEY, JSON.stringify(serialize(state, { savedAt: '2026-12-14T00:00:00.000Z' })))
    store.set(AUTOSAVE_KEY, '')

    expect(resumeFromQuery(new URLSearchParams('resume=1'))).toBe(true)

    expect(useGameStore.getState().state).not.toBeNull()
    expect(useGameStore.getState().screen).not.toBe('title')
  })

  it('stays on the title when the parameter is absent', () => {
    const state = createInitialState({ seed: 'resume-test', location: 'dest.ugarit' })
    store.set(SAVE_KEY, JSON.stringify(serialize(state, { savedAt: '2026-12-14T00:00:00.000Z' })))

    expect(resumeFromQuery(new URLSearchParams(''))).toBe(false)
    expect(useGameStore.getState().screen).toBe('title')
  })

  it('stays on the title when there is no save to resume', () => {
    expect(resumeFromQuery(new URLSearchParams('resume=1'))).toBe(false)
    expect(useGameStore.getState().state).toBeNull()
  })
})
