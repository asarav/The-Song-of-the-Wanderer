/**
 * The current-place card reads the authored destination introduction.
 *
 * A destination intro may carry `**` emphasis for the prose renderer. The map card reads
 * it as plain prose, so literal markers, newlines or doubled spaces must never reach the
 * player. The regression this locks: the Ugarit card shipped literal `**` asterisks, and
 * no accessibility or UI gate reads authored markup.
 */

// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeAll, describe, expect, it } from 'vitest'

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
  useGameStore.setState({ screen: 'title', state: null })
})

describe('the current-place map card', () => {
  it('renders the authored intro without markup, newlines or doubled spaces', () => {
    useGameStore.getState().start({ seed: 'map-intro' })
    const state = useGameStore.getState().state
    if (!state) throw new Error('the seeded run did not start')
    state.narrative.pending = null
    state.player.location = 'dest.ugarit'
    state.knowledge.knownDestinations = ['dest.ugarit']
    useGameStore.setState({
      state,
      screen: 'map',
      mapDepth: 'world',
      mapPlace: 'dest.ugarit',
      placeId: null,
    })

    render(<App />)

    const card = document.querySelector('.map-place-card')
    const lead = card?.querySelector('.place-lead')?.textContent ?? ''
    expect(lead).toContain('You are standing here.')
    expect(lead).toContain('tar, fish, wet rope')
    expect(lead).toContain("Tiro's")
    expect(lead).not.toContain('**')
    expect(lead).not.toContain('\n')
    expect(lead).not.toMatch(/\s{2,}/)
    expect(screen.getByRole('heading', { name: 'Ugarit' })).toBeTruthy()
  })

  it('dismisses the first-step hint and keeps it away', () => {
    useGameStore.getState().start({ seed: 'hint-dismiss' })
    const state = useGameStore.getState().state
    if (!state) throw new Error('the seeded run did not start')
    state.narrative.pending = null
    useGameStore.setState({
      state,
      screen: 'map',
      mapDepth: 'world',
      placeId: null,
    })

    render(<App />)
    expect(document.querySelector('.first-step-hint')).not.toBeNull()

    fireEvent.click(screen.getByRole('button', { name: 'Dismiss hint' }))

    expect(document.querySelector('.first-step-hint')).toBeNull()
    expect(useGameStore.getState().dismissedHints).toContain('map:world')
  })

  it('names every leg of a known route that passes through a middle town', () => {
    useGameStore.getState().start({ seed: 'map-multi-leg' })
    const state = useGameStore.getState().state
    if (!state) throw new Error('the seeded run did not start')
    state.narrative.pending = null
    state.player.location = 'dest.ugarit'
    state.knowledge.knownDestinations = ['dest.ugarit', 'dest.cyprus', 'dest.byblos']
    state.knowledge.knownRoutes = ['route.ugarit-cyprus', 'route.cyprus-byblos']
    useGameStore.setState({
      state,
      screen: 'map',
      mapDepth: 'world',
      mapPlace: 'dest.byblos',
      placeId: null,
    })

    render(<App />)

    const card = document.querySelector('.map-place-card')?.textContent ?? ''
    expect(card).toContain('Route via The Cypriot harbor')
    expect(card).toContain('The Cypriot harbor → Byblos')
    expect(card).toContain('Total')
    expect(card).toContain('First leg: Ugarit → The Cypriot harbor.')
  })
})
