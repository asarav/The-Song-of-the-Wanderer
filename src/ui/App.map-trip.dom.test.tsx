/**
 * The trip card's refusal, through a real DOM and the real engine.
 *
 * A mark can be out of reach both on foot and by boat. The card must say so once per way, in
 * order, and name the obstacle each way meets — not print one reason twice, and not offer
 * advice that contradicts the other way.
 *
 * The point is a real one: the scan over the authored chart finds nine marks both ways reject
 * from Ugarit, and `18,2` is the first. The click goes through the chart's own handler, so the
 * card is opened the way a player opens it.
 */

// @vitest-environment jsdom

import { cleanup, fireEvent, render } from '@testing-library/react'
import { afterEach, beforeAll, describe, expect, it } from 'vitest'

import { deriveExploreQuotes } from '@engine/views'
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
  // jsdom has no SVG geometry: the chart reads a click through its own matrix, so the test
  // gives it an identity one. A click at (18, 2) is then the chart point (18, 2).
  Object.defineProperty(SVGSVGElement.prototype, 'getScreenCTM', {
    value: () => ({ inverse: () => ({}) }),
    writable: true,
  })
  Object.defineProperty(SVGSVGElement.prototype, 'createSVGPoint', {
    value: () => ({
      x: 0,
      y: 0,
      matrixTransform() {
        return { x: this.x, y: this.y }
      },
    }),
    writable: true,
  })
})

afterEach(() => {
  cleanup()
  useGameStore.setState({ screen: 'title', state: null })
})

/** A started run standing in Ugarit, looking at the world chart. */
function standOnTheWorldChart(): void {
  useGameStore.getState().start({ seed: 'map-trip-blocked' })
  const state = useGameStore.getState().state
  if (!state) throw new Error('the seeded run did not start')
  state.narrative.pending = null
  state.player.location = 'dest.ugarit'
  useGameStore.setState({
    state,
    screen: 'map',
    mapDepth: 'world',
    placeId: null,
    feedback: null,
    sceneExit: null,
  })
}

describe('the trip card when neither way reaches the mark', () => {
  it('names each way once, in order, with the engine’s own reason', () => {
    standOnTheWorldChart()
    render(<App />)

    const frame = document.querySelector('.map-canvas-world .map-frame')
    if (!frame) throw new Error('the world chart did not render')
    fireEvent.click(frame, { clientX: 18, clientY: 2 })

    const load = document.querySelector('.map-trip-load')
    if (!load) throw new Error('the trip card did not open')
    const text = load.textContent ?? ''

    const state = useGameStore.getState().state
    const index = useGameStore.getState().index
    if (!state) throw new Error('the run vanished')
    const quote = deriveExploreQuotes(state, index, { x: 18, y: 2 })
    // The engine really does refuse both ways at this mark.
    expect(quote.foot.days).toBeNull()
    expect(quote.boat.days).toBeNull()
    const footReason = quote.foot.reason ?? ''
    const boatReason = quote.boat.reason ?? ''
    // Each way names its own obstacle, and neither sends the reader to the other way.
    expect(footReason).toBe(
      'No ground near that mark can be reached on foot. The line to the nearest place crosses water.',
    )
    expect(boatReason).toBe(
      'No open water near that mark can be reached by boat. The line to the nearest place crosses land.',
    )
    expect(footReason).not.toBe(boatReason)

    // The load, then the refusal, then a reason per way, then what to do about it.
    const order = [
      text.indexOf('You carry'),
      text.indexOf('Neither way reaches this mark'),
      text.indexOf('On foot:'),
      text.indexOf('By boat:'),
      text.indexOf('Pick a point closer to a known road or coast'),
    ]
    expect(order[0]).toBeGreaterThanOrEqual(0)
    for (let step = 1; step < order.length; step += 1) {
      expect(order[step], `part ${step} is out of order in: ${text}`).toBeGreaterThan(
        order[step - 1]!,
      )
    }

    // Each reason is printed once, and it is the reason the engine gave.
    expect(text).toContain(footReason)
    expect(text).toContain(boatReason)
    expect(text.split(footReason).length - 1).toBe(1)
    expect(text.split(boatReason).length - 1).toBe(1)
    expect(text).toContain(`You carry ${state.player.food}`)
    expect(text).toContain(`${state.player.water} of water`)
  })
})
