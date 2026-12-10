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
    await user.click(screen.getByRole('button', { name: 'Set it down' }))

    expect(useGameStore.getState().state?.narrative.contracts[0]?.status).toBe('abandoned')
    expect(screen.getByText(/you set it down/)).toBeTruthy()
  })
})
