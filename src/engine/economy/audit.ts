/**
 * Trade audit.
 *
 * The authored prices, read across markets on the same day, with the margin a perfectly
 * informed trader could make after crossing. It is a report, not a gate: the ceiling
 * records what the slice is tuned against, and a row above it asks for a price or band
 * change (ADR-0036).
 */

import type { ContentIndex } from '../content'
import { createInitialState } from '../state'
import { deriveMarket } from './market'

/** What the slice is tuned against: silver per unit of weight and per journey day. */
export const ECONOMY_AUDIT_CEILING = { perWeight: 5, perDay: 2 }

export interface TradeAuditRow {
  item: string
  name: string
  /** Cheapest place to buy, in whole shekels, and where. */
  minBuy: number
  minBuyAt: string
  /** Best place to sell, and where. */
  bestSell: number
  bestSellAt: string
  margin: number
  weight: number
  marginPerWeight: number
  /** Shortest authored route between the two markets, or null when none connects them. */
  days: number | null
  marginPerDay: number | null
}

interface PlacePrice {
  price: number
  destination: string
}

function shortestRouteDays(index: ContentIndex, from: string, to: string): number | null {
  if (from === to) return 0
  let best: number | null = null
  for (const route of index.routes.values()) {
    const connects =
      (route.from === from && route.to === to) || (route.from === to && route.to === from)
    if (!connects) continue
    const days = Math.min(...route.modes.map((mode) => mode.days))
    if (best === null || days < best) best = days
  }
  return best
}

/** Days to sample across a year, so phases, seasons and observances are all seen. */
function sampleDays(): number[] {
  const days: number[] = []
  for (let day = 0; day < 360; day += 15) days.push(day)
  return days
}

export function auditTrade(index: ContentIndex): TradeAuditRow[] {
  // One entry per good: the best same-day pair found across the sampled year.
  const best = new Map<string, { buy: PlacePrice; sell: PlacePrice; margin: number }>()

  for (const day of sampleDays()) {
    const cheapest = new Map<string, PlacePrice>()
    const dearest = new Map<string, PlacePrice>()

    for (const destination of index.destinations.values()) {
      const state = createInitialState({
        seed: 'economy-audit',
        location: destination.id,
        money: 1000,
        capacity: 100,
        languages: {
          'lang.akkadian': { xp: 1000, tier: 'deep' },
          'lang.ugaritic': { xp: 1000, tier: 'deep' },
          'lang.cypriot': { xp: 1000, tier: 'deep' },
        },
        knownDestinations: [...index.destinations.keys()],
        knownRoutes: [...index.routes.keys()],
      })
      state.calendar.day = day

      const view = deriveMarket(state, destination.id, index)
      if (!view) continue
      for (const offer of view.offers) {
        if (offer.substituteFor) continue
        if (offer.stock > 0) {
          const current = cheapest.get(offer.item)
          if (!current || offer.unitPrice < current.price) {
            cheapest.set(offer.item, { price: offer.unitPrice, destination: destination.id })
          }
        }
        const sold = dearest.get(offer.item)
        if (!sold || offer.sellUnitPrice > sold.price) {
          dearest.set(offer.item, { price: offer.sellUnitPrice, destination: destination.id })
        }
      }
    }

    for (const [item, buy] of cheapest) {
      const sell = dearest.get(item)
      if (!sell) continue
      const margin = sell.price - buy.price
      if (margin <= 0) continue
      const current = best.get(item)
      if (!current || margin > current.margin) best.set(item, { buy, sell, margin })
    }
  }

  const rows: TradeAuditRow[] = []
  for (const [item, entry] of best) {
    const good = index.goods.get(item)
    const weight = Math.max(1, good?.weight ?? 1)
    const days = shortestRouteDays(index, entry.buy.destination, entry.sell.destination)
    rows.push({
      item,
      name: good?.name ?? item,
      minBuy: entry.buy.price,
      minBuyAt: entry.buy.destination,
      bestSell: entry.sell.price,
      bestSellAt: entry.sell.destination,
      margin: entry.margin,
      weight,
      marginPerWeight: entry.margin / weight,
      days,
      marginPerDay: days === null || days === 0 ? null : entry.margin / days,
    })
  }
  return rows.sort((a, b) => (b.marginPerDay ?? -1) - (a.marginPerDay ?? -1))
}
