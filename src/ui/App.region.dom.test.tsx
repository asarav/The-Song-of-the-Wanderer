/**
 * The region of the place you stand in sets the room's colour tokens.
 *
 * The theme is one token set per region, not a tint over the picture. This test reads the
 * attribute the stylesheet hangs the tokens on, and proves it follows the player.
 */

// @vitest-environment jsdom

import { act, cleanup, render } from '@testing-library/react'
import { afterEach, beforeAll, describe, expect, it } from 'vitest'

import { createInitialState } from '@engine/state'
import { useGameStore } from '@store/gameStore'
import { App } from './App'
import { REGION_THEMES } from './regions'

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
  delete document.documentElement.dataset.region
  useGameStore.setState({ screen: 'title', state: null, feedback: null })
})

describe('the regional theme', () => {
  it('follows the player through all four regions', () => {
    const state = createInitialState({ seed: 'region-theme', location: 'dest.ugarit' })
    state.narrative.pending = null
    useGameStore.setState({ state, screen: 'map', feedback: null })
    render(<App />)

    const seen: string[] = []
    for (const { place, id } of REGION_THEMES) {
      act(() => {
        useGameStore.setState({
          state: { ...state, player: { ...state.player, location: place } },
        })
      })
      expect(document.documentElement.dataset.region).toBe(id)
      seen.push(id)
    }
    expect(new Set(seen).size).toBe(4)
  })
})
