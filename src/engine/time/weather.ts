/**
 * Weather.
 *
 * Weather is a derived reading of the seed, the day, the season and the region. It is
 * never saved, so a replay with the same seed and choices meets the same sky (ADR-0022).
 * Each season authors a weighted pool; entries may be limited to regions and may carry a
 * small authored effect on prices, road risk or sea crossings. The effects are rules,
 * but they are still read from content rather than simulated.
 */

import type { SeasonDef } from '../content'
import { hash32 } from '../text/hash'

export const WEATHER_KINDS = [
  'sun',
  'cloud',
  'rain',
  'storm',
  'wind',
  'heat',
  'cold',
  'fire',
  'earthquake',
  'fog',
] as const

export type WeatherKind = (typeof WEATHER_KINDS)[number]

export interface WeatherView {
  id: string
  text: string
  kind: WeatherKind
  /** Multiplied into market prices while this weather lasts. */
  marketMultiplier?: number
  /** Added to a road's hazard chance while this weather lasts. */
  riskDelta?: number
  /** True when no sea crossing can put out today. */
  blocksSea?: boolean
}

type WeatherSeason = Pick<SeasonDef, 'weather'>

/**
 * The weather in one region on one day. Options are filtered by their authored regions
 * first; if that leaves nothing, the unbeaten entries are used. A pool with no generic
 * entry leaves the sky blank rather than borrowing another region's gale. The hash picks
 * a weighted share, not an index, so a rare entry stays rare however the common entries
 * are reordered.
 */
export function weatherFor(
  season: WeatherSeason | null | undefined,
  seed: string,
  day: number,
  region: string | undefined,
): WeatherView | null {
  const options = season?.weather ?? []
  if (options.length === 0) return null

  const regional = options.filter(
    (option) =>
      !option.regions?.length || (region !== undefined && option.regions.includes(region)),
  )
  const pool = regional.length > 0 ? regional : options.filter((option) => !option.regions?.length)
  if (pool.length === 0) return null
  const total = pool.reduce((sum, option) => sum + Math.max(1, option.weight ?? 1), 0)
  let roll = hash32(`${seed}|${day}|weather|${region ?? ''}`) % total
  let pick = pool[pool.length - 1]
  for (const option of pool) {
    roll -= Math.max(1, option.weight ?? 1)
    if (roll < 0) {
      pick = option
      break
    }
  }
  if (!pick) return null

  return {
    id: pick.id,
    text: pick.text,
    kind: pick.kind,
    ...(pick.marketMultiplier === undefined ? {} : { marketMultiplier: pick.marketMultiplier }),
    ...(pick.riskDelta === undefined ? {} : { riskDelta: pick.riskDelta }),
    ...(pick.blocksSea === undefined ? {} : { blocksSea: pick.blocksSea }),
  }
}
