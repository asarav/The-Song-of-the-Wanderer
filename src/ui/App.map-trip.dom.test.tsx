/**
 * The trip card's two ways, through a real DOM and the real engine.
 *
 * With fifteen places on the chart a mark can be open on foot and closed by boat, which is
 * what `18,2` does from Ugarit now. The card must name the way that reaches the mark with
 * the engine's own plan and the way that does not with the engine's own reason — once each,
 * in order, and it must never call an open way unreachable.
 *
 * The click goes through the chart's own handler, so the card is opened the way a player
 * opens it.
 */

// @vitest-environment jsdom

import { cleanup, fireEvent, render } from '@testing-library/react'
import { afterEach, beforeAll, describe, expect, it } from 'vitest'

import { deriveExploreQuotes } from '@engine/views'

import { exploreQuoteLine } from './labels'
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

describe('the trip card when one way reaches the mark', () => {
  it('names each way once, in order, and calls no open way unreachable', () => {
    standOnTheWorldChart()
    render(<App />)

    const frame = document.querySelector('.map-canvas-world .map-frame')
    if (!frame) throw new Error('the world chart did not render')
    fireEvent.click(frame, { clientX: 18, clientY: 2 })

    const load = document.querySelector('.map-trip-load')
    if (!load) throw new Error('the trip card did not open')
    const text = load.textContent ?? ''
    const rows = Array.from(document.querySelectorAll('.map-trip-way')).map(
      (row) => row.textContent ?? '',
    )
    expect(rows.length).toBe(2)

    const state = useGameStore.getState().state
    const index = useGameStore.getState().index
    if (!state) throw new Error('the run vanished')
    const quote = deriveExploreQuotes(state, index, { x: 18, y: 2 })
    // The engine really does walk this mark and really does refuse it by boat.
    expect(quote.foot.days).not.toBeNull()
    expect(quote.boat.days).toBeNull()
    const footLine = exploreQuoteLine(quote.foot)
    const boatReason = quote.boat.reason ?? ''
    expect(boatReason).toBe('A boat crosses water, never land. Mark open water or travel on foot.')

    // The open way carries the plan the engine would run; the closed one carries its reason.
    expect(text).toContain(`You carry ${state.player.food}`)
    expect(text).toContain(`${state.player.water} of water`)
    expect(rows[0]).toContain('On foot')
    expect(rows[0]).toContain(footLine)
    expect(rows[1]).toContain('By boat')
    expect(rows[1]).toContain(boatReason)
    expect(rows[0]).not.toContain(boatReason)

    // The reason is printed once, in the row of the way it belongs to, and an open way is
    // never called unreachable.
    expect(rows[1]!.split(boatReason).length - 1).toBe(1)
    expect(document.body.textContent ?? '').not.toContain('Neither way reaches this mark')
  })

  it('marks the shortfall in red when the supplies do not cover the way', () => {
    standOnTheWorldChart()
    const state = useGameStore.getState().state
    if (!state) throw new Error('the run vanished')
    state.player.food = 0
    state.player.water = 0
    render(<App />)

    const frame = document.querySelector('.map-canvas-world .map-frame')
    if (!frame) throw new Error('the world chart did not render')
    fireEvent.click(frame, { clientX: 18, clientY: 2 })

    const marks = Array.from(document.querySelectorAll('.map-trip-short')).map(
      (entry) => entry.textContent ?? '',
    )
    expect(
      marks.some(
        (text) => text.includes('Missing') && text.includes('food') && text.includes('water'),
      ),
    ).toBe(true)
    expect(marks.some((text) => text.includes('Short for this way:'))).toBe(true)
  })
})
