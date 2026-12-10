/**
 * Markets.
 *
 * Prices are authored bands with a destination modifier, plus authored local-state
 * multipliers. There is no supply and demand simulation (spec §9.5), and a trade never
 * moves a price: only an authored macro change (a war, a drought, a famine, a season,
 * the weather, an observance, an event consequence) moves the number (ADR-0036). Language changes
 * what the player understands about the price and how well they bargain, never whether
 * they can trade at all.
 */

import { bargainSteps, bestComprehension, nextTier, tierRank } from '../culture'
import { createDslContent } from '../content'
import { goodName, type ContentIndex, type DestinationDef, type MarketEntry } from '../content'
import { evaluateCondition } from '../dsl'
import { RngCursor } from '../rng'
import { LANGUAGE_TIERS, type GameState, type KnowledgeSource, type LanguageTier } from '../state'
import { activeObservancesAt, phaseAt, seasonAt, weatherFor } from '../time'
import { cargoEntry, cargoWeight, freeCapacity, itemWeight, sellableQuantity } from './inventory'

/**
 * A stall pays this share of its base price when it buys, before haggling. The gap must
 * stay wider than the best haggling premium or a deep speaker could buy and sell at the
 * same stall for a profit: 0.78 × 1.12 = 0.8736, below the 0.88 a deep speaker pays.
 * `fixedPrice` entries are the deliberate exception: the prose price is both.
 */
export const SELL_SHARE = 0.78

/** Best haggling discount per tier. */
export const HAGGLE_DISCOUNT: Record<LanguageTier, number> = {
  unfamiliar: 0,
  basic: 0.02,
  conversational: 0.05,
  fluent: 0.08,
  deep: 0.12,
}

export interface MarketOffer {
  item: string
  name: string
  category: string
  weight: number
  /** What one unit costs to buy, after haggling. */
  unitPrice: number
  /** What one unit fetches when sold here, after haggling. */
  sellUnitPrice: number
  stock: number
  owned: number
  /** What the carried quantity cost; `null` when the save predates cost tracking. */
  costBasis: number | null
  /** Sale proceeds minus cost for the whole carried quantity. */
  profit: number | null
  /** Average sale proceeds minus average cost per unit. */
  profitPerUnit: number | null
  affordable: boolean
  fitsCapacity: boolean
  /** This harbour's own picture for the good, when it has one. Presentation only. */
  art?: string | undefined
  /** The largest quantity the purse, the stock and the hold allow in one purchase. */
  maxBuy: number
  /** Everything the traveller can sell here in one go. */
  maxSell: number
  /**
   * When this row is a carried good the stall takes as another good, the name of the good
   * it is taken for. The stall does not sell the substitute, so `unitPrice` is zero.
   */
  substituteFor?: string | undefined
}

export interface MarketView {
  destination: string
  destinationName: string
  offers: MarketOffer[]
  /** True when the player's language is too thin for exact prices. */
  estimated: boolean
  hagglingTier: LanguageTier
  hagglingDiscount: number
  /** One line from the local currency definition, for the header. Never a price. */
  currencyNote: string | null
  /** The water a traveller can reach here, or the stop's explicit dry marker. */
  waterAccess: DestinationDef['waterAccess']
}

export interface MarketComparisonView {
  item: string
  name: string
  quantity: number
  /** What this market asks for one unit, when it sells the good. */
  currentBuy: number | null
  /** What this market pays for one unit, when it buys the good. */
  currentSell: number | null
  /** The best sale price among markets the traveller has actually visited. */
  bestSale: number | null
  bestMarket: string | null
  /** Best sale price minus buying here, or minus selling here when it buys. */
  difference: number | null
}

/**
 * The best tier the player understands among the languages spoken here. With the
 * registry, a related language counts at its reduced tier; without it, only the languages
 * actually studied count.
 */
export function hagglingTier(
  state: GameState,
  destination: DestinationDef,
  index?: ContentIndex,
): LanguageTier {
  let best: LanguageTier = 'unfamiliar'
  if (index) {
    best = bestComprehension(
      state,
      destination.languages ?? [],
      (id) => index.languages.get(id)?.related ?? [],
    ).tier
  } else {
    let bestRank = -1
    for (const languageId of destination.languages ?? []) {
      const tier = state.player.languages[languageId]?.tier
      if (!tier) continue
      const rank = tierRank(tier)
      if (rank > bestRank) {
        best = tier
        bestRank = rank
      }
    }
  }
  // A knack for the scale is worth one step, then one more for every authored bargain
  // struck, and it caps at the top tier rather than inventing another. In a tongue the
  // traveller does not speak at all, the knack is only worth the one step: you cannot
  // bargain in words you do not have.
  const steps = bargainSteps(state)
  if (steps === 0) return best
  if (best === 'unfamiliar') return nextTier(best) ?? best
  const target = Math.min(tierRank(best) + steps, LANGUAGE_TIERS.length - 1)
  return LANGUAGE_TIERS[target] ?? best
}

export type PriceFactorKind =
  | 'destination'
  | 'localState'
  | 'regionPhase'
  | 'season'
  | 'weather'
  | 'observance'
  | 'event'
  | 'haggling'
  | 'sellShare'

/** One labelled step in the price. The order is the pipeline (ADR-0036). */
export interface PriceFactor {
  kind: PriceFactorKind
  source: string
  multiplier: number
}

/**
 * Whether a stall has a good today. A false condition removes the row from the view and
 * from every quote; deriving a price never advances the save's random streams.
 */
function entryAvailable(state: GameState, entry: MarketEntry, index: ContentIndex): boolean {
  if (!entry.when) return true
  return evaluateCondition(entry.when, {
    state,
    content: createDslContent(index),
    rng: new RngCursor(state.rng),
  })
}

/** The authored factors before haggling, in the fixed order the docs state. */
function basePriceFactors(
  state: GameState,
  destination: DestinationDef,
  category: string,
  index: ContentIndex,
  item: string,
): PriceFactor[] {
  const factors: PriceFactor[] = [
    { kind: 'destination', source: destination.id, multiplier: destination.market.priceModifier },
  ]

  const active = state.world.destinationStates[destination.id] ?? []
  for (const modifier of destination.stateModifiers ?? []) {
    if (!active.includes(modifier.state)) continue
    if (modifier.categories && !modifier.categories.includes(category)) continue
    factors.push({ kind: 'localState', source: modifier.state, multiplier: modifier.multiplier })
  }

  const phase = phaseAt(index, destination.region, state.calendar.day)
  if (phase?.marketMultiplier) {
    factors.push({ kind: 'regionPhase', source: phase.id, multiplier: phase.marketMultiplier })
  }
  const season = seasonAt(index, state.calendar.day)
  if (season?.marketMultiplier) {
    factors.push({ kind: 'season', source: season.id, multiplier: season.marketMultiplier })
  }
  const weather = weatherFor(season, state.meta.seed, state.calendar.day, destination.region)
  if (weather?.marketMultiplier) {
    factors.push({ kind: 'weather', source: weather.id, multiplier: weather.marketMultiplier })
  }
  for (const observance of activeObservancesAt(index, state.calendar.day, {
    region: destination.region,
    destination: destination.id,
  })) {
    if (observance.marketMultiplier) {
      factors.push({
        kind: 'observance',
        source: observance.id,
        multiplier: observance.marketMultiplier,
      })
    }
  }

  for (const change of state.world.marketModifiers) {
    if (change.destination !== destination.id || change.good !== item) continue
    factors.push({ kind: 'event', source: change.source, multiplier: change.priceMultiplier })
  }
  return factors
}

/**
 * The whole buy or sell pipeline, labelled. `fixedPrice` entries bypass it; the prose price
 * is the price.
 */
export function priceFactors(
  state: GameState,
  destination: DestinationDef,
  entry: MarketEntry,
  category: string,
  index: ContentIndex,
  side: 'buy' | 'sell',
): PriceFactor[] {
  const factors = basePriceFactors(state, destination, category, index, entry.item)
  if (entry.fixedPrice) return factors

  const tier = hagglingTier(state, destination, index)
  const discount = HAGGLE_DISCOUNT[tier]
  factors.push({
    kind: 'haggling',
    source: tier,
    multiplier: side === 'buy' ? 1 - discount : 1 + discount,
  })
  if (side === 'sell') {
    factors.push({ kind: 'sellShare', source: 'stall', multiplier: SELL_SHARE })
  }
  return factors
}

function product(factors: readonly PriceFactor[]): number {
  return factors.reduce((total, factor) => total * factor.multiplier, 1)
}

/** Stock after authored market consequences; never below zero. */
function stockAt(state: GameState, destination: string, item: string, stock: number): number {
  let available = stock
  for (const change of state.world.marketModifiers) {
    if (change.destination !== destination || change.good !== item) continue
    available += change.availabilityDelta ?? 0
  }
  return Math.max(0, available)
}

/** The authored price before haggling, in whole units. */
export function baseUnitPrice(
  state: GameState,
  destination: DestinationDef,
  entry: MarketEntry,
  category: string,
  index: ContentIndex,
): number {
  const raw =
    entry.basePrice * product(basePriceFactors(state, destination, category, index, entry.item))
  return Math.max(1, Math.round(raw))
}

export function buyPrice(
  state: GameState,
  destination: DestinationDef,
  entry: MarketEntry,
  category: string,
  index: ContentIndex,
): number {
  // A price the prose quotes is the price, whatever the festival or the bargaining says.
  if (entry.fixedPrice) return entry.fixedPrice
  const raw =
    entry.basePrice * product(priceFactors(state, destination, entry, category, index, 'buy'))
  return Math.max(1, Math.round(raw))
}

export function sellPrice(
  state: GameState,
  destination: DestinationDef,
  entry: MarketEntry,
  category: string,
  index: ContentIndex,
): number {
  if (entry.fixedPrice) return entry.fixedPrice
  const raw =
    entry.basePrice * product(priceFactors(state, destination, entry, category, index, 'sell'))
  return Math.max(1, Math.round(raw))
}

interface SubstituteOffer {
  entry: MarketEntry
  ratio: number
}

/**
 * A stall takes a good it does not list only as an authored substitute for one it does.
 * The relation is directional, and a listed good is always bought at its own price.
 */
function substituteOffer(
  state: GameState,
  destination: DestinationDef,
  item: string,
  index: ContentIndex,
): SubstituteOffer | null {
  const available = destination.market.goods.filter((entry) => entryAvailable(state, entry, index))
  if (available.some((entry) => entry.item === item)) return null
  const carried = index.goods.get(item)
  for (const entry of available) {
    const substitute = carried?.substitutes?.find((candidate) => candidate.good === entry.item)
    if (substitute) return { entry, ratio: substitute.ratio }
  }
  return null
}

function substituteSalePrice(
  state: GameState,
  destination: DestinationDef,
  offer: SubstituteOffer,
  index: ContentIndex,
): number {
  const good = index.goods.get(offer.entry.item)
  const raw =
    sellPrice(state, destination, offer.entry, good?.category ?? 'food', index) * offer.ratio
  return Math.max(1, Math.round(raw))
}

export function deriveMarket(
  state: GameState,
  destinationId: string,
  index: ContentIndex,
): MarketView | null {
  const destination = index.destinations.get(destinationId)
  if (!destination) return null

  const tier = hagglingTier(state, destination, index)
  const free = freeCapacity(state, index)

  const offers: MarketOffer[] = destination.market.goods
    .filter((entry) => entryAvailable(state, entry, index))
    .map((entry) => {
      const good = index.goods.get(entry.item)
      const category = good?.category ?? 'food'
      const price = buyPrice(state, destination, entry, category, index)
      const sale = sellPrice(state, destination, entry, category, index)
      const stock = stockAt(state, destination.id, entry.item, entry.stock)
      const weight = itemWeight(index, entry.item)
      const owned = sellableQuantity(state, entry.item)
      const cargo = cargoEntry(state, entry.item)
      const costBasis =
        owned > 0 && cargo ? (cargo.costBasis === null ? null : (cargo.costBasis ?? 0)) : null
      const profit = costBasis === null ? null : sale * owned - costBasis
      const fitsByWeight = weight <= 0 ? stock : Math.floor(free / weight)
      const maxBuy = Math.min(
        stock,
        Math.max(0, fitsByWeight),
        Math.floor(state.player.money / price),
      )

      return {
        item: entry.item,
        name: good?.name ?? entry.item,
        category,
        weight,
        unitPrice: price,
        sellUnitPrice: sale,
        stock,
        owned,
        art: destination.market.art?.[entry.item] ?? good?.art,
        maxBuy,
        maxSell: owned,
        costBasis,
        profit,
        profitPerUnit: profit === null ? null : profit / owned,
        affordable: price <= state.player.money,
        fitsCapacity: weight <= free,
      }
    })

  // Carried goods the stall does not list, but takes as an authored substitute. The row
  // exists so the traveller can see the offer without guessing; it cannot be bought.
  const listed = new Set(offers.map((offer) => offer.item))
  for (const cargo of state.player.inventory) {
    if (cargo.quantity <= 0 || cargo.protected || listed.has(cargo.item)) continue
    const substitute = substituteOffer(state, destination, cargo.item, index)
    if (!substitute) continue
    const good = index.goods.get(cargo.item)
    const sale = substituteSalePrice(state, destination, substitute, index)
    const costBasis =
      cargo.costBasis === null || cargo.costBasis === undefined ? null : cargo.costBasis
    const profit = costBasis === null ? null : sale * cargo.quantity - costBasis
    offers.push({
      item: cargo.item,
      name: good?.name ?? cargo.item,
      category: good?.category ?? 'food',
      weight: itemWeight(index, cargo.item),
      unitPrice: 0,
      sellUnitPrice: sale,
      stock: 0,
      owned: cargo.quantity,
      costBasis,
      profit,
      profitPerUnit: profit === null ? null : profit / cargo.quantity,
      affordable: false,
      fitsCapacity: true,
      art: destination.market.art?.[cargo.item] ?? good?.art,
      maxBuy: 0,
      maxSell: cargo.quantity,
      substituteFor: index.goods.get(substitute.entry.item)?.name ?? substitute.entry.item,
    })
  }

  return {
    destination: destination.id,
    destinationName: destination.name,
    offers,
    estimated: tierRank(tier) < tierRank('conversational'),
    hagglingTier: tier,
    hagglingDiscount: HAGGLE_DISCOUNT[tier],
    currencyNote: destination.currency
      ? (index.currencies.get(destination.currency)?.note ?? null)
      : null,
    waterAccess: destination.waterAccess,
  }
}

/** Markets the traveller has actually stood in: the current port plus every arrival deed. */
function visitedDestinations(state: GameState): string[] {
  const visited = state.player.deeds
    .filter((deed) => deed.kind === 'travelled')
    .map((deed) => deed.place)
  return [...new Set([state.player.location, ...visited])]
}

/**
 * A cargo comparison built only from prices already visible in markets the traveller has
 * visited. It does not reveal a port they have not stood in, and it does not invent a
 * future price: it says what the same good would fetch today.
 */
export function deriveMarketComparison(
  state: GameState,
  index: ContentIndex,
): MarketComparisonView[] {
  const current = deriveMarket(state, state.player.location, index)
  if (!current) return []

  const visited = visitedDestinations(state)
    .map((id) => deriveMarket(state, id, index))
    .filter((market): market is MarketView => Boolean(market))

  return state.player.inventory.map((entry) => {
    const good = index.goods.get(entry.item)
    const here = current.offers.find((offer) => offer.item === entry.item)
    const sales = visited
      .map((market) => {
        const offer = market.offers.find((candidate) => candidate.item === entry.item)
        return offer ? { market: market.destinationName, price: offer.sellUnitPrice } : null
      })
      .filter((sale): sale is { market: string; price: number } => Boolean(sale))
    const best = sales.sort((a, b) => b.price - a.price)[0] ?? null
    const currentBuy = here?.unitPrice ?? null
    const currentSell = here?.sellUnitPrice ?? null
    const baseline = currentSell ?? currentBuy

    return {
      item: entry.item,
      name: good?.name ?? entry.item,
      quantity: entry.quantity,
      currentBuy,
      currentSell,
      bestSale: best?.price ?? null,
      bestMarket: best?.market ?? null,
      difference: best && baseline !== null ? best.price - baseline : null,
    }
  })
}

export interface TradeQuote {
  ok: boolean
  reason?: string
  total?: number
  quantity?: number
}

export function quoteBuy(
  state: GameState,
  destination: DestinationDef,
  index: ContentIndex,
  item: string,
  quantity: number,
): TradeQuote {
  if (!Number.isInteger(quantity) || quantity < 1) {
    return { ok: false, reason: 'Choose a whole number of goods to buy.' }
  }

  const entry = destination.market.goods.find(
    (candidate) => candidate.item === item && entryAvailable(state, candidate, index),
  )
  if (!entry) return { ok: false, reason: 'This market does not sell that.' }
  const stock = stockAt(state, destination.id, item, entry.stock)
  if (quantity > stock) return { ok: false, reason: 'There is not that much on offer.' }

  const good = index.goods.get(item)
  const unit = buyPrice(state, destination, entry, good?.category ?? 'food', index)
  const total = unit * quantity
  if (total > state.player.money) return { ok: false, reason: 'You cannot afford that.' }

  const fitsQty = Math.floor(freeCapacity(state, index) / Math.max(1, itemWeight(index, item)))
  if (quantity > fitsQty) {
    return {
      ok: false,
      reason: `Your cargo cannot hold that much (${cargoWeight(state, index)} of ${state.player.capacity} used).`,
    }
  }

  return { ok: true, total, quantity }
}

export function quoteSell(
  state: GameState,
  destination: DestinationDef,
  index: ContentIndex,
  item: string,
  quantity: number,
): TradeQuote {
  if (!Number.isInteger(quantity) || quantity < 1) {
    return { ok: false, reason: 'Choose a whole number of goods to sell.' }
  }

  const ownable = sellableQuantity(state, item)
  if (ownable < quantity) return { ok: false, reason: 'You are not carrying that much.' }

  const entry = destination.market.goods.find(
    (candidate) => candidate.item === item && entryAvailable(state, candidate, index),
  )
  if (!entry) {
    const substitute = substituteOffer(state, destination, item, index)
    if (!substitute) return { ok: false, reason: 'Nobody here is buying that.' }
    const unit = substituteSalePrice(state, destination, substitute, index)
    return { ok: true, total: unit * quantity, quantity }
  }

  const good = index.goods.get(item)
  const unit = sellPrice(state, destination, entry, good?.category ?? 'food', index)
  return { ok: true, total: unit * quantity, quantity }
}

/** How many tiers the player is short of exact prices, for the interface note. */
export function priceConfidence(
  state: GameState,
  destination: DestinationDef,
  index?: ContentIndex,
): string {
  const tier = hagglingTier(state, destination, index)
  if (tierRank(tier) >= tierRank('conversational')) return 'You can follow the bargaining.'
  const next = LANGUAGE_TIERS[tierRank(tier) + 1]
  return next
    ? 'You can ask a price, but more of the language would help you judge it.'
    : 'You can read the price, but not judge it.'
}

/** How many profitable goods a map card names before the rest wait in the market. */
export const TRADE_HINT_LIMIT = 4

export interface TradeHintLine {
  item: string
  name: string
  /** What one unit costs in the port the traveller stands in, when it is sold there. */
  buyHere: number | null
  /** What one unit pays in the market on the map, when that market buys it. */
  sellThere: number | null
  /** `sellThere` minus `buyHere` for one unit; `null` when either is unknown. */
  margin: number | null
  /** How many units the purse, the stock and the hold allow in one purchase here. */
  quantity: number
  /**
   * Set when the figure came from a telling rather than from standing in the market,
   * with the day it was said. A told price is not a promise.
   */
  heard?: { day: number; source: KnowledgeSource }
}

export interface TradeHintTip {
  item: string
  name: string
  /** What one unit was said to pay there. */
  price: number
  /** The day it was said, so a stale telling reads as stale. */
  day: number
  source: KnowledgeSource
}

export interface TradeHintView {
  destination: string
  destinationName: string
  /** False until the traveller has stood in that market; no price is then shown. */
  visited: boolean
  /** The goods that pay more there than they cost here, best first. */
  lines: TradeHintLine[]
  /**
   * Figures someone told you of that port, shown even when they promise no gain:
   * planning a run may rest on a number that pays nothing here today.
   */
  tips: TradeHintTip[]
  /** One sentence when nothing can be shown, or `null` when the lines speak. */
  note: string | null
}

/**
 * The prices the traveller knows at one port. A market they have stood in answers today;
 * a port they have not answers only with what a broker or a driver told them, and with
 * nothing when no one did.
 *
 * This is the source of the map's hover, never a route into a market: a told figure is
 * knowledge, not truth, and it says who and when in the line.
 */
export interface KnownPrice {
  item: string
  name: string
  /** What one unit fetches there, by today's market or by the last thing said. */
  sell: number
  /** True when the figure was told rather than stood in. */
  told: boolean
  /** The day a told figure was told; absent for a stood-in price. */
  day?: number
  source?: KnowledgeSource
}

export function deriveKnownPrices(
  state: GameState,
  index: ContentIndex,
  destinationId: string,
): KnownPrice[] {
  if (visitedDestinations(state).includes(destinationId)) {
    const market = deriveMarket(state, destinationId, index)
    return (market?.offers ?? [])
      .filter((offer) => offer.sellUnitPrice > 0)
      .map((offer) => ({
        item: offer.item,
        name: offer.name,
        sell: offer.sellUnitPrice,
        told: false,
      }))
  }

  return Object.entries(state.knowledge.prices[destinationId] ?? {}).map(([item, heard]) => ({
    item,
    name: index.goods.get(item)?.name ?? item,
    sell: heard.price,
    told: true,
    day: heard.day,
    source: heard.source,
  }))
}

/**
 * What is worth carrying from here to a market on the map, from prices the traveller has
 * already seen.
 *
 * A market's prices are learned by standing in it, or by asking someone who has just
 * come from there: the card names no price the protagonist has neither seen nor heard,
 * and it promises nothing about tomorrow. A told figure carries the day it was said. The
 * margin is the sale price there minus today's price here for one unit, never a fare.
 */
export function deriveTradeHint(
  state: GameState,
  index: ContentIndex,
  destinationId: string,
): TradeHintView | null {
  const destination = index.destinations.get(destinationId)
  if (!destination) return null

  const base = { destination: destination.id, destinationName: destination.name }

  if (!visitedDestinations(state).includes(destinationId)) {
    const here = deriveMarket(state, state.player.location, index)
    const told = state.knowledge.prices[destinationId] ?? {}
    if (!here || Object.keys(told).length === 0) {
      return {
        ...base,
        visited: false,
        lines: [],
        tips: [],
        note: `You have not traded in ${destination.name}. A market's prices are learned by standing in it, or by asking someone who has just come from there.`,
      }
    }

    // A told figure is used where it is, with the day it was said: only goods sold
    // here that someone actually named there can show a margin.
    const toldLines: TradeHintLine[] = []
    for (const offer of here.offers) {
      const heard = told[offer.item]
      if (!heard || offer.unitPrice <= 0) continue
      toldLines.push({
        item: offer.item,
        name: offer.name,
        buyHere: offer.unitPrice,
        sellThere: heard.price,
        margin: heard.price - offer.unitPrice,
        quantity: offer.maxBuy,
        heard: { day: heard.day, source: heard.source },
      })
    }

    const payingTold = toldLines
      .filter((line) => (line.margin ?? 0) > 0 && line.quantity > 0)
      .sort((a, b) => (b.margin ?? 0) - (a.margin ?? 0))
      .slice(0, TRADE_HINT_LIMIT)

    // Every told figure the paying lines do not already show stays readable: a plan
    // needs the number even when the telling promises no gain. A market the traveller
    // has not stood in cannot be asked, so this is the only price there is.
    const shown = new Set(payingTold.map((line) => line.item))
    const tips = Object.entries(told)
      .filter(([item]) => !shown.has(item))
      .map(([item, heard]) => ({
        item,
        name: goodName(index, item),
        price: heard.price,
        day: heard.day,
        source: heard.source,
      }))
      .sort((a, b) => b.price - a.price)
      .slice(0, TRADE_HINT_LIMIT)

    return {
      ...base,
      visited: false,
      lines: payingTold,
      tips,
      note: payingTold.length
        ? null
        : `What you were told of ${destination.name} pays nothing ${here.destinationName} sells today. A told price is not a promise.`,
    }
  }

  const here = deriveMarket(state, state.player.location, index)
  const there = deriveMarket(state, destinationId, index)
  if (!here || !there) {
    return {
      ...base,
      visited: true,
      lines: [],
      tips: [],
      note: `No market you know stands in ${destination.name}.`,
    }
  }

  const lines: TradeHintLine[] = []
  for (const offer of here.offers) {
    // A substitute row is a good the stall takes as another good; it is not for sale.
    if (offer.unitPrice <= 0) continue
    const sale = there.offers.find((candidate) => candidate.item === offer.item)
    const sellThere = sale && sale.sellUnitPrice > 0 ? sale.sellUnitPrice : null
    lines.push({
      item: offer.item,
      name: offer.name,
      buyHere: offer.unitPrice,
      sellThere,
      margin: sellThere === null ? null : sellThere - offer.unitPrice,
      quantity: offer.maxBuy,
    })
  }

  const paying = lines
    .filter((line) => (line.margin ?? 0) > 0 && line.quantity > 0)
    .sort((a, b) => (b.margin ?? 0) - (a.margin ?? 0))
    .slice(0, TRADE_HINT_LIMIT)

  return {
    ...base,
    visited: true,
    lines: paying,
    tips: [],
    note: paying.length
      ? null
      : `Nothing ${here.destinationName} sells pays more in ${destination.name} today.`,
  }
}
