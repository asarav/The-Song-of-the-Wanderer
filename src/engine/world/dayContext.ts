/**
 * The derived day context (`docs/WORLD_MODEL.md` §2.1).
 *
 * The date is a key, not a mood. This composes the calendar, the region's authored phase,
 * the season, local observances, authored astronomy, the events the traveller has actually
 * learned about, and the modifier summary that prices and road risk read. Nothing here is
 * saved: the whole object is recomputed from the save plus content (ADR-0022).
 *
 * Truth is not knowledge (ADR-0004). An active event is listed only when the traveller has
 * a knowledge entry for it; the region's phase is public fact, and so is a festival or an
 * eclipse report once it is visible where they are standing.
 */

import { createDslContent, type AstronomicalEventDef, type ContentIndex, type RegionPhaseDef } from '../content'
import { evaluateCondition } from '../dsl'
import { RngCursor } from '../rng'
import type { GameState, KnowledgeState } from '../state'
import {
  activeObservancesAt,
  astronomicalAt,
  dayToDate,
  eraAt,
  marketMultiplierAt,
  phaseAt,
  riskDeltaAt,
  seasonAt,
  seasonClosureAt,
} from '../time'
import { hash32 } from '../text/hash'

export interface WeatherView {
  id: string
  text: string
}

export interface RumorArrival {
  rumor: string
  destination: string
}

export interface DayContext {
  day: number
  date: {
    year: number
    month: number
    dayOfMonth: number
    dayOfYear: number
    season: string | null
  }
  era: string | null
  /** Keyed by region, so a traveller can be told what is true where they are. */
  regionPhases: Record<string, string>
  phase: string | null
  climate: string[]
  weather: WeatherView | null
  observances: string[]
  astronomical: string[]
  activeEvents: string[]
  modifiers: {
    market: number
    risk: number
    routes: { route: string; state: 'open' | 'risky' | 'closed'; note?: string }[]
    encounters: string[]
  }
  arrivals: RumorArrival[]
}

/** The region the traveller is standing in: a destination's, or a route's nearer end. */
export function regionAt(state: GameState, index: ContentIndex): string | undefined {
  const destination = index.destinations.get(state.player.location)
  if (destination) return destination.region
  const route = index.routes.get(state.player.location)
  if (!route) return undefined
  return index.destinations.get(route.from)?.region ?? index.destinations.get(route.to)?.region
}

/** True when the traveller has learned of an event; used so DayContext cannot leak one. */
export function knowsEvent(knowledge: KnowledgeState, eventId: string): boolean {
  return knowledge.entries.some((entry) => entry.fact === `event.${eventId}`)
}

function phasesInScope(index: ContentIndex, state: GameState): Record<string, string> {
  const phases: Record<string, string> = {}
  for (const region of index.regions.values()) {
    const override = state.world.phaseOverrides[region.id]
    if (override) {
      phases[region.id] = override
      continue
    }
    const phase = phaseAt(index, region.id, state.calendar.day)
    if (phase) phases[region.id] = phase.id
  }
  return phases
}

function weatherFor(
  index: ContentIndex,
  seasonId: string | null,
  seed: string,
  day: number,
  region: string | undefined,
): WeatherView | null {
  if (!seasonId) return null
  const season = index.seasons.get(seasonId)
  const options = season?.weather ?? []
  if (options.length === 0) return null
  const pick = options[hash32(`${seed}|${day}|weather|${region ?? ''}`) % options.length]
  return pick ?? null
}

/**
 * Active events the traveller knows about. An event in the region's daily pool that the
 * traveller has never heard of is not on their screen, however true it is.
 */
function activeEventsFor(
  state: GameState,
  index: ContentIndex,
  region: string | undefined,
): string[] {
  const active = new Set<string>()
  for (const scheduled of state.world.scheduled) {
    if (scheduled.dueDay !== state.calendar.day) continue
    const event = index.events.get(scheduled.event)
    if (!event) continue
    const scoped = event.scope?.regions
    if (region && scoped && scoped.length > 0 && !scoped.includes(region)) continue
    if (knowsEvent(state.knowledge, event.id)) active.add(event.id)
  }
  return [...active].sort()
}

function observationsFor(
  state: GameState,
  index: ContentIndex,
  region: string | undefined,
): { observances: string[]; astronomical: AstronomicalEventDef[] } {
  if (!region) return { observances: [], astronomical: [] }
  const destination = index.destinations.get(state.player.location)?.id
  return {
    observances: activeObservancesAt(index, state.calendar.day, { region, destination }).map(
      (entry) => entry.id,
    ),
    astronomical: astronomicalAt(index, state.calendar.day, region),
  }
}

/** The fully derived context for one region. */
export function deriveDayContext(
  state: GameState,
  region: string | undefined,
  index: ContentIndex,
): DayContext {
  const day = state.calendar.day
  const date = dayToDate(day)
  const phases = phasesInScope(index, state)
  const phaseId = region ? (phases[region] ?? null) : null
  const phase: RegionPhaseDef | null = phaseId ? (index.phases.get(phaseId) ?? null) : null
  const season = seasonAt(index, day)
  const observed = observationsFor(state, index, region)
  const destination = index.destinations.get(state.player.location)

  const routes: DayContext['modifiers']['routes'] = []
  for (const route of index.routes.values()) {
    const closure = seasonClosureAt(index, day, route.seasonality)
    if (!closure) continue
    const inScope =
      !region ||
      index.destinations.get(route.from)?.region === region ||
      index.destinations.get(route.to)?.region === region
    if (!inScope) continue
    routes.push({ route: route.id, state: closure.state, note: closure.note })
  }

  return {
    day,
    date: {
      year: date.year,
      month: date.month,
      dayOfMonth: date.dayOfMonth,
      dayOfYear: date.dayOfYear,
      season: season?.id ?? null,
    },
    era: eraAt(index, day)?.id ?? null,
    regionPhases: phases,
    phase: phaseId,
    climate: phase?.climate ? [phase.climate] : [],
    weather: weatherFor(index, season?.id ?? null, state.meta.seed, day, region),
    observances: observed.observances,
    astronomical: observed.astronomical.map((entry) => entry.id),
    activeEvents: activeEventsFor(state, index, region),
    modifiers: {
      market: marketMultiplierAt(index, day, { region, destination: destination?.id }),
      risk: riskDeltaAt(index, day, region),
      routes,
      encounters: [],
    },
    arrivals: state.world.rumorDeliveries
      .filter((delivery) => delivery.dueDay === day)
      .filter((delivery) => {
        const at = index.destinations.get(delivery.destination)
        return !region || at?.region === region
      })
      .map((delivery) => ({ rumor: delivery.rumor, destination: delivery.destination })),
  }
}

/** Convenience for a screen: the context where the traveller is standing. */
export function deriveDayContextFor(state: GameState, index: ContentIndex): DayContext {
  return deriveDayContext(state, regionAt(state, index), index)
}

/** Whether a condition holds at a day that is not today, for authored windows. */
export function conditionHoldsOn(
  state: GameState,
  index: ContentIndex,
  day: number,
  condition: Parameters<typeof evaluateCondition>[0],
): boolean {
  const projected: GameState = { ...state, calendar: { day } }
  return evaluateCondition(condition, {
    state: projected,
    content: createDslContent(index),
    rng: new RngCursor({ ...state.rng }),
  })
}
