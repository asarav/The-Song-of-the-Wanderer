/**
 * Save migrations.
 *
 * One registry entry per version step: `{ from, to, migrate }`. A migration is a pure
 * function of the raw envelope and never mutates its input. `v0` is a hypothetical
 * pre-release shape used to prove the chain works and to keep the checked-in fixture
 * honest; v1 introduced the partitioned state, v2 added the cargo cost basis, v3 the
 * reserve, v4 afflictions plus the hazard RNG stream, v5 the chosen road, v6 remembered
 * topics, v7 the direction of every promise, v10 institutional obligations, and v11 the
 * passes a traveller carries.
 */

import {
  createInitialState,
  DEFAULT_DIFFICULTY,
  HEALTH_MAX,
  HONOR_START,
  SUPPLY_START,
} from '../state'
import { seedStream } from '../rng'
import type { GameState } from '../state'

export type RawSave = Record<string, unknown>

export interface Migration {
  /** The save version this entry reads. */
  from: number
  /** The save version it writes. Must be greater than `from`. */
  to: number
  /** Pure: returns a new raw envelope, never touches the input. */
  migrate: (input: RawSave) => RawSave
}

function asRecord(value: unknown): RawSave | null {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
    ? (value as RawSave)
    : null
}

/**
 * v0 → v1.
 *
 * v0 was a flat object: `{ saveVersion: 0, seed, day, location, money }`. v1 introduces
 * the partitioned state. The migration keeps what the player had and defaults the rest.
 */
function migrateV0ToV1(input: RawSave): RawSave {
  const day = typeof input.day === 'number' ? input.day : 0
  const location = typeof input.location === 'string' ? input.location : 'dest.ugarit'
  const money = typeof input.money === 'number' ? input.money : 0
  const seed = typeof input.seed === 'string' ? input.seed : 'migrated'

  const state: GameState = createInitialState({ seed, location, money, day })

  return {
    saveVersion: 1,
    engineVersion: '0.1.0',
    contentVersions: state.meta.contentVersions,
    savedAt: typeof input.savedAt === 'string' ? input.savedAt : 'unknown',
    state,
  }
}

/**
 * v1 → v2.
 *
 * Cargo learned a cost basis so a sale can show gain or loss. A v1 save has no purchase
 * history to reconstruct, so its stacks are marked `null` (unknown), never zero: a zero
 * would claim the cargo was free. Migrations loaded from here on carry known values.
 */
function migrateV1ToV2(input: RawSave): RawSave {
  const state = asRecord(input.state)
  if (!state) return { ...input, saveVersion: 2 }

  const meta = asRecord(state.meta)
  const player = asRecord(state.player)
  const inventory = Array.isArray(player?.inventory) ? player.inventory : []
  const migratedInventory = inventory.map((entry) => {
    const cargo = asRecord(entry)
    if (!cargo) return entry
    return {
      ...cargo,
      costBasis: typeof cargo.costBasis === 'number' ? cargo.costBasis : null,
    }
  })

  return {
    ...input,
    saveVersion: 2,
    state: {
      ...state,
      ...(meta ? { meta: { ...meta, saveVersion: 2 } } : {}),
      ...(player ? { player: { ...player, inventory: migratedInventory } } : {}),
    },
  }
}

/**
 * v2 → v3.
 *
 * The traveller gained one light-survival track. A v2 run has no history of exertion,
 * so it opens at full health rather than at zero.
 */
function migrateV2ToV3(input: RawSave): RawSave {
  const state = asRecord(input.state)
  if (!state) return { ...input, saveVersion: 3 }

  const meta = asRecord(state.meta)
  const player = asRecord(state.player)
  // v2 wrote the old reserve field. It is folded into Health here and removed, so a
  // migrated save does not carry a second invisible number beside the visible track.
  const rest = Object.fromEntries(
    Object.entries(player ?? {}).filter(([field]) => field !== 'stamina'),
  )

  return {
    ...input,
    saveVersion: 3,
    state: {
      ...state,
      ...(meta ? { meta: { ...meta, saveVersion: 3 } } : {}),
      ...(player ? { player: { ...rest, health: HEALTH_MAX } } : {}),
    },
  }
}

/**
 * v3 → v4.
 *
 * Afflictions are new to the save. An older run has no authored conditions to restore,
 * so it opens clean rather than guessing that the traveller was ill.
 */
function migrateV3ToV4(input: RawSave): RawSave {
  const state = asRecord(input.state)
  if (!state) return { ...input, saveVersion: 4 }

  const meta = asRecord(state.meta)
  const player = asRecord(state.player)
  const rng = asRecord(state.rng)
  const seed = typeof meta?.seed === 'string' ? meta.seed : 'migrated'

  return {
    ...input,
    saveVersion: 4,
    state: {
      ...state,
      ...(meta ? { meta: { ...meta, saveVersion: 4 } } : {}),
      ...(player ? { player: { ...player, afflictions: [] } } : {}),
      ...(rng ? { rng: { ...rng, hazard: seedStream(seed, 'hazard') } } : {}),
    },
  }
}

/**
 * v4 → v5.
 *
 * A v4 run predates the three modes. It opens on the measured journey, which is the
 * balance every earlier save was actually played at.
 */
function migrateV4ToV5(input: RawSave): RawSave {
  const state = asRecord(input.state)
  if (!state) return { ...input, saveVersion: 5 }

  const meta = asRecord(state.meta)

  return {
    ...input,
    saveVersion: 5,
    state: {
      ...state,
      ...(meta ? { meta: { ...meta, saveVersion: 5, difficulty: DEFAULT_DIFFICULTY } } : {}),
    },
  }
}

/**
 * v5 → v6.
 *
 * Characters gained a memory of topics and the day they met the traveller, and obligations
 * became explicit promises with a creditor. A v5 run has no such history to restore, so
 * it opens with an empty list and no remembered topics.
 */
function migrateV5ToV6(input: RawSave): RawSave {
  const state = asRecord(input.state)
  if (!state) return { ...input, saveVersion: 6 }

  const meta = asRecord(state.meta)
  const narrative = asRecord(state.narrative)
  const characterStates = asRecord(narrative?.characterStates) ?? {}
  const migratedCharacters = Object.fromEntries(
    Object.entries(characterStates).map(([id, value]) => {
      const character = asRecord(value)
      if (!character) return [id, value]
      return [id, { ...character, topics: Array.isArray(character.topics) ? character.topics : [] }]
    }),
  )

  return {
    ...input,
    saveVersion: 6,
    state: {
      ...state,
      ...(meta ? { meta: { ...meta, saveVersion: 6 } } : {}),
      ...(narrative
        ? {
            narrative: {
              ...narrative,
              promises: Array.isArray(narrative.promises) ? narrative.promises : [],
              characterStates: migratedCharacters,
            },
          }
        : {}),
    },
  }
}

/**
 * v6 → v7.
 *
 * A promise now records who carries the duty. Every v6 record was written by the old
 * narrator as something the traveller owed, so that is the only safe default; a save
 * cannot reconstruct a direction it never stored.
 */
function migrateV6ToV7(input: RawSave): RawSave {
  const state = asRecord(input.state)
  if (!state) return { ...input, saveVersion: 7 }

  const meta = asRecord(state.meta)
  const narrative = asRecord(state.narrative)
  const promises = Array.isArray(narrative?.promises) ? narrative.promises : []
  const migratedPromises = promises.map((entry) => {
    const promise = asRecord(entry)
    if (!promise) return entry
    return { ...promise, owedBy: promise.owedBy === 'character' ? 'character' : 'player' }
  })

  return {
    ...input,
    saveVersion: 7,
    state: {
      ...state,
      ...(meta ? { meta: { ...meta, saveVersion: 7 } } : {}),
      ...(narrative ? { narrative: { ...narrative, promises: migratedPromises } } : {}),
    },
  }
}

/**
 * v7 → v8.
 *
 * M5 adds the phase exceptions and the facts ledger. Everything else in the world
 * partition is untouched: the existing delta tags, route states, migrations and scheduled
 * events keep their meaning, and nothing derived is written into the save.
 */
function migrateV7ToV8(input: RawSave): RawSave {
  const state = asRecord(input.state)
  if (!state) return { ...input, saveVersion: 8 }

  const meta = asRecord(state.meta)
  const world = asRecord(state.world) ?? {}

  return {
    ...input,
    saveVersion: 8,
    state: {
      ...state,
      ...(meta ? { meta: { ...meta, saveVersion: 8 } } : {}),
      world: {
        ...world,
        phaseOverrides: asRecord(world.phaseOverrides) ?? {},
        facts: Array.isArray(world.facts) ? world.facts : [],
        pending: Array.isArray(world.pending) ? world.pending : [],
        marketModifiers: Array.isArray(world.marketModifiers) ? world.marketModifiers : [],
        rumorDeliveries: Array.isArray(world.rumorDeliveries) ? world.rumorDeliveries : [],
      },
    },
  }
}

/**
 * v8 → v9.
 *
 * A character now carries fame, position, allegiance and a coarse memory. A v8 run
 * recorded none of it, so every known character opens with an empty slate: nobody is
 * famous, nobody owes an allegiance, and nobody remembers a fact or a deed.
 */
function migrateV8ToV9(input: RawSave): RawSave {
  const state = asRecord(input.state)
  if (!state) return { ...input, saveVersion: 9 }

  const meta = asRecord(state.meta)
  const narrative = asRecord(state.narrative)
  const player = asRecord(state.player)
  const playerFlags = asRecord(player?.flags) ?? {}
  const characterStates = asRecord(narrative?.characterStates) ?? {}
  const migratedCharacters = Object.fromEntries(
    Object.entries(characterStates).map(([id, value]) => {
      const character = asRecord(value)
      if (!character) return [id, value]
      // Slice dialogue said `flag: "amnit.harbour"` on the player. Copy the ones that
      // name this character onto its own state, leaving the original in place so nothing
      // that already reads the player's flags changes meaning.
      const slug = id.split('.').pop() ?? id
      const existing = asRecord(character.flags) ?? {}
      const scoped = { ...existing }
      for (const [name, value] of Object.entries(playerFlags)) {
        const prefix = `${slug}.`
        if (!name.startsWith(prefix)) continue
        const local = name.slice(prefix.length)
        if (local.length > 0 && !(local in scoped)) scoped[local] = value
      }
      return [
        id,
        {
          ...character,
          flags: scoped,
          fame: asRecord(character.fame) ?? {},
          allegiances: Array.isArray(character.allegiances) ? character.allegiances : [],
          memory: asRecord(character.memory) ?? { knows: [], believes: {} },
        },
      ]
    }),
  )

  return {
    ...input,
    saveVersion: 9,
    state: {
      ...state,
      ...(meta ? { meta: { ...meta, saveVersion: 9 } } : {}),
      ...(narrative ? { narrative: { ...narrative, characterStates: migratedCharacters } } : {}),
    },
  }
}

/**
 * v9 → v10.
 *
 * Institutional obligations are a new ledger. A v9 run had personal promises but no
 * faction-to-faction records, so the only truthful migration is an empty list.
 */
function migrateV9ToV10(input: RawSave): RawSave {
  const state = asRecord(input.state)
  if (!state) return { ...input, saveVersion: 10 }

  const meta = asRecord(state.meta)
  const narrative = asRecord(state.narrative)

  return {
    ...input,
    saveVersion: 10,
    state: {
      ...state,
      ...(meta ? { meta: { ...meta, saveVersion: 10 } } : {}),
      ...(narrative ? { narrative: { ...narrative, obligations: [] } } : {}),
    },
  }
}

/**
 * v10 → v11.
 *
 * A pass is a right the traveller carries. A v10 run was never given one, so it opens
 * with an empty list and every existing promise and obligation untouched.
 */
function migrateV10ToV11(input: RawSave): RawSave {
  const state = asRecord(input.state)
  if (!state) return { ...input, saveVersion: 11 }

  const meta = asRecord(state.meta)
  const narrative = asRecord(state.narrative)

  return {
    ...input,
    saveVersion: 11,
    state: {
      ...state,
      ...(meta ? { meta: { ...meta, saveVersion: 11 } } : {}),
      ...(narrative ? { narrative: { ...narrative, passes: [] } } : {}),
    },
  }
}

/**
 * v11 → v12.
 *
 * M7-T03 adds what the traveller has heard about cultures, powers and works, and the
 * knacks the road has taught. A v11 run carries none of them, so it opens with empty
 * lists and an empty work record. Nothing else is touched.
 */
function migrateV11ToV12(input: RawSave): RawSave {
  const state = asRecord(input.state)
  if (!state) return { ...input, saveVersion: 12 }

  const meta = asRecord(state.meta)
  const knowledge = asRecord(state.knowledge)
  const player = asRecord(state.player)

  return {
    ...input,
    saveVersion: 12,
    state: {
      ...state,
      ...(meta ? { meta: { ...meta, saveVersion: 12 } } : {}),
      ...(knowledge
        ? {
            knowledge: {
              ...knowledge,
              cultures: knowledge.cultures ?? [],
              powers: knowledge.powers ?? [],
              works: knowledge.works ?? {},
            },
          }
        : {}),
      ...(player ? { player: { ...player, knacks: player.knacks ?? [] } } : {}),
    },
  }
}

/**
 * v12 → v13: the exposure record.
 *
 * T04 lets a place teach a language by being lived in. The allowance is stored so waiting
 * cannot farm it. This is a structural default, not a reinterpretation of anyone's data:
 * a v12 run opens with nothing spent from the allowance, which is exactly true of it.
 * The pre-release policy (ADR-0032) would allow replacing the shape outright, but the
 * v0-v11 fixture chain still loads through this registry and must reach the current
 * format, so the field gets its one-line default.
 */
function migrateV12ToV13(input: RawSave): RawSave {
  const state = asRecord(input.state)
  if (!state) return { ...input, saveVersion: 13 }

  const meta = asRecord(state.meta)
  const player = asRecord(state.player)

  return {
    ...input,
    saveVersion: 13,
    state: {
      ...state,
      ...(meta ? { meta: { ...meta, saveVersion: 13 } } : {}),
      ...(player ? { player: { ...player, languageExposure: player.languageExposure ?? {} } } : {}),
    },
  }
}

/** v13 → v14: the contract ledger. A v13 save had no contracts, so it opens with none. */
function migrateV13ToV14(input: RawSave): RawSave {
  const state = asRecord(input.state)
  if (!state) return { ...input, saveVersion: 14 }

  const meta = asRecord(state.meta)
  const narrative = asRecord(state.narrative)

  return {
    ...input,
    saveVersion: 14,
    state: {
      ...state,
      ...(meta ? { meta: { ...meta, saveVersion: 14 } } : {}),
      ...(narrative ? { narrative: { ...narrative, contracts: narrative.contracts ?? [] } } : {}),
    },
  }
}

/**
 * v14 → v15: the scheduled passage booking.
 *
 * A v14 save was not waiting on a departure, so it opens with no place taken. The booking
 * is a record, not a derived value: the fare was paid and the departure day is fixed.
 */
function migrateV14ToV15(input: RawSave): RawSave {
  const state = asRecord(input.state)
  if (!state) return { ...input, saveVersion: 15 }

  const meta = asRecord(state.meta)
  const narrative = asRecord(state.narrative)

  return {
    ...input,
    saveVersion: 15,
    state: {
      ...state,
      ...(meta ? { meta: { ...meta, saveVersion: 15 } } : {}),
      ...(narrative ? { narrative: { ...narrative, booking: narrative.booking ?? null } } : {}),
    },
  }
}

/**
 * v15 → v16: objects and what the traveller knows of them.
 *
 * An older save had no object records because every object-shaped thing was a flag or a
 * pass. It opens with no moved objects and no object knowledge; definitions supply the
 * starting placement until an effect moves one.
 */
function migrateV15ToV16(input: RawSave): RawSave {
  const state = asRecord(input.state)
  if (!state) return { ...input, saveVersion: 16 }

  const meta = asRecord(state.meta)
  const world = asRecord(state.world) ?? {}
  const knowledge = asRecord(state.knowledge) ?? {}

  return {
    ...input,
    saveVersion: 16,
    state: {
      ...state,
      ...(meta ? { meta: { ...meta, saveVersion: 16 } } : {}),
      world: { ...world, objects: Array.isArray(world.objects) ? world.objects : [] },
      knowledge: {
        ...knowledge,
        objects: asRecord(knowledge.objects) ?? {},
      },
    },
  }
}

/**
 * v16 → v17: the protagonist's own account.
 *
 * A save written before the stance existed never recorded one. It opens `undecided` on the
 * day it was saved: silence is a position, not a missing answer (ADR-0033).
 */
function migrateV16ToV17(input: RawSave): RawSave {
  const state = asRecord(input.state)
  if (!state) return { ...input, saveVersion: 17 }

  const meta = asRecord(state.meta)
  const player = asRecord(state.player) ?? {}
  const identity = asRecord(player.identity) ?? {}
  const calendar = asRecord(state.calendar) ?? {}
  const day = typeof calendar.day === 'number' ? calendar.day : 0

  return {
    ...input,
    saveVersion: 17,
    state: {
      ...state,
      ...(meta ? { meta: { ...meta, saveVersion: 17 } } : {}),
      player: {
        ...player,
        identity: {
          ...identity,
          selfUnderstanding: identity.selfUnderstanding ?? {
            stance: 'undecided',
            sinceDay: day,
            reason: 'You have not put it into words yet.',
          },
        },
      },
    },
  }
}

/** Keyed by the version it reads, so a lookup is one line and a new version one entry. */
/**
 * v17 → v18: Health, Food and Water.
 *
 * v17's reserve field is already the Health track under its old name. It carries over
 * as Health. A v17 run never had supplies, so it opens with the authored starting days.
 * The old key is removed rather than left beside the new one.
 */
function migrateV17ToV18(input: RawSave): RawSave {
  const state = asRecord(input.state)
  if (!state) return { ...input, saveVersion: 18 }

  const meta = asRecord(state.meta)
  const narrative = asRecord(state.narrative)
  const journey = asRecord(narrative?.journey)
  const player = asRecord(state.player) ?? {}
  const {
    stamina: legacyReserve,
    health: storedHealth,
    food: storedFood,
    water: storedWater,
    ...rest
  } = player

  return {
    ...input,
    saveVersion: 18,
    state: {
      ...state,
      ...(meta ? { meta: { ...meta, saveVersion: 18 } } : {}),
      player: {
        ...rest,
        health:
          typeof storedHealth === 'number'
            ? storedHealth
            : typeof legacyReserve === 'number'
              ? legacyReserve
              : HEALTH_MAX,
        food: typeof storedFood === 'number' ? storedFood : SUPPLY_START,
        water: typeof storedWater === 'number' ? storedWater : SUPPLY_START,
      },
      ...(narrative && journey
        ? {
            narrative: {
              ...narrative,
              journey: {
                ...journey,
                legs: Array.isArray(journey.legs) ? journey.legs : [],
                leg: typeof journey.leg === 'number' ? journey.leg : 0,
              },
            },
          }
        : {}),
    },
  }
}

/**
 * v18 → v19: Honor, points of no return, scene values and the collapse.
 *
 * v18 had no honor axis, so a migrated run opens in the ordinary band. No thread
 * carries a point of no return or a post-collapse fate, so none is written. The
 * collapse has not happened, and an open scene has no values yet.
 */
/**
 * The wild place is content (ADR-0061): an older save has none open and no wild
 * scene was ever persisted, so the field starts null.
 */
/**
 * Honor is one axis (ADR-0062): a caught deed may leave a witness, and a save before
 * that consequence has none.
 */
/**
 * The collapse is a reset (ADR-0063): an older save's collapse has no observables yet,
 * so they start empty and nothing is lost twice.
 */
function migrateV22ToV23(input: RawSave): RawSave {
  const state = (input.state ?? {}) as Record<string, unknown>
  const narrative = (state.narrative ?? {}) as Record<string, unknown>
  const collapse = narrative.collapse as Record<string, unknown> | null | undefined
  if (!collapse) return { ...input, saveVersion: 23 }
  return {
    ...input,
    saveVersion: 23,
    state: {
      ...state,
      narrative: {
        ...narrative,
        collapse: {
          closed: [],
          opened: [],
          scattered: [],
          reformed: [],
          lostSilver: 0,
          lostGoods: [],
          ...collapse,
        },
      },
    },
  }
}

function migrateV21ToV22(input: RawSave): RawSave {
  const state = (input.state ?? {}) as Record<string, unknown>
  const narrative = (state.narrative ?? {}) as Record<string, unknown>
  return {
    ...input,
    saveVersion: 22,
    state: { ...state, narrative: { ...narrative, witness: narrative.witness ?? null } },
  }
}

function migrateV20ToV21(input: RawSave): RawSave {
  const state = (input.state ?? {}) as Record<string, unknown>
  const narrative = (state.narrative ?? {}) as Record<string, unknown>
  return {
    ...input,
    saveVersion: 21,
    state: { ...state, narrative: { ...narrative, wild: narrative.wild ?? null } },
  }
}

function migrateV19ToV20(input: RawSave): RawSave {
  const state = (input.state ?? {}) as Record<string, unknown>
  const narrative = (state.narrative ?? {}) as Record<string, unknown>
  return {
    ...input,
    saveVersion: 20,
    state: { ...state, narrative: { ...narrative, conflict: null } },
  } as RawSave
}

function migrateV18ToV19(input: RawSave): RawSave {
  const state = asRecord(input.state)
  if (!state) return { ...input, saveVersion: 19 }

  const meta = asRecord(state.meta)
  const player = asRecord(state.player) ?? {}
  const narrative = asRecord(state.narrative) ?? {}
  const pending = asRecord(narrative.pending)

  return {
    ...input,
    saveVersion: 19,
    state: {
      ...state,
      ...(meta ? { meta: { ...meta, saveVersion: 19 } } : {}),
      player: {
        ...player,
        honor: typeof player.honor === 'number' ? player.honor : HONOR_START,
      },
      narrative: {
        ...narrative,
        collapse: narrative.collapse ?? null,
        ...(pending ? { pending: { ...pending, vars: asRecord(pending.vars) ?? {} } } : {}),
      },
    },
  }
}

function migrateV23ToV24(input: RawSave): RawSave {
  const state = (input.state ?? {}) as Record<string, unknown>
  const narrative = (state.narrative ?? {}) as Record<string, unknown>
  if (narrative.power !== undefined) return { ...input, saveVersion: 24 }
  return {
    ...input,
    saveVersion: 24,
    state: { ...state, narrative: { ...narrative, power: null } },
  }
}

/**
 * v24 → v25.
 *
 * Before v25 the Thread ledger showed every arc that had a runtime, including arcs the
 * director opened offscreen. Mark those existing arc states known so loading an older
 * save keeps the rows the player could already see. New v25 saves start with an empty
 * flag and gain it only when a beat is presented.
 */
function migrateV24ToV25(input: RawSave): RawSave {
  const state = asRecord(input.state) ?? {}
  const narrative = asRecord(state.narrative) ?? {}
  const arcStates = asRecord(narrative.arcStates) ?? {}
  const meta = asRecord(state.meta)
  const migratedArcs = Object.fromEntries(
    Object.entries(arcStates).map(([id, value]) => {
      const runtime = asRecord(value)
      if (!runtime) return [id, value]
      const flags = asRecord(runtime.flags) ?? {}
      return [id, { ...runtime, flags: { ...flags, 'thread.known': true } }]
    }),
  )

  return {
    ...input,
    saveVersion: 25,
    state: {
      ...state,
      ...(meta ? { meta: { ...meta, saveVersion: 25 } } : {}),
      narrative: { ...narrative, arcStates: migratedArcs },
    },
  }
}

export const MIGRATIONS: Record<number, Migration> = {
  0: { from: 0, to: 1, migrate: migrateV0ToV1 },
  1: { from: 1, to: 2, migrate: migrateV1ToV2 },
  2: { from: 2, to: 3, migrate: migrateV2ToV3 },
  3: { from: 3, to: 4, migrate: migrateV3ToV4 },
  4: { from: 4, to: 5, migrate: migrateV4ToV5 },
  5: { from: 5, to: 6, migrate: migrateV5ToV6 },
  6: { from: 6, to: 7, migrate: migrateV6ToV7 },
  7: { from: 7, to: 8, migrate: migrateV7ToV8 },
  8: { from: 8, to: 9, migrate: migrateV8ToV9 },
  9: { from: 9, to: 10, migrate: migrateV9ToV10 },
  10: { from: 10, to: 11, migrate: migrateV10ToV11 },
  11: { from: 11, to: 12, migrate: migrateV11ToV12 },
  12: { from: 12, to: 13, migrate: migrateV12ToV13 },
  13: { from: 13, to: 14, migrate: migrateV13ToV14 },
  14: { from: 14, to: 15, migrate: migrateV14ToV15 },
  15: { from: 15, to: 16, migrate: migrateV15ToV16 },
  16: { from: 16, to: 17, migrate: migrateV16ToV17 },
  17: { from: 17, to: 18, migrate: migrateV17ToV18 },
  18: { from: 18, to: 19, migrate: migrateV18ToV19 },
  19: { from: 19, to: 20, migrate: migrateV19ToV20 },
  20: { from: 20, to: 21, migrate: migrateV20ToV21 },
  21: { from: 21, to: 22, migrate: migrateV21ToV22 },
  22: { from: 22, to: 23, migrate: migrateV22ToV23 },
  23: { from: 23, to: 24, migrate: migrateV23ToV24 },
  24: { from: 24, to: 25, migrate: migrateV24ToV25 },
}

/**
 * The entry that reads `fromVersion`, or `null` when the version is unknown or the entry
 * is misdeclared (a migration that does not move forward is not a migration).
 */
export function migrationFrom(fromVersion: number): Migration | null {
  const migration = MIGRATIONS[fromVersion]
  if (!migration) return null
  if (migration.from !== fromVersion || migration.to <= migration.from) return null
  return migration
}

export function migrateOnce(input: RawSave, fromVersion: number): RawSave | null {
  const migration = migrationFrom(fromVersion)
  const record = asRecord(input)
  if (!migration || !record) return null
  return migration.migrate(record)
}

export { asRecord }
