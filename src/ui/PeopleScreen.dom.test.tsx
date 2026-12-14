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
  useGameStore.setState({ screen: 'title', state: null })
})

describe('the People ledger', () => {
  it('lets the traveller set down an open contract and says what it cost', async () => {
    const state = createInitialState({ seed: 'people-abandon', location: 'dest.ugarit' })
    state.narrative.pending = null
    state.player.money = 40
    state.narrative.contracts.push({
      contract: 'contract.ugarit.grain-palace',
      status: 'open',
      acceptedDay: 0,
      dueDay: 12,
      reward: 18,
      penalty: 4,
    })
    useGameStore.setState({ state, screen: 'characters', placeId: null })

    render(<App />)
    const user = userEvent.setup()
    await user.click(screen.getByRole('button', { name: 'Record' }))
    // The cost is on the screen before the press, in the offer's own words (C38).
    expect(screen.getByText('The forfeit is written in a hand you cannot read.')).toBeTruthy()
    await user.click(screen.getByRole('button', { name: 'Set it down' }))

    expect(useGameStore.getState().state?.narrative.contracts[0]?.status).toBe('abandoned')
    expect(screen.getByText(/you set it down/)).toBeTruthy()
  })

  it('shows the honor band and a recorded deed (C34)', async () => {
    const state = createInitialState({ seed: 'people-deed', location: 'dest.kadesh' })
    state.narrative.pending = null
    state.player.honor = 54
    state.player.deeds.push({
      id: 'deed.honor.help.stranger',
      kind: 'helped',
      day: 0,
      place: 'dest.kadesh',
      subject: 'dest.kadesh',
      witnesses: [],
      knowledge: [],
      consequence: 'A hand with the load',
    })
    useGameStore.setState({ state, screen: 'characters', placeId: null })

    render(<App />)
    const user = userEvent.setup()
    await user.click(screen.getByRole('button', { name: 'Record' }))

    expect(screen.getByText(/^Honor: /)).toBeTruthy()
    expect(screen.getByText('A hand with the load')).toBeTruthy()
    expect(screen.queryByText('Nothing yet that anyone would remember.')).toBeNull()
  })
})
