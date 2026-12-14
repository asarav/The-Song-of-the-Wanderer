/**
 * The crossing's day, through a real DOM and the real engine.
 *
 * A crossing that pauses for a scene has to give the player a way to make the day pass
 * when no scene is open, or the screen has nothing to press (ADR-0088). The day's choices
 * are on the screen, not inside a fold, and the first of them is going on.
 */

// @vitest-environment jsdom

import { cleanup, fireEvent, render } from '@testing-library/react'
import { afterEach, beforeAll, describe, expect, it } from 'vitest'

import { createDslContent } from '@engine/content'
import { startJourney } from '@engine/narrative'
import { RngCursor } from '@engine/rng'
import { createInitialState } from '@engine/state'
import { useGameStore } from '@store/gameStore'
import { Journey } from './RoadsScreen'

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

/** A run aboard the Cyprus crossing, on day one of five, with no scene open. */
function aboard(): void {
  const state = createInitialState({
    seed: 'journey-day-ui',
    location: 'dest.ugarit',
    money: 100,
    knownRoutes: ['route.ugarit-cyprus'],
    knownDestinations: ['dest.ugarit', 'dest.cyprus'],
  })
  const { index } = useGameStore.getState()
  const route = index.routes.get('route.ugarit-cyprus')
  if (!route) throw new Error('the Cyprus crossing is missing')
  const ctx = {
    state,
    index,
    content: createDslContent(index),
    rng: new RngCursor(state.rng),
    events: [],
  }
  startJourney(ctx, route, 'mode.coastal', 5)
  ctx.state.narrative.pending = null
  useGameStore.setState({ state: ctx.state, screen: 'map' })
}

describe('the day on the crossing', () => {
  it('offers going on and the day’s work without a fold', () => {
    aboard()
    render(<Journey />)

    const on = document.querySelector('.road-day .primary')
    if (!on) throw new Error('the crossing has no way to go on')
    expect(on.textContent).toContain('Sail on')
    expect(on.closest('details')).toBeNull()

    const choices = [...document.querySelectorAll('.road-action-grid button')].map(
      (button) => button.textContent ?? '',
    )
    expect(choices).toHaveLength(4)
    // A crossing has no ground to hunt on: the first choice is a line over the side.
    expect(choices.join(' ')).toContain('Fish from the deck')
    expect(choices.join(' ')).toContain('Gather water and food')
    expect(choices.join(' ')).toContain('Make camp and a fire')
    expect(choices.join(' ')).toContain('Cook the catch')
    expect(choices.join(' ')).not.toContain('Hunt for game')

    // The fold that remains is the stops, and it holds no control.
    const fold = document.querySelector('details.status-fold')
    expect(fold?.querySelector('summary')?.textContent).toContain('Stops and water')
    expect(fold?.querySelector('button')).toBeNull()
  })

  it('spends a day when the player sails on', () => {
    aboard()
    render(<Journey />)
    const before = useGameStore.getState().state?.calendar.day ?? 0

    const on = document.querySelector('.road-day .primary')
    if (!on) throw new Error('the crossing has no way to go on')
    fireEvent.click(on)

    const after = useGameStore.getState().state
    expect(after?.calendar.day).toBeGreaterThan(before)
    expect(Boolean(after?.narrative.journey) || after?.player.location === 'dest.cyprus').toBe(true)
  })
  it('lands a fish from the deck and cooks it into Food, on the screen', () => {
    aboard()
    render(<Journey />)

    const food = (): number => useGameStore.getState().state?.player.food ?? -1
    const button = (label: string): HTMLButtonElement => {
      const found = [
        ...document.querySelectorAll<HTMLButtonElement>('.road-action-grid button'),
      ].find((element) => (element.textContent ?? '').includes(label))
      if (!found) throw new Error(`no ${label} button`)
      return found
    }
    const note = (): string => document.querySelector('.road-day .note')?.textContent ?? ''

    // A clean sea state: no catch, so cooking is refused and the note is the plain one.
    expect(button('Cook the catch').disabled).toBe(true)
    expect(note()).toContain('A day spent here is a choice')
    const start = food()
    const startDay = useGameStore.getState().state?.calendar.day ?? 0

    fireEvent.click(button('Fish from the deck'))

    expect(useGameStore.getState().state?.calendar.day).toBe(startDay + 1)
    expect(useGameStore.getState().state?.player.flags['road.game']).toBe(1)
    expect(button('Cook the catch').disabled).toBe(false)
    expect(button('Fish from the deck').disabled).toBe(true)
    // The catch is stated on the screen, and the status line names it.
    expect(note()).toContain('A fish is waiting on the deck')
    expect(useGameStore.getState().feedback).toContain('fat fish')

    fireEvent.click(button('Cook the catch'))

    expect(useGameStore.getState().state?.player.flags['road.game']).toBe(0)
    expect(food()).toBe(start + 3)
    expect(useGameStore.getState().feedback).toContain('galley fire')
    expect(note()).toContain('A day spent here is a choice')
  })
})
