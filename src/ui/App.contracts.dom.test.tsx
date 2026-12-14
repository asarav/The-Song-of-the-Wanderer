/**
 * Contract close and lapse on the visible status line, through the rendered app.
 *
 * The store-level sentence is not enough: the player reads the status line. Each case
 * seeds a real contract, drives a real command or answer, and reads the DOM paragraph
 * with `role="status"`.
 */

// @vitest-environment jsdom

import { act, cleanup, render, screen } from '@testing-library/react'
import { afterEach, beforeAll, describe, expect, it } from 'vitest'

import { createDslContent } from '@engine/content'
import { findContract } from '@engine/contracts'
import { runEffects } from '@engine/dsl'
import { RngCursor } from '@engine/rng'
import { createInitialState, type GameState } from '@engine/state'
import { loadContentIndex } from '@store/content'
import { useGameStore } from '@store/gameStore'
import { App } from './App'

const CONTRACT = 'contract.emar.feast-measure'
const NAME = 'A measure for the feast'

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
  useGameStore.setState({ screen: 'title', state: null, feedback: null })
})

/** A real accepted contract at Emar, holding the measure it hands over. */
function accepted(): GameState {
  const state = createInitialState({
    seed: 'contract-dom',
    location: 'dest.emar',
    money: 10,
    capacity: 20,
  })
  const index = loadContentIndex()
  const ran = runEffects(
    state,
    [{ acceptContract: { contract: CONTRACT } }],
    createDslContent(index),
    new RngCursor(state.rng),
  )
  return ran.state
}

function statusLine(): HTMLElement {
  const lines = screen.getAllByRole('status')
  const line = lines.find((entry) => entry.className.includes('feedback'))
  if (!line) throw new Error('the status line did not render')
  return line
}

describe('contract outcomes in the app', () => {
  it('shows completion on the status line', () => {
    const state = accepted()
    state.narrative.pending = {
      kind: 'dialogue',
      dialogue: 'dlg.emar.belessunu.temple',
      node: 'feast-measure',
    }
    useGameStore.setState({ state, screen: 'scene', feedback: null })
    render(<App />)

    act(() => {
      useGameStore.getState().dispatch({
        type: 'chooseChoice',
        choiceId: 'set-down-the-measure',
        dialogue: 'dlg.emar.belessunu.temple',
        node: 'feast-measure',
      })
    })

    expect(useGameStore.getState().state?.narrative.contracts[0]?.status).toBe('completed')
    expect(statusLine().textContent).toContain(`${NAME} is complete: 7 shekels.`)
  })

  it('shows a deadline failure on the status line', () => {
    const state = accepted()
    state.narrative.pending = null
    useGameStore.setState({ state, screen: 'map', feedback: null })
    render(<App />)

    act(() => {
      useGameStore.getState().dispatch({ type: 'advanceTime', days: 5 })
    })

    expect(findContract(useGameStore.getState().state!, CONTRACT)?.status).toBe('failed')
    expect(statusLine().textContent).toContain(`${NAME} failed: the deadline passed.`)
  })

  it('shows a point-of-no-return failure on the status line', () => {
    const state = accepted()
    state.narrative.pending = null
    const record = findContract(state, CONTRACT)
    if (!record) throw new Error('the accepted contract has no record')
    record.pointOfNoReturnDay = 1
    useGameStore.setState({ state, screen: 'map', feedback: null })
    render(<App />)

    act(() => {
      useGameStore.getState().dispatch({ type: 'advanceTime', days: 3 })
    })

    expect(findContract(useGameStore.getState().state!, CONTRACT)?.status).toBe('failed')
    expect(statusLine().textContent).toContain(`${NAME} failed at its point of no return, on`)
  })
})
