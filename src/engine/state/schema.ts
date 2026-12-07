/**
 * `GameState` — the single persisted object.
 *
 * Partitioned by rate of change and ownership (ADR-0005): `meta`, `calendar`, `world`,
 * `player`, `knowledge`, `narrative`, `rng`. Entity shapes follow `docs/DATA_MODEL.md`.
 *
 * Rules this schema is responsible for:
 * - every field is JSON-serialisable (no Map, Set, Date, or class);
 * - derived values are never stored;
 * - the player-facing stores are `knowledge`, never `world` truth.
 *
 * The slice needs `world.destinationStates`, `world.routeStates`, `world.migrations`, and
 * `world.scheduled` because events author them (ADR-0007). Save v8 adds the phase
 * exceptions and the facts ledger (M5, ADR-0022 / ADR-0023). Eras, region phases and
 * seasons themselves are derived and are never stored.
 */

import { z } from 'zod'

import { WildSceneSchema } from '../wild/schema'
import { PowerStateSchema } from '../power/record'

import { RNG_STREAMS } from '../rng'

export const LANGUAGE_TIERS = [
  'unfamiliar',
  'basic',
  'conversational',
  'fluent',
  'deep',
] as const
export type LanguageTier = (typeof LANGUAGE_TIERS)[number]

export const RELATIONSHIP_DIMENSIONS = [
  'trust',
  'affection',
  'obligation',
  'fear',
  'respect',
] as const
export type RelationshipDimension = (typeof RELATIONSHIP_DIMENSIONS)[number]

export const FACTION_DIMENSIONS = [
  'trust',
  'favour',
  'obligation',
  'standing',
  'suspicion',
] as const
export type FactionDimension = (typeof FACTION_DIMENSIONS)[number]

export const CHARACTER_STATUSES = [
  'alive',
  'missing',
  'dead',
  'displaced',
  'unknown',
] as const
export type CharacterStatus = (typeof CHARACTER_STATUSES)[number]

export const KNOWLEDGE_SOURCES = [
  'witnessed',
  'told',
  'document',
  'rumor',
  'inferred',
  'misremembered',
] as const
export type KnowledgeSource = (typeof KNOWLEDGE_SOURCES)[number]

export const BELIEFS = ['believed', 'doubted', 'disbelieved'] as const
export type Belief = (typeof BELIEFS)[number]

export const DEED_KINDS = [
  'traded',
  'bargained',
  'helped',
  'refused',
  'learned',
  'preserved',
  'betrayed',
  'stole',
  'robbed',
  'murdered',
  'witnessed',
  'travelled',
] as const
export type DeedKind = (typeof DEED_KINDS)[number]

export const ROUTE_STATES = ['open', 'risky', 'closed', 'seasonal'] as const
export type RouteState = (typeof ROUTE_STATES)[number]

export const PRESENTATIONS = ['weathered', 'mercantile', 'formal'] as const
export type Presentation = (typeof PRESENTATIONS)[number]

/** A run's chosen pressure. Stored once, not per scene. */
export const DIFFICULTIES = ['gentle', 'wanderer', 'perilous'] as const
export type Difficulty = (typeof DIFFICULTIES)[number]

export const SELF_UNDERSTANDINGS = [
  'embraced',
  'rejected',
  'investigating',
  'undecided',
] as const
export type SelfUnderstanding = (typeof SELF_UNDERSTANDINGS)[number]

export const REPUTATION_BANDS = ['unknown', 'noted', 'trusted', 'honoured', 'suspect'] as const
export type ReputationBand = (typeof REPUTATION_BANDS)[number]

export const KNOWLEDGE_SPREADS = ['private', 'local', 'regional'] as const
export type KnowledgeSpread = (typeof KNOWLEDGE_SPREADS)[number]

export const ARC_VISIBILITIES = ['player-present', 'offscreen', 'reported'] as const
export type ArcVisibility = (typeof ARC_VISIBILITIES)[number]

/** Minimum and maximum value of every personal and faction dimension. */
export const DIMENSION_MIN = -5
export const DIMENSION_MAX = 5

/**
 * The readable band a character's regard falls into. Derived, never stored: the five
 * dimensions remain the source of truth, and a view or event can name the band without
 * inventing a sixth meter. Fear pulls a regard down; obligation is a debt, not affection.
 */
export const REGARD_BANDS = ['hostile', 'cold', 'wary', 'neutral', 'warm', 'close'] as const
export type RegardBand = (typeof REGARD_BANDS)[number]

export function regardBand(relationship: Relationship): RegardBand {
  const score =
    relationship.trust + relationship.affection + relationship.respect - relationship.fear
  if (score <= -8) return 'hostile'
  if (score <= -4) return 'cold'
  if (score < 0) return 'wary'
  if (score <= 1) return 'neutral'
  if (score <= 5) return 'warm'
  return 'close'
}

/** The one player-facing survival track. Reserve is folded into it, not shown beside it. */
export const HEALTH_MAX = 8

/**
 * Honor is one axis, 0–100, shown as a band of words (ADR-0055). It records how the
 * traveller regards themself; faction standing still records how a faction regards them.
 */
export const HONOR_MAX = 100
export const HONOR_START = 50
export const HONOR_BANDS = [
  'kept',
  'watched',
  'ordinary',
  'trusted',
  'remembered',
] as const
export type HonorBand = (typeof HONOR_BANDS)[number]

/**
 * How a pre-collapse thread came out of the collapse (ADR-0056). Every thread declares
 * its fate; the engine never guesses and never resets silently.
 */
export const POST_COLLAPSE_FATES = ['kept', 'lost', 'changed'] as const
export type PostCollapseFate = (typeof POST_COLLAPSE_FATES)[number]

/** Food and Water are day-counts, not meters. They cap at a journey's length. */
export const SUPPLY_MAX = 12
/** The visible days a new traveller starts with, before any leg is begun. */
export const SUPPLY_START = 5

/** A cap on simultaneous afflictions, so a save cannot grow without bound. */
export const AFFLICTION_MAX = 12

const IdSchema = z.string().min(1)
const DaySchema = z.int().min(0)
const DimensionSchema = z.int().min(DIMENSION_MIN).max(DIMENSION_MAX)

// --- meta -----------------------------------------------------------------

export const MetaSchema = z
  .object({
    saveVersion: z.int().min(1),
    engineVersion: z.string().min(1),
    contentVersions: z.record(z.string(), z.int().min(0)),
    seed: z.string().min(1),
    /** The player's chosen pressure for this run. */
    difficulty: z.enum(DIFFICULTIES),
    /** Monotonic counter behind `CommandResult.events[].sequence`. */
    eventSequence: z.int().min(0),
  })
  .strict()

// --- calendar -------------------------------------------------------------

export const CalendarSchema = z.object({ day: DaySchema }).strict()

// --- world ----------------------------------------------------------------

export const MigrationRecordSchema = z
  .object({
    group: IdSchema,
    from: IdSchema,
    to: IdSchema,
    day: DaySchema,
    outcome: z.string().optional(),
  })
  .strict()

export const ScheduledEventSchema = z
  .object({
    event: IdSchema,
    dueDay: DaySchema,
    source: z.string().optional(),
  })
  .strict()

/**
 * One asserted fact with a validity window. Definitions live in content; this is the
 * world's memory of what was asserted and when (ADR-0023). `certainty` is authored, not a
 * guess the engine makes.
 */
export const FactRecordSchema = z
  .object({
    fact: IdSchema,
    validFrom: DaySchema,
    validTo: DaySchema.optional(),
    source: IdSchema,
  })
  .strict()

/**
 * A propagation deferred by `afterDays`. It is stored because it has not happened yet;
 * once it fires it is removed and its consequences are ordinary state.
 */
export const PendingPropagationSchema = z
  .object({
    dueDay: DaySchema,
    source: IdSchema,
    propagation: z.record(z.string(), z.unknown()),
  })
  .strict()

/** An authored market consequence of an event: a multiplier and a stock shift. */
export const MarketModifierSchema = z
  .object({
    destination: IdSchema,
    good: IdSchema,
    priceMultiplier: z.number().min(0.1).max(10),
    availabilityDelta: z.int().optional(),
    source: IdSchema,
  })
  .strict()

/** A rumor that has been sent but has not arrived yet, with its computed reliability. */
export const RumorDeliverySchema = z
  .object({
    rumor: IdSchema,
    destination: IdSchema,
    dueDay: DaySchema,
    reliability: z.number().min(0).max(1),
    source: IdSchema,
  })
  .strict()

/** Object holder in saved state. The player is one holder without an id. */
export const ObjectHolderStateSchema = z
  .object({
    kind: z.enum(['player', 'character', 'faction', 'place']),
    id: IdSchema.optional(),
  })
  .strict()
  .refine((holder) => holder.kind === 'player' || holder.id !== undefined, {
    message: 'a non-player holder needs an id',
  })

/** An object whose placement differs from its authored definition. */
export const ObjectRecordSchema = z
  .object({
    id: IdSchema,
    holder: ObjectHolderStateSchema.optional(),
    location: IdSchema.optional(),
    condition: z.enum(['sound', 'worn', 'damaged', 'broken']).optional(),
  })
  .strict()
  .refine((object) => !(object.holder !== undefined && object.location !== undefined), {
    message: 'a held object cannot also be at a location',
  })

export const WorldSchema = z
  .object({
    /** Saved overrides for objects; an object with no record still sits where authored. */
    objects: z.array(ObjectRecordSchema).default([]),
    /** Authored local deltas (tense, festival, ...); never a derived display value. */
    destinationStates: z.record(z.string(), z.array(z.string())),
    routeStates: z.record(z.string(), z.enum(ROUTE_STATES)),
    migrations: z.array(MigrationRecordSchema),
    scheduled: z.array(ScheduledEventSchema),
    /** Event-set phase exceptions. A region without one derives its phase from the table. */
    phaseOverrides: z.record(z.string(), IdSchema),
    /** Asserted facts with validity windows, including closed revisions. */
    facts: z.array(FactRecordSchema),
    /** Consequences scheduled by `afterDays`, not yet applied. */
    pending: z.array(PendingPropagationSchema),
    /** Authored market consequences of events. */
    marketModifiers: z.array(MarketModifierSchema),
    /** Rumors in transit. */
    rumorDeliveries: z.array(RumorDeliverySchema),
  })
  .strict()

// --- player ---------------------------------------------------------------

export const CargoEntrySchema = z
  .object({
    item: IdSchema,
    quantity: z.int().min(1),
    protected: z.boolean().optional(),
    /**
     * Total silver paid for the quantity still carried. Omitted means known zero (a
     * gift or starting cargo); `null` means the save predates cost tracking.
     */
    costBasis: z.int().min(0).nullable().optional(),
  })
  .strict()

export const LanguageStateSchema = z
  .object({
    xp: z.int().min(0),
    tier: z.enum(LANGUAGE_TIERS),
  })
  .strict()

/**
 * The traveller's knacks: modest, contextual edges the road has taught (spec §16.3).
 * Closed set, no levels, no stacking, and never earned by repetition (spec §16.4).
 */
export const KNACKS = [
  'knack.road-fare',
  'knack.bargain',
  'knack.customs',
  'knack.reference',
  'knack.foraging',
  'knack.wayfinding',
  /** A practised pace on foot or with a horse: fewer days on the same road. */
  'knack.pace',
] as const
export type KnackId = (typeof KNACKS)[number]

export const KnackRecordSchema = z
  .object({
    id: z.enum(KNACKS),
    day: DaySchema,
    /** Why the road taught it, in words the Status screen may show. */
    reason: z.string().min(1),
  })
  .strict()

export const DeedKnowledgeSchema = z
  .object({
    fact: IdSchema,
    spread: z.enum(KNOWLEDGE_SPREADS),
  })
  .strict()

export const DeedRecordSchema = z
  .object({
    id: IdSchema,
    kind: z.enum(DEED_KINDS),
    day: DaySchema,
    place: IdSchema,
    subject: IdSchema,
    witnesses: z.array(IdSchema),
    knowledge: z.array(DeedKnowledgeSchema),
    consequence: z.string().optional(),
  })
  .strict()

/** The protagonist's own account of their nature. One record, no meter (ADR-0033). */
export const SelfUnderstandingSchema = z
  .object({
    stance: z.enum(SELF_UNDERSTANDINGS),
    sinceDay: DaySchema,
    reason: z.string().min(1),
  })
  .strict()

export const IdentitySchema = z
  .object({
    selfName: z.string().min(1),
    presentation: z.enum(PRESENTATIONS),
    background: z.array(IdSchema),
    localNames: z.record(z.string(), z.array(z.string())),
    selfUnderstanding: SelfUnderstandingSchema,
  })
  .strict()

/** A lasting consequence on the traveller, cured by an authored treatment tag. */
export const AfflictionStateSchema = z
  .object({
    id: IdSchema,
    sinceDay: DaySchema,
    source: z.string().optional(),
  })
  .strict()

export const PlayerSchema = z
  .object({
    identity: IdentitySchema,
    /** A destination ID while at a place, a route ID while travelling. */
    location: IdSchema,
    money: z.int().min(0),
    inventory: z.array(CargoEntrySchema),
    capacity: z.int().min(1),
    health: z.int().min(0).max(HEALTH_MAX),
    /** Days of food left. Spent at a leg boundary, never per step. */
    food: z.int().min(0).max(SUPPLY_MAX),
    /** Days of water left, the same currency as food. */
    water: z.int().min(0).max(SUPPLY_MAX),
    /** One axis, read as a band: how the traveller regards themself (ADR-0055). */
    honor: z.int().min(0).max(HONOR_MAX),
    afflictions: z.array(AfflictionStateSchema).max(AFFLICTION_MAX),
    transport: IdSchema,
    languages: z.record(z.string(), LanguageStateSchema),
    /**
     * XP already earned by living among speakers, per language. The cap lives in
     * `LanguageDef.learning.exposure`; the record exists only so waiting cannot farm XP.
     */
    languageExposure: z.record(z.string(), z.int().min(0)),
    deeds: z.array(DeedRecordSchema),
    reputation: z.record(z.string(), z.enum(REPUTATION_BANDS)),
    obligations: z.array(IdSchema),
    /** Authored edges, granted by story beats, never by repeating an action. */
    knacks: z.array(KnackRecordSchema),
    flags: z.record(z.string(), z.union([z.boolean(), z.int(), z.string()])),
  })
  .strict()

// --- knowledge ------------------------------------------------------------

export const KnowledgeEntrySchema = z
  .object({
    fact: IdSchema,
    learnedAt: DaySchema,
    source: z.enum(KNOWLEDGE_SOURCES),
    reliability: z.number().min(0).max(1),
    belief: z.enum(BELIEFS),
    detail: z.string().optional(),
    /** The rumor that carried it, when the source is `rumor`. */
    rumor: IdSchema.optional(),
  })
  .strict()

/**
 * A price the traveller was told for a market they may not have stood in: a broker's
 * figure or a driver just back from the road. It is knowledge, never market truth, and
 * the day it was told is part of the record.
 */
export const HeardPriceSchema = z
  .object({
    price: z.int().min(1),
    day: DaySchema,
    source: z.enum(KNOWLEDGE_SOURCES),
    /** 0–1: what the teller was worth believing. A low figure is a doubt in the line. */
    reliability: z.number().min(0).max(1),
  })
  .strict()

export const KnownCharacterEntrySchema = z
  .object({
    name: z.string().min(1),
    lastSeen: z.object({ day: DaySchema, location: IdSchema }).strict().optional(),
    status: z.enum(CHARACTER_STATUSES).optional(),
    notes: z.array(z.string()).optional(),
  })
  .strict()

export const KnowledgeSchema = z
  .object({
    entries: z.array(KnowledgeEntrySchema),
    knownRoutes: z.array(IdSchema),
    knownDestinations: z.array(IdSchema),
    characterIndex: z.record(z.string(), KnownCharacterEntrySchema),
    journalEntries: z.array(IdSchema),
    /** Cultures whose customs the traveller has been taught. */
    cultures: z.array(IdSchema),
    /** Powers (local deities) the traveller has been told about. */
    powers: z.array(IdSchema),
    /** Objects the traveller has actually seen or been told about, never world truth. */
    objects: z
      .record(
        z.string(),
        z
          .object({
            learnedAt: DaySchema,
            source: z.enum(KNOWLEDGE_SOURCES),
          })
          .strict(),
      )
      .default({}),
    /**
     * What a market pays or asks, as the traveller was last told it, by destination
     * and good. A told price is a claim, never market truth.
     */
    prices: z.record(z.string(), z.record(z.string(), HeardPriceSchema)).default({}),
    /** Works heard, and which variant: a misquote stays the misquote. */
    works: z.record(
      z.string(),
      z
        .object({
          learnedDay: DaySchema,
          variant: IdSchema,
          misquoted: z.boolean().optional(),
        })
        .strict(),
    ),
  })
  .strict()

// --- narrative ------------------------------------------------------------

export const RelationshipSchema = z
  .object({
    trust: DimensionSchema,
    affection: DimensionSchema,
    obligation: DimensionSchema,
    fear: DimensionSchema,
    respect: DimensionSchema,
  })
  .strict()

export const FactionStateSchema = z
  .object({
    trust: DimensionSchema,
    favour: DimensionSchema,
    obligation: DimensionSchema,
    standing: DimensionSchema,
    suspicion: DimensionSchema,
    phase: z.string().optional(),
  })
  .strict()

export const ArcStateSchema = z
  .object({
    arc: IdSchema,
    owner: IdSchema,
    current: IdSchema,
    flags: z.record(z.string(), z.union([z.boolean(), z.int(), z.string()])),
    lastAdvanced: DaySchema,
    visibility: z.enum(ARC_VISIBILITIES),
    stranded: z.boolean(),
  })
  .strict()

/**
 * What one character believes, kept coarse on purpose. A character can believe a fact the
 * world does not hold, and the world ledger is never copied in here.
 */
export const CharacterMemorySchema = z
  .object({
    /** Fact ids this character has heard of. */
    knows: z.array(IdSchema),
    /** Fact id → how far they believe it. */
    believes: z.record(z.string(), z.enum(BELIEFS)),
    /** What they think of the traveller, in words they could say aloud. */
    aboutPlayer: z
      .object({
        regard: z.string().optional(),
        deeds: z.array(z.string()).optional(),
      })
      .strict()
      .optional(),
  })
  .strict()

export const CharacterStateSchema = z
  .object({
    status: z.enum(CHARACTER_STATUSES),
    /** A destination ID, `travelling`, or `unknown`. */
    location: IdSchema,
    age: z.union([z.int().min(0), z.literal('unknown')]),
    relationships: z.record(z.string(), RelationshipSchema),
    flags: z.record(z.string(), z.union([z.boolean(), z.int(), z.string()])),
    /** What they are known for, by region, faction and stratum. Derived bands, stored deltas. */
    fame: z.record(z.string(), z.int().min(-5).max(5)).optional(),
    position: z
      .object({ role: z.string().min(1), rank: z.string().optional(), institution: z.string().optional() })
      .strict()
      .optional(),
    allegiances: z
      .array(
        z
          .object({
            kind: z.enum(['loyalty', 'debt', 'fear', 'affection']),
            faction: z.string().optional(),
            character: z.string().optional(),
            household: z.string().optional(),
          })
          .strict(),
      )
      .optional(),
    memory: CharacterMemorySchema.optional(),
    lastSeenByPlayer: z.object({ day: DaySchema, location: IdSchema }).strict().optional(),
    nameUsedByPlayer: z.array(z.string()).optional(),
    /** The first day the traveller met this character. */
    metDay: DaySchema.optional(),
    /** The node of the last scene this character played with the traveller. */
    lastScene: IdSchema.optional(),
    /** Topics already raised, so a conversation does not ask the same thing twice. */
    topics: z.array(IdSchema).optional(),
  })
  .strict()

/**
 * A promise or a debt with a named person. The slice uses one record for Sibtu's five
 * shekels, Amnit's outstanding debt and Shipti's brother: an obligation is something one
 * person owes another, with an optional day it falls due.
 */
export const PromiseKindSchema = z.enum(['promise', 'debt'])
export const PromiseStatusSchema = z.enum(['open', 'settled', 'broken'])
/** Who carries the duty: the traveller, or the named character. */
export const PromiseOwedBySchema = z.enum(['player', 'character'])
export const PromiseSchema = z
  .object({
    id: IdSchema,
    character: IdSchema,
    kind: PromiseKindSchema,
    /** `player` means the traveller owes the character; `character` means the reverse. */
    owedBy: PromiseOwedBySchema,
    text: z.string().min(1),
    openedDay: DaySchema,
    dueDay: DaySchema.optional(),
    status: PromiseStatusSchema,
    closedDay: DaySchema.optional(),
    /**
     * An authored moment after which an unsettled promise fails (ADR-0054). It is not a
     * due day: the due day only prices the broken promise, this closes the story.
     */
    pointOfNoReturnDay: DaySchema.optional(),
    /** This thread's authored fate at the collapse (ADR-0056). */
    fate: z.enum(POST_COLLAPSE_FATES).optional(),
  })
  .strict()

/**
 * An institutional obligation: one institution or named person owes another. Personal
 * promises stay in `promises`; this record exists so a palace can owe a merchant house
 * without making the traveller a party to it.
 */
export const OBLIGATION_KINDS = ['duty', 'debt', 'favour'] as const
export type ObligationKind = (typeof OBLIGATION_KINDS)[number]
export const OBLIGATION_STATUSES = ['open', 'settled', 'broken'] as const
export type ObligationStatus = (typeof OBLIGATION_STATUSES)[number]

export const ObligationPartySchema = z
  .object({
    kind: z.enum(['faction', 'character']),
    id: IdSchema,
  })
  .strict()

export const ObligationSchema = z
  .object({
    id: IdSchema,
    debtor: ObligationPartySchema,
    creditor: ObligationPartySchema,
    kind: z.enum(OBLIGATION_KINDS),
    text: z.string().min(1),
    openedDay: DaySchema,
    dueDay: DaySchema.optional(),
    status: z.enum(OBLIGATION_STATUSES),
    closedDay: DaySchema.optional(),
  })
  .strict()

export type ObligationParty = z.infer<typeof ObligationPartySchema>
export type Obligation = z.infer<typeof ObligationSchema>

/** A contract the traveller has taken on. Terms are snapshotted at acceptance. */
export const CONTRACT_STATUSES = ['open', 'completed', 'failed', 'abandoned'] as const
export type ContractStatus = (typeof CONTRACT_STATUSES)[number]

export const ContractStateSchema = z
  .object({
    /** The authored contract this record was accepted from. */
    contract: IdSchema,
    status: z.enum(CONTRACT_STATUSES),
    acceptedDay: DaySchema,
    dueDay: DaySchema,
    reward: z.int().min(0),
    penalty: z.int().min(0).optional(),
    closedDay: DaySchema.optional(),
    /** An authored point of no return, snapshotted with the terms (ADR-0054). */
    pointOfNoReturnDay: DaySchema.optional(),
    /** This thread's authored fate at the collapse (ADR-0056). */
    fate: z.enum(POST_COLLAPSE_FATES).optional(),
  })
  .strict()

export type ContractState = z.infer<typeof ContractStateSchema>

/**
 * A pass: a right the traveller carries, not a debt and not cargo. A letter from an
 * official, a seal, a token, a permit. It has no weight and no price; a gate reads it.
 */
export const PASS_KINDS = ['letter', 'seal', 'token', 'permit'] as const
export type PassKind = (typeof PASS_KINDS)[number]

export const PassIssuerSchema = z
  .object({ kind: z.enum(['faction', 'character']), id: IdSchema })
  .strict()

export const PassSchema = z
  .object({
    id: IdSchema,
    kind: z.enum(PASS_KINDS),
    text: z.string().min(1),
    /** Who gave it. Optional: a pass can be inherited, found, or of no known hand. */
    issuer: PassIssuerSchema.optional(),
    /** The institution whose authority it carries, when that is not the issuer. */
    authority: IdSchema.optional(),
    grantedDay: DaySchema,
    revokedDay: DaySchema.optional(),
  })
  .strict()

export type PassIssuer = z.infer<typeof PassIssuerSchema>
export type PassRecord = z.infer<typeof PassSchema>


// --- conflict ---------------------------------------------------------------

/** Conflict is an authored scene; its state lives only while the scene is open. */
export const CONFLICT_PHASES = ['parley', 'fight'] as const
export type ConflictPhase = (typeof CONFLICT_PHASES)[number]

/** A victory wounds or routs. There is no word for a death, and none is needed. */
export const CONFLICT_VICTORIES = ['wounded', 'routed'] as const
export type ConflictVictory = (typeof CONFLICT_VICTORIES)[number]

export const ConflictStateSchema = z
  .object({
    encounter: IdSchema,
    variant: IdSchema,
    phase: z.enum(CONFLICT_PHASES),
    round: z.int().min(0),
    /** 0 is close enough to strike; 3 is across the road. */
    distance: z.int().min(0).max(3),
    morale: z.int().min(0).max(10),
    condition: z.int().min(0).max(10),
    /** A failed flee ends the parley for good; only a fight is offered after it. */
    fledFailed: z.boolean(),
    ended: z
      .object({ kind: z.enum(CONFLICT_VICTORIES), peace: z.boolean(), loot: z.boolean() })
      .strict()
      .nullable(),
    log: z.array(z.string()),
  })
  .strict()

export type ConflictState = z.infer<typeof ConflictStateSchema>

export const PendingSceneSchema = z
  .object({
    kind: z.literal('dialogue'),
    dialogue: IdSchema,
    node: IdSchema,
    event: IdSchema.optional(),
    /** The place the scene is staged in, when the event declares one. */
    place: IdSchema.optional(),
    /**
     * Scene values (distance, morale, an enemy's condition) authored by the encounter and
     * changed by its choices (ADR-0057). They live only while the scene is open.
     */
    vars: z.record(z.string(), z.int()).optional(),
  })
  .strict()

export const JourneySlotSchema = z
  .object({
    /** Absolute day the slot falls on. */
    atDay: DaySchema,
    event: IdSchema,
  })
  .strict()

export const JourneyLegSchema = z
  .object({
    id: IdSchema,
    name: z.string().min(1),
    /** Absolute day this leg ends on. */
    endsAt: DaySchema,
    /** Food and Water days this leg spends when it begins. */
    supplies: z.object({ food: z.int().min(0), water: z.int().min(0) }).strict(),
  })
  .strict()

export const JourneySchema = z
  .object({
    route: IdSchema,
    mode: IdSchema,
    origin: IdSchema,
    destination: IdSchema,
    departedAt: DaySchema,
    arrivesAt: DaySchema,
    slots: z.array(JourneySlotSchema),
    nextSlot: z.int().min(0),
    /** The authored leg plan, so a reload does not rebuild it from patched content. */
    legs: z.array(JourneyLegSchema),
    /** The leg whose supplies have been paid; the next boundary pays the next. */
    leg: z.int().min(0),
  })
  .strict()

/**
 * A place taken aboard a scheduled passage. The fare is paid at booking; the departure,
 * mode and owner are snapshotted so a content patch cannot silently change the trip.
 */
export const BookingSchema = z
  .object({
    service: IdSchema,
    route: IdSchema,
    mode: IdSchema,
    owner: IdSchema,
    departureDay: DaySchema,
    farePaid: z.int().min(0),
  })
  .strict()

export type Booking = z.infer<typeof BookingSchema>

export const NarrativeSchema = z
  .object({
    arcStates: z.record(z.string(), ArcStateSchema),
    characterStates: z.record(z.string(), CharacterStateSchema),
    relationships: z.record(z.string(), RelationshipSchema),
    factions: z.record(z.string(), FactionStateSchema),
    /** Explicit promises and debts, owned by the character who is owed. */
    promises: z.array(PromiseSchema),
    /** Institutional obligations where either side may be a faction or a character. */
    obligations: z.array(ObligationSchema).default([]),
    /** Contracts the traveller has accepted; the authored definition lives in content. */
    contracts: z.array(ContractStateSchema).default([]),
    /** Rights the traveller carries: letters, seals, tokens and permits (ADR-0027). */
    passes: z.array(PassSchema).default([]),
    pending: PendingSceneSchema.nullable(),
    journey: JourneySchema.nullable(),
    /** A booked place on a scheduled passage; `journey` starts only when it boards. */
    booking: BookingSchema.nullable(),
    storyletCooldowns: z.record(z.string(), DaySchema),
    /** The conflict scene in front of the traveller, if one is open (ADR-0057). */
    conflict: ConflictStateSchema.nullable(),
    /** The wild place the traveller is standing in, if one is open (ADR-0061). */
    wild: WildSceneSchema.nullable(),
    /** The witness a caught deed leaves behind, if one was left (ADR-0062). */
    witness: z
      .object({ deed: IdSchema, faction: IdSchema, day: DaySchema })
      .strict()
      .nullable(),
    /** The collapse that resets the network, once it has happened (ADR-0056). */
    /** The one epilogue power, once; null until it is spent (ADR-0064). */
    power: PowerStateSchema.nullable().default(null),
    collapse: z
      .object({
        day: DaySchema,
        region: IdSchema,
        /** The authored reset's observables (ADR-0063). */
        closed: z.array(IdSchema).default([]),
        opened: z.array(IdSchema).default([]),
        scattered: z.array(IdSchema).default([]),
        reformed: z.array(IdSchema).default([]),
        lostSilver: z.int().min(0).default(0),
        lostGoods: z.array(CargoEntrySchema).default([]),
      })
      .strict()
      .nullable(),
  })
  .strict()

// --- rng ------------------------------------------------------------------

/**
 * One integer per stream. Written explicitly so a missing stream is a validation error;
 * `rng.test.ts` asserts these keys match `RNG_STREAMS`.
 */
export const RngSchema = z
  .object({
    market: z.int(),
    encounters: z.int(),
    travel: z.int(),
    hazard: z.int(),
    flavour: z.int(),
    narrative: z.int(),
    tests: z.int(),
  })
  .strict()

// --- the state ------------------------------------------------------------

export const GameStateSchema = z
  .object({
    meta: MetaSchema,
    calendar: CalendarSchema,
    world: WorldSchema,
    player: PlayerSchema,
    knowledge: KnowledgeSchema,
    narrative: NarrativeSchema,
    rng: RngSchema,
  })
  .strict()

export type Meta = z.infer<typeof MetaSchema>
export type Calendar = z.infer<typeof CalendarSchema>
export type WorldState = z.infer<typeof WorldSchema>
export type ObjectHolderState = z.infer<typeof ObjectHolderStateSchema>
export type ObjectRecord = z.infer<typeof ObjectRecordSchema>
export type FactRecord = z.infer<typeof FactRecordSchema>
export type PendingPropagation = z.infer<typeof PendingPropagationSchema>
export type MarketModifierRecord = z.infer<typeof MarketModifierSchema>
export type RumorDelivery = z.infer<typeof RumorDeliverySchema>
export type MigrationRecord = z.infer<typeof MigrationRecordSchema>
export type ScheduledEvent = z.infer<typeof ScheduledEventSchema>
export type CargoEntry = z.infer<typeof CargoEntrySchema>
export type AfflictionState = z.infer<typeof AfflictionStateSchema>
export type LanguageState = z.infer<typeof LanguageStateSchema>
export type DeedRecord = z.infer<typeof DeedRecordSchema>
export type Identity = z.infer<typeof IdentitySchema>
export type SelfUnderstandingRecord = z.infer<typeof SelfUnderstandingSchema>
export type PlayerState = z.infer<typeof PlayerSchema>
export type KnowledgeEntry = z.infer<typeof KnowledgeEntrySchema>
export type KnownCharacterEntry = z.infer<typeof KnownCharacterEntrySchema>
export type KnowledgeState = z.infer<typeof KnowledgeSchema>
export type Relationship = z.infer<typeof RelationshipSchema>
export type FactionState = z.infer<typeof FactionStateSchema>
export type ArcState = z.infer<typeof ArcStateSchema>
export type CharacterRuntimeState = z.infer<typeof CharacterStateSchema>
export type CharacterMemory = z.infer<typeof CharacterMemorySchema>
export type PromiseRecord = z.infer<typeof PromiseSchema>
export type PendingScene = z.infer<typeof PendingSceneSchema>
export type CollapseRecord = NonNullable<z.infer<typeof NarrativeSchema>['collapse']>
export type JourneySlot = z.infer<typeof JourneySlotSchema>
export type JourneyLeg = z.infer<typeof JourneyLegSchema>
export type Journey = z.infer<typeof JourneySchema>
export type NarrativeState = z.infer<typeof NarrativeSchema>
export type RngStateValues = z.infer<typeof RngSchema>
export type GameState = z.infer<typeof GameStateSchema>

export { RNG_STREAMS }
