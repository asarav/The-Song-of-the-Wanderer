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
import { SUPPLY_MAX, type GameState } from '../state'

/**
 * How many days of one supply the caravan's skins can hold. The hold is the measure of
 * the caravan, so a smaller party carries fewer spare days. At the starting capacity of
 * 20 minas this is the long-standing twelve days; the schema's ceiling only bounds it.
 */
export function supplyCapacity(state: GameState): number {
  return Math.min(SUPPLY_MAX, Math.max(1, Math.round(state.player.capacity * 0.6)))
}

/**
 * The day the traveller last drew a free skin from a town's well or river. Water is not
 * a trade good: one full skin a day is there for the taking. A seller still fills extra
 * skins, which is what the market's 1 shekel buys.
 */
export const FREE_WATER_FLAG = 'supply.free-water-day'

export function freeWaterReady(state: GameState): boolean {
  return state.player.flags[FREE_WATER_FLAG] !== state.calendar.day
}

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
export function plannedDays(state: GameState, route: RouteDef, mode: TravelModeDef): number {
  if (!route.distance || !mode.pace) return mode.days
  const knack = knackHeld(state, 'knack.pace') ? 1.2 : 1
  const pace = Math.max(0.1, mode.pace * terrainPace(route) * knack)
  // A road at 1.2 pace and 43.2 leagues lands on exactly twelve days in decimal, but
  // binary arithmetic can produce 12.000000000000002. Round that edge down; a real
  // fraction still rounds up to the next day.
  return Math.max(1, Math.ceil(route.distance / pace - 1e-9))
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
  const food = knackHeld(state, 'knack.foraging') ? Math.max(0, authored.food - 1) : authored.food
  const water = knackHeld(state, 'knack.wayfinding')
    ? Math.max(0, authored.water - 1)
    : authored.water
  return { food, water }
}

/** The cargo good the world treats as the last-resort food reserve. */
export const GRAIN_ITEM = 'good.grain'

/** Measures of grain still in the hold, whatever their market purpose. */
export function grainInHold(state: GameState): number {
  return state.player.inventory.find((entry) => entry.item === GRAIN_ITEM)?.quantity ?? 0
}

/** Food available before the grain reserve is opened: prepared days plus measures. */
export function foodReserve(state: GameState): number {
  return state.player.food + grainInHold(state)
}

/**
 * Spend one leg's or one rest's supplies.
 *
 * Food is prepared days first. Only when those do not cover the cost does the traveller
 * open carried grain, one measure per missing Food day. Grain is never consumed while
 * prepared Food is sufficient, and it is never a market conversion: this function is
 * the single owner of that rule. If grain remains after the spend, Food reaching zero
 * is a reserve state, not hunger; the health condition is applied only when both are
 * gone (see `supplyChanged`).
 */
export function spendSupplies(ctx: KernelContext, cost: SupplyCost, reason: 'leg' | 'rest'): void {
  const wantFood = Math.max(0, cost.food)
  const wantWater = Math.max(0, cost.water)
  const missing = Math.max(0, wantFood - ctx.state.player.food)
  const opened = Math.min(grainInHold(ctx.state), missing)

  if (opened > 0) {
    // Add the opened days before removing the measures so the food treatment clears
    // hunger in the same step; the final spend decides whether hunger returns.
    applyEffects([{ food: opened }], ctx)
    applyEffects([{ items: { item: GRAIN_ITEM, quantity: -opened } }], ctx)
  }
  if (wantFood > 0) applyEffects([{ food: -wantFood }], ctx)
  if (wantWater > 0) applyEffects([{ water: -wantWater }], ctx)

  if (opened > 0) {
    ctx.events.push({
      type: 'GrainOpened',
      measures: opened,
      food: ctx.state.player.food,
      grain: grainInHold(ctx.state),
      reason,
    })
  }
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
      index === segments.length - 1 ? arrival : departDay + Math.round((passed / total) * days)
    return {
      id: segment.id,
      name: segment.name,
      endsAt,
      supplies: legCost(state, mode, segment),
    }
  })
}

/** The authored road actions. Each is a choice, not a turn of combat. */
export const ROAD_ACTIONS = ['hunt', 'fish', 'gather', 'camp', 'cook'] as const
export type RoadActionId = (typeof ROAD_ACTIONS)[number]

export interface RoadActionOption {
  id: RoadActionId
  label: string
  cost: string
  risk: string
  available: boolean
  reason?: string | undefined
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
  // The sea's own way to get food. A crossing has no ground to hunt on, so the first
  // choice on water is a line over the side (ADR-0089).
  const atSea = route.kind === 'sea'

  // A day of road work, spent before its consequence, like a leg boundary.
  const spendDay = (): void => {
    applyEffects([{ advanceTime: { days: 1 } }], ctx)
  }

  if (action === 'fish') {
    if (!atSea) return 'There is no water here to fish.'
    if (flagNumber(ctx.state, 'road.game') > 0) {
      return 'You already have a catch to cook.'
    }
    spendDay()
    // A line over the side is a good bet: it lands a catch without the Foraging knack
    // that a hunt on land asks for. The catch still has to be cooked.
    applyEffects([{ flag: { name: 'road.game', value: 1 } }], ctx)
    ctx.events.push({
      type: 'SurvivalAction',
      action,
      food: ctx.state.player.food,
      water: ctx.state.player.water,
      health: ctx.state.player.health,
      outcome: 'You trail a line over the side and pull up a fat fish. It must still be cooked.',
    })
    return null
  }

  if (action === 'hunt') {
    if (atSea) return 'A boat gives no ground to hunt on. Fish instead.'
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
      outcome:
        'Wayfinding finds the seep behind the rocks. You fill the skins and carry a little food.',
    })
    return null
  }

  if (action === 'cook') {
    if (flagNumber(ctx.state, 'road.game') < 1) {
      return atSea ? 'You have no catch to cook.' : 'There is no game to cook.'
    }
    spendDay()
    applyEffects([{ food: 3 }, { flag: { name: 'road.game', value: 0 } }], ctx)
    ctx.events.push({
      type: 'SurvivalAction',
      action,
      food: ctx.state.player.food,
      water: ctx.state.player.water,
      health: ctx.state.player.health,
      outcome: atSea
        ? 'The fish is cooked over the galley fire. There is enough for the boat and a little left over.'
        : 'The boar is cooked over the fire. There is enough for the boat and a little left over.',
    })
    return null
  }

  if (flagNumber(ctx.state, 'road.camped') > 0) {
    return 'You have already made camp on this crossing.'
  }
  spendDay()
  applyEffects([{ health: 1 }, { flag: { name: 'road.camped', value: 1 } }], ctx)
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

/**
 * What the Journey screen can offer, with the visible cost and risk. On water the day's
 * first choice is a fishing line rather than a hunt: a boat has no ground to hunt on,
 * and the sea gives a catch without asking for the Foraging knack (ADR-0089).
 */
export function roadActionOptions(state: GameState, atSea = false): RoadActionOption[] {
  const hasGame = flagNumber(state, 'road.game') > 0
  const camped = flagNumber(state, 'road.camped') > 0
  if (atSea) {
    return [
      {
        id: 'fish',
        label: 'Fish from the deck',
        cost: '1 day',
        risk: hasGame ? 'catch already in hand' : 'A line over the side · always a catch',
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
        label: 'Cook the catch',
        cost: '1 day',
        risk: 'Turns the catch into food',
        available: hasGame && state.player.health > 0,
        reason: hasGame ? undefined : 'Fish first.',
      },
    ]
  }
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
