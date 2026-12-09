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

import { createInitialState } from '@engine/state'
import { useGameStore } from '@store/gameStore'
import { Roads } from './RoadsScreen'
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
  it('says the hold is full on every row and keeps the refusal reason', async () => {
    useGameStore.getState().start({ seed: 'market-full' })
    const state = useGameStore.getState().state
    if (!state) throw new Error('the seeded run did not start')
    state.narrative.pending = null
    state.player.capacity = 6
    state.player.inventory = [{ item: 'good.olive-oil', quantity: 2 }]
    useGameStore.setState({
      state,
      screen: 'map',
      mapDepth: 'local',
      placeId: 'act.ugarit.market',
      feedback: null,
    })
    render(<App />)
    const user = userEvent.setup()

    await user.click(screen.getByRole('button', { name: /trade at the market/i }))
    const sheet = document.querySelector('[aria-labelledby="market-title"]')
    expect(sheet?.textContent).toContain('Hold: 6 of 6 minas used')
    expect(sheet?.textContent).toContain('hold full')

    act(() => {
      useGameStore.getState().dispatch({ type: 'buy', item: 'good.grain', quantity: 1 })
    })
    expect(useGameStore.getState().feedback).toContain(
      'Your cargo cannot hold that much (6 of 6 used).',
    )
    expect(screen.getByText(/Your cargo cannot hold that much/).getAttribute('role')).toBe('status')
  })

  it('closes the market when another place opens, and does not reopen on the way back', async () => {
    standInTheMarket()
    render(<App />)
    const user = userEvent.setup()

    const marketSheet = () => document.querySelector('[aria-labelledby="market-title"]')

    await user.click(screen.getByRole('button', { name: /trade at the market/i }))
    expect(marketSheet()).not.toBeNull()
    // The hold is read where buying happens, before the cap refuses a purchase.
    expect(marketSheet()?.textContent).toContain('Hold: 6 of 20 minas used')
    // Each row says whether another unit fits, before the click that would refuse it.
    expect(marketSheet()?.textContent).toMatch(/your hold fits \d+ more|hold full/)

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

describe('the empty Roads sheet', () => {
  it('names the person who keeps the passage list', () => {
    const state = createInitialState({ seed: 'roads-empty', location: 'dest.ugarit' })
    state.narrative.pending = null
    state.knowledge.knownRoutes = []
    useGameStore.setState({ state, screen: 'map' })
    render(<Roads onClose={() => undefined} />)
    expect(screen.getByText(/Ask Tiro, the shipmaster, at the harbor/)).toBeTruthy()
  })
})

describe('the act-complete card', () => {
  it('says the act is complete and steps out of the way', async () => {
    const state = createInitialState({ seed: 'act-complete-card', location: 'dest.ugarit' })
    state.narrative.pending = null
    state.player.flags['act1.curtain'] = true
    useGameStore.setState({ state, screen: 'map', mapDepth: 'local', placeId: null })
    render(<App />)
    const user = userEvent.setup()
    expect(screen.getByRole('status', { name: 'Act I complete' })).toBeTruthy()
    await user.click(screen.getByRole('button', { name: 'Keep walking' }))
    expect(screen.queryByRole('status', { name: 'Act I complete' })).toBeNull()
    expect(screen.getByText(/Act I is complete; the roads stay open/)).toBeTruthy()
  })
})
