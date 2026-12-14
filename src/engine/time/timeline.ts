/**
 * The authored timeline: eras, regional phases, seasons, observances and astronomy.
 *
 * Time is derived, not stored (ADR-0022). A region's phase and the season are pure
 * functions of the day and the authored tables; only an event's phase exception is
 * persisted (`world.phaseOverrides`). This module deliberately takes structural shapes
 * rather than the content index, so the content registry can call it without a cycle.
 */

import { DAYS_PER_YEAR, dayOfYearOf, dayToDate, tryParseDate } from './calendar'

export interface EraLike {
  id: string
  from: string
  to?: string | undefined
}

export interface PhaseLike {
  id: string
  region: string
  from: string
  to?: string | undefined
  climate?: string | undefined
  destinations?: string[] | undefined
  marketMultiplier?: number | undefined
  riskDelta?: number | undefined
  transitions?: { to: string; when?: unknown }[] | undefined
}

export interface SeasonLike {
  id: string
  calendar: string
  fromDay: number
  toDay: number
  marketMultiplier?: number | undefined
  riskDelta?: number | undefined
}

export interface ObservanceLike {
  id: string
  month: number
  dayOfMonth: number
  days?: number | undefined
  regions?: string[] | undefined
  destinations?: string[] | undefined
  marketMultiplier?: number | undefined
}

export interface AstronomyLike {
  id: string
  day: string
  visibleRegions: string[]
}

/** Everything the timeline derivations read. A `ContentIndex` satisfies it structurally. */
export interface TimelineSource {
  eras?: ReadonlyMap<string, EraLike>
  phases?: ReadonlyMap<string, PhaseLike>
  seasons?: ReadonlyMap<string, SeasonLike>
  observances?: ReadonlyMap<string, ObservanceLike>
  astronomy?: ReadonlyMap<string, AstronomyLike>
}

/** The era in force on `day`, or null when the day falls outside every authored era. */
export function eraAt<T extends EraLike>(
  source: { eras?: ReadonlyMap<string, T> },
  day: number,
): T | null {
  for (const era of source.eras?.values() ?? []) {
    const from = tryParseDate(era.from)
    const to = era.to === undefined ? Infinity : tryParseDate(era.to)
    if (from === null || to === null) continue
    if (day >= from && day <= to) return era
  }
  return null
}

/** The phase in force in one region on `day`. */
export function phaseAt<T extends PhaseLike>(
  source: { phases?: ReadonlyMap<string, T> },
  region: string,
  day: number,
): T | null {
  for (const phase of source.phases?.values() ?? []) {
    if (phase.region !== region) continue
    const from = tryParseDate(phase.from)
    const to = phase.to === undefined ? Infinity : tryParseDate(phase.to)
    if (from === null || to === null) continue
    if (day >= from && day <= to) return phase
  }
  return null
}

/** The season in force on `day` for a calendar, or null outside every season. */
export function seasonAt<T extends SeasonLike>(
  source: { seasons?: ReadonlyMap<string, T> },
  day: number,
  calendar?: string,
): T | null {
  const { dayOfYear } = dayToDate(day)
  for (const season of source.seasons?.values() ?? []) {
    if (calendar && season.calendar !== calendar) continue
    if (dayOfYear >= season.fromDay && dayOfYear <= season.toDay) return season
  }
  return null
}

function observanceCovers(entry: ObservanceLike, dayOfYear: number): boolean {
  const start = dayOfYearOf(entry.month, entry.dayOfMonth)
  const length = entry.days ?? 1
  if (dayOfYear >= start && dayOfYear < start + length) return true
  // A feast that runs across the year's end is one observance, not two.
  return start + length > DAYS_PER_YEAR && dayOfYear < start + length - DAYS_PER_YEAR
}

/** The observances visible on this day at this place. Local, never a global calendar. */
export function activeObservancesAt(
  source: TimelineSource,
  day: number,
  where: { region?: string | undefined; destination?: string | undefined },
): ObservanceLike[] {
  const { dayOfYear } = dayToDate(day)
  return [...(source.observances?.values() ?? [])]
    .filter((entry) => observanceCovers(entry, dayOfYear))
    .filter((entry) => {
      if (!entry.regions?.length && !entry.destinations?.length) return true
      if (where.destination && entry.destinations?.includes(where.destination)) return true
      return Boolean(where.region && entry.regions?.includes(where.region))
    })
    .sort((a, b) => a.id.localeCompare(b.id))
}

/** The authored astronomical events recorded for this day in this region. */
export function astronomicalAt<T extends AstronomyLike>(
  source: { astronomy?: ReadonlyMap<string, T> },
  day: number,
  region: string,
): T[] {
  return [...(source.astronomy?.values() ?? [])]
    .filter((entry) => {
      const at = tryParseDate(entry.day)
      return at !== null && at === day && entry.visibleRegions.includes(region)
    })
    .sort((a, b) => a.id.localeCompare(b.id))
}

/**
 * The price multiplier from the region phase, the season and any observance. Weather is
 * composed beside this by `DayContext` and the market, because it also depends on the
 * seed; the two callers add the same authored weather factor.
 */
export function marketMultiplierAt(
  source: TimelineSource,
  day: number,
  where: { region?: string | undefined; destination?: string | undefined },
): number {
  let multiplier = 1
  const phase = where.region ? phaseAt(source, where.region, day) : null
  const phaseFactor = (phase as { marketMultiplier?: number } | null)?.marketMultiplier
  if (phaseFactor) multiplier *= phaseFactor
  const season = seasonAt(source, day)
  if (season?.marketMultiplier) multiplier *= season.marketMultiplier
  for (const observance of activeObservancesAt(source, day, where)) {
    if (observance.marketMultiplier) multiplier *= observance.marketMultiplier
  }
  return multiplier
}

/** The road-risk shift from the region phase and the season. */
export function riskDeltaAt(source: TimelineSource, day: number, region?: string): number {
  let delta = 0
  const phase = region ? phaseAt(source, region, day) : null
  const phaseDelta = (phase as { riskDelta?: number } | null)?.riskDelta
  if (phaseDelta) delta += phaseDelta
  const season = seasonAt(source, day)
  if (season?.riskDelta) delta += season.riskDelta
  return delta
}

/** Why a route is not usable in this season, or null. */
export function seasonClosureAt(
  source: TimelineSource,
  day: number,
  seasonality:
    | {
        season: string
        state?: 'open' | 'risky' | 'closed' | undefined
        note?: string | undefined
      }[]
    | undefined,
): { state: 'open' | 'risky' | 'closed'; note?: string | undefined } | null {
  if (!seasonality || seasonality.length === 0) return null
  const season = seasonAt(source, day)
  if (!season) return null
  const rule = seasonality.find((entry) => entry.season === season.id)
  if (!rule || !rule.state || rule.state === 'open') return null
  return { state: rule.state, note: rule.note }
}

/**
 * Validate the whole table. Returns readable problems; the caller decides how to report
 * them. Phase gaps and overlaps are per region; the season table must cover the year once;
 * a transition may not point at a phase in another region.
 */
export function validateTimeline(source: TimelineSource): string[] {
  const problems: string[] = []

  const eras = [...(source.eras?.values() ?? [])]
    .map((era) => ({
      era,
      from: tryParseDate(era.from),
      to: era.to ? tryParseDate(era.to) : Infinity,
    }))
    .filter(
      (entry): entry is { era: EraLike; from: number; to: number } =>
        entry.from !== null && entry.to !== null,
    )
    .sort((a, b) => a.from - b.from)
  for (let index = 1; index < eras.length; index += 1) {
    const previous = eras[index - 1]
    const current = eras[index]
    if (previous && current && current.from <= previous.to) {
      problems.push(`era "${current.era.id}" starts before era "${previous.era.id}" ends`)
    }
  }

  const byRegion = new Map<string, { phase: PhaseLike; from: number; to: number }[]>()
  for (const phase of source.phases?.values() ?? []) {
    const from = tryParseDate(phase.from)
    const to = phase.to ? tryParseDate(phase.to) : Infinity
    if (from === null || to === null) {
      problems.push(`phase "${phase.id}" has an unreadable date range`)
      continue
    }
    if (to <= from) problems.push(`phase "${phase.id}" ends on or before it starts`)
    const list = byRegion.get(phase.region) ?? []
    list.push({ phase, from, to })
    byRegion.set(phase.region, list)
  }
  const phaseIds = new Set([...(source.phases?.values() ?? [])].map((phase) => phase.id))

  for (const [region, list] of byRegion) {
    list.sort((a, b) => a.from - b.from)
    const first = list[0]
    if (first && first.from > 0) {
      problems.push(`region "${region}" has no phase covering the opening day`)
    }
    for (let index = 1; index < list.length; index += 1) {
      const previous = list[index - 1]
      const current = list[index]
      if (!previous || !current) continue
      if (current.from === previous.to + 1) continue
      if (current.from <= previous.to) {
        problems.push(
          `region "${region}" phases "${previous.phase.id}" and "${current.phase.id}" overlap`,
        )
      } else {
        problems.push(
          `region "${region}" has a phase gap between "${previous.phase.id}" and "${current.phase.id}"`,
        )
      }
    }
    for (const { phase } of list) {
      for (const transition of phase.transitions ?? []) {
        if (!phaseIds.has(transition.to)) {
          problems.push(`phase "${phase.id}" transitions to unknown phase "${transition.to}"`)
        }
      }
    }
  }

  const byCalendar = new Map<string, SeasonLike[]>()
  for (const season of source.seasons?.values() ?? []) {
    const list = byCalendar.get(season.calendar) ?? []
    list.push(season)
    byCalendar.set(season.calendar, list)
  }
  for (const [calendar, list] of byCalendar) {
    list.sort((a, b) => a.fromDay - b.fromDay)
    let cursor = 0
    for (const season of list) {
      if (season.fromDay > cursor) {
        problems.push(`calendar "${calendar}" has a season gap before "${season.id}"`)
      }
      if (season.fromDay < cursor) {
        problems.push(`calendar "${calendar}" seasons overlap at "${season.id}"`)
      }
      if (season.toDay < season.fromDay) {
        problems.push(`season "${season.id}" ends before it starts`)
      }
      cursor = Math.max(cursor, season.toDay + 1)
    }
    if (cursor < DAYS_PER_YEAR) {
      problems.push(
        `calendar "${calendar}" has no season covering the last ${DAYS_PER_YEAR - cursor} days`,
      )
    }
  }

  for (const observance of source.observances?.values() ?? []) {
    const day = tryParseDate(`1230-${observance.month}-${observance.dayOfMonth}`)
    if (day === null) {
      problems.push(
        `observance "${observance.id}" has no such day (month ${observance.month}, day ${observance.dayOfMonth})`,
      )
    }
  }

  for (const entry of source.astronomy?.values() ?? []) {
    if (entry.visibleRegions.length === 0) {
      problems.push(`astronomical event "${entry.id}" is visible nowhere`)
    }
  }

  return problems
}

/** A stable list of every day-of-year, used by the validator's tests and the studio. */
export function dayOfYearRange(): number[] {
  return Array.from({ length: DAYS_PER_YEAR }, (_, index) => index)
}
