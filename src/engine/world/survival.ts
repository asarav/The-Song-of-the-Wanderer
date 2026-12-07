/**
 * The road's supplies.
 *
 * Food and Water are day-counts. They are spent at authored leg boundaries and
 * never while walking around a port. A leg is an existing route segment; its cost
 * and the bonus hooks come from content, not from a branch in the screen.
 */

import { knackHeld } from '../culture'
import { applyEffects } from '../dsl'
import type { KernelContext } from '../kernel'
import type { RouteDef, RouteSegmentDef, TravelModeDef } from '../content'
import type { GameState } from '../state'

export interface SupplyCost {
  food: number
  water: number
}

export interface JourneyLegPlan {
  id: string
  name: string
  /** Absolute day this leg ends on. */
  endsAt: number
  /** What beginning this leg spends from the two day-counts. */
  supplies: SupplyCost
}

function asCost(value: SupplyCost | undefined): SupplyCost {
  return { food: value?.food ?? 0, water: value?.water ?? 0 }
}

/** How each kind of ground takes a day's pace from the traveller. */
const KIND_PACE: Record<RouteSegmentDef['kind'], number> = {
  coast: 1,
  'open-water': 1,
  approach: 0.9,
  road: 1.2,
  river: 0.8,
  pass: 0.65,
}

/** The weighted pace of the ground a crossing actually covers. */
function terrainPace(route: RouteDef): number {
  const segments = route.segments ?? []
  let days = 0
  let pace = 0
  for (const segment of segments) {
    const weight = segment.days ?? 1
    days += weight
    pace += weight * KIND_PACE[segment.kind]
  }
  return days > 0 ? pace / days : 1
}

/**
 * How many days a crossing takes. Distance and the mode's own pace set it; the
 * ground makes a road faster and a pass slower. A horse or the pace knack gives a
 * better day's travel without inventing a second road.
 */
export function plannedDays(
  state: GameState,
  route: RouteDef,
  mode: TravelModeDef,
): number {
  if (!route.distance || !mode.pace) return mode.days
  const knack = knackHeld(state, 'knack.pace') ? 1.2 : 1
  const pace = Math.max(0.1, mode.pace * terrainPace(route) * knack)
  return Math.max(1, Math.ceil(route.distance / pace))
}

/** The content's cost for one leg, after the knacks the road has taught. */
export function legCost(
  state: GameState,
  mode: TravelModeDef,
  segment?: RouteSegmentDef,
): SupplyCost {
  // A berth on someone else's boat is provisioned by its master. The traveller's
  // own day-counts are not spent, and hunger or thirst at sea is the carrier's
  // responsibility rather than a second invisible inventory.
  if (mode.suppliedBy === 'carrier') return { food: 0, water: 0 }

  const authored = asCost(segment?.supplies ?? mode.supplies)
  // Foraging and Wayfinding are existing knacks wired to the existing economy:
  // they reduce the leg without inventing a second skill or a parallel perk.
  const food = knackHeld(state, 'knack.foraging')
    ? Math.max(0, authored.food - 1)
    : authored.food
  const water = knackHeld(state, 'knack.wayfinding')
    ? Math.max(0, authored.water - 1)
    : authored.water
  return { food, water }
}

/**
 * Split the authored crossing into legs using the route's own segments. Segment
 * days are weights, so a three-day mode with segments 2/2/1 still ends after
 * three days and has three boundaries. Without segments, the crossing is one leg.
 */
export function planLegs(
  state: GameState,
  route: RouteDef,
  mode: TravelModeDef,
  departDay: number,
  days: number = plannedDays(state, route, mode),
): JourneyLegPlan[] {
  const segments = route.segments ?? []
  const arrival = departDay + days

  if (segments.length === 0) {
    return [
      {
        id: route.id,
        name: route.name,
        endsAt: arrival,
        supplies: legCost(state, mode),
      },
    ]
  }

  const weights = segments.map((segment) => segment.days ?? 1)
  const total = weights.reduce((sum, weight) => sum + weight, 0)
  let passed = 0
  return segments.map((segment, index) => {
    passed += weights[index] ?? 1
    const endsAt =
      index === segments.length - 1
        ? arrival
        : departDay + Math.round((passed / total) * days)
    return {
      id: segment.id,
      name: segment.name,
      endsAt,
      supplies: legCost(state, mode, segment),
    }
  })
}

/** The authored road actions. Each is a choice, not a turn of combat. */
export const ROAD_ACTIONS = ['hunt', 'gather', 'camp', 'cook'] as const
export type RoadActionId = (typeof ROAD_ACTIONS)[number]

export interface RoadActionOption {
  id: RoadActionId
  label: string
  cost: string
  risk: string
  available: boolean
  reason?: string
}

function flagNumber(state: GameState, name: string): number {
  const value = state.player.flags[name]
  return typeof value === 'number' ? value : 0
}

/** The next leg bears a failure, rather than the current one disappearing. */
function makeNextLegDearer(ctx: KernelContext, food: number, water: number): void {
  const journey = ctx.state.narrative.journey
  if (!journey) return
  const leg = journey.legs[Math.min(journey.leg + 1, journey.legs.length - 1)]
  if (!leg) return
  leg.supplies.food += food
  leg.supplies.water += water
}

/**
 * The road work a traveller can choose between legs. It reads the same knacks and
 * conditions as the authored scenes, and spends days and health rather than ticking
 * a meter. A failed hunt or a dry well changes the next leg; it never ends the run.
 */
export function performSurvivalAction(ctx: KernelContext, action: RoadActionId): string | null {
  const journey = ctx.state.narrative.journey
  if (!journey) return 'You are not on the road.'
  if (ctx.state.narrative.pending) return 'Answer what is in front of you first.'
  if (ctx.state.player.health < 1) return 'You do not have the strength for that.'

  const route = ctx.index.routes.get(journey.route)
  const mode = route?.modes.find((candidate) => candidate.id === journey.mode)
  if (!route || !mode) return 'That road is no longer here.'

  // A day of road work, spent before its consequence, like a leg boundary.
  const spendDay = (): void => {
    applyEffects([{ advanceTime: { days: 1 } }], ctx)
  }

  if (action === 'hunt') {
    if (flagNumber(ctx.state, 'road.game') > 0) {
      return 'You already have game to cook.'
    }
    const foraging = knackHeld(ctx.state, 'knack.foraging')
    spendDay()
    if (foraging) {
      applyEffects([{ flag: { name: 'road.game', value: 1 } }], ctx)
      ctx.events.push({
        type: 'SurvivalAction',
        action,
        food: ctx.state.player.food,
        water: ctx.state.player.water,
        health: ctx.state.player.health,
        outcome: 'You take a young boar before it reaches the reeds. It must still be cooked.',
      })
      return null
    }

    // A failed hunt costs strength and makes the next leg longer, not the run over.
    applyEffects([{ health: -1 }, { flag: { name: 'road.hunt-failed', value: 1 } }], ctx)
    makeNextLegDearer(ctx, 1, 0)
    ctx.events.push({
      type: 'SurvivalAction',
      action,
      food: ctx.state.player.food,
      water: ctx.state.player.water,
      health: ctx.state.player.health,
      outcome: 'The game is gone before you are. The next leg will be longer for it.',
    })
    return null
  }

  if (action === 'gather') {
    const wayfinding = knackHeld(ctx.state, 'knack.wayfinding')
    spendDay()
    if (!wayfinding) {
      applyEffects([{ water: 1 }, { flag: { name: 'road.dry-well', value: 1 } }], ctx)
      makeNextLegDearer(ctx, 0, 1)
      ctx.events.push({
        type: 'SurvivalAction',
        action,
        food: ctx.state.player.food,
        water: ctx.state.player.water,
        health: ctx.state.player.health,
        outcome: 'The well is dry. You find a little water, and the next leg will ask for more.',
      })
      return null
    }
    applyEffects([{ water: 2 }, { food: 1 }], ctx)
    ctx.events.push({
      type: 'SurvivalAction',
      action,
      food: ctx.state.player.food,
      water: ctx.state.player.water,
      health: ctx.state.player.health,
      outcome: 'Wayfinding finds the seep behind the rocks. You fill the skins and carry a little food.',
    })
    return null
  }

  if (action === 'cook') {
    if (flagNumber(ctx.state, 'road.game') < 1) return 'There is no game to cook.'
    spendDay()
    applyEffects(
      [{ food: 3 }, { flag: { name: 'road.game', value: 0 } }],
      ctx,
    )
    ctx.events.push({
      type: 'SurvivalAction',
      action,
      food: ctx.state.player.food,
      water: ctx.state.player.water,
      health: ctx.state.player.health,
      outcome: 'The boar is cooked over the fire. There is enough for the boat and a little left over.',
    })
    return null
  }

  if (flagNumber(ctx.state, 'road.camped') > 0) {
    return 'You have already made camp on this crossing.'
  }
  spendDay()
  applyEffects(
    [{ health: 1 }, { flag: { name: 'road.camped', value: 1 } }],
    ctx,
  )
  const shared = ctx.rng.chance('narrative', 0.4)
  if (shared) {
    applyEffects([{ food: 1 }, { water: 1 }], ctx)
  }
  ctx.events.push({
    type: 'SurvivalAction',
    action,
    food: ctx.state.player.food,
    water: ctx.state.player.water,
    health: ctx.state.player.health,
    outcome: shared
      ? 'Travellers come to the fire and share what they have. You sleep with a full skin and a little bread.'
      : 'You make camp and keep the fire small. The night passes without a visitor.',
  })
  return null
}

/** What the Journey screen can offer, with the visible cost and risk. */
export function roadActionOptions(state: GameState): RoadActionOption[] {
  const hasGame = flagNumber(state, 'road.game') > 0
  const camped = flagNumber(state, 'road.camped') > 0
  return [
    {
      id: 'hunt',
      label: 'Hunt for game',
      cost: '1 day',
      risk: hasGame ? 'game already in hand' : 'Foraging: meat · otherwise a hard walk',
      available: !hasGame && state.player.health > 0,
      reason: hasGame ? 'Cook what you have first.' : undefined,
    },
    {
      id: 'gather',
      label: 'Gather water and food',
      cost: '1 day',
      risk: 'Wayfinding: a seep · otherwise a dry well',
      available: state.player.health > 0,
    },
    {
      id: 'camp',
      label: 'Make camp and a fire',
      cost: '1 day, once',
      risk: 'A traveller may share the fire',
      available: !camped && state.player.health > 0,
      reason: camped ? 'You have already made camp.' : undefined,
    },
    {
      id: 'cook',
      label: 'Cook the game',
      cost: '1 day',
      risk: 'Turns game into food',
      available: hasGame && state.player.health > 0,
      reason: hasGame ? undefined : 'Hunt first.',
    },
  ]
}
