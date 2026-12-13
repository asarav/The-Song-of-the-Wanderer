/**
 * Road danger.
 *
 * How dangerous a crossing is, and what sort of trouble it holds, is derived rather than
 * authored per route: the route's own risk, the region's order and wildness, the ground it
 * crosses, the pressure on the port it leaves from, and the era all move it. Nothing here is
 * stored; a save carries the seed and the day, and the same road reads the same way after a
 * reload.
 *
 * The historical spine (ADR-0098): in the palace century a Hittite or Ugaritic road was a
 * patrolled asset and the danger was local — a toll that was too high, a ford in flood. After
 * the collapse there is no garrison to call, and the same road carries refugees, deserters and
 * men who know no one is coming. Wildlife is a constant, not a plot device: lion and boar in
 * the Levant, bear and wolf on the Anatolian plateau, no large predator on Cyprus at all.
 */

import type { ContentIndex, RouteDef } from '../content'
import type { GameState } from '../state'
import { phaseAt } from '../time'

export type DangerEra = 'palaces' | 'strained' | 'collapse'
export type DangerBand = 'quiet' | 'watched' | 'lawless'

export interface DangerFactor {
  label: string
  delta: number
}

export interface RoadDanger {
  band: DangerBand
  /** How much an authority is actually on this road, 0–1. */
  law: number
  /** How much dangerous country and dangerous animal the crossing holds, 0–1. */
  wild: number
  /** How likely trouble is at all, 0–1. */
  hostility: number
  era: DangerEra
  factors: DangerFactor[]
}

const RISK_BASE: Record<NonNullable<RouteDef['risk']>, { hostility: number; law: number }> = {
  low: { hostility: 0.16, law: 0.1 },
  moderate: { hostility: 0.36, law: 0 },
  high: { hostility: 0.6, law: -0.1 },
}

/** Ground that hides an approach and holds animals: it raises the wild reading. */
const WILD_GROUND = new Set(['pass', 'canyon', 'desert', 'steppe', 'mountain'])

/** What each era does to a road, as deltas on hostility and law. */
const ERA_SHIFT: Record<DangerEra, { hostility: number; law: number; label: string }> = {
  palaces: { hostility: 0, law: 0.12, label: 'A patrolled century' },
  strained: { hostility: 0.12, law: -0.2, label: 'A strained season' },
  collapse: { hostility: 0.34, law: -0.5, label: 'After the collapse' },
}

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value))
}

/** The era a road is travelled in: the palace phases, the strained gap after them, or after. */
export function roadEra(
  state: Pick<GameState, 'calendar' | 'narrative'>,
  index: Pick<ContentIndex, 'phases'>,
  region: string | undefined,
): DangerEra {
  if (state.narrative.collapse) return 'collapse'
  if (region && phaseAt(index, region, state.calendar.day)) return 'palaces'
  return 'strained'
}

/**
 * The danger of one road on one day. The factors are printed in order so a player can read
 * why a road feels the way it does; the numbers are the sum of them, clamped.
 */
export function roadDanger(
  state: Pick<GameState, 'calendar' | 'narrative' | 'world'>,
  route: RouteDef,
  index: Pick<ContentIndex, 'phases' | 'regions' | 'destinations'>,
): RoadDanger {
  const regionId = index.destinations.get(route.from)?.region
  const region = regionId ? index.regions.get(regionId) : undefined
  const base = RISK_BASE[route.risk ?? 'moderate']
  const era = roadEra(state, index, regionId)
  const shift = ERA_SHIFT[era]
  const factors: DangerFactor[] = []

  let hostility = base.hostility
  let law = clamp01((region?.danger?.law ?? 0.5) + base.law)
  let wild = clamp01(region?.danger?.wild ?? 0.4)

  if (route.risk) {
    factors.push({ label: `A ${route.risk} road`, delta: base.hostility })
  }
  if (shift.hostility !== 0 || shift.law !== 0) {
    factors.push({ label: shift.label, delta: shift.hostility })
  }
  hostility += shift.hostility
  law = clamp01(law + shift.law)

  // The sea carries no animal and no hill to hide in; its trouble is weather and raiders.
  if (route.kind === 'sea') {
    factors.push({ label: 'Open water, no cover', delta: -0.1 })
    hostility -= 0.1
    wild = 0
    if (era === 'collapse') {
      factors.push({ label: 'Raiders on the sea roads', delta: 0.12 })
      hostility += 0.12
      law = clamp01(law - 0.15)
    }
  }

  const kinds = new Set<string>([
    route.kind,
    ...(route.segments ?? []).map((segment) => segment.kind),
  ])
  if ([...kinds].some((kind) => WILD_GROUND.has(kind))) {
    factors.push({ label: 'Broken ground', delta: 0.15 })
    wild = clamp01(wild + 0.15)
    hostility += 0.05
  }

  // What the port itself is carrying: a hungry town sends people onto the road, and a war
  // sends men who have already decided that a traveller's load is theirs.
  for (const pressure of state.world.destinationStates[route.from] ?? []) {
    if (pressure === 'war') {
      factors.push({ label: 'War at the port of departure', delta: 0.18 })
      hostility += 0.18
      law = clamp01(law - 0.15)
    } else if (pressure === 'unrest') {
      factors.push({ label: 'Unrest at the port of departure', delta: 0.1 })
      hostility += 0.1
      law = clamp01(law - 0.08)
    } else if (pressure === 'famine') {
      factors.push({ label: 'Hunger at the port of departure', delta: 0.06 })
      hostility += 0.06
    }
  }

  if (state.world.routeStates[route.id] === 'risky') {
    factors.push({ label: 'Word is the road is bad', delta: 0.12 })
    hostility += 0.12
  }

  hostility = clamp01(hostility)
  const band: DangerBand = hostility < 0.3 ? 'quiet' : hostility < 0.55 ? 'watched' : 'lawless'
  return { band, law, wild, hostility, era, factors }
}

/**
 * The kinds that need no institution: men who answer to no one, and the country itself.
 * A lawless road's extra beat is one of these, because nobody is left to stop a traveller
 * with a gate or a warrant.
 */
export function isOutlawKind(kind: string | undefined): boolean {
  return (
    kind === 'violence' ||
    kind === 'wildlife' ||
    kind === 'archetype.ambush' ||
    kind === 'archetype.beast'
  )
}

/**
 * What one archetype is worth on a road of this danger. Violence grows where there is no one
 * to stop it, authority grows where there is, and an animal cares only how wild the country
 * is. Everything else — water, cargo, weather, people, a good deed — keeps its authored
 * weight: a dry well is not a bandit and must not be priced as one.
 */
export function dangerWeight(kind: string | undefined, danger: RoadDanger): number {
  switch (kind) {
    case 'violence':
    case 'archetype.ambush':
      return 0.1 + 2.6 * danger.hostility
    case 'wildlife':
    case 'archetype.beast':
      return 0.2 + 3 * danger.wild
    case 'authority':
    case 'archetype.patrol':
      return 0.2 + 3 * danger.law
    case 'archetype.enforcer':
      return 0.25 + 2 * danger.law
    case 'archetype.toll':
      return 0.2 + 2.5 * danger.law
    default:
      return 1
  }
}
