import { describe, expect, it } from 'vitest'

import { reduce } from '../kernel'
import { createInitialState, type GameState } from '../state'
import { testContent } from '../testing'
import {
  buyPrice,
  deriveKnownPrices,
  deriveMarket,
  deriveTradeHint,
  priceFactors,
  quoteBuy,
  quoteSell,
  sellPrice,
  TRADE_HINT_LIMIT,
} from './market'

const index = testContent()
const ugarit = index.destinations.get('dest.ugarit')
if (!ugarit) throw new Error('test destination missing')

function state(overrides: Partial<Parameters<typeof createInitialState>[0]> = {}): GameState {
  return createInitialState({
    seed: 'market-001',
    location: 'dest.ugarit',
    money: 100,
    capacity: 20,
    languages: { 'lang.akkadian': { xp: 25, tier: 'basic' } },
    ...overrides,
  })
}

describe('deriveMarket', () => {
  it('applies a local event state to the affected category only', () => {
    const calm = deriveMarket(state(), 'dest.ugarit', index)
    const tense = state()
    tense.world.destinationStates['dest.ugarit'] = ['tense']
    const pressed = deriveMarket(tense, 'dest.ugarit', index)

    const calmGrain = calm?.offers.find((offer) => offer.item === 'good.grain')
    const tenseGrain = pressed?.offers.find((offer) => offer.item === 'good.grain')
    const calmCopper = calm?.offers.find((offer) => offer.item === 'good.copper')
    const tenseCopper = pressed?.offers.find((offer) => offer.item === 'good.copper')

    expect(tenseGrain?.unitPrice).toBeGreaterThan(calmGrain?.unitPrice ?? 0)
    expect(tenseCopper?.unitPrice).toBe(calmCopper?.unitPrice)
  })

  it('moves the same category the other way when a glut arrives', () => {
    const glut = {
      ...ugarit,
      states: ['glut'],
      stateModifiers: [{ state: 'glut', multiplier: 0.7, categories: ['food'] }],
    }
    const glutIndex = {
      ...index,
      destinations: new Map(index.destinations).set('dest.ugarit', glut),
    }
    const glutState = state()
    glutState.world.destinationStates['dest.ugarit'] = ['glut']
    const calm = deriveMarket(state(), 'dest.ugarit', index)
    const cheap = deriveMarket(glutState, 'dest.ugarit', glutIndex)

    const calmGrain = calm?.offers.find((offer) => offer.item === 'good.grain')
    const cheapGrain = cheap?.offers.find((offer) => offer.item === 'good.grain')
    const calmCopper = calm?.offers.find((offer) => offer.item === 'good.copper')
    const cheapCopper = cheap?.offers.find((offer) => offer.item === 'good.copper')

    expect(cheapGrain?.unitPrice).toBeLessThan(calmGrain?.unitPrice ?? 0)
    expect(cheapCopper?.unitPrice).toBe(calmCopper?.unitPrice)
  })

  it('clamps an authored price at one silver rather than zero', () => {
    const cheap = {
      ...ugarit,
      market: { ...ugarit.market, priceModifier: 0.1 },
    }
    expect(buyPrice(state(), cheap, ugarit.market.goods[0]!, 'food', index)).toBe(1)
  })

  it('bargains through a related language at its reduced tier', () => {
    const akkadian = index.languages.get('lang.akkadian')
    if (!akkadian) throw new Error('the test pack must keep Akkadian')
    const cousin = {
      ...akkadian,
      id: 'lang.cousin',
      name: 'Cousin tongue',
      trade: false,
      related: [{ language: 'lang.akkadian', intelligibility: 0.5 }],
    }
    const destination = {
      ...ugarit,
      id: 'dest.cousin',
      languages: ['lang.cousin'],
      market: { ...ugarit.market, goods: [{ item: 'good.grain', basePrice: 100, stock: 5 }] },
    }
    const relatedIndex = {
      ...index,
      languages: new Map(index.languages).set('lang.cousin', cousin),
    }
    const fluent = state({ languages: { 'lang.akkadian': { xp: 140, tier: 'fluent' } } })
    const entry = destination.market.goods[0]!

    const unheard = buyPrice(fluent, destination, entry, 'food', index)
    const understood = buyPrice(fluent, destination, entry, 'food', relatedIndex)
    expect(understood).toBeLessThan(unheard)
  })

  it('keeps a price the prose quotes fixed through a festival and fluent haggling', () => {
    const cloth = { item: 'good.sibtu-cloth', basePrice: 8, stock: 0, fixedPrice: 5 }
    const market = {
      ...ugarit,
      languages: ['lang.akkadian'],
      stateModifiers: [{ state: 'festival', multiplier: 1.1 }],
    }
    const festival = state({ languages: { 'lang.akkadian': { xp: 100, tier: 'fluent' } } })
    festival.world.destinationStates['dest.ugarit'] = ['festival']

    // Untouched, the festival and fluent bargaining pay seven at the yard for this cloth.
    expect(
      sellPrice(festival, market, { item: cloth.item, basePrice: 8, stock: 0 }, 'textile', index),
    ).toBe(7)
    expect(sellPrice(festival, market, cloth, 'textile', index)).toBe(5)
    expect(buyPrice(festival, market, cloth, 'textile', index)).toBe(5)
  })

  it('shows a buying price above the selling price at the same stall', () => {
    const view = deriveMarket(state(), 'dest.ugarit', index)
    const grain = view?.offers.find((offer) => offer.item === 'good.grain')

    expect(grain?.unitPrice).toBeGreaterThan(grain?.sellUnitPrice ?? 0)
  })

  it('leaves room to profit by carrying copper from the yard to Ugarit', () => {
    const cyprus = index.destinations.get('dest.cyprus')
    const cyprusCopper = cyprus?.market.goods.find((entry) => entry.item === 'good.copper')
    const ugaritCopper = ugarit.market.goods.find((entry) => entry.item === 'good.copper')
    if (!cyprus || !cyprusCopper || !ugaritCopper) throw new Error('copper fixture missing')

    // Ten to buy on Cyprus, twelve to sell at Ugarit: a real route, not a guaranteed loss.
    expect(buyPrice(state(), cyprus, cyprusCopper, 'metal', index)).toBe(10)
    expect(sellPrice(state(), ugarit, ugaritCopper, 'metal', index)).toBe(12)
  })

  it('takes a carried substitute at the authored share when the stall does not trade it', () => {
    const carried = state()
    carried.player.inventory.push({ item: 'good.bronze', quantity: 2, costBasis: 14 })
    const view = deriveMarket(carried, 'dest.ugarit', index)
    const copper = view?.offers.find((offer) => offer.item === 'good.copper')
    const bronze = view?.offers.find((offer) => offer.item === 'good.bronze')

    expect(bronze?.substituteFor).toBe('Copper')
    expect(bronze?.unitPrice).toBe(0)
    expect(bronze?.maxBuy).toBe(0)
    expect(bronze?.sellUnitPrice).toBe(Math.max(1, Math.round((copper?.sellUnitPrice ?? 0) * 0.7)))
    expect(bronze?.profitPerUnit).not.toBeNull()
  })

  it('labels the price pipeline in its fixed order', () => {
    const grain = ugarit.market.goods.find((entry) => entry.item === 'good.grain')
    if (!grain) throw new Error('grain fixture missing')
    const buy = priceFactors(state(), ugarit, grain, 'food', index, 'buy')
    const sell = priceFactors(state(), ugarit, grain, 'food', index, 'sell')

    expect(buy.map((factor) => factor.kind)[0]).toBe('destination')
    expect(buy.at(-1)?.kind).toBe('haggling')
    expect(sell.at(-2)?.kind).toBe('haggling')
    expect(sell.at(-1)?.kind).toBe('sellShare')
    const raw = buy.reduce((total, factor) => total * factor.multiplier, 1)
    expect(buyPrice(state(), ugarit, grain, 'food', index)).toBe(
      Math.max(1, Math.round(grain.basePrice * raw)),
    )
  })

  it('never pays more at one stall than it charges, even for a deep speaker', () => {
    const copper = ugarit.market.goods.find((entry) => entry.item === 'good.copper')
    if (!copper) throw new Error('copper fixture missing')
    const deep = state({ languages: { 'lang.akkadian': { xp: 1000, tier: 'deep' } } })
    const view = deriveMarket(deep, 'dest.ugarit', index)
    const offer = view?.offers.find((entry) => entry.item === 'good.copper')
    if (!offer) throw new Error('copper offer missing')
    expect(offer.sellUnitPrice).toBeLessThanOrEqual(offer.unitPrice)
  })

  it('says how much one trade can move, from the purse, the stock and the hold', () => {
    const view = deriveMarket(state({ money: 20 }), 'dest.ugarit', index)
    const grain = view?.offers.find((offer) => offer.item === 'good.grain')
    if (!grain) throw new Error('grain fixture missing')

    expect(grain.maxBuy).toBe(
      Math.min(grain.stock, Math.floor(20 / grain.weight), Math.floor(20 / grain.unitPrice)),
    )
    expect(grain.maxSell).toBe(0)

    const carrying = state({ inventory: [{ item: 'good.grain', quantity: 2 }] })
    const carried = deriveMarket(carrying, 'dest.ugarit', index)?.offers.find(
      (offer) => offer.item === 'good.grain',
    )
    expect(carried?.maxSell).toBe(2)
  })

  it('shows a harbour-specific picture for a good when one is authored', () => {
    const market = ugarit.market as { art?: Record<string, string> }
    market.art = { 'good.grain': 'art.ugarit.market' }
    try {
      const grain = deriveMarket(state(), 'dest.ugarit', index)?.offers.find(
        (offer) => offer.item === 'good.grain',
      )
      expect(grain?.art).toBe('art.ugarit.market')
    } finally {
      delete market.art
    }
  })

  it('gives the same prices on the same day whatever the seed', () => {
    const first = deriveMarket(state({ seed: 'market-a' }), 'dest.ugarit', index)
    const second = deriveMarket(state({ seed: 'market-b' }), 'dest.ugarit', index)
    expect(first?.offers).toEqual(second?.offers)
  })

  it('is deterministic for the same state', () => {
    expect(deriveMarket(state(), 'dest.ugarit', index)).toEqual(
      deriveMarket(state(), 'dest.ugarit', index),
    )
  })

  it('shows the gain or loss against what the carried cargo cost', () => {
    const carried = state({
      inventory: [{ item: 'good.grain', quantity: 2, costBasis: 8 }],
    })
    const grain = deriveMarket(carried, 'dest.ugarit', index)?.offers.find(
      (offer) => offer.item === 'good.grain',
    )

    expect(grain?.sellUnitPrice).toBe(3)
    expect(grain?.costBasis).toBe(8)
    expect(grain?.profit).toBe(-2)
    expect(grain?.profitPerUnit).toBe(-1)
  })

  it('treats free cargo as zero cost and a legacy stack as unknown', () => {
    const free = state({ inventory: [{ item: 'good.grain', quantity: 2 }] })
    const legacy = state({
      inventory: [{ item: 'good.grain', quantity: 2, costBasis: null }],
    })

    const freeGrain = deriveMarket(free, 'dest.ugarit', index)?.offers.find(
      (offer) => offer.item === 'good.grain',
    )
    const legacyGrain = deriveMarket(legacy, 'dest.ugarit', index)?.offers.find(
      (offer) => offer.item === 'good.grain',
    )

    expect(freeGrain?.profit).toBe(6)
    expect(legacyGrain?.costBasis).toBeNull()
    expect(legacyGrain?.profit).toBeNull()
  })
})

describe('trade quotes', () => {
  const cases: {
    name: string
    money: number
    capacity: number
    inventory?: { item: string; quantity: number }[]
    item: string
    quantity: number
    reason?: string
  }[] = [
    {
      name: 'accepts an affordable, light purchase',
      money: 100,
      capacity: 20,
      item: 'good.grain',
      quantity: 2,
    },
    {
      name: 'rejects a purchase with too little silver',
      money: 1,
      capacity: 20,
      item: 'good.grain',
      quantity: 1,
      reason: 'You cannot afford that.',
    },
    {
      name: 'rejects more stock than the market holds',
      money: 100,
      capacity: 20,
      item: 'good.grain',
      quantity: 999,
      reason: 'There is not that much on offer.',
    },
    {
      name: 'rejects a good nobody sells',
      money: 100,
      capacity: 20,
      item: 'good.nothing',
      quantity: 1,
      reason: 'This market does not sell that.',
    },
    {
      name: 'rejects a purchase that will not fit',
      money: 100,
      capacity: 2,
      item: 'good.copper',
      quantity: 1,
      reason: 'Your cargo cannot hold that much (0 of 2 used).',
    },
    {
      name: 'rejects a fractional quantity',
      money: 100,
      capacity: 20,
      item: 'good.grain',
      quantity: 0,
      reason: 'Choose a whole number of goods to buy.',
    },
  ]

  it.each(cases)('$name', ({ money, capacity, item, quantity, reason }) => {
    const quote = quoteBuy(state({ money, capacity }), ugarit, index, item, quantity)
    expect(quote.ok).toBe(reason === undefined)
    if (reason) expect(quote.reason).toBe(reason)
  })

  it('closes a stall row whose authored condition is false', () => {
    const gated = {
      ...ugarit,
      market: {
        ...ugarit.market,
        goods: [
          {
            item: 'good.copper',
            basePrice: 15,
            stock: 3,
            when: {
              regionPhase: { region: 'region.levant', phase: 'phase.levant.height' },
            },
          },
        ],
      },
    }
    const open = state()
    open.world.phaseOverrides['region.levant'] = 'phase.levant.height'
    expect(quoteBuy(open, gated, index, 'good.copper', 1)).toMatchObject({ ok: true })

    const closed = state()
    closed.world.phaseOverrides['region.levant'] = 'phase.levant.late'
    expect(quoteBuy(closed, gated, index, 'good.copper', 1)).toEqual({
      ok: false,
      reason: 'This market does not sell that.',
    })
  })

  it('closes a row when the controlling faction is in another phase', () => {
    const gated = {
      ...ugarit,
      market: {
        ...ugarit.market,
        goods: [
          {
            item: 'good.copper',
            basePrice: 15,
            stock: 3,
            when: {
              factionPhase: {
                faction: 'faction.ugarit.palace',
                phase: 'phase.levant.height',
              },
            },
          },
        ],
      },
    }
    const open = state()
    open.narrative.factions['faction.ugarit.palace'] = {
      trust: 0,
      favour: 0,
      obligation: 0,
      standing: 0,
      suspicion: 0,
      phase: 'phase.levant.height',
    }
    expect(quoteBuy(open, gated, index, 'good.copper', 1)).toMatchObject({ ok: true })

    open.narrative.factions['faction.ugarit.palace']!.phase = 'phase.levant.late'
    expect(quoteBuy(open, gated, index, 'good.copper', 1)).toEqual({
      ok: false,
      reason: 'This market does not sell that.',
    })
  })

  it('quotes a substitute sale and refuses a good nobody takes', () => {
    const carried = state()
    carried.player.inventory.push({ item: 'good.bronze', quantity: 2 })
    expect(quoteSell(carried, ugarit, index, 'good.bronze', 2)).toMatchObject({
      ok: true,
      total: 16,
      quantity: 2,
    })

    carried.player.inventory.push({ item: 'good.amber', quantity: 1 })
    expect(quoteSell(carried, ugarit, index, 'good.amber', 1)).toEqual({
      ok: false,
      reason: 'Nobody here is buying that.',
    })
  })

  it('rejects selling protected cargo and accepts sellable cargo', () => {
    const protectedState = state({
      inventory: [{ item: 'good.grain', quantity: 1, protected: true }],
    })
    const sellableState = state({ inventory: [{ item: 'good.grain', quantity: 1 }] })

    expect(quoteSell(protectedState, ugarit, index, 'good.grain', 1).reason).toBe(
      'You are not carrying that much.',
    )
    expect(quoteSell(sellableState, ugarit, index, 'good.grain', 1).ok).toBe(true)
  })
})

describe('deriveTradeHint', () => {
  function travelled(place: string): GameState {
    const deed = state()
    deed.player.deeds.push({
      id: `deed.${place}`,
      kind: 'travelled',
      day: 1,
      place,
      subject: place,
      witnesses: [],
      knowledge: [],
    })
    return deed
  }

  it('names no price at a port the traveller has never traded in', () => {
    const hint = deriveTradeHint(state(), index, 'dest.cyprus')

    expect(hint?.visited).toBe(false)
    expect(hint?.lines).toEqual([])
    expect(hint?.note).toContain('learned by standing')
  })

  it('lists only what pays more there than it costs here, best first', () => {
    const rich = {
      ...ugarit,
      id: 'dest.rich',
      name: 'Rich port',
      market: { ...ugarit.market, priceModifier: 2 },
    }
    const richIndex = {
      ...index,
      destinations: new Map(index.destinations).set('dest.rich', rich),
    }
    const hint = deriveTradeHint(travelled('dest.rich'), richIndex, 'dest.rich')
    const margins = hint?.lines.map((line) => line.margin ?? 0) ?? []

    expect(hint?.visited).toBe(true)
    expect(margins.length).toBeGreaterThan(0)
    expect(margins.length).toBeLessThanOrEqual(TRADE_HINT_LIMIT)
    expect(margins.every((margin) => margin > 0)).toBe(true)
    expect([...margins].sort((a, b) => b - a)).toEqual(margins)
    for (const line of hint?.lines ?? []) {
      expect(line.sellThere).not.toBeNull()
      expect(line.buyHere).not.toBeNull()
      expect(line.margin).toBe((line.sellThere ?? 0) - (line.buyHere ?? 0))
    }
  })

  it('shows no gain for a market buying at the price it would sell there', () => {
    // Standing in the market: buying and selling at the same stall never pays a margin.
    const hint = deriveTradeHint(travelled('dest.ugarit'), index, 'dest.ugarit')

    expect(hint?.visited).toBe(true)
    expect(hint?.lines).toEqual([])
    expect(hint?.note).toContain('pays more')
  })

  it('keeps a stall stable when the traveller buys from it', () => {
    const before = state()
    const market = deriveMarket(before, 'dest.ugarit', index)
    const offer = market?.offers.find((entry) => entry.item === 'good.grain')
    if (!offer) throw new Error('the test market has no grain')

    const bought = reduce(before, { type: 'buy', item: 'good.grain', quantity: 1 }, index)
    const again = deriveMarket(bought.state, 'dest.ugarit', index)?.offers.find(
      (entry) => entry.item === 'good.grain',
    )

    // A trade never moves a price and never depletes a stock: the number is the
    // authored band, and only an authored macro change moves it (ADR-0036).
    expect(again?.unitPrice).toBe(offer.unitPrice)
    expect(again?.stock).toBe(offer.stock)
  })

  it('uses a told price at a port the traveller has not traded in', () => {
    const told = state()
    told.knowledge.prices['dest.cyprus'] = {
      'good.copper': { price: 99, day: 3, source: 'told', reliability: 0.6 },
    }
    const hint = deriveTradeHint(told, index, 'dest.cyprus')
    const line = hint?.lines.find((entry) => entry.item === 'good.copper')

    expect(hint?.visited).toBe(false)
    expect(line?.sellThere).toBe(99)
    expect(line?.heard).toEqual({ day: 3, source: 'told' })
    expect(line?.margin).toBe(99 - (line?.buyHere ?? 0))
  })

  it('keeps what a market it stood in pays over a claim about it', () => {
    const visited = travelled('dest.ugarit')
    visited.knowledge.prices['dest.ugarit'] = {
      'good.copper': { price: 500, day: 3, source: 'told', reliability: 0.6 },
    }
    const copper = deriveKnownPrices(visited, index, 'dest.ugarit').find(
      (entry) => entry.item === 'good.copper',
    )

    expect(copper?.told).toBe(false)
    expect(copper?.sell).not.toBe(500)
  })

  it('keeps a told figure as a tip even when it pays nothing', () => {
    const told = state()
    told.knowledge.prices['dest.cyprus'] = {
      'good.grain': { price: 1, day: 7, source: 'told', reliability: 0.6 },
    }
    const hint = deriveTradeHint(told, index, 'dest.cyprus')

    expect(hint?.lines).toEqual([])
    expect(hint?.tips).toEqual([
      { item: 'good.grain', name: 'Grain', price: 1, day: 7, source: 'told' },
    ])
  })

  it('does not repeat a told figure the paying lines already show', () => {
    const told = state()
    told.knowledge.prices['dest.cyprus'] = {
      'good.copper': { price: 99, day: 3, source: 'told', reliability: 0.6 },
    }
    const hint = deriveTradeHint(told, index, 'dest.cyprus')

    expect(hint?.lines.map((line) => line.item)).toEqual(['good.copper'])
    expect(hint?.tips).toEqual([])
  })

  it('names only what was told at a port it has not seen', () => {
    const told = state()
    told.knowledge.prices['dest.emar'] = {
      'good.grain': { price: 14, day: 7, source: 'told', reliability: 0.6 },
    }
    expect(deriveKnownPrices(told, index, 'dest.emar')).toEqual([
      { item: 'good.grain', name: 'Grain', sell: 14, told: true, day: 7, source: 'told' },
    ])
  })
})
