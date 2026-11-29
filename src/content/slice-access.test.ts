/**
 * The slice's access gates (M7-T02b).
 *
 * The engine tests prove the mechanism; these prove the authored slice uses it: a letter
 * opens the crossing checkpoint, the palace can shut the market a watched traveller uses,
 * the inn asks to be able to name you, and the one conflicting-loyalty event raises
 * suspicion without settling anything.
 */

import { describe, expect, it } from 'vitest'

import { createDslContent } from '@engine/content'
import { reduce } from '@engine/kernel'
import { applyEffects, type Effect } from '@engine/dsl'
import { RngCursor } from '@engine/rng'
import { gateViews } from '@engine/society'
import { createInitialState, type FactionState, type GameState } from '@engine/state'
import { deriveDestination } from '@engine/views'
import { routeProblem } from '@engine/world'
import { loadContentIndex } from '@store/content'

const index = loadContentIndex()

const palaceLetter = {
  id: 'pass.ugarit.palace-letter',
  kind: 'letter' as const,
  text: 'The tablet with your name on the outside.',
  grantedDay: 0,
}

function state(overrides: Partial<Parameters<typeof createInitialState>[0]> = {}): GameState {
  return createInitialState({
    seed: 'slice-access',
    location: 'dest.ugarit',
    money: 40,
    capacity: 20,
    languages: { 'lang.akkadian': { xp: 25, tier: 'basic' } },
    knownRoutes: ['route.ugarit-cyprus'],
    knownDestinations: ['dest.ugarit', 'dest.cyprus'],
    ...overrides,
  })
}

function faction(suspicion = 0, standing = 0): FactionState {
  return { trust: 0, favour: 0, obligation: 0, standing, suspicion }
}

describe('the crossing checkpoint', () => {
  const route = index.routes.get('route.ugarit-cyprus')

  it('holds a watched traveller and opens on the palace letter', () => {
    if (!route) throw new Error('the crossing is missing')
    const marked = state()
    marked.narrative.factions['faction.ugarit.palace'] = faction(2)
    expect(routeProblem(marked, route, index)).toContain('palace checkpoint')

    marked.narrative.passes.push(palaceLetter)
    expect(routeProblem(marked, route, index)).toBeNull()
  })

  it('does not hold a traveller the palace is not watching', () => {
    if (!route) throw new Error('the crossing is missing')
    expect(routeProblem(state(), route, index)).toBeNull()
  })
})

describe('the palace gate and the market', () => {
  const gates = (destination: string, place: string) =>
    index.destinations.get(destination)?.places.find((entry) => entry.id === place)?.gates ?? []

  it('admits a letter holder to an audience', () => {
    const stranger = state()
    expect(gateViews(stranger, index, gates('dest.ugarit', 'act.ugarit.palace-gate'))[0]).toMatchObject(
      { open: false },
    )

    stranger.narrative.passes.push(palaceLetter)
    expect(gateViews(stranger, index, gates('dest.ugarit', 'act.ugarit.palace-gate'))[0]?.open).toBe(
      true,
    )
  })

  it('shuts the market to a traveller the palace is watching', () => {
    const watched = state()
    watched.narrative.factions['faction.ugarit.palace'] = faction(2)

    const shut = deriveDestination(watched, 'dest.ugarit', index)
    const shutMarket = shut?.places.find((place) => place.id === 'act.ugarit.market')
    expect(shutMarket?.actions).toEqual([])
    expect(shutMarket?.gates[0]).toMatchObject({ open: false })
    expect(shutMarket?.gates[0]?.note).toContain('palace clerk')

    const open = deriveDestination(state(), 'dest.ugarit', index)
    expect(
      open?.places.find((place) => place.id === 'act.ugarit.market')?.actions,
    ).toEqual(['trade'])
  })

  it('refuses the trade command itself at a shut market', () => {
    const watched = state()
    watched.narrative.factions['faction.ugarit.palace'] = faction(2)

    const purchase = reduce(watched, { type: 'buy', item: 'good.grain', quantity: 1 }, index)
    expect(purchase.rejected?.reason).toContain('closed to anyone the palace is watching')
    expect(purchase.state).toEqual(watched)

    const sale = reduce(watched, { type: 'sell', item: 'good.grain', quantity: 1 }, index)
    expect(sale.rejected?.reason).toContain('closed to anyone the palace is watching')
    expect(sale.state).toEqual(watched)

    // The same command goes through while the market is open.
    expect(reduce(state(), { type: 'buy', item: 'good.grain', quantity: 1 }, index).rejected).toBe(
      undefined,
    )
  })

  it('keeps the inn for people the merchant houses can name', () => {
    const stranger = deriveDestination(state(), 'dest.cyprus', index)
    const inn = stranger?.places.find((place) => place.id === 'act.cyprus.inn')
    expect(inn?.gates[0]).toMatchObject({ open: false, kind: 'lodging' })

    const vouched = state()
    vouched.narrative.factions['faction.ugarit.merchants'] = faction(0, 1)
    const opened = deriveDestination(vouched, 'dest.cyprus', index)
    expect(opened?.places.find((place) => place.id === 'act.cyprus.inn')?.gates[0]?.open).toBe(true)
  })
})

describe('conflicting loyalties', () => {
  const event = index.events.get('evt.ugarit.two-houses')

  it('is authored, requires both houses, and is scheduled by the palace errand', () => {
    expect(event).toBeDefined()
    expect(event?.conditions).toEqual({
      all: [
        {
          factionStanding: {
            faction: 'faction.ugarit.palace',
            dimension: 'standing',
            atLeast: 1,
          },
        },
        {
          factionStanding: {
            faction: 'faction.ugarit.merchants',
            dimension: 'standing',
            atLeast: 1,
          },
        },
      ],
    })

    const request = index.dialogues.get('dlg.ugarit.faction-request')
    const take = Object.values(request?.nodes ?? {})
      .flatMap((node) => node.choices ?? [])
      .find((choice) => choice.id === 'take-the-pouch')
    expect(take?.effects).toContainEqual({
      schedule: { event: 'evt.ugarit.two-houses', inDays: 3 },
    })
  })

  it('raises suspicion on both houses and resolves nothing by itself', () => {
    const before = state()
    before.narrative.factions['faction.ugarit.palace'] = faction(0, 1)
    before.narrative.factions['faction.ugarit.merchants'] = faction(0, 1)
    const snapshot = JSON.stringify(before.world)

    const ctx = {
      state: structuredClone(before),
      content: createDslContent(index),
      rng: new RngCursor(before.rng),
      events: [],
    }
    for (const effect of event?.effects ?? []) {
      const atom = Object.keys(effect as Record<string, unknown>)[0]
      expect(['faction']).toContain(atom)
    }
    applyEffects((event?.effects ?? []) as Effect[], ctx)

    expect(ctx.state.narrative.factions['faction.ugarit.palace']?.suspicion).toBe(1)
    expect(ctx.state.narrative.factions['faction.ugarit.merchants']?.suspicion).toBe(1)
    expect(ctx.state.narrative.passes).toEqual([])
    expect(JSON.stringify(ctx.state.world)).toBe(snapshot)
  })

  it('leaves local reputation to the outcomes that earn it', () => {
    const letter = index.dialogues.get('dlg.ugarit.letter')
    const answer = Object.values(letter?.nodes ?? {})
      .flatMap((node) => node.choices ?? [])
      .find((choice) => choice.id === 'go-to-the-gate')
    expect(answer?.effects ?? []).toContainEqual({
      reputation: { key: 'dest.ugarit', band: 'noted' },
    })
    expect((answer?.effects ?? []).some((effect) => 'grantPass' in effect)).toBe(true)

    const burn = Object.values(letter?.nodes ?? {})
      .flatMap((node) => node.choices ?? [])
      .find((choice) => choice.id === 'burn-it')
    expect((burn?.effects ?? []).some((effect) => 'grantPass' in effect)).toBe(false)
  })
})
