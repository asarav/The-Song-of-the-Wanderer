/**
 * The conflict engine (ADR-0057).
 *
 * A scene is opened from content, offers its authored moves, and resolves each move
 * through the seeded streams so a replay of the same save is identical. The engine
 * never reads the wall clock, never draws an unseeded die and never kills: a victory
 * wounds or routs the enemy, and the loot is picked up after.
 */

import type { RngCursor } from '../rng'
import {
  REPUTATION_BANDS,
  bodyOf,
  honorAfterDeed,
  presenceOf,
  sceneFloor,
  spendHealth,
  witsOf,
} from '../state'
import type { GameState } from '../state'
import { WILD_KINDS, type WildKind } from '../wild/schema'
import {
  CONFLICT_ODDS,
  CROSSING_MOVES,
  ENEMY_STATUSES,
  FIGHT_MOVES,
  PARLEY_MOVES,
  type ConflictDef,
  type ConflictMove,
  type ConflictState,
  type ConflictVictory,
  type EnemyBehaviour,
  type EnemyStatus,
  type FightMove,
  type FightOdds,
} from './schema'

interface ConflictContext {
  state: GameState
  rng: RngCursor
  /** The wild place the fight is in, if one is open; null on a road. */
  wild?: string | null
}

export interface OpenResult {
  state: ConflictState
  variant: string
}

export const CONFLICT_END_LINES: Record<ConflictVictory, string> = {
  wounded: 'The enemy is hurt and gives way',
  routed: 'The enemy is driven off',
}

/** The words on the fight buttons, authored beside the odds. */
export const FIGHT_MOVE_LABELS: Record<FightMove, string> = {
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
}

/** What a landed move looks like. One line per verb, authored, never generated. */
export const FIGHT_MOVE_LINES: Record<FightMove, string> = {
  feint: 'You offer a false opening and watch it lean the wrong way.',
  strike: 'You strike at the opening it has left.',
  sand: 'You throw a handful of dust into its face.',
  ranged: 'You throw from the road between you.',
  guard: 'You keep your guard and wait for it.',
  trip: 'You hook its ankle and pull.',
  grapple: 'You seize its arm and hold on.',
  disarm: 'You twist its grip until the weapon turns.',
  distract: 'You draw its eye to the wrong hand.',
  shove: 'You drive it back along the road.',
  terrain: 'You use the ground under both of you.',
}

/** The same authored lines when the enemy is a person, not an animal. */
const FIGHT_MOVE_LINES_PERSON: Record<FightMove, string> = {
  feint: 'You offer a false opening and watch your opponent lean the wrong way.',
  strike: 'You strike at the opening your opponent has left.',
  sand: 'You throw a handful of dust into your opponent’s face.',
  ranged: 'You throw from the road between you.',
  guard: 'You keep your guard and wait.',
  trip: 'You hook your opponent’s ankle and pull.',
  grapple: 'You seize your opponent’s arm and hold on.',
  disarm: 'You twist your opponent’s grip until the weapon turns.',
  distract: 'You draw your opponent’s eye to the wrong hand.',
  shove: 'You drive your opponent back along the road.',
  terrain: 'You use the ground under both of you.',
}

const PERSON_FIGHT_LABELS: Partial<Record<FightMove, string>> = {
  trip: 'Trip your opponent',
  grapple: 'Grapple your opponent',
  disarm: 'Disarm your opponent',
  distract: 'Distract your opponent',
  shove: 'Drive them back',
}

function fightMoveLine(move: FightMove, def: ConflictDef): string {
  return def.enemy.kind === 'person' ? FIGHT_MOVE_LINES_PERSON[move] : FIGHT_MOVE_LINES[move]
}

function fightMoveLabel(move: FightMove, def: ConflictDef): string {
  return def.enemy.kind === 'person'
    ? (PERSON_FIGHT_LABELS[move] ?? FIGHT_MOVE_LABELS[move])
    : FIGHT_MOVE_LABELS[move]
}

/** Where a fight is: a wild kind, a crossing or an ordinary road. */
export const FIGHT_SETTINGS = [...WILD_KINDS, 'crossing', 'road'] as const
export type FightSetting = (typeof FIGHT_SETTINGS)[number]

const TERRAIN_LINES: Record<WildKind, string> = {
  forest: 'You hook a low branch and pull it off balance.',
  canyon: 'You turn a loose stone under its foot.',
  mountain: 'You set a shelf of rock moving under it.',
  cave: 'You tip a lamp stand across its path.',
  tomb: 'You pull a shelf of grave goods down on it.',
  ruin: 'You shove a cracked wall stone loose.',
}

const TERRAIN_LINES_PERSON: Record<WildKind, string> = {
  forest: 'You hook a low branch and pull your opponent off balance.',
  canyon: 'You turn a loose stone under your opponent’s foot.',
  mountain: 'You set a shelf of rock moving under your opponent.',
  cave: 'You tip a lamp stand across your opponent’s path.',
  tomb: 'You pull a shelf of grave goods down on your opponent.',
  ruin: 'You shove a cracked wall stone loose.',
}

const TERRAIN_STATUS: Record<WildKind, EnemyStatus> = {
  forest: 'prone',
  canyon: 'prone',
  mountain: 'prone',
  cave: 'off-balance',
  tomb: 'burning',
  ruin: 'burning',
}

function wildKindOf(place: string): WildKind | null {
  return WILD_KINDS.find((kind) => place === kind || place.endsWith(`.${kind}`)) ?? null
}

/** The authored setting decides which ground is available and how it is used. */
export function fightSetting(def: ConflictDef, wild?: string | null): FightSetting {
  if (def.crossing) return 'crossing'
  if (wild) {
    const kind = wildKindOf(wild)
    if (kind) return kind
  }
  return 'road'
}

export interface FightOption {
  move: FightMove
  label: string
  line: string
  chance: number
  available: boolean
  reason: string
}

function oddsOf(move: FightMove): FightOdds {
  return CONFLICT_ODDS.fight[move]
}

/** Recovery rounds for one exertion: the cooldown, less the Body under it. */
export function recoveryOf(entry: FightOdds, body: number): number {
  if (entry.cooldown <= 0) return 0
  return Math.max(1, entry.cooldown + entry.effort - Math.floor(body / 3))
}

/** The last round one exertion was used, read from the scene's own log. */
function lastFightRound(state: ConflictState, move: FightMove): number | null {
  let last: number | null = null
  for (const line of state.log) {
    const parsed = /^fight:([a-z-]+):(\d+)$/.exec(line)
    if (parsed && parsed[1] === move) last = Number(parsed[2])
  }
  return last
}

function statusRounds(status: EnemyStatus): number {
  const entries = Object.values(CONFLICT_ODDS.fight) as readonly FightOdds[]
  for (const entry of entries) {
    if (entry.status === status) return entry.statusRounds ?? 1
  }
  return 1
}

/** The statuses still on the enemy, derived from the scene's log and the round. */
export function enemyStatuses(state: ConflictState): EnemyStatus[] {
  const active: EnemyStatus[] = []
  for (const status of ENEMY_STATUSES) {
    let since: number | null = null
    const marker = `status:${status}:`
    for (const line of state.log) {
      if (line.startsWith(marker)) since = Number(line.slice(marker.length))
    }
    if (since !== null && state.round - since < statusRounds(status)) active.push(status)
  }
  return active
}

/** An authored move's chance now: stats, the enemy's condition and its statuses. */
export function fightChance(ctx: { state: GameState }, move: FightMove): number {
  const state = ctx.state.narrative.conflict
  if (!state) return 0
  const entry = oddsOf(move)
  const statuses = enemyStatuses(state)
  const bonus = statuses.reduce((sum, status) => sum + CONFLICT_ODDS.statusBonus[status], 0)
  return chanceBetween(
    entry.base +
      entry.perBody * bodyOf(ctx.state) +
      entry.perWits * witsOf(ctx.state) +
      entry.perPresence * presenceOf(ctx.state) +
      (entry.perEnemyCondition * (10 - state.condition)) / 5 +
      bonus,
    0,
  )
}

/**
 * Why a fight move is refused before any die is cast. A refusal is not a roll,
 * and no refusal advances the round.
 */
export function fightRefusal(
  state: ConflictState,
  def: ConflictDef,
  move: string,
  body = 5,
  wild?: string | null,
): string | null {
  if (state.ended) return 'the scene is over'
  if (!(FIGHT_MOVES as readonly string[]).includes(move)) return 'there is no such move'
  if (state.phase !== 'fight') return 'the enemy has not been offered violence yet'
  const entry = oddsOf(move as FightMove)
  if (move === 'ranged' && state.distance === 0) return 'too close for a ranged move'
  if ((move === 'trip' || move === 'grapple' || move === 'disarm') && state.distance > 0) {
    return 'too far to reach it'
  }
  // A beast carries nothing to take. The offer is a refusal, so the menu never suggests
  // a weapon move against a lion.
  if (move === 'disarm' && def.enemy.disposition === 'animal') return 'it carries no weapon'
  if (move === 'shove' && state.distance === 0) return 'no room to drive it back'
  const setting = fightSetting(def, wild)
  if (move === 'terrain' && !WILD_KINDS.includes(setting as WildKind)) {
    return 'there is no ground to use here'
  }
  const statuses = enemyStatuses(state)
  if (move === 'trip' && statuses.includes('prone')) return 'it is already down'
  if (move === 'grapple' && statuses.includes('grappled')) return 'you already have hold of it'
  const last = lastFightRound(state, move as FightMove)
  if (last !== null && state.round - last < recoveryOf(entry, body)) return 'you are still winded'
  return null
}

function terrainLine(def: ConflictDef, wild?: string | null): string {
  const setting = fightSetting(def, wild)
  const person = def.enemy.kind === 'person'
  if (WILD_KINDS.includes(setting as WildKind)) {
    const kind = setting as WildKind
    return person ? TERRAIN_LINES_PERSON[kind] : TERRAIN_LINES[kind]
  }
  return person ? FIGHT_MOVE_LINES_PERSON.terrain : FIGHT_MOVE_LINES.terrain
}

function terrainStatus(def: ConflictDef, wild?: string | null): EnemyStatus | null {
  const setting = fightSetting(def, wild)
  return WILD_KINDS.includes(setting as WildKind) ? TERRAIN_STATUS[setting as WildKind] : null
}

/** Every fight move, available or not, with its line, odds and refusal. */
export function fightOptions(
  ctx: { state: GameState },
  def: ConflictDef,
  wild?: string | null,
): FightOption[] {
  const conflict = ctx.state.narrative.conflict
  if (!conflict) return []
  // A beast is offered no weapon move at all: the menu is what the traveller can try,
  // and taking a lion's sword is not one of them.
  const moves =
    def.enemy.disposition === 'animal'
      ? FIGHT_MOVES.filter((move) => move !== 'disarm')
      : FIGHT_MOVES
  return moves.map((move) => {
    const reason = fightRefusal(conflict, def, move, bodyOf(ctx.state), wild)
    return {
      move,
      label: fightMoveLabel(move, def),
      line: move === 'terrain' ? terrainLine(def, wild) : fightMoveLine(move, def),
      chance: reason ? 0 : fightChance(ctx, move),
      available: reason === null,
      reason: reason ?? '',
    }
  })
}

/** Which moves the scene offers now. One list, so the UI and the engine agree. */
export function conflictOffers(
  state: ConflictState,
  def: ConflictDef,
  body = 5,
  wild?: string | null,
): ConflictMove[] {
  if (state.ended) return []
  if (def.crossing) return [...CROSSING_MOVES]
  if (state.phase === 'fight') {
    const moves = FIGHT_MOVES.filter((move) => fightRefusal(state, def, move, body, wild) === null)
    // A failed flee forces the fight: there is no second run from it.
    return (state.fledFailed ? moves : [...moves, 'flee']) as ConflictMove[]
  }
  return PARLEY_MOVES.filter((move) => {
    if (move === 'bribe') return def.bribe !== undefined
    if (move === 'persuade') return def.persuade !== undefined
    if (move === 'intimidate') return def.intimidate !== undefined
    return true
  })
}

/**
 * The order to try a scene's moves when nobody is choosing: leave by words or distance
 * first, then the ground's fight, then whatever else the scene still offers. The scenario
 * runner and the reach test share this one policy so a scene cannot be resolved by one
 * order in a test and another in a replay.
 */
export function conflictMoveOrder(
  state: GameState,
  def: ConflictDef,
  wild?: string | null,
): ConflictMove[] {
  const scene = state.narrative.conflict
  if (!scene) return []
  const offers = conflictOffers(scene, def, bodyOf(state), wild)
  const quiet = ['flee', 'across', 'around', 'persuade', 'intimidate'] as const
  return [
    ...new Set<ConflictMove>([
      ...quiet.filter((move) => offers.includes(move)),
      ...(offers.includes('fight') ? (['fight'] as const) : []),
      ...fightOptions({ state }, def, wild)
        .filter((entry) => entry.available)
        .map((entry) => entry.move),
      ...offers,
    ]),
  ]
}

/** The current standing band at the port, read from the existing reputation record. */
export function standingBand(state: GameState): number {
  const band = state.player.reputation[state.player.location]
  if (!band) return 0
  const index = (REPUTATION_BANDS as readonly string[]).indexOf(band)
  return index < 0 ? 0 : index
}

/** Why a move is refused before any die is cast. A refusal is not a roll. */
export function refusalOf(
  state: ConflictState,
  def: ConflictDef,
  move: ConflictMove,
  standing: number,
  body = 5,
  wild?: string | null,
): string | null {
  if (state.ended) return 'the scene is over'
  if (def.crossing) {
    if (move === 'around' || move === 'across') return null
    return 'a crossing offers only going around or across'
  }
  const fightMove = (FIGHT_MOVES as readonly string[]).includes(move)
  const parleyMove = (PARLEY_MOVES as readonly string[]).includes(move)

  if (state.phase === 'fight') {
    if (move === 'flee') return state.fledFailed ? 'a failed flee leaves only the fight' : null
    if (!fightMove) return 'there is no talking left in this'
    return fightRefusal(state, def, move, body, wild)
  }

  if (!parleyMove) return 'the enemy has not been offered violence yet'
  if (move === 'bribe') {
    const bribe = def.bribe
    if (!bribe) return 'this enemy takes no bribe'
    if (standing < bribe.standing) return 'you are not known enough here to bribe'
  }
  if (move === 'persuade' && def.persuade === undefined) return 'this enemy will not talk'
  if (move === 'intimidate' && def.intimidate === undefined) return 'this enemy will not be cowed'
  return null
}

/** What a bribe costs before it is paid: silver here, never a hidden price. */
export function bribeCost(def: ConflictDef): { silver: number; standing: number } | null {
  if (!def.bribe) return null
  return { silver: def.bribe.silver, standing: def.bribe.standing }
}

/**
 * The chance a parley answer works now. A bribe is high but never certain; Presence
 * and the enemy's wits move it. Persuade uses Presence, Intimidate uses Body.
 */
export function parleyChance(
  ctx: { state: GameState },
  def: ConflictDef,
  move: 'bribe' | 'persuade' | 'intimidate',
): number | null {
  if (move === 'bribe') {
    if (!def.bribe) return null
    return chanceBetween(
      CONFLICT_ODDS.parley.bribeBase,
      CONFLICT_ODDS.parley.bribePerPresence * presenceOf(ctx.state) +
        CONFLICT_ODDS.parley.bribePerEnemyWits * def.enemy.wits,
    )
  }
  if (move === 'persuade') {
    if (!def.persuade) return null
    return chanceBetween(
      CONFLICT_ODDS.parley.persuadeBase,
      CONFLICT_ODDS.parley.persuadePerPresence * presenceOf(ctx.state) +
        CONFLICT_ODDS.parley.persuadePerWits * def.enemy.wits,
    )
  }
  if (!def.intimidate) return null
  return chanceBetween(
    CONFLICT_ODDS.parley.intimidateBase,
    CONFLICT_ODDS.parley.intimidatePerBody * bodyOf(ctx.state) +
      CONFLICT_ODDS.parley.intimidatePerEnemyWits * def.enemy.wits,
  )
}

/** The honor deed that drawing on this enemy records, if any. */
export function conflictHonorDeed(def: ConflictDef): 'assaulted' | 'defended' | null {
  const disposition =
    def.enemy.disposition ?? (def.enemy.kind === 'predator' ? 'animal' : 'neutral')
  // Travelers are under the road's peace: drawing on them is an assault like any other.
  if (disposition === 'lawful' || disposition === 'travelers') return 'assaulted'
  if (disposition === 'outlaw') return 'defended'
  return null
}

function chanceBetween(base: number, bonus: number): number {
  return Math.min(0.95, Math.max(0.05, base + bonus))
}

/** The authored variant whose clamped conditions hold, chosen by seeded weight. */
export function pickVariant(
  ctx: ConflictContext,
  def: ConflictDef,
  holds: (condition: unknown) => boolean,
  preferred?: string,
): string {
  if (preferred && def.variants.some((variant) => variant.id === preferred)) {
    return preferred
  }
  const eligible = def.variants.filter((variant) => !variant.when || holds(variant.when))
  const pool = eligible.length > 0 ? eligible : def.variants
  const picked = ctx.rng.weightedPick(
    'encounters',
    pool.map((variant) => ({ weight: variant.weight, value: variant.id })),
  )
  const first = picked ?? pool[0]?.id ?? def.variants[0]?.id
  if (!first) throw new Error('a conflict needs an authored variant')
  return first
}

export function openConflict(
  ctx: ConflictContext,
  def: ConflictDef,
  holds: (condition: unknown) => boolean,
  preferred?: string,
): OpenResult {
  const variant = pickVariant(ctx, def, holds, preferred)
  return {
    variant,
    state: {
      encounter: def.id,
      variant,
      phase: 'parley',
      round: 0,
      distance: 2,
      morale: def.enemy.morale,
      condition: def.enemy.condition,
      fledFailed: false,
      ended: null,
      log: [],
    },
  }
}

/** A brief line for the scene panel. It names no numbers the player must add up. */
export function conflictLine(state: ConflictState, def: ConflictDef): string {
  if (state.ended) {
    return state.ended.peace ? 'The road opens again' : CONFLICT_END_LINES[state.ended.kind]
  }
  if (state.phase === 'fight') {
    return state.distance > 0
      ? 'There is still road between you'
      : 'There is no room left between you'
  }
  return def.enemy.kind === 'predator' ? 'It has not decided' : 'They have not drawn yet'
}

/**
 * Resolve one move. Returns false when the move was refused, so no die was cast and
 * the same state replays to the same answer.
 */
function resolveConflictMoveCore(
  ctx: ConflictContext,
  def: ConflictDef,
  move: ConflictMove,
): boolean {
  const conflict = ctx.state.narrative.conflict
  if (!conflict || conflict.ended) return false
  // The offered list and the resolver must refuse the same things: the body the move
  // spends its wind on, and the wild ground a terrain move needs, come from the same
  // context here as in `conflictOffers`.
  if (refusalOf(conflict, def, move, standingBand(ctx.state), bodyOf(ctx.state), ctx.wild)) {
    return false
  }
  if (move === 'bribe' && def.bribe && ctx.state.player.money < def.bribe.silver) return false

  conflict.round += 1
  conflict.log.push(move)

  if (def.crossing) {
    if (move === 'around') {
      ctx.state.calendar.day += def.crossing.aroundDays
      conflict.ended = { kind: 'routed', peace: true, loot: false }
      conflict.log.push('result:around:done')
      return true
    }
    // A ford that refused once is a ford the traveller has learned: every failed try raises
    // the odds it gives way next time, so the press can never be a health sink with no end
    // (C36). `conflict.log` records the tries, so the same save replays the same odds.
    const tries = conflict.log.filter((move) => move === 'across').length - 1
    const chance = chanceBetween(
      CONFLICT_ODDS.crossing.acrossBase,
      CONFLICT_ODDS.crossing.acrossPerWits * witsOf(ctx.state) -
        CONFLICT_ODDS.crossing.acrossDanger * def.enemy.body +
        Math.max(0, tries) * CONFLICT_ODDS.crossing.acrossRetry,
    )
    if (ctx.state.player.money < def.crossing.acrossCost) return false
    ctx.state.player.money -= def.crossing.acrossCost
    if (ctx.rng.chance('encounters', chance)) {
      conflict.ended = { kind: 'routed', peace: true, loot: false }
      conflict.log.push('result:across:hit')
      return true
    }
    // A river does not pursue. A failed ford costs one health and the scene stays a crossing,
    // so the next try has the better odds and "Go around" is always open. Before this, a
    // failed ford opened a fight and the water answered as an enemy, which could spend the
    // whole health track on one leg (C36).
    spendHealth(ctx.state, -CONFLICT_ODDS.crossing.acrossFailHealth, sceneFloor(ctx.state))
    conflict.log.push('result:across:miss')
    return true
  }

  if (move === 'bribe' && def.bribe) {
    const chance = parleyChance(ctx, def, 'bribe') ?? 0
    if (ctx.rng.chance('encounters', chance)) {
      ctx.state.player.money -= def.bribe.silver
      ctx.state.player.honor = honorAfterDeed(ctx.state.player.honor, 'bargained')
      conflict.ended = { kind: 'routed', peace: true, loot: false }
      conflict.log.push('result:bribe:hit')
      return true
    }
    // A refused purse is not taken. The offer itself ends the talking.
    conflict.log.push('result:bribe:miss')
    beginViolence(ctx)
    enemyAnswers(ctx, def, conflict)
    return true
  }

  if (move === 'persuade' || move === 'intimidate') {
    const chance = parleyChance(ctx, def, move) ?? 0
    if (ctx.rng.chance('encounters', chance)) {
      conflict.ended = { kind: 'routed', peace: true, loot: false }
      ctx.state.player.honor = honorAfterDeed(ctx.state.player.honor, 'bargained')
      conflict.log.push(`result:${move}:hit`)
      return true
    }
    conflict.log.push(`result:${move}:miss`)
    beginViolence(ctx)
    enemyAnswers(ctx, def, conflict)
    return true
  }

  if (move === 'flee') {
    const scale =
      CONFLICT_ODDS.flee.perWits * witsOf(ctx.state) -
      CONFLICT_ODDS.flee.perEnemyBody * def.enemy.body
    if (ctx.rng.chance('encounters', chanceBetween(CONFLICT_ODDS.flee.base, scale))) {
      conflict.ended = { kind: 'routed', peace: true, loot: false }
      ctx.state.player.honor = honorAfterDeed(ctx.state.player.honor, 'refused')
      conflict.log.push('result:flee:escaped')
      return true
    }
    // A failed flee forces the fight: the parley is over, and there is no second run.
    conflict.fledFailed = true
    conflict.log.push('result:flee:failed')
    beginViolence(ctx)
    enemyAnswers(ctx, def, conflict)
    return true
  }

  if (move === 'fight') {
    const deed = conflictHonorDeed(def)
    if (deed) ctx.state.player.honor = honorAfterDeed(ctx.state.player.honor, deed)
    conflict.log.push('result:fight:start')
    beginViolence(ctx)
    enemyAnswers(ctx, def, conflict)
    return true
  }

  // A fight move. Its refusal was checked before the round advanced.
  const entry = oddsOf(move as FightMove)
  const landed = ctx.rng.chance('encounters', fightChance(ctx, move as FightMove))
  conflict.log.push(`result:${move}:${landed ? 'hit' : 'miss'}`)
  if (landed) {
    conflict.morale = Math.max(0, conflict.morale - entry.morale)
    conflict.condition = Math.max(0, conflict.condition - entry.condition)
    if (entry.distance) {
      conflict.distance = Math.max(0, Math.min(3, conflict.distance + entry.distance))
    }
    const status = move === 'terrain' ? terrainStatus(def, ctx.wild) : entry.status
    if (status) conflict.log.push(`status:${status}:${conflict.round}`)
  } else if (entry.failHealth > 0) {
    spendHealth(ctx.state, -entry.failHealth, sceneFloor(ctx.state))
  }
  if (entry.cooldown > 0) conflict.log.push(`fight:${move}:${conflict.round}`)
  if (conflict.morale === 0 || conflict.condition === 0) {
    conflict.ended = {
      kind: conflict.morale === 0 ? 'routed' : 'wounded',
      peace: false,
      loot: true,
    }
    return true
  }
  enemyAnswers(ctx, def, conflict)
  return true
}

/**
 * Resolve one move. Returns false when the move was refused, so no die was cast and
 * the same state replays to the same answer. On success, one `exchange:` marker is
 * added to the log: every result the screen needs for the last-exchange panel is
 * recorded there, so the view never recalculates a die or hides a cost.
 */
export function resolveConflictMove(
  ctx: ConflictContext,
  def: ConflictDef,
  move: ConflictMove,
): boolean {
  const conflict = ctx.state.narrative.conflict
  if (!conflict || conflict.ended) return false
  const before = {
    health: ctx.state.player.health,
    morale: conflict.morale,
    condition: conflict.condition,
    distance: conflict.distance,
    logLength: conflict.log.length,
  }
  const resolved = resolveConflictMoveCore(ctx, def, move)
  if (!resolved) return false
  const added = conflict.log.slice(before.logLength)
  const resultLine = [...added].reverse().find((line) => line.startsWith('result:'))
  const result = resultLine?.split(':')[2] ?? 'done'
  const enemyLine = [...added].reverse().find((line) => line.startsWith('enemy:'))
  const enemy = enemyLine ? enemyLine.slice(6) : 'none'
  const statuses = added
    .filter((line) => line.startsWith('status:'))
    .map((line) => line.split(':')[1] ?? '')
    .filter(Boolean)
  conflict.log.push(
    [
      'exchange',
      move,
      result,
      enemy,
      conflict.morale - before.morale,
      conflict.condition - before.condition,
      ctx.state.player.health - before.health,
      conflict.distance - before.distance,
      statuses.join('+') || 'none',
    ].join(':'),
  )
  return true
}

function beginViolence(ctx: ConflictContext): void {
  const conflict = ctx.state.narrative.conflict
  if (!conflict) return
  conflict.phase = 'fight'
  conflict.distance = Math.min(conflict.distance, 1)
}

/**
 * The enemy's answer. Every behaviour is handled: a predator never begs, and a person
 * begs or runs only when its morale is low.
 */
export function enemyAnswers(ctx: ConflictContext, def: ConflictDef, state: ConflictState): void {
  const predator = def.enemy.kind === 'predator'
  const lowMorale = state.morale <= 3
  const table: Record<EnemyBehaviour, number> = predator
    ? {
        closes: CONFLICT_ODDS.enemy.predatorCloses,
        attacks: CONFLICT_ODDS.enemy.predatorAttacks,
        begs: 0,
        runs: CONFLICT_ODDS.enemy.predatorRuns,
      }
    : {
        closes: CONFLICT_ODDS.enemy.closes,
        attacks: CONFLICT_ODDS.enemy.attacks,
        begs: CONFLICT_ODDS.enemy.begs,
        runs: CONFLICT_ODDS.enemy.runs,
      }
  const entries = Object.entries(table).filter(([behaviour, weight]) => {
    if (weight <= 0) return false
    return lowMorale ? true : behaviour !== 'begs' && behaviour !== 'runs'
  })
  const behaviour = ctx.rng.weightedPick(
    'encounters',
    entries.map(([id, weight]) => ({ weight, value: id })),
  ) as EnemyBehaviour
  state.log.push(`enemy:${behaviour}`)

  if (behaviour === 'closes') {
    state.distance = Math.max(0, state.distance - CONFLICT_ODDS.enemy.closeStep)
    return
  }
  if (behaviour === 'attacks') {
    // A fight leaves the traveller at 1 health on Gentle and Wanderer: beaten, not dead, and
    // never walking on at nothing (C35). Perilous keeps its zero (ADR-0016).
    spendHealth(ctx.state, -CONFLICT_ODDS.enemy.attackDamage, sceneFloor(ctx.state))
    return
  }
  if (behaviour === 'begs') {
    state.morale = Math.max(0, state.morale - 1)
    return
  }
  // Runs: the enemy leaves the road. A run is a rout without a blow.
  state.ended = { kind: 'routed', peace: true, loot: false }
}

/** Loot after a victory that wounded or routed the enemy. Never before. */
export function lootConflict(ctx: ConflictContext, def: ConflictDef): void {
  const conflict = ctx.state.narrative.conflict
  if (!conflict?.ended?.loot) return
  for (const entry of def.loot) {
    const held = ctx.state.player.inventory.find((line) => line.item === entry.item)
    if (held) held.quantity += entry.quantity
    else ctx.state.player.inventory.push({ item: entry.item, quantity: entry.quantity })
  }
  ctx.state.player.honor = honorAfterDeed(ctx.state.player.honor, 'preserved')
}
