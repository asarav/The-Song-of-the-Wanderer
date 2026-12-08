/**
 * The grain transition through the rendered app, not only the store.
 *
 * A rest that runs Food dry must open carried grain and say so where the player can see it.
 * This drives the real dispatch and reads the live status line; it does not assert the
 * same string from a unit helper.
 */

// @vitest-environment jsdom

import { act, cleanup, render, screen } from '@testing-library/react'
import { afterEach, beforeAll, describe, expect, it } from 'vitest'

import { createInitialState } from '@engine/state'
import { useGameStore } from '@store/gameStore'
import { App } from './App'

beforeAll(() => {
  Object.defineProperty(window, 'scrollTo', { value: () => undefined, writable: true })
})

afterEach(() => {
  cleanup()
  useGameStore.setState({ screen: 'title', state: null, feedback: null })
})

describe('grain last resort in the app', () => {
  it('shows the spoken transition when a rest opens the last grain', () => {
    const state = createInitialState({
      seed: 'dom-grain-rest',
      location: 'dest.knossos',
      money: 20,
      capacity: 20,
      health: 1,
      food: 0,
      water: 4,
      inventory: [{ item: 'good.grain', quantity: 2 }],
    })
    useGameStore.setState({ state, screen: 'map', feedback: null })
    render(<App />)

    act(() => {
      useGameStore.getState().dispatch({ type: 'rest', days: 3 })
    })

    const feedback = screen.getByText(
      'Your Food ran out for the rest. You opened 2 measures of grain; that was the last 2 measures of grain.',
    )
    expect(feedback.getAttribute('role')).toBe('status')
  })
})
