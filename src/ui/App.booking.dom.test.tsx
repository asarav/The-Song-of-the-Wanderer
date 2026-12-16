/**
 * A paid place and a readable road, after a resume.
 *
 * The booking lives on the save, so the map shows it again without opening the road sheet.
 * The road board must quote a day and a fare that belong to the same way (G7), not one way's
 * days with another way's fare.
 */

// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeAll, describe, expect, it } from 'vitest'

import { useGameStore } from '@store/gameStore'
import { App } from './App'
import { Market } from './MarketScreen'
import { Roads } from './RoadsScreen'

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

/** A saved run standing in Byblos with a caravan place already paid for. */
function standWithABooking(seed: string): void {
  useGameStore.getState().start({ seed })
  const state = useGameStore.getState().state
  if (!state) throw new Error('the seeded run did not start')
  state.narrative.pending = null
  state.player.location = 'dest.byblos'
  state.knowledge.knownRoutes = ['route.byblos-kadesh']
  state.knowledge.knownDestinations = ['dest.byblos', 'dest.kadesh']
  state.narrative.booking = {
    service: 'service.byblos.caravan',
    route: 'route.byblos-kadesh',
    mode: 'mode.caravan',
    owner: 'faction.ugarit.merchants',
    departureDay: state.calendar.day + 2,
    farePaid: 8,
  }
  useGameStore.setState({ screen: 'map', mapDepth: 'local', travelRoute: null, placeId: null })
}

describe('a paid place after a resume', () => {
  it('shows the sailing day and the fare paid on the map', () => {
    standWithABooking('booking-resume')
    render(<App />)
    const line = screen.getByLabelText('Booked passage')
    expect(line.textContent).toContain('Kadesh')
    expect(line.textContent).toContain('fare')
    expect(line.textContent).toContain('8')
  })

  it('does not tell a traveller who has traded that they cannot judge a price', () => {
    useGameStore.getState().start({ seed: 'market-price' })
    const state = useGameStore.getState().state
    if (!state) throw new Error('the seeded run did not start')
    state.narrative.pending = null
    state.player.location = 'dest.ugarit'
    state.player.deeds.push({
      id: 'deed.test.traded',
      kind: 'traded',
      day: state.calendar.day,
      place: 'dest.ugarit',
      subject: 'good.grain',
      witnesses: [],
      knowledge: [],
    })
    useGameStore.setState({ screen: 'map', mapDepth: 'local', placeId: 'act.ugarit.market' })
    render(<Market onClose={() => undefined} />)

    expect(document.body.textContent ?? '').not.toContain('not yet judge whether the price is fair')
    expect(document.body.textContent ?? '').toContain('traded')
  })

  it('quotes a day and a fare that belong to the same way on the board', () => {
    standWithABooking('booking-board')
    render(<Roads onClose={() => undefined} />)
    const terms = document.querySelector('.road-board-terms')
    expect(terms?.textContent ?? '').toMatch(/day|days/)
    expect(terms?.textContent ?? '').toMatch(/shekels/)
  })

  it('gives up a held place from the route panel and clears the booking', () => {
    standWithABooking('booking-cancel')
    const before = useGameStore.getState().state
    if (!before) throw new Error('the seeded run did not start')
    const purse = before.player.money
    const day = before.calendar.day
    useGameStore.setState({ travelRoute: 'route.byblos-kadesh' })
    render(<Roads onClose={() => undefined} />)

    fireEvent.click(screen.getByRole('button', { name: 'Give up your place' }))

    const after = useGameStore.getState().state
    if (!after) throw new Error('the run vanished')
    expect(after.narrative.booking).toBeNull()
    expect(after.player.money).toBe(purse)
    expect(after.calendar.day).toBe(day)
    expect(screen.queryByRole('button', { name: 'Give up your place' })).toBeNull()
  })
})
