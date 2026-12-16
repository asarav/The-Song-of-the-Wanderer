/**
 * A terminal choice closes inside the scene, not on a separate result card.
 *
 * The closing step shows the reply, marks the choice, and holds the screen until its one
 * button is pressed. No other screen or place can open under it.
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
  useGameStore.setState({
    screen: 'title',
    state: null,
    feedback: null,
    sceneExit: null,
    sceneClosure: null,
  })
})

function closureState(seed: string) {
  const state = createInitialState({ seed, location: 'dest.ugarit' })
  state.narrative.pending = null
  state.narrative.conflict = null
  return state
}

describe('the closing step', () => {
  it('shows the outcome and one button, and returns to the map when pressed', async () => {
    const state = closureState('closure-dismiss')
    useGameStore.setState({
      state,
      screen: 'scene',
      feedback: null,
      placeId: null,
      sceneClosure: {
        id: 1,
        dialogue: 'dlg.road.water',
        speaker: 'Tiro',
        text: 'You go on with full skins.',
        leaveLabel: 'Leave Tiro',
        local: false,
      },
    })
    render(<App />)
    const user = userEvent.setup()

    expect(screen.getByText('You go on with full skins.')).toBeTruthy()
    await user.click(screen.getByRole('button', { name: 'Leave Tiro' }))

    const store = useGameStore.getState()
    expect(store.sceneClosure).toBeNull()
    expect(store.screen).toBe('map')
  })

  it('holds the screen and the sidebar until the closing step is dismissed', () => {
    const state = closureState('closure-hold')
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
      placeId: 'act.ugarit.market',
      sceneClosure: {
        id: 2,
        dialogue: 'dlg.road.water',
        speaker: null,
        text: 'You end the conversation.',
        leaveLabel: 'End talk',
        local: true,
      },
    })
    render(<App />)
    expect(screen.getByRole('button', { name: 'End talk' })).toBeTruthy()
    expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Map' }).disabled).toBe(true)
    useGameStore.getState().setScreen('journal')
    expect(useGameStore.getState().screen).toBe('scene')
    useGameStore.getState().visitPlace('act.ugarit.market')
    expect(useGameStore.getState().placeId).toBe('act.ugarit.market')
    expect(useGameStore.getState().openQuarter()).toBe(false)
    expect(useGameStore.getState().screen).toBe('scene')
  })

  it('returns to the place it was opened from when the talk was local', async () => {
    const state = closureState('closure-local')
    useGameStore.setState({
      state,
      screen: 'scene',
      feedback: null,
      placeId: 'act.ugarit.market',
      sceneClosure: {
        id: 3,
        dialogue: 'dlg.ugarit.amnit.meeting',
        speaker: 'Amnit',
        text: 'She marks the board and goes back to the scales.',
        leaveLabel: 'Leave Amnit',
        local: true,
      },
    })
    render(<App />)
    const user = userEvent.setup()
    await user.click(screen.getByRole('button', { name: 'Leave Amnit' }))
    const store = useGameStore.getState()
    expect(store.sceneClosure).toBeNull()
    expect(store.screen).toBe('map')
    expect(store.placeId).toBe('act.ugarit.market')
  })

  it('shows the journey strip while a crossing is under way', () => {
    const state = closureState('closure-road')
    state.narrative.journey = {
      route: 'route.ugarit-cyprus',
      mode: 'boat',
      origin: 'dest.ugarit',
      destination: 'dest.cyprus',
      departedAt: 1,
      arrivesAt: 3,
      slots: [],
      nextSlot: 0,
      legs: [],
      leg: 0,
    }
    useGameStore.setState({
      state,
      screen: 'scene',
      feedback: null,
      sceneClosure: {
        id: 4,
        dialogue: 'dlg.road.water',
        speaker: null,
        text: 'You go on.',
        leaveLabel: 'End talk',
        local: false,
      },
    })
    render(<App />)
    expect(screen.getByText(/Next:/)).toBeTruthy()
    expect(screen.getByText(/days left/)).toBeTruthy()
  })
})
