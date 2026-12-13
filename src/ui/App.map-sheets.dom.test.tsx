/**
 * The map's reading sheets through a real DOM, not static markup.
 *
 * A sheet remembers the place it was opened from, so opening another place closes it. The
 * regression this locks: the state must be cleared when the place changes, not merely
 * compared at read time — otherwise walking away from a place and back would reopen a sheet
 * the player had already left.
 */

// @vitest-environment jsdom

import { act, cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'

import { createInitialState } from '@engine/state'
import { useGameStore } from '@store/gameStore'
import { Roads } from './RoadsScreen'
import { App } from './App'

beforeAll(() => {
  // jsdom implements neither scrolling nor media playback; the audio layer only needs the
  // calls to exist, and the screen calls scrolling only to bring a new beat into view.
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

/** A started run standing in the Ugarit market, with no authored scene in the way. */
function standInTheMarket(): void {
  useGameStore.getState().start({ seed: 'map-sheets' })
  const state = useGameStore.getState().state
  if (!state) throw new Error('the seeded run did not start')
  state.narrative.pending = null
  state.player.location = 'dest.ugarit'
  useGameStore.setState({ screen: 'map', mapDepth: 'local', placeId: 'act.ugarit.market' })
}

describe('the map reading sheets', () => {
  it('uses a row to choose a quantity and never to buy', async () => {
    standInTheMarket()
    render(<App />)
    const user = userEvent.setup()

    await user.click(screen.getByRole('button', { name: /trade at the market/i }))
    const sheet = document.querySelector('[aria-labelledby="market-title"]')
    const row = sheet?.querySelector('tbody tr')
    if (!row) throw new Error('the market rendered no row')
    const input = row.querySelector<HTMLInputElement>('input.trade-qty')
    if (!input) throw new Error('the row has no quantity field')
    const before = useGameStore.getState().state?.player.money

    await user.click(row.querySelector('td.goods-cell small')!)

    expect(document.activeElement).toBe(input)
    expect(useGameStore.getState().state?.player.money).toBe(before)
    expect(row.className).toContain('selected')
    // The explicit Buy control is still the only way to spend.
    expect(row.querySelector('button')?.textContent).toBe('Buy')

    // The explicit control is the only thing that spends.
    const beforeBuy = useGameStore.getState().state?.player.money ?? 0
    await user.click(row.querySelector('button')!)
    expect(useGameStore.getState().state?.player.money).toBeLessThan(beforeBuy)
  })

  it('says the hold is full on every row and keeps the refusal reason', async () => {
    useGameStore.getState().start({ seed: 'market-full' })
    const state = useGameStore.getState().state
    if (!state) throw new Error('the seeded run did not start')
    state.narrative.pending = null
    state.player.capacity = 6
    state.player.inventory = [{ item: 'good.olive-oil', quantity: 2 }]
    useGameStore.setState({
      state,
      screen: 'map',
      mapDepth: 'local',
      placeId: 'act.ugarit.market',
      feedback: null,
    })
    render(<App />)
    const user = userEvent.setup()

    await user.click(screen.getByRole('button', { name: /trade at the market/i }))
    const sheet = document.querySelector('[aria-labelledby="market-title"]')
    expect(sheet?.textContent).toContain('Hold: 6 of 6 minas used')
    expect(sheet?.textContent).toContain('hold full')

    // A full-hold row still selects and focuses; its Buy stays refused and no silver moves.
    const row = sheet?.querySelector('tbody tr')
    const input = row?.querySelector<HTMLInputElement>('input.trade-qty')
    const buy = row?.querySelector<HTMLButtonElement>('button')
    if (!row || !input || !buy) throw new Error('the full market rendered no row controls')
    const purse = useGameStore.getState().state?.player.money
    await user.click(row.querySelector('td.goods-cell small')!)
    expect(document.activeElement).toBe(input)
    expect(row.className).toContain('selected')
    expect(buy.disabled).toBe(true)
    expect(useGameStore.getState().state?.player.money).toBe(purse)

    act(() => {
      useGameStore.getState().dispatch({ type: 'buy', item: 'good.grain', quantity: 1 })
    })
    expect(useGameStore.getState().feedback).toContain(
      'Your cargo cannot hold that much (6 of 6 used).',
    )
    expect(screen.getByText(/Your cargo cannot hold that much/).getAttribute('role')).toBe('status')
  })

  it('switches one price and one action between Buy and Sell', async () => {
    standInTheMarket()
    const state = useGameStore.getState().state
    if (!state) throw new Error('the seeded run did not start')
    state.player.money = 40
    state.player.inventory = [{ item: 'good.grain', quantity: 2 }]
    render(<App />)
    const user = userEvent.setup()

    await user.click(screen.getByRole('button', { name: /trade at the market/i }))
    const sheet = document.querySelector('[aria-labelledby="market-title"]')
    if (!sheet) throw new Error('the market sheet did not render')
    const mode = sheet.querySelector('.market-mode')
    const [buyMode, sellMode] = [...(mode?.querySelectorAll('button') ?? [])]
    if (!buyMode || !sellMode) throw new Error('the market mode switch did not render')
    const headers = () => [...sheet.querySelectorAll('thead th')].map((th) => th.textContent)

    expect(buyMode.getAttribute('aria-pressed')).toBe('true')
    expect(sellMode.getAttribute('aria-pressed')).toBe('false')
    expect(headers()).toContain('Buy')
    expect(headers()).not.toContain('Sell')
    expect(headers()).not.toContain('Gain / loss')
    expect(sheet.querySelector('.market-gain')).toBeNull()
    expect(
      [...sheet.querySelectorAll('button.market-action')].every(
        (button) => button.textContent === 'Buy',
      ),
    ).toBe(true)
    const buyRow = sheet.querySelector('tbody tr')
    const buyMax = buyRow?.querySelector<HTMLInputElement>('input.trade-qty')?.max
    const buyPrice = buyRow?.querySelector('.market-price')?.textContent
    expect(buyPrice).toBe('4 shekels')
    expect(buyRow?.querySelector('.good-weight')?.textContent).toMatch(/\d+ mina/)

    // The switch, then the supply strip, then the table: the DOM order is the Tab order.
    const food = screen.getByRole('button', { name: /Buy a day of food/ })
    const water = screen.getByRole('button', { name: /Draw water/ })
    expect(buyMode.tabIndex).not.toBe(-1)
    expect(
      buyMode.compareDocumentPosition(sellMode) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy()
    expect(sellMode.compareDocumentPosition(food) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(food.compareDocumentPosition(water) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(
      water.compareDocumentPosition(sheet.querySelector('.market-table')!) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy()

    await user.click(sellMode)
    expect(buyMode.getAttribute('aria-pressed')).toBe('false')
    expect(sellMode.getAttribute('aria-pressed')).toBe('true')
    expect(headers()).toContain('Sell')
    expect(headers()).not.toContain('Buy')
    expect(headers()).toContain('Gain / loss')
    expect(sheet.querySelector('.market-gain')).toBeTruthy()
    expect(
      [...sheet.querySelectorAll('button.market-action')].every(
        (button) => button.textContent === 'Sell',
      ),
    ).toBe(true)
    const sellRow = sheet.querySelector('tbody tr')
    const sellMax = sellRow?.querySelector<HTMLInputElement>('input.trade-qty')?.max
    const sellPrice = sellRow?.querySelector('.market-price')?.textContent
    expect(sellMax).not.toBe(buyMax)
    expect(sellPrice).toBe('3 shekels')
    const beforeSale = useGameStore.getState().state?.player.money ?? 0
    await user.click(sellRow!.querySelector('button.market-action')!)
    expect(useGameStore.getState().state?.player.money).toBe(beforeSale + 3)

    const supply = sheet.querySelector('.market-supply')
    const table = sheet.querySelector('.market-table')
    if (!supply || !table) throw new Error('the supply strip or table did not render')
    expect(supply.compareDocumentPosition(table) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(supply.textContent).toContain('Draw water · free')
    expect(supply.textContent).toContain('Water is free here, one skin a day from the town wells')

    await user.click(buyMode)
    expect(headers()).not.toContain('Gain / loss')
    expect(sheet.querySelector('.market-gain')).toBeNull()
  })

  it('closes the market when another place opens, and does not reopen on the way back', async () => {
    standInTheMarket()
    render(<App />)
    const user = userEvent.setup()

    const marketSheet = () => document.querySelector('[aria-labelledby="market-title"]')

    await user.click(screen.getByRole('button', { name: /trade at the market/i }))
    expect(marketSheet()).not.toBeNull()
    // The hold is read where buying happens, before the cap refuses a purchase.
    expect(marketSheet()?.textContent).toContain('Hold: 6 of 20 minas used')
    // Each row says whether another unit fits, before the click that would refuse it.
    expect(marketSheet()?.textContent).toMatch(/your hold fits \d+ more|hold full/)

    // Another place opens: the sheet that belonged to the market closes, whatever else appears.
    act(() => {
      useGameStore.setState({ placeId: 'act.ugarit.palace-gate' })
    })
    expect(marketSheet()).toBeNull()

    // Coming back must not revive it: the state was cleared, not merely out-voted.
    act(() => {
      useGameStore.setState({ placeId: 'act.ugarit.market' })
    })
    expect(marketSheet()).toBeNull()
  })
})

describe('the empty Roads sheet', () => {
  it('names the person who keeps the passage list', () => {
    const state = createInitialState({ seed: 'roads-empty', location: 'dest.ugarit' })
    state.narrative.pending = null
    state.knowledge.knownRoutes = []
    useGameStore.setState({ state, screen: 'map' })
    render(<Roads onClose={() => undefined} />)
    expect(screen.getByText(/Ask a shipmaster, a gate clerk or a traveler/)).toBeTruthy()
  })
})

describe('the Roads comparison', () => {
  it('marks ready and short requirements, keeps one close and one way back', async () => {
    const state = createInitialState({ seed: 'roads-compare', location: 'dest.ugarit' })
    state.narrative.pending = null
    state.knowledge.knownRoutes = ['route.ugarit-cyprus']
    state.knowledge.knownDestinations = ['dest.ugarit', 'dest.cyprus']
    state.player.flags['met.tiro'] = true
    state.player.capacity = 2
    useGameStore.setState({ state, screen: 'map', travelRoute: 'route.ugarit-cyprus' })
    const onClose = vi.fn()
    render(<Roads onClose={onClose} />)
    const user = userEvent.setup()

    const row = document.querySelector(
      '.service-card[data-service="service.ugarit.merchant-sailing"]',
    )
    if (!row) throw new Error('the merchant sailing did not render as a comparison row')
    expect(row.textContent).toContain('Fare short 8 shekels')
    expect(row.textContent).toContain('Hold 0 of 2')
    expect(row.querySelectorAll('.fit-chip.is-ready').length).toBeGreaterThan(0)
    expect(row.querySelectorAll('.fit-chip.is-short').length).toBeGreaterThan(0)
    expect(row.querySelector<HTMLButtonElement>('.route-go')?.disabled).toBe(true)

    await user.click(screen.getByRole('button', { name: 'Close roads' }))
    expect(onClose).toHaveBeenCalledTimes(1)
    await user.click(screen.getByRole('button', { name: /Other roads/ }))
    expect(screen.getByRole('heading', { name: 'Roads you know' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Close roads' })).toBeTruthy()
  })

  it('names a land booking as joining the caravan, not boarding a boat', () => {
    const state = createInitialState({ seed: 'roads-land-booking', location: 'dest.byblos' })
    state.narrative.pending = null
    state.knowledge.knownRoutes = ['route.byblos-kadesh']
    state.knowledge.knownDestinations = ['dest.byblos', 'dest.kadesh']
    state.narrative.booking = {
      service: 'service.byblos.caravan',
      route: 'route.byblos-kadesh',
      mode: 'mode.caravan',
      owner: 'faction.ugarit.merchants',
      departureDay: 0,
      farePaid: 8,
    }
    useGameStore.setState({ state, screen: 'map', travelRoute: 'route.byblos-kadesh' })
    render(<Roads onClose={() => undefined} />)

    expect(screen.getByRole('button', { name: 'Join the caravan' })).toBeTruthy()
    expect(screen.queryByRole('button', { name: 'Board the boat' })).toBeNull()
  })

  it('gives every way row a distinct accessible name tied to its way and destination', () => {
    const state = createInitialState({ seed: 'roads-names', location: 'dest.byblos' })
    state.narrative.pending = null
    state.knowledge.knownRoutes = ['route.byblos-kadesh']
    state.knowledge.knownDestinations = ['dest.byblos', 'dest.kadesh']
    useGameStore.setState({ state, screen: 'map', travelRoute: 'route.byblos-kadesh' })
    render(<Roads onClose={() => undefined} />)

    // The caravan and the horse are sold as scheduled passages, so only the walk keeps a
    // "Set out" row; the two services stand beside it as bookings. Three ways, no duplicates.
    const rows = [...document.querySelectorAll('.route-choice')]
    expect(rows).toHaveLength(3)
    expect(document.querySelectorAll('.route-mode')).toHaveLength(1)
    expect(document.querySelectorAll('.service-card')).toHaveLength(2)
    const aboutNames = rows
      .map((row) => row.querySelector('.route-choice-more summary')?.getAttribute('aria-label'))
      .filter((name): name is string => Boolean(name))
    const actionNames = rows
      .map((row) => row.querySelector('.route-go')?.getAttribute('aria-label'))
      .filter((name): name is string => Boolean(name))
    expect(actionNames).toHaveLength(rows.length)
    expect(new Set(aboutNames).size).toBe(aboutNames.length)
    expect(new Set(actionNames).size).toBe(rows.length)
    for (const name of aboutNames) {
      expect(name).toContain('to Kadesh')
    }
    for (const name of actionNames) {
      expect(name).toContain('Kadesh')
    }
  })

  it('books every way a scheduled road runs and offers no Set out the reducer would refuse', () => {
    const state = createInitialState({ seed: 'roads-many', location: 'dest.ugarit' })
    state.narrative.pending = null
    state.knowledge.knownRoutes = ['route.ugarit-cyprus']
    state.knowledge.knownDestinations = ['dest.ugarit', 'dest.cyprus']
    state.player.flags['met.tiro'] = true
    useGameStore.setState({ state, screen: 'map', travelRoute: 'route.ugarit-cyprus' })
    render(<Roads onClose={() => undefined} />)

    // All three modes of the crossing are sold as services, so every way is a booking and
    // the mode rows are not offered beside them: four ways, four distinct bookings, no
    // control whose only outcome is the reducer's "Take a place aboard" refusal.
    const rows = [...document.querySelectorAll('.route-choice')]
    expect(rows).toHaveLength(4)
    expect(document.querySelectorAll('.service-card')).toHaveLength(4)
    expect(document.querySelectorAll('.route-mode')).toHaveLength(0)
    const actionNames = rows.map(
      (row) => row.querySelector('.route-go')?.getAttribute('aria-label') ?? '',
    )
    expect(new Set(actionNames).size).toBe(4)
    for (const name of actionNames) {
      expect(name).toMatch(/Cypriot|Cyprus/)
    }
    expect(
      [...document.querySelectorAll('.route-go')].some((button) =>
        /set out/i.test(button.textContent ?? ''),
      ),
    ).toBe(false)
    expect(document.querySelector('.route-more-ways')).toBeNull()
  })

  it('shows a dry stop as paid-only and takes a shekel for every skin', async () => {
    useGameStore.getState().start({ seed: 'map-sheets-dry' })
    const state = useGameStore.getState().state
    if (!state) throw new Error('the seeded run did not start')
    state.narrative.pending = null
    state.player.location = 'dest.mycena'
    state.player.water = 4
    state.player.money = 10
    useGameStore.setState({ screen: 'map', mapDepth: 'local', placeId: 'act.mycena.market' })
    render(<App />)
    const user = userEvent.setup()

    await user.click(screen.getByRole('button', { name: /trade at the market/i }))
    const supply = document.querySelector('.market-supply')
    if (!supply) throw new Error('the supply strip did not render')
    expect(supply.textContent).toContain('no public well')
    expect(supply.textContent).toContain('Every waterskin costs 1 shekel')

    const fill = screen.getByRole('button', { name: 'Fill a waterskin · 1s' })
    await user.click(fill)
    expect(useGameStore.getState().state?.player.money).toBe(9)
    expect(useGameStore.getState().state?.player.water).toBe(5)

    await user.click(screen.getByRole('button', { name: 'Fill a waterskin · 1s' }))
    expect(useGameStore.getState().state?.player.money).toBe(8)
    expect(useGameStore.getState().state?.player.water).toBe(6)
  })
})

describe('the act-complete card', () => {
  it('says the act is complete and steps out of the way', async () => {
    const state = createInitialState({ seed: 'act-complete-card', location: 'dest.ugarit' })
    state.narrative.pending = null
    state.player.flags['act1.curtain'] = true
    useGameStore.setState({ state, screen: 'map', mapDepth: 'local', placeId: null })
    render(<App />)
    const user = userEvent.setup()
    expect(screen.getByRole('status', { name: 'Act I complete' })).toBeTruthy()
    await user.click(screen.getByRole('button', { name: 'Keep walking' }))
    expect(screen.queryByRole('status', { name: 'Act I complete' })).toBeNull()
    expect(screen.getByText(/Act I is complete; the roads stay open/)).toBeTruthy()
  })
})
