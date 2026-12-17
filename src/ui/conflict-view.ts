/**
 * How a conflict reads on the scene screen.
 *
 * The engine owns the rules; this module turns its real values (phase, morale,
 * condition, distance, statuses) into the words and pictures the player sees. Pure,
 * so the labels can be tested without a browser and cannot drift from the state.
 */

import { enemyStatuses, fightSetting, type FightSetting } from '@engine/conflict'
import type {
  ConflictDef,
  ConflictMove,
  ConflictState,
  ConflictVariant,
  EnemyDisposition,
} from '@engine/conflict/schema'
import { ART, artFor, type ArtAsset } from './art'

export const CONFLICT_LABELS: Record<string, string> = {
  bribe: 'Offer silver',
  persuade: 'Persuade',
  intimidate: 'Intimidate',
  flee: 'Flee',
  fight: 'Fight',
  feint: 'Feint',
  strike: 'Strike',
  sand: 'Throw sand',
  ranged: 'Throw from a distance',
  guard: 'Guard',
  trip: 'Trip it',
  grapple: 'Grapple',
  disarm: 'Disarm it',
  distract: 'Distract it',
  shove: 'Drive it back',
  terrain: 'Use the ground',
  around: 'Go around (days)',
  across: 'Cross the ford',
}

const PERSON_CONFLICT_LABELS: Partial<Record<ConflictMove, string>> = {
  trip: 'Trip your opponent',
  grapple: 'Grapple your opponent',
  disarm: 'Disarm your opponent',
  distract: 'Distract your opponent',
  shove: 'Drive them back',
}

/** The visible action label, with a person named as a person and an animal as "it". */
export function conflictLabel(move: ConflictMove, def: ConflictDef): string {
  if (def.enemy.kind === 'person' && PERSON_CONFLICT_LABELS[move]) {
    return PERSON_CONFLICT_LABELS[move] as string
  }
  return CONFLICT_LABELS[move] ?? move
}

export type EnemyStance = 'Wary' | 'Holding' | 'Shaken' | 'Breaking' | 'Fighting' | 'Wounded'

/** Who the enemy is in the eyes of the road. */
export function dispositionOf(def: ConflictDef): EnemyDisposition {
  return def.enemy.disposition ?? (def.enemy.kind === 'predator' ? 'animal' : 'neutral')
}

/** The fight action's title. One animal is drawn on as "it"; people as "them". */
export function drawTitle(def: ConflictDef): string {
  return dispositionOf(def) === 'animal' ? 'Draw on it' : 'Draw on them'
}

export const DISPOSITION_LABELS: Record<EnemyDisposition, string> = {
  lawful: 'Lawful',
  outlaw: 'Outlaws',
  travelers: 'Travelers',
  animal: 'Animal',
  neutral: 'No side',
}

/** What drawing on this enemy does to honor, in one short line. */
export function conflictHonorNote(def: ConflictDef): string {
  switch (dispositionOf(def)) {
    case 'lawful':
    case 'travelers':
      return 'Drawing on them costs honor.'
    case 'outlaw':
      return 'Drawing on outlaws can raise honor.'
    case 'animal':
      return 'There is no honor in this.'
    default:
      return 'This keeps no account.'
  }
}

/** The one word the screen leads with. Morale before blows, condition once blood is up. */
export function stanceOf(state: ConflictState): EnemyStance {
  if (state.ended) {
    if (state.ended.kind === 'wounded') return 'Wounded'
    return state.ended.peace ? 'Wary' : 'Breaking'
  }
  if (state.phase === 'fight') {
    if (state.condition <= 2) return 'Wounded'
    if (state.morale <= 1) return 'Breaking'
    return 'Fighting'
  }
  if (state.morale >= 4) return 'Wary'
  if (state.morale === 3) return 'Holding'
  return 'Shaken'
}

export function distanceLabel(distance: number): string {
  if (distance <= 0) return 'At arm’s length'
  if (distance === 1) return 'A few steps apart'
  if (distance === 2) return 'Across the ground'
  return 'Far apart'
}

export function conditionLabel(condition: number): string {
  if (condition >= 4) return 'unhurt'
  if (condition >= 2) return 'hurt'
  return 'spent'
}

/** Distance, condition and any live status, without the raw engine numbers. */
export function conflictFacts(state: ConflictState): string {
  const parts = [distanceLabel(state.distance), conditionLabel(state.condition)]
  for (const status of enemyStatuses(state)) parts.push(status.replace('-', ' '))
  return parts.join(' · ')
}

/** One short line under the stance; null when the scene has already ended. */
export function conflictCue(state: ConflictState, def: ConflictDef): string | null {
  if (state.ended) return null
  // A river is not a person, however the crossing is typed for the engine: it needs its
  // own words, and a ford that refused must say so or the bill is the only feedback (C42).
  if (def.crossing) {
    return state.log.includes('across')
      ? 'The water is no lower. The next try is easier.'
      : 'The water is not asking anything.'
  }
  const person = def.enemy.kind === 'person'
  if (state.phase === 'fight') {
    return person ? 'They will not hear you now.' : 'It will not break off.'
  }
  return person ? 'They can still be reasoned with.' : 'It has not decided.'
}

/** The road is the last fallback; an authored variant plate wins over every other. */
const GROUND_ART: Record<FightSetting, string> = {
  road: 'art.emar.road',
  crossing: 'art.emar.road',
  forest: 'art.land.reeds',
  canyon: 'art.land.levant',
  mountain: 'art.world.mycenae',
  cave: 'art.ugarit.archive',
  tomb: 'art.ugarit.temple',
  ruin: 'art.ugarit.workshops',
}

function groundArt(def: ConflictDef, wild?: string | null): ArtAsset {
  return artFor(GROUND_ART[fightSetting(def, wild)]) ?? (ART['art.land.levant'] as ArtAsset)
}

/**
 * The plate follows the scene: the variant while words still work, the fight plate
 * once violence begins, and the aftermath only after a fight. A peaceful end keeps
 * the meeting's own picture; the road did not become a battlefield.
 */
export function conflictPlate(
  state: ConflictState,
  def: ConflictDef,
  variant: ConflictVariant | undefined,
  wild?: string | null,
): ArtAsset {
  const parley = artFor(variant?.art) ?? groundArt(def, wild)
  const fight = artFor(variant?.fightArt) ?? artFor(def.fightArt) ?? parley
  if (state.ended) {
    if (state.ended.peace) return parley
    return artFor(variant?.aftermathArt) ?? artFor(def.aftermathArt) ?? fight
  }
  return state.phase === 'fight' ? fight : parley
}

/** A person has a face; a predator or an un-authored enemy keeps the plate alone. */
export function conflictPortrait(def: ConflictDef): ArtAsset | null {
  if (def.enemy.kind !== 'person') return null
  return artFor(def.enemy.portrait)
}

export interface ConflictGroup {
  id: string
  title: string
  /** A short line that says what this kind of answer costs or closes. */
  note?: string
  moves: ConflictMove[]
}

const PARLEY_ORDER = ['bribe', 'persuade', 'intimidate'] as const

/**
 * Group by what the answer is for, not by the engine's list. Before blows: talk and
 * pay, leave the road, draw on them. In a fight: what reaches at arm's length, at any
 * distance, at a distance, then the way out.
 */
export function conflictGroups(state: ConflictState, def: ConflictDef): ConflictGroup[] {
  if (state.ended) return []
  if (def.crossing) {
    return [{ id: 'crossing', title: 'The crossing', moves: ['around', 'across'] }]
  }
  if (state.phase === 'fight') {
    return [
      {
        id: 'close',
        title: 'At arm’s length',
        moves: ['trip', 'grapple', 'disarm', 'terrain'],
      },
      {
        id: 'any',
        title: 'At any distance',
        moves: ['feint', 'strike', 'sand', 'guard', 'distract'],
      },
      {
        id: 'far',
        title: 'At a distance',
        moves: ['ranged', 'shove'],
      },
      ...(state.fledFailed
        ? []
        : [
            {
              id: 'leave',
              title: 'Leave the fight',
              moves: ['flee'] as ConflictMove[],
            },
          ]),
    ]
  }
  const social = PARLEY_ORDER.filter((move) => {
    if (move === 'bribe') return def.bribe !== undefined
    if (move === 'persuade') return def.persuade !== undefined
    return def.intimidate !== undefined
  })
  return [
    ...(social.length > 0
      ? [
          {
            id: 'social',
            title: 'Talk and pay',
            moves: social as ConflictMove[],
          },
        ]
      : []),
    { id: 'leave', title: 'Leave the road', moves: ['flee'] },
    {
      id: 'hostile',
      title: drawTitle(def),
      note: conflictHonorNote(def),
      moves: ['fight'],
    },
  ]
}

/** The authored line under a pre-violence answer, or the fight move's own line. */
export function parleyLine(move: ConflictMove, def: ConflictDef): string {
  if (move === 'bribe') return def.bribe?.line ?? ''
  if (move === 'persuade') return def.persuade?.line ?? ''
  if (move === 'intimidate') return def.intimidate?.line ?? ''
  if (move === 'flee') return 'Break away before it comes to blows.'
  // An animal is not a person: "them" and "talk and pay" both name somebody who is not
  // there, so the animal's own line speaks of the one thing in front of the traveller.
  if (move === 'fight')
    return dispositionOf(def) === 'animal'
      ? 'Draw on it. It will not be talked down.'
      : 'Draw on them. Talk and pay end here.'
  if (move === 'around') return `Take the long way around; ${def.crossing?.aroundDays ?? 1} days.`
  if (move === 'across') return `Ford it for ${def.crossing?.acrossCost ?? 1} silver.`
  return ''
}

/** A cost shown beside a pre-violence answer, in the same slot as a fight chance. */
export function parleyCost(move: ConflictMove, def: ConflictDef): string {
  if (move === 'bribe') return `${def.bribe?.silver ?? 0} silver`
  if (move === 'around') return `${def.crossing?.aroundDays ?? 0} days`
  if (move === 'across') return `${def.crossing?.acrossCost ?? 0} silver`
  return ''
}

export interface ConflictExchange {
  move: string
  result: string
  enemy: string | null
  moraleDelta: number
  conditionDelta: number
  healthDelta: number
  distanceDelta: number
  statuses: string[]
}

/** The latest move's recorded outcome, read straight from the conflict log. */
export function lastExchange(state: ConflictState): ConflictExchange | null {
  for (let index = state.log.length - 1; index >= 0; index -= 1) {
    const line = state.log[index]
    if (!line?.startsWith('exchange:')) continue
    const parts = line.split(':')
    if (parts.length < 9) continue
    return {
      move: parts[1] ?? '',
      result: parts[2] ?? '',
      enemy: parts[3] && parts[3] !== 'none' ? parts[3] : null,
      moraleDelta: Number(parts[4] ?? 0),
      conditionDelta: Number(parts[5] ?? 0),
      healthDelta: Number(parts[6] ?? 0),
      distanceDelta: Number(parts[7] ?? 0),
      statuses: parts[8] && parts[8] !== 'none' ? parts[8].split('+') : [],
    }
  }
  return null
}

/** Plain sentences for the last-exchange panel: what landed, what changed, what answered. */
export function lastExchangeLines(exchange: ConflictExchange, def: ConflictDef): string[] {
  const person = def.enemy.kind === 'person'
  const enemy = person ? 'your opponent' : 'the animal'
  const they = person ? 'They' : 'It'
  const label = conflictLabel(exchange.move as ConflictMove, def)
  const lines: string[] = []
  if (exchange.move === 'fight') {
    lines.push(person ? 'You drew on them.' : 'You drew on it.')
  } else if (exchange.move === 'flee') {
    lines.push(
      exchange.result === 'escaped' ? 'You broke away.' : 'You tried to break away and failed.',
    )
  } else if (exchange.move === 'around') {
    lines.push(`You took the long way around (${label}).`)
  } else if (exchange.move === 'across') {
    lines.push(exchange.result === 'hit' ? 'You crossed the water.' : 'The water held.')
  } else {
    const parley =
      exchange.move === 'bribe' || exchange.move === 'persuade' || exchange.move === 'intimidate'
    if (exchange.result === 'hit') {
      lines.push(parley ? `${label} worked.` : `${label} landed.`)
    } else if (exchange.result === 'miss') {
      lines.push(parley ? `${label} did not work.` : `${label} missed.`)
    } else {
      lines.push(`${label}: ${exchange.result}.`)
    }
  }
  for (const status of exchange.statuses) {
    const clean = status.replace('-', ' ')
    if (clean === 'prone') lines.push(`${they} ${person ? 'are' : 'is'} down.`)
    else if (clean === 'grappled') lines.push(`You have hold of ${enemy}.`)
    else if (clean === 'disarmed') lines.push(`${they} lost the weapon.`)
    else if (clean === 'off balance') lines.push(`${they} ${person ? 'are' : 'is'} off balance.`)
    else if (clean === 'burning') lines.push(`The fire is under ${enemy}.`)
    else lines.push(`${they} ${person ? 'are' : 'is'} ${clean}.`)
  }
  if (exchange.conditionDelta < 0) {
    lines.push(`${they} lost ${Math.abs(exchange.conditionDelta)} condition.`)
  }
  if (exchange.moraleDelta < 0) {
    lines.push(`${they} lost ${Math.abs(exchange.moraleDelta)} morale.`)
  }
  if (exchange.enemy === 'attacks') {
    lines.push(`${they} counterattacked.`)
  } else if (exchange.enemy === 'closes') {
    lines.push(`${they} closed the distance.`)
  } else if (exchange.enemy === 'begs') {
    lines.push(`${they} begged for quarter.`)
  } else if (exchange.enemy === 'runs') {
    lines.push(`${they} broke and ran.`)
  }
  if (exchange.healthDelta < 0) {
    lines.push(`You lost ${Math.abs(exchange.healthDelta)} health.`)
  }
  return lines
}
