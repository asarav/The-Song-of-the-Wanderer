/**
 * M7-T07b: authored scheduled services on the Cyprus crossing.
 *
 * The merchant house's sailing and the palace errand are ordinary RouteService entries.
 * Booking uses the existing fare/booking ledger; waiting, missing, cancellation, delay and
 * a voluntary give-up-place path all use the existing booking record and commands.
 */

import { describe, expect, it } from 'vitest'

import { loadContentIndex } from '@store/content'
import type { ContentIndex } from '@engine/content'
import { reduce } from '@engine/kernel'
import { createInitialState, type GameState } from '@engine/state'

const ROUTE = 'route.ugarit-cyprus'
const MERCHANT = 'service.ugarit.merchant-sailing'
const MASTER = 'service.ugarit.master-packet'
const PRIORITY = 'service.ugarit.merchant-priority'
const PALACE = 'service.ugarit.palace-errand'
const index: ContentIndex = loadContentIndex()

function state(overrides: Partial<Parameters<typeof createInitialState>[0]> = {}): GameState {
  return createInitialState({
    seed: 'slice-services',
    location: 'dest.ugarit',
    money: 20,
    capacity: 20,
    knownRoutes: [ROUTE],
    knownDestinations: ['dest.ugarit', 'dest.cyprus'],
    languages: { 'lang.akkadian': { xp: 25, tier: 'basic' } },
    inventory: [{ item: 'good.grain', quantity: 1 }],
    ...overrides,
  })
}

function book(game: GameState, service = MERCHANT) {
  return reduce(game, { type: 'book', route: ROUTE, service }, index)
}

function route() {
  const found = index.routes.get(ROUTE)
  if (!found) throw new Error('slice route missing')
  return found
}

describe('the Cyprus crossing services', () => {
  it('authors a merchant sailing and a palace errand with prices, holds and cadences', () => {
    const services = route().services ?? []
    expect(services.map((service) => service.id)).toEqual([MERCHANT, MASTER, PRIORITY, PALACE])
    expect(services.find((service) => service.id === MERCHANT)).toMatchObject({
      mode: 'mode.coastal',
      capacity: 20,
      fare: 8,
      every: 1,
      offset: 0,
    })
    expect(services.find((service) => service.id === MASTER)).toMatchObject({
      mode: 'mode.open',
      capacity: 20,
      fare: 14,
      every: 3,
      offset: 0,
    })
    expect(services.find((service) => service.id === PRIORITY)).toMatchObject({
      mode: 'mode.coastal',
      capacity: 20,
      fare: 6,
      every: 2,
      offset: 1,
    })
    expect(services.find((service) => service.id === PALACE)).toMatchObject({
      mode: 'mode.errand',
      capacity: 4,
      fare: 1,
      every: 7,
      offset: 3,
    })
    // The fare row states the price; a description never quotes one, because the
    // road-fare knack lowers the fare under the prose.
    expect(services.find((service) => service.id === MERCHANT)?.description).not.toMatch(/shekels?/)
    expect(services.find((service) => service.id === MERCHANT)?.description).toContain(
      'If the sailing day passes without you',
    )
    expect(services.find((service) => service.id === MASTER)?.description).not.toMatch(/shekels?/)
    expect(services.find((service) => service.id === MASTER)?.description).toContain(
      'sailing day passes without you',
    )
    expect(services.find((service) => service.id === PRIORITY)?.description).toContain(
      'counted with',
    )
    expect(services.find((service) => service.id === PALACE)?.description).not.toMatch(/shekels?/)
    expect(services.find((service) => service.id === PALACE)?.description).toContain(
      'If the day passes without you',
    )
  })

  it('books the next merchant sailing and pays its fare once', () => {
    const result = book(state())

    expect(result.rejected).toBeUndefined()
    expect(result.state.narrative.booking).toMatchObject({
      service: MERCHANT,
      route: ROUTE,
      mode: 'mode.coastal',
      departureDay: 0,
      farePaid: 8,
    })
    expect(result.state.player.money).toBe(12)
    expect(result.events.map((entry) => entry.event.type)).toContain('PassageBooked')
  })

  it('keeps the priority berth for a trader the merchant house has counted with', () => {
    const stranger = book(state(), PRIORITY)
    expect(stranger.rejected?.reason).toContain('counted with')
    expect(stranger.state.player.money).toBe(20)
    expect(stranger.state.narrative.booking).toBeNull()

    const trusted = state()
    trusted.narrative.factions['faction.ugarit.merchants'] = {
      trust: 0,
      favour: 0,
      obligation: 0,
      standing: 1,
      suspicion: 0,
    }
    const booked = book(trusted, PRIORITY)
    expect(booked.rejected).toBeUndefined()
    expect(booked.state.narrative.booking).toMatchObject({
      service: PRIORITY,
      mode: 'mode.coastal',
      departureDay: 1,
      farePaid: 6,
    })
    expect(booked.state.player.money).toBe(14)

    const twice = book(booked.state, MERCHANT)
    expect(twice.rejected?.reason).toBe('You have already taken a place aboard.')
    expect(twice.state.player.money).toBe(14)
  })

  it('refuses cargo above the service hold and money below the fare', () => {
    const heavy = book(state({ inventory: [{ item: 'good.copper', quantity: 21 }] }))
    expect(heavy.rejected?.reason).toBe('Your cargo is too heavy for this passage.')

    const poor = book(state({ money: 7 }))
    expect(poor.rejected?.reason).toBe('You cannot pay the passage.')

    const light = book(state({ inventory: [{ item: 'good.copper', quantity: 2 }] }))
    expect(light.rejected).toBeUndefined()
    expect(light.state.narrative.booking?.service).toBe(MERCHANT)
  })

  it('boards every authored passage on its departure day', () => {
    const cases = [
      { service: MERCHANT, mode: 'mode.coastal', advance: 0 },
      { service: MASTER, mode: 'mode.open', advance: 0 },
      { service: PALACE, mode: 'mode.errand', advance: 3 },
    ]

    for (const entry of cases) {
      const booked = book(state(), entry.service)
      expect(booked.rejected).toBeUndefined()
      const ready =
        entry.advance > 0
          ? reduce(booked.state, { type: 'advanceTime', days: entry.advance }, index)
          : booked
      const boarded = reduce(ready.state, { type: 'travel', route: ROUTE, mode: entry.mode }, index)
      expect(boarded.rejected).toBeUndefined()
      expect(boarded.state.narrative.journey?.route).toBe(ROUTE)
    }
  })

  it('derives the same next sailing for the same state', () => {
    const first = book(state())
    const second = book(state())
    expect(first.state.narrative.booking).toEqual(second.state.narrative.booking)
    expect(first.events.map((entry) => entry.event)).toEqual(
      second.events.map((entry) => entry.event),
    )
  })

  it('cancels the palace errand for a traveller who forced the checkpoint, refunding the fare once', () => {
    const booked = book(state({ money: 5 }), PALACE)
    expect(booked.rejected).toBeUndefined()
    expect(booked.state.narrative.booking?.departureDay).toBe(3)

    booked.state.player.flags['passed.checkpoint.by-force'] = true
    const waited = reduce(booked.state, { type: 'advanceTime', days: 3 }, index)
    expect(waited.events.map((entry) => entry.event.type)).toContain('PassageCancelled')
    expect(waited.state.narrative.booking).toBeNull()
    expect(waited.state.player.money).toBe(5)
  })

  it('refuses to sell the palace berth to a traveller who forced the checkpoint', () => {
    const flagged = state({ money: 5 })
    flagged.player.flags['passed.checkpoint.by-force'] = true
    const refused = book(flagged, PALACE)

    expect(refused.rejected?.reason).toContain('checkpoint')
    expect(refused.state.player.money).toBe(5)
    expect(refused.state.narrative.booking).toBeNull()
  })

  it('delays the merchant sailing when its grain is late, and says so', () => {
    const booked = book(state())
    booked.state.knowledge.journalEntries.push('journal.slice.grain-share-late')
    const boarded = reduce(
      booked.state,
      { type: 'travel', route: ROUTE, mode: 'mode.coastal' },
      index,
    )
    expect(boarded.rejected).toBeUndefined()
    expect(boarded.events.map((entry) => entry.event.type)).toContain('PassageDelayed')
    expect(
      booked.state.narrative.booking &&
        route().services?.find((service) => service.id === MERCHANT)?.delay?.note,
    ).toContain('late grain')
  })

  it('misses the sailing when the traveller waits past the day', () => {
    const booked = book(state())
    const missed = reduce(booked.state, { type: 'advanceTime', days: 1 }, index)

    expect(missed.events.map((entry) => entry.event.type)).toContain('PassageMissed')
    expect(missed.state.narrative.booking).toBeNull()
    expect(missed.state.player.money).toBe(12)
  })

  it('lets the traveller give up a place voluntarily, forfeiting the fare', () => {
    const booked = book(state())
    const givenUp = reduce(booked.state, { type: 'giveUpBooking' }, index)

    expect(givenUp.rejected).toBeUndefined()
    expect(givenUp.state.narrative.booking).toBeNull()
    expect(givenUp.state.player.money).toBe(12)
    expect(givenUp.events.map((entry) => entry.event.type)).toContain('PassageGivenUp')
  })
})
