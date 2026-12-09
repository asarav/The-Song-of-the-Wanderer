/**
 * The early prologue choice reaches the arrival line through the rendered app.
 *
 * The test counts from the choice's own index and the arrival beat's own index, so
 * moving either one cannot leave the payoff line behind on a hard-coded step.
 */

// @vitest-environment jsdom

import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeAll, describe, expect, it } from 'vitest'

import { useGameStore } from '@store/gameStore'
import { App } from './App'
import {
  PROLOGUE_ARRIVAL_AT,
  PROLOGUE_BEATS,
  PROLOGUE_CHOICE_AT,
  PROLOGUE_NOTICES,
  prologueArrivalNote,
} from './title'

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

describe('the prologue choice', () => {
  it('shows the arrival line the choice picked, at the arrival beat', async () => {
    useGameStore.setState({ screen: 'prologue', state: null })
    const user = userEvent.setup()
    render(<App />)

    for (let step = 0; step < PROLOGUE_CHOICE_AT; step += 1) {
      await user.click(screen.getByRole('button', { name: 'Continue' }))
    }
    const notice = PROLOGUE_NOTICES[0]
    expect(notice).toBeDefined()
    await user.click(screen.getByRole('button', { name: notice!.label }))

    for (let step = PROLOGUE_CHOICE_AT + 1; step < PROLOGUE_ARRIVAL_AT; step += 1) {
      await user.click(screen.getByRole('button', { name: 'Continue' }))
    }

    const line = prologueArrivalNote(notice!.id)
    expect(line).not.toBeNull()
    expect(screen.getByText(line!)).toBeTruthy()
    expect(PROLOGUE_ARRIVAL_AT).toBeLessThan(PROLOGUE_BEATS.length - 1)
  })
})
