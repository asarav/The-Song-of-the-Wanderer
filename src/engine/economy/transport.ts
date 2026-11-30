/**
 * Scheduled passages.
 *
 * A service is an authored cadence, not a simulation: one departure every `every` days,
 * on days whose remainder is `offset`. The next departure, its fare and its authored
 * cancellation and delay are derived from the calendar and the route; only the traveller's
 * booking is stored (ADR-0038).
 */

import { evaluateCondition } from '../dsl'
import type { RouteDef, RouteServiceDef, TravelModeDef } from '../content'
import { createDslContent, subjectName, type ContentIndex } from '../content'
import { knackHeld } from '../culture'
import { RngCursor } from '../rng'
import type { GameState } from '../state'

export interface ServiceView {
  id: string
  name: string
  /** The travel mode this departure uses. */
  mode: string
  modeName: string
  owner: string
  ownerName: string
  capacity: number
  /** What this departure asks, after any authored fare and the road-fare knack. */
  fare: number
  /** The next day this cadence sails, today included. */
  nextDeparture: number
  cancelled: boolean
  cancelNote?: string
  /** Whether this arrangement is open to the traveller's current means. */
  available: boolean
  unavailableNote?: string
  delayDays: number
  delayNote?: string
  description?: string
}

/** The next day on or after `day` on which the cadence sails. */
export function nextDeparture(day: number, every: number, offset: number): number {
  if (every <= 0) return day
  const phase = (((day - offset) % every) + every) % every
  return day + ((every - phase) % every)
}

function conditionHolds(
  state: GameState,
  index: ContentIndex,
  condition: RouteServiceDef['cancelWhen'],
): boolean {
  if (!condition) return false
  return evaluateCondition(condition, {
    state,
    content: createDslContent(index),
    rng: new RngCursor(state.rng),
  })
}

/** Whether the carrier has authored this departure away. */
export function serviceCancelled(
  state: GameState,
  service: RouteServiceDef,
  index: ContentIndex,
): boolean {
  return conditionHolds(state, index, service.cancelWhen)
}

/** How late this departure is authored to run, in days. Zero when it is on time. */
export function serviceDelayDays(
  state: GameState,
  service: RouteServiceDef,
  index: ContentIndex,
): number {
  if (!service.delay) return 0
  return conditionHolds(state, index, service.delay.when) ? service.delay.days : 0
}

/** The fare one departure asks, before any toll at a gate. */
export function serviceFare(
  state: GameState,
  service: RouteServiceDef,
  mode: TravelModeDef,
): number {
  const base = service.fare ?? mode.baseCost
  return Math.max(0, base - (knackHeld(state, 'knack.road-fare') ? 1 : 0))
}

/** One departure read for today: owner, fare, next sailing and authored trouble. */
export function deriveService(
  state: GameState,
  route: RouteDef,
  service: RouteServiceDef,
  index: ContentIndex,
): ServiceView {
  const mode = route.modes.find((candidate) => candidate.id === service.mode)
  const cancelled = mode ? serviceCancelled(state, service, index) : true
  const available = !service.availableWhen || conditionHolds(state, index, service.availableWhen)
  const delayDays = mode ? serviceDelayDays(state, service, index) : 0
  return {
    id: service.id,
    name: service.name,
    mode: service.mode,
    modeName: mode?.name ?? service.mode,
    owner: service.owner.id,
    ownerName: subjectName(index, service.owner.id),
    capacity: service.capacity,
    fare: mode ? serviceFare(state, service, mode) : 0,
    nextDeparture: nextDeparture(state.calendar.day, service.every, service.offset),
    cancelled,
    ...(cancelled && service.cancelNote ? { cancelNote: service.cancelNote } : {}),
    available,
    ...(!available && service.unavailableNote ? { unavailableNote: service.unavailableNote } : {}),
    delayDays,
    ...(delayDays > 0 && service.delay?.note ? { delayNote: service.delay.note } : {}),
    ...(service.description ? { description: service.description } : {}),
  }
}

/** Every scheduled passage on a route, read for today. Deterministic, never stored. */
export function deriveServices(
  state: GameState,
  route: RouteDef,
  index: ContentIndex,
): ServiceView[] {
  return (route.services ?? []).map((service) => deriveService(state, route, service, index))
}
