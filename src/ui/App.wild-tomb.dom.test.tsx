/**
 * The bench tomb stands on the Cypriot harbor's own ground (ADR-0090).
 *
 * The chart drew it and the road storylet opened it, but the quarter never showed it and
 * nothing in the town could walk to it. This drives the real app: the mark on the quarter,
 * its card, the door, and the gather inside the place.
 */

// @vitest-environment jsdom

import { cleanup, fireEvent, render } from '@testing-library/react'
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

function atTheHarbor(): void {
  useGameStore.getState().start({ seed: 'tomb-quarter' })
  const state = useGameStore.getState().state
  if (!state) throw new Error('the seeded run did not start')
  state.narrative.pending = null
  state.player.location = 'dest.cyprus'
  state.knowledge.knownDestinations = ['dest.ugarit', 'dest.cyprus']
  useGameStore.setState({
    state,
    screen: 'map',
    mapDepth: 'local',
    placeId: null,
    mapPlace: null,
  })
}

describe('the bench tomb on the Cypriot quarter', () => {
  it('draws on the quarter, opens its card, and walks in to gather', () => {
    atTheHarbor()
    render(<App />)

    // The mark is on the quarter, named as the chart names it.
    const mark = document.querySelector('[aria-label="The bench tomb"]')
    expect(mark).toBeTruthy()

    fireEvent.click(mark as Element)

    const card = document.querySelector('.wild-card')
    expect(card).toBeTruthy()
    expect(card?.textContent).toContain('The bench tomb')
    expect(card?.textContent).toContain('a tomb')
    expect(card?.textContent).toContain(
      'The passage into the tomb has not been opened since the burial.',
    )
    expect(card?.textContent).toContain('mine')

    const go = [...document.querySelectorAll('.wild-card button')].find(
      (button) => button.textContent === 'Go in',
    )
    if (!go) throw new Error('the tomb card has no door')
    fireEvent.click(go)

    // The place is open, the screen is the scene, and the town is still underfoot.
    const opened = useGameStore.getState()
    expect(opened.state?.narrative.wild).toMatchObject({ place: 'wild.tomb' })
    expect(opened.state?.player.location).toBe('dest.cyprus')
    expect(opened.screen).toBe('scene')

    const scene = document.querySelector('.wild-scene')
    expect(scene?.textContent).toContain('The bench tomb')
    expect(scene?.textContent).toContain('What you can do here')

    // A gather is the point of the place: it pays, and it says what it paid.
    const before = opened.state?.player.money ?? 0
    const mine = [...document.querySelectorAll('.wild-scene button')].find(
      (button) => button.textContent === 'Mine',
    )
    if (!mine) throw new Error('the tomb offers no mine')
    fireEvent.click(mine)

    const after = useGameStore.getState()
    expect(after.state?.player.money ?? 0).toBeGreaterThan(before)
    expect(after.feedback ?? '').toMatch(/^You take /)

    // Leaving returns to the town, not to a road.
    const back = [...document.querySelectorAll('.wild-scene button')].find(
      (button) => button.textContent === 'Back to the town',
    )
    if (!back) throw new Error('the tomb has no way back to the town')
    fireEvent.click(back)

    expect(useGameStore.getState().state?.narrative.wild).toBeNull()
    expect(useGameStore.getState().screen).toBe('map')
  })
})
