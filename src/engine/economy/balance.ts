/**
 * Balance v1: the authored prices, roads, languages and contracts read against the
 * thresholds the slice is tuned for.
 *
 * This is a report, not a gate. It does not simulate a player; it shows a designer where
 * an authored number sits outside the band the rest of the slice assumes (ADR-0036,
 * ADR-0044).
 */

import type { ContentIndex } from '../content'
import { thresholdsOrDefault } from '../culture'

export const BALANCE_THRESHOLDS = {
  /** A mode that costs more silver per travel day is worth reading twice. */
  maxRouteCostPerDay: 5,
  /** A contract below this reward per allowed day is not worth the road. */
  minContractRewardPerDay: 0.5,
  /** Exposure alone should reach conversational speech within this many days. */
  maxExposureDaysToConversational: 120,
} as const

export interface BalanceFinding {
  kind: 'price-band' | 'route-cost' | 'language-pacing' | 'contract-profit'
  level: 'ok' | 'watch'
  id: string
  detail: string
}

export interface BalanceReport {
  findings: BalanceFinding[]
  counts: { ok: number; watch: number }
}

function withinBand(
  index: ContentIndex,
  destinationId: string,
  goodId: string,
  price: number,
): boolean {
  const destination = index.destinations.get(destinationId)
  if (!destination) return true
  const economy = destination.region
    ? index.economies.get(index.regions.get(destination.region)?.economy ?? '')
    : undefined
  if (!economy) return true
  const good = index.goods.get(goodId)
  if (!good) return true
  const band = economy.bands.find(
    (entry) =>
      entry.good === goodId || (entry.category !== undefined && entry.category === good.category),
  )
  return band ? price >= band.min && price <= band.max : true
}

export function auditBalance(index: ContentIndex): BalanceReport {
  const findings: BalanceFinding[] = []

  for (const destination of index.destinations.values()) {
    for (const entry of destination.market.goods) {
      if (!withinBand(index, destination.id, entry.item, entry.basePrice)) {
        findings.push({
          kind: 'price-band',
          level: 'watch',
          id: `${destination.id}/${entry.item}`,
          detail: `${entry.basePrice} sits outside the regional band`,
        })
      }
    }
  }

  for (const route of index.routes.values()) {
    for (const mode of route.modes) {
      const perDay = mode.baseCost / mode.days
      findings.push({
        kind: 'route-cost',
        level: perDay > BALANCE_THRESHOLDS.maxRouteCostPerDay ? 'watch' : 'ok',
        id: `${route.id}/${mode.id}`,
        detail: `${mode.baseCost} silver over ${mode.days} day(s) = ${perDay.toFixed(2)}/day`,
      })
    }
  }

  for (const language of index.languages.values()) {
    const exposure = language.learning?.exposure
    if (!exposure || exposure.xpPerDay <= 0) continue
    const conversational = thresholdsOrDefault(language.thresholds).conversational
    const days = Math.ceil(conversational / exposure.xpPerDay)
    findings.push({
      kind: 'language-pacing',
      level: days > BALANCE_THRESHOLDS.maxExposureDaysToConversational ? 'watch' : 'ok',
      id: language.id,
      detail: `${days} day(s) to conversational by exposure alone (cap ${exposure.cap})`,
    })
  }

  for (const contract of index.contracts.values()) {
    for (const term of contract.terms) {
      const perDay = term.reward / term.deadlineDays
      findings.push({
        kind: 'contract-profit',
        level: perDay < BALANCE_THRESHOLDS.minContractRewardPerDay ? 'watch' : 'ok',
        id: `${contract.id}/${term.deadlineDays}`,
        detail: `${term.reward} silver over ${term.deadlineDays} day(s) = ${perDay.toFixed(2)}/day`,
      })
    }
  }

  const watch = findings.filter((entry) => entry.level === 'watch').length
  return { findings, counts: { ok: findings.length - watch, watch } }
}
