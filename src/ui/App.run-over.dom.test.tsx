// @vitest-environment jsdom

import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeAll, describe, expect, it } from 'vitest'

import { serialize } from '@engine/save'
import { hasSavedJourney, SAVE_KEY, useGameStore } from '@store/gameStore'
import { App } from './App'

beforeAll(() => {
  Object.defineProperty(window, 'scrollTo', { value: () => undefined, writable: true })
  Object.defineProperty(window.HTMLMediaElement.prototype, 'play', {
    value: () => Promise.resolve(),
    writable: true,
  })
  Object.defineProperty(window.HTMLMediaElement.prototype, 'pause', {
    value: () => undefined,
    writable: true,
  })
})

afterEach(() => {
  cleanup()
  window.localStorage.clear()
  useGameStore.setState({ screen: 'title', state: null })
})

describe('a perilous run at zero health', () => {
  it('shows the ending instead of silent refusals, then returns to the title', async () => {
    useGameStore.getState().start({ seed: 'run-over-screen', difficulty: 'perilous' })
    const state = useGameStore.getState().state
    if (!state) throw new Error('the perilous run did not start')
    state.narrative.pending = null
    state.player.health = 0
    state.player.location = 'dest.ugarit'
    useGameStore.setState({ state, screen: 'map', placeId: null })
    window.localStorage.setItem(
      SAVE_KEY,
      JSON.stringify(serialize(state, { savedAt: '2026-12-09T00:00:00.000Z' })),
    )

    render(<App />)
    expect(screen.getByRole('heading', { name: 'The road ends here.' })).toBeTruthy()
    expect(screen.getByText(/Your health is gone/)).toBeTruthy()
    expect(screen.getByText(/at Ugarit on/)).toBeTruthy()

    const user = userEvent.setup()
    await user.click(screen.getByRole('button', { name: 'Return to the title' }))

    expect(useGameStore.getState().screen).toBe('title')
    expect(useGameStore.getState().state).toBeNull()
    expect(hasSavedJourney()).toBe(false)
  })

  it('names the road, not the route id, when death comes on a journey', () => {
    useGameStore.getState().start({ seed: 'run-over-road', difficulty: 'perilous' })
    const state = useGameStore.getState().state
    if (!state) throw new Error('the perilous run did not start')
    state.narrative.pending = null
    state.player.health = 0
    state.player.location = 'route.byblos-kadesh'
    useGameStore.setState({ state, screen: 'map', placeId: null })

    render(<App />)
    expect(screen.getByText(/at The Orontes road on/)).toBeTruthy()
  })
})
