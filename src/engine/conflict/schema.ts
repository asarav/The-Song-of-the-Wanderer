/**
 * Conflict is an authored choose-your-own-adventure scene (ADR-0057).
 *
 * The encounter is content: who the enemy is, the words offered before violence, the
 * words offered in a fight, and the loot after a victory. This module is the pure engine
 * that turns a player's move into a seeded outcome, so the same save replays the same
 * scene identically. It never draws a face, never rolls an unseeded die and never
 * requires the enemy's death.
 */

import { z } from 'zod'

/** What the player may do before violence. All four exist unless content omits one. */
export const PARLEY_MOVES = ['bribe', 'persuade', 'intimidate', 'flee', 'fight'] as const
export type ParleyMove = (typeof PARLEY_MOVES)[number]

/** What the player may do once a fight has begun. Ranged needs distance. */
export const FIGHT_MOVES = [
  'feint',
  'strike',
  'sand',
  'ranged',
  'guard',
  'trip',
  'grapple',
  'disarm',
  'distract',
  'shove',
  'terrain',
] as const
export type FightMove = (typeof FIGHT_MOVES)[number]

export const CROSSING_MOVES = ['around', 'across'] as const
export type CrossingMove = (typeof CROSSING_MOVES)[number]

export type ConflictMove = ParleyMove | FightMove | CrossingMove

export const CONFLICT_MOVES: readonly ConflictMove[] = [...PARLEY_MOVES, ...FIGHT_MOVES]

export {
  CONFLICT_PHASES,
  CONFLICT_VICTORIES,
  ConflictStateSchema,
  type ConflictPhase,
  type ConflictState,
  type ConflictVictory,
} from '../state'

/**
 * The odds, pinned. `docs/design/conflict.md` carries the same table in a fenced
 * `conflict-odds` block; `pnpm combat:audit` compares the two and fails a drift.
 *
 * Every chance is a number in [0, 1]; `cursor.chance` turns it into a seeded draw.
 */

const condition = z
  .object({
    all: z.array(z.unknown()).optional(),
    any: z.array(z.unknown()).optional(),
    not: z.unknown().optional(),
  })
  .passthrough()

/** One authored variant of an encounter; the seed and the conditions pick one. */
export const ConflictVariantSchema = z
  .object({
    id: z.string().min(1),
    weight: z.int().min(1),
    when: condition.optional(),
    title: z.string().min(1),
    text: z.string().min(1),
    /** The plate for this meeting, before any blow. */
    art: z.string().min(1).optional(),
    /** A variant's own fight plate; falls back to the encounter's fight plate. */
    fightArt: z.string().min(1).optional(),
    /** A variant's own aftermath plate; falls back to the encounter's aftermath plate. */
    aftermathArt: z.string().min(1).optional(),
  })
  .strict()

export const ENEMY_DISPOSITIONS = ['lawful', 'outlaw', 'travelers', 'animal', 'neutral'] as const
export type EnemyDisposition = (typeof ENEMY_DISPOSITIONS)[number]

export type ConflictVariant = z.infer<typeof ConflictVariantSchema>

export const ConflictEnemySchema = z
  .object({
    id: z.string().min(1),
    name: z.string().min(1),
    /** A predator never parleys, begs or takes a bribe. */
    kind: z.enum(['person', 'predator']),
    /** Who the enemy is in the eyes of the road: a watch, outlaws, an animal, or no side. */
    disposition: z.enum(ENEMY_DISPOSITIONS).optional(),
    body: z.int().min(1).max(10),
    wits: z.int().min(1).max(10),
    presence: z.int().min(1).max(10),
    morale: z.int().min(1).max(10),
    condition: z.int().min(1).max(10),
    /** A person's face; a predator has none. */
    portrait: z.string().min(1).optional(),
  })
  .strict()

export const ConflictLootSchema = z
  .object({ item: z.string().min(1), quantity: z.int().min(1) })
  .strict()

export const ConflictDefSchema = z
  .object({
    id: z.string().min(1),
    title: z.string().min(1),
    enemy: ConflictEnemySchema,
    /** The authored ways out before violence. A predator offers none. */
    bribe: z
      .object({
        silver: z.int().min(1),
        /** The standing band the port must already hold, 0..4. */
        standing: z.int().min(0).max(4),
        line: z.string().min(1),
      })
      .strict()
      .optional(),
    persuade: z
      .object({ line: z.string().min(1) })
      .strict()
      .optional(),
    intimidate: z
      .object({ line: z.string().min(1) })
      .strict()
      .optional(),
    feint: z
      .object({ line: z.string().min(1) })
      .strict()
      .optional(),
    strike: z
      .object({ line: z.string().min(1) })
      .strict()
      .optional(),
    sand: z
      .object({ line: z.string().min(1) })
      .strict()
      .optional(),
    ranged: z
      .object({ line: z.string().min(1) })
      .strict()
      .optional(),
    guard: z
      .object({ line: z.string().min(1) })
      .strict()
      .optional(),
    /** A bridge, canyon or river: around costs days, across is a check and a cost. */
    crossing: z
      .object({ aroundDays: z.int().min(1), acrossCost: z.int().min(1) })
      .strict()
      .optional(),
    /** The plate once violence begins; falls back to the variant's plate. */
    fightArt: z.string().min(1).optional(),
    /** The plate after a fight; falls back to the fight plate, then the variant. */
    aftermathArt: z.string().min(1).optional(),
    variants: z.array(ConflictVariantSchema).min(1),
    loot: z.array(ConflictLootSchema),
  })
  .strict()

export type ConflictDef = z.infer<typeof ConflictDefSchema>

export const ENEMY_BEHAVIOURS = ['closes', 'attacks', 'begs', 'runs'] as const
export type EnemyBehaviour = (typeof ENEMY_BEHAVIOURS)[number]

export const VICTORY_KINDS = ['wounded', 'routed'] as const
export type VictoryKind = (typeof VICTORY_KINDS)[number]

export const CONFLICT_END_LABELS: Record<VictoryKind, string> = {
  wounded: 'The enemy is hurt and gives way',
  routed: 'The enemy is driven off',
}

export const ENEMY_STATUSES = ['prone', 'grappled', 'off-balance', 'entangled', 'burning'] as const
export type EnemyStatus = (typeof ENEMY_STATUSES)[number]

/** A fight move's authored odds, cost, effect and recovery. */
export interface FightOdds {
  /** The chance at equal stats, before any stat or status moves it. */
  base: number
  perBody: number
  perWits: number
  perPresence: number
  /** The enemy's condition below ten opens the move; ten is a closed door. */
  perEnemyCondition: number
  /** What a landed move takes from the enemy. */
  morale: number
  condition: number
  /** Recovery rounds before the same exertion can be tried again. */
  cooldown: number
  /** How much of the recovery the traveller's Body takes off the top. */
  effort: number
  /** What a failed exertion costs the traveller. */
  failHealth: number
  /** A status a landed move leaves on the enemy, and how long it lasts. */
  status?: EnemyStatus
  statusRounds?: number
  /** How far a landed move opens or closes the road. */
  distance?: number
}

export const CONFLICT_ODDS = {
  parley: {
    /** A Persuade roll: Presence against the enemy's own Presence. */
    persuadeBase: 0.4,
    persuadePerPresence: 0.05,
    persuadePerWits: -0.04,
    /** An Intimidate roll: Body against the enemy's Wits. */
    intimidateBase: 0.45,
    intimidatePerBody: 0.04,
    intimidatePerEnemyWits: -0.03,
    /** A bribe is nearly always taken; Presence and the enemy's wits move the odds. */
    bribeBase: 0.85,
    bribePerPresence: 0.02,
    bribePerEnemyWits: -0.02,
    /** A failed parley closes the distance and invites the enemy's answer. */
    failedParleysBeforeViolence: 2,
  },
  flee: {
    base: 0.55,
    perWits: 0.05,
    perEnemyBody: -0.03,
  },
  fight: {
    feint: {
      base: 0.5,
      perBody: 0,
      perWits: 0,
      perPresence: 0,
      perEnemyCondition: 0,
      morale: 2,
      condition: 1,
      cooldown: 0,
      effort: 0,
      failHealth: 0,
    },
    strike: {
      base: 0.55,
      perBody: 0,
      perWits: 0,
      perPresence: 0,
      perEnemyCondition: 0,
      morale: 3,
      condition: 1,
      cooldown: 0,
      effort: 0,
      failHealth: 0,
    },
    sand: {
      base: 0.4,
      perBody: 0,
      perWits: 0,
      perPresence: 0,
      perEnemyCondition: 0,
      morale: 1,
      condition: 1,
      cooldown: 0,
      effort: 0,
      failHealth: 0,
    },
    ranged: {
      base: 0.45,
      perBody: 0,
      perWits: 0,
      perPresence: 0,
      perEnemyCondition: 0,
      morale: 2,
      condition: 1,
      cooldown: 0,
      effort: 0,
      failHealth: 0,
    },
    guard: {
      base: 0.35,
      perBody: 0,
      perWits: 0,
      perPresence: 0,
      perEnemyCondition: 0,
      morale: 1,
      condition: 1,
      cooldown: 0,
      effort: 0,
      failHealth: 0,
    },
    /** Close moves reach only at arm's length, and a fall leaves it prone. */
    trip: {
      base: 0.55,
      perBody: 0.03,
      perWits: 0,
      perPresence: 0,
      perEnemyCondition: 0.02,
      morale: 1,
      condition: 1,
      cooldown: 2,
      effort: 1,
      failHealth: 1,
      status: 'prone',
      statusRounds: 2,
    },
    grapple: {
      base: 0.45,
      perBody: 0.04,
      perWits: 0,
      perPresence: 0,
      perEnemyCondition: 0.02,
      morale: 1,
      condition: 2,
      cooldown: 3,
      effort: 2,
      failHealth: 1,
      status: 'grappled',
      statusRounds: 3,
    },
    disarm: {
      base: 0.4,
      perBody: 0,
      perWits: 0.04,
      perPresence: 0,
      perEnemyCondition: 0.02,
      morale: 2,
      condition: 1,
      cooldown: 3,
      effort: 2,
      failHealth: 1,
      status: 'off-balance',
      statusRounds: 1,
    },
    distract: {
      base: 0.55,
      perBody: 0,
      perWits: 0,
      perPresence: 0.04,
      perEnemyCondition: 0,
      morale: 1,
      condition: 1,
      cooldown: 2,
      effort: 0,
      failHealth: 0,
      status: 'off-balance',
      statusRounds: 1,
    },
    shove: {
      base: 0.5,
      perBody: 0.04,
      perWits: 0,
      perPresence: 0,
      perEnemyCondition: 0,
      morale: 1,
      condition: 1,
      cooldown: 2,
      effort: 1,
      failHealth: 1,
      distance: 1,
    },
    /** The ground itself: branches, a loose stone, grave goods or a lamp. */
    terrain: {
      base: 0.55,
      perBody: 0,
      perWits: 0.04,
      perPresence: 0,
      perEnemyCondition: 0.03,
      morale: 1,
      condition: 2,
      cooldown: 2,
      effort: 1,
      failHealth: 1,
      statusRounds: 2,
    },
  },
  /** A status left by an earlier move turns the odds of the next one. */
  statusBonus: {
    prone: 0.1,
    grappled: 0.08,
    'off-balance': 0.05,
    entangled: 0.08,
    burning: 0.1,
  },
  crossing: {
    /** Across a bridge, canyon or river: Wits against its own danger. */
    acrossBase: 0.5,
    acrossPerWits: 0.04,
    acrossDanger: 0.2,
    /** Each failed try at the same ford raises the odds it gives way (C36). */
    acrossRetry: 0.15,
    /** What one failed ford costs. The water does not fight back (C36). */
    acrossFailHealth: 1,
  },
  enemy: {
    closes: 0.3,
    attacks: 0.4,
    begs: 0.2,
    runs: 0.1,
    /** A predator has no words: it only closes, attacks or runs. */
    predatorCloses: 0.35,
    predatorAttacks: 0.5,
    predatorRuns: 0.15,
    /** Health the enemy takes when its attack lands. */
    attackDamage: 1,
    /** The enemy closes by one step when it is answered with a close. */
    closeStep: 1,
  },
} as const

export type ConflictOdds = typeof CONFLICT_ODDS

export { z as conflictZod }
