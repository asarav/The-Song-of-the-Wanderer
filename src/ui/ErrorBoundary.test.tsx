/**
 * The crash panel, through a real DOM.
 *
 * The point of the panel is that a drawing fault never leaves the player staring at an
 * empty page, so these tests read the rendered alert, its heading, and its one action.
 */

// @vitest-environment jsdom

import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { ErrorBoundary, InterfaceFailure } from './ErrorBoundary'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

function Broken(): never {
  throw new Error('the surface could not draw')
}

describe('the error boundary', () => {
  it('draws its children while they work', () => {
    render(
      <ErrorBoundary>
        <p>the map is here</p>
      </ErrorBoundary>,
    )
    expect(screen.getByText('the map is here')).toBeTruthy()
  })

  it('replaces a surface that throws with a readable alert instead of a blank page', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined)
    render(
      <ErrorBoundary>
        <Broken />
      </ErrorBoundary>,
    )

    expect(screen.getByRole('alert')).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'The road stopped here' })).toBeTruthy()
    expect(screen.getByText(/saved after every action/)).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Reload the game' })).toBeTruthy()
  })
})

describe('the failure panel', () => {
  it('says what failed and offers the reload it names', async () => {
    const reload = vi.fn()
    render(
      <InterfaceFailure
        title="The story could not be loaded"
        message="The content index could not be loaded (404)."
        onReload={reload}
      />,
    )

    expect(screen.getByRole('heading', { name: 'The story could not be loaded' })).toBeTruthy()
    expect(screen.getByText(/could not be loaded \(404\)/)).toBeTruthy()
    await userEvent.setup().click(screen.getByRole('button', { name: 'Reload the game' }))
    expect(reload).toHaveBeenCalledTimes(1)
  })
})
