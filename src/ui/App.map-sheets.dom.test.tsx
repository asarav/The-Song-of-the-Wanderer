/**
 * The map's reading sheets through a real DOM, not static markup.
 *
 * A sheet remembers the place it was opened from, so opening another place closes it. The
 * regression this locks: the state must be cleared when the place changes, not merely
 * compared at read time — otherwise walking away from a place and back would reopen a sheet
 * the player had already left.
 */

// @vitest-environment jsdom

import { act, cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeAll, describe, expect, it } from 'vitest'

import { useGameStore } from '@store/gameStore'
import { App } from './App'

beforeAll(() => {
  // jsdom implements neither scrolling nor media playback; the audio layer only needs the
  // calls to exist, and the screen calls scrolling only to bring a new beat into view.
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
  useGameStore.setState({ screen: 'title', state: null })
})

/** A started run standing in the Ugarit market, with no authored scene in the way. */
function standInTheMarket(): void {
  useGameStore.getState().start({ seed: 'map-sheets' })
  const state = useGameStore.getState().state
  if (!state) throw new Error('the seeded run did not start')
  state.narrative.pending = null
  state.player.location = 'dest.ugarit'
  useGameStore.setState({ screen: 'map', mapDepth: 'local', placeId: 'act.ugarit.market' })
}

describe('the map reading sheets', () => {
  it('closes the market when another place opens, and does not reopen on the way back', async () => {
    standInTheMarket()
    render(<App />)
    const user = userEvent.setup()

    const marketSheet = () => document.querySelector('[aria-labelledby="market-title"]')

    await user.click(screen.getByRole('button', { name: /trade at the market/i }))
    expect(marketSheet()).not.toBeNull()

    // Another place opens: the sheet that belonged to the market closes, whatever else appears.
    act(() => {
      useGameStore.setState({ placeId: 'act.ugarit.palace-gate' })
    })
    expect(marketSheet()).toBeNull()

    // Coming back must not revive it: the state was cleared, not merely out-voted.
    act(() => {
      useGameStore.setState({ placeId: 'act.ugarit.market' })
    })
    expect(marketSheet()).toBeNull()
  })
})
