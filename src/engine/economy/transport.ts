/**
 * Scheduled passages.
 *
 * A service is an authored cadence, not a simulation: one departure every `every` days,
 * on days whose remainder is `offset`. The next departure, its fare and its authored
 * cancellation and delay are derived from the calendar and the route; only the traveller's
 * booking is stored (ADR-0038).
 */

import { evaluateCondition } from '../dsl'
import type { DestinationDef, RouteDef, RouteServiceDef, TravelModeDef } from '../content'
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
  /** The end this departure leaves from; omitted means either end. */
  origin?: string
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
  /** A merchant only passing through, offered at a small place while present. */
  passing: boolean
  delayDays: number
  delayNote?: string
  description?: string
}

/** The authored mode id a caravan service uses. */
export const CARAVAN_MODE = 'mode.caravan'

/** Whether this authored settlement keeps a resident caravan (ADR-0076). */
export function isLargeSettlement(size: DestinationDef['size'] | undefined): boolean {
  return size === 'large'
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
    ...(service.origin ? { origin: service.origin } : {}),
    owner: service.owner.id,
    ownerName: subjectName(index, service.owner.id),
    capacity: service.capacity,
    fare: mode ? serviceFare(state, service, mode) : 0,
    nextDeparture: nextDeparture(state.calendar.day, service.every, service.offset),
    cancelled,
    ...(cancelled && service.cancelNote ? { cancelNote: service.cancelNote } : {}),
    available,
    ...(!available && service.unavailableNote ? { unavailableNote: service.unavailableNote } : {}),
    passing: service.passing === true,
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
  const here = state.player.location
  const size = index.destinations.get(here)?.size
  return (route.services ?? [])
    .map((service) => deriveService(state, route, service, index))
    .filter((service) => serviceOffered(service, here, size))
}

/** Whether a departure is offered at this end, by this settlement's authored size. */
export function serviceOffered(
  service: ServiceView,
  here: string,
  settlementSize: DestinationDef['size'] | undefined,
): boolean {
  if (service.origin !== undefined && service.origin !== here) return false
  if (service.mode !== CARAVAN_MODE) return true
  // A passing merchant is present or gone wherever they are; size does not keep them.
  if (service.passing) return service.available && !service.cancelled
  return isLargeSettlement(settlementSize)
}

/**
 * Whether a caravan can leave from where the traveller stands. This asks the same
 * offered-service list the sheet and booking path read; a large settlement does not get
 * a second shortcut around a merchant who is absent.
 */
export function caravanAllowedAt(state: GameState, route: RouteDef, index: ContentIndex): boolean {
  return deriveServices(state, route, index).some((service) => service.mode === CARAVAN_MODE)
}
