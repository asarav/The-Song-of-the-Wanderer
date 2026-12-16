/**
 * The closing card's destination is a door, not a label.
 *
 * It opens the quarter of the place the scene left you in. While a journey is still under
 * way the name stays a note, because the quarter on the map is not the next destination.
 */

// @vitest-environment jsdom

import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeAll, describe, expect, it } from 'vitest'

import { createInitialState } from '@engine/state'
import { useGameStore } from '@store/gameStore'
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
  useGameStore.setState({ screen: 'title', state: null, feedback: null, sceneExit: null })
})

describe('the closing card', () => {
  it('opens the quarter of the place the scene left you in', async () => {
    const state = createInitialState({ seed: 'exit-jump', location: 'dest.ugarit' })
    state.narrative.pending = null
    useGameStore.setState({
      state,
      screen: 'scene',
      feedback: null,
      placeId: 'act.ugarit.market',
      mapDepth: 'world',
      sceneExit: {
        id: 1,
        speaker: 'Tiro',
        destination: 'Ugarit',
        destinationId: 'dest.ugarit',
        night: false,
      },
    })
    render(<App />)
    const user = userEvent.setup()

    await user.click(screen.getByRole('button', { name: /open the quarter/i }))

    const store = useGameStore.getState()
    expect(store.state?.player.location).toBe('dest.ugarit')
    expect(store.screen).toBe('map')
    expect(store.mapDepth).toBe('local')
    expect(store.mapPlace).toBe('dest.ugarit')
    expect(store.placeId).toBeNull()
    expect(store.sceneExit).toBeNull()
  })

  it('does not offer the jump while a choice is pending', () => {
    const state = createInitialState({ seed: 'exit-pending', location: 'dest.ugarit' })
    state.narrative.conflict = null
    state.narrative.pending = {
      kind: 'dialogue',
      dialogue: 'dlg.ugarit.amnit.meeting',
      node: 'greet',
    }
    useGameStore.setState({
      state,
      screen: 'scene',
      feedback: null,
      sceneExit: {
        id: 4,
        speaker: 'Tiro',
        destination: 'Ugarit',
        destinationId: 'dest.ugarit',
        night: false,
      },
    })
    render(<App />)
    expect(screen.queryByRole('button', { name: /open the quarter/i })).toBeNull()
    expect(screen.getByText(/Now: Ugarit/)).toBeTruthy()
    expect(useGameStore.getState().openQuarter()).toBe(false)
    expect(useGameStore.getState().screen).toBe('scene')
  })

  it('does not offer the jump while a conflict is staged', () => {
    const state = createInitialState({ seed: 'exit-conflict', location: 'dest.ugarit' })
    state.narrative.pending = null
    state.narrative.conflict = {
      encounter: 'conflict.ugarit.guards',
      variant: 'variant.ugarit-guards.harbour',
      phase: 'parley',
      round: 0,
      distance: 3,
      morale: 6,
      condition: 6,
      fledFailed: false,
      ended: null,
      log: [],
    }
    useGameStore.setState({
      state,
      screen: 'scene',
      feedback: null,
      sceneExit: {
        id: 3,
        speaker: 'Tiro',
        destination: 'Ugarit',
        destinationId: 'dest.ugarit',
        night: false,
      },
    })
    render(<App />)
    expect(screen.queryByRole('button', { name: /open the quarter/i })).toBeNull()
    expect(screen.getByText(/Now: Ugarit/)).toBeTruthy()
    // The sidebar cannot offer a second way out of the staged conflict.
    expect(
      screen.getByRole<HTMLButtonElement>('button', { name: /Open Ugarit on the local map/ })
        .disabled,
    ).toBe(true)
    expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Map' }).disabled).toBe(true)
    expect(useGameStore.getState().openQuarter()).toBe(false)
    expect(useGameStore.getState().screen).toBe('scene')
  })

  it('keeps the destination a note while the journey is still under way', () => {
    const state = createInitialState({ seed: 'exit-road', location: 'dest.ugarit' })
    state.narrative.pending = null
    state.narrative.journey = {
      route: 'route.ugarit-cyprus',
      mode: 'boat',
      origin: 'dest.ugarit',
      destination: 'dest.cyprus',
      departedAt: 1,
      arrivesAt: 2,
      slots: [],
      nextSlot: 0,
      legs: [],
      leg: 0,
    }
    useGameStore.setState({
      state,
      screen: 'scene',
      feedback: null,
      sceneExit: {
        id: 2,
        speaker: 'Tiro',
        destination: 'Cyprus',
        destinationId: 'dest.cyprus',
        night: false,
      },
    })
    render(<App />)
    expect(screen.queryByRole('button', { name: /open the quarter/i })).toBeNull()
    expect(screen.getByText(/Next: Cyprus/)).toBeTruthy()
  })
})
