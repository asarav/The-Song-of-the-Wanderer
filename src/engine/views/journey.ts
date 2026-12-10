/**
 * Derived journey views.
 */

import { placeName, type ContentIndex } from '../content'
import { formatDisplayDate } from '../time'
import { HEALTH_MAX, type GameState } from '../state'
import { supplyCapacity } from '../world'

export interface JourneyStopView {
  id: string
  name: string
  kind: string
  day: number
  date: string
  reached: boolean
}

export interface JourneyView {
  route: string
  routeName: string
  mode: string
  modeName: string
  origin: string
  destination: string
  departedAt: string
  arrivesAt: string
  daysRemaining: number
  stopsRemaining: number
  health: number
  healthMax: number
  food: number
  water: number
  grain: number
  supplyMax: number
  legs: { id: string; name: string; endsAt: string; reached: boolean }[]
  stops: JourneyStopView[]
}

export function deriveJourney(state: GameState, index: ContentIndex): JourneyView | null {
  const journey = state.narrative.journey
  if (!journey) return null

  const route = index.routes.get(journey.route)
  const mode = route?.modes.find((candidate) => candidate.id === journey.mode)
  const remainingStops = journey.slots.length - journey.nextSlot
  const stops = (route?.waypoints ?? []).map((waypoint) => ({
    id: waypoint.id,
    name: waypoint.name,
    kind: waypoint.kind,
    day: journey.departedAt + waypoint.afterDays,
    date: formatDisplayDate(journey.departedAt + waypoint.afterDays),
    reached: journey.departedAt + waypoint.afterDays <= state.calendar.day,
  }))

  return {
    route: journey.route,
    routeName: route?.name ?? journey.route,
    mode: journey.mode,
    modeName: mode?.name ?? journey.mode,
    origin: placeName(index, journey.origin),
    destination: placeName(index, journey.destination),
    departedAt: formatDisplayDate(journey.departedAt),
    arrivesAt: formatDisplayDate(journey.arrivesAt),
    daysRemaining: Math.max(0, journey.arrivesAt - state.calendar.day),
    stopsRemaining: Math.max(0, remainingStops),
    health: state.player.health,
    healthMax: HEALTH_MAX,
    food: state.player.food,
    water: state.player.water,
    grain: state.player.inventory.find((entry) => entry.item === 'good.grain')?.quantity ?? 0,
    supplyMax: supplyCapacity(state),
    legs: journey.legs.map((leg, index) => ({
      id: leg.id,
      name: leg.name,
      endsAt: formatDisplayDate(leg.endsAt),
      reached: index <= journey.leg,
    })),
    stops,
  }
}
