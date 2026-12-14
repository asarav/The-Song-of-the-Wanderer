/**
 * The forfeit on a contract offer, before the player presses anything (C38).
 *
 * The Record was the only place the price appeared, and only after declining. These tests
 * drive the real scene screen: a priced offer names the silver, an unreadable clause says so
 * plainly, and a contract that costs nothing to decline says neither. The priced case then
 * opens the Record and finds the same sentence, because both read one function.
 */

// @vitest-environment jsdom

import { act, cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { UserEvent } from '@testing-library/user-event'
import { afterEach, beforeAll, describe, expect, it } from 'vitest'

import { createInitialState, type GameState } from '@engine/state'
import { useGameStore } from '@store/gameStore'
import { App } from './App'

const DIALOGUE = 'dlg.ugarit.amnit.meeting'
const PRICED = 'Decline it and forfeit 4 shekels.'
const UNREADABLE = 'The forfeit is written in a hand you cannot read.'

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

/** A save standing in Amnit's market, with the Ugaritic speech only when `fluent` is set. */
function atAmnit(node: string, fluent: boolean): GameState {
  const state = createInitialState({
    seed: 'contract-offer-dom',
    location: 'dest.ugarit',
    money: 20,
  })
  if (fluent) state.player.languages['lang.akkadian'] = { xp: 100, tier: 'fluent' }
  state.narrative.pending = { kind: 'dialogue', dialogue: DIALOGUE, node }
  useGameStore.setState({ state, screen: 'scene', feedback: null })
  return state
}

/** Clicks Continue until the answer asked for is on screen, as a reader would. */
async function reach(user: UserEvent, label: string | RegExp): Promise<void> {
  for (let beat = 0; beat < 8; beat += 1) {
    const target = screen.queryByRole('button', { name: label })
    if (target) {
      return
    }
    const cont = screen.queryByRole('button', { name: /Continue/i })
    if (!cont) {
      const names = screen
        .queryAllByRole('button')
        .map((button) => button.textContent)
        .join(' | ')
      throw new Error(`No "${label}" and no Continue. Buttons: ${names}`)
    }
    await user.click(cont)
  }
  throw new Error(`"${label}" did not appear within eight beats.`)
}

describe('a contract offer', () => {
  it('names the forfeit before the answer is pressed', async () => {
    atAmnit('greet', true)
    render(<App />)
    const user = userEvent.setup()

    await reach(user, /The palace is buying grain/)

    expect(screen.getByText(PRICED)).toBeTruthy()
    // Nothing has been accepted yet: the price is on the offer, not a later screen.
    expect(useGameStore.getState().state?.narrative.contracts).toHaveLength(0)
  })

  it('says plainly that the clause cannot be read', async () => {
    atAmnit('greet', false)
    render(<App />)
    const user = userEvent.setup()

    await reach(user, /The palace is buying grain/)

    expect(screen.getByText(UNREADABLE)).toBeTruthy()
    expect(screen.queryByText(PRICED)).toBeNull()
  })

  it('says nothing when declining costs nothing', async () => {
    atAmnit('grain-share', true)
    render(<App />)
    const user = userEvent.setup()

    await reach(user, /Put three shekels into the lot/)

    expect(screen.queryByText(PRICED)).toBeNull()
    expect(screen.queryByText(UNREADABLE)).toBeNull()
  })

  it('shows the same sentence in the Record once the contract is taken', async () => {
    atAmnit('greet', true)
    render(<App />)
    const user = userEvent.setup()

    await reach(user, /The palace is buying grain/)
    await user.click(screen.getByRole('button', { name: /The palace is buying grain/ }))

    const state = useGameStore.getState().state
    if (!state) throw new Error('the offer test state disappeared')
    expect(state.narrative.contracts).toHaveLength(1)
    // Leave the scene for the Record, as the player does after the conversation.
    state.narrative.pending = null
    await act(async () => {
      useGameStore.setState({ state: { ...state }, screen: 'characters', placeId: null })
    })
    await user.click(screen.getByRole('button', { name: /Record/ }))

    expect(screen.getByText(PRICED)).toBeTruthy()
  })
})
