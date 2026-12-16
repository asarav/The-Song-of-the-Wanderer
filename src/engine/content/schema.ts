/**
 * Authored content schemas.
 *
 * Content is JSON validated by Zod (ADR-0002). These schemas are the single source of
 * truth for both the runtime registry and `pnpm content:lint` — there is no second set
 * of rules.
 */

import { z } from 'zod'

import { ConflictDefSchema } from '../conflict'
import { WildPlaceEntitySchema } from '../wild/schema'
import { HonorEntrySchema } from '../honor/schema'
import { CollapseEntitySchema } from '../collapse/schema'
import { CrimeSchema } from '../crime/schema'
import { EpiloguePowerSchema } from '../power/schema'

export type { EpiloguePowerEntity } from '../power/schema'

export type { CollapseEntity } from '../collapse/schema'

export type { HonorEntry } from '../honor/schema'

export type { WildPlaceEntity } from '../wild/schema'

import { conditionSchema } from '../dsl'
import { effectSchema, TREATMENT_TAGS } from '../dsl'
import { tryParseDate } from '../time'
import { splitBeats } from '../text/beats'

/** A game date, validated against the one calendar table. */
const gameDateSchema = z
  .string()
  .refine((value) => tryParseDate(value) !== null, 'expected a game date like 1230-04-01')

export const PROVENANCE_CONFIDENCES = [
  'documented',
  'strongly-supported',
  'plausible',
  'fictional',
  'unresolved',
] as const
export type ProvenanceConfidence = (typeof PROVENANCE_CONFIDENCES)[number]

export const ProvenanceSchema = z
  .object({
    confidence: z.enum(PROVENANCE_CONFIDENCES),
    sources: z.array(z.string()),
    notes: z.string().optional(),
  })
  .strict()

/** Fields every authored entity carries (`docs/DATA_MODEL.md` §2). */
const envelope = {
  id: z.string().min(1),
  pack: z.string().min(1).optional(),
  contentVersion: z.int().min(0).optional(),
  tags: z.array(z.string()).optional(),
  provenance: ProvenanceSchema,
}

// --- world ----------------------------------------------------------------

export const ClimateSchema = z
  .object({
    ...envelope,
    name: z.string().min(1),
    notes: z.string().optional(),
  })
  .strict()

/** A named, authored note: one custom, one garment, one rule of law. */
export const LabeledNoteSchema = z
  .object({
    id: z.string().min(1),
    text: z.string().min(1),
  })
  .strict()

/** Who is being addressed. The scene picks one; `plain` is the fallback. */
export const ADDRESS_AUDIENCES = ['stranger', 'guest', 'superior', 'peer', 'household'] as const
export const ADDRESS_REGISTERS = ['plain', 'formal', 'familiar'] as const

/**
 * A culture's name stock, cited like any other claim. An exception is allowed only with a
 * reason, so a name that does not fit is a decision rather than an accident (M7-T03).
 */
export const NamingConventionSchema = z
  .object({
    order: z.enum(['given-first', 'theophoric-first']),
    elements: z.array(z.string().min(1)).min(1),
    theophoric: z.array(z.string().min(1)),
    /** One sentence: how a name is built from the stock above. */
    pattern: z.string().min(1),
    exceptions: z.array(
      z
        .object({
          character: z.string().min(1),
          reason: z.string().min(1),
        })
        .strict(),
    ),
  })
  .strict()

export const AddressFormSchema = z
  .object({
    id: z.string().min(1),
    audience: z.enum(ADDRESS_AUDIENCES),
    /** What is said, as the player would hear it rendered. */
    text: z.string().min(1),
    register: z.enum(ADDRESS_REGISTERS),
  })
  .strict()

export const CultureSchema = z
  .object({
    ...envelope,
    name: z.string().min(1),
    /** How names are built here, and the exceptions with their reasons. */
    names: NamingConventionSchema.optional(),
    /** How people address a stranger, a guest, a superior, a peer, a household. */
    address: z.array(AddressFormSchema).optional(),
    notes: z.string().optional(),
    kinship: z.array(LabeledNoteSchema).optional(),
    hospitality: z.array(LabeledNoteSchema).optional(),
    /** A custom, a law, or a purity rule. Breaking one is authored on a choice. */
    taboos: z.array(LabeledNoteSchema).optional(),
    purity: z.array(LabeledNoteSchema).optional(),
    dress: z.array(LabeledNoteSchema).optional(),
    food: z.array(LabeledNoteSchema).optional(),
    bodyLanguage: z.array(LabeledNoteSchema).optional(),
    law: z.array(LabeledNoteSchema).optional(),
    materialCulture: z.array(LabeledNoteSchema).optional(),
    currencyConventions: z.array(LabeledNoteSchema).optional(),
    /** Observances this culture keeps. */
    festivals: z.array(z.string().min(1)).optional(),
    art: z.array(z.string().min(1)).optional(),
    music: z.array(z.string().min(1)).optional(),
    literature: z.array(z.string().min(1)).optional(),
    /** Religions practised here. A culture may hold more than one. */
    religions: z.array(z.string().min(1)).optional(),
  })
  .strict()

/**
 * One power of one religion. Powers are local: a storm here is not the storm next door,
 * and the registry rejects the same power id in two religions (spec §13.1, §21).
 */
export const PowerSchema = z
  .object({
    id: z.string().min(1),
    name: z.string().min(1),
    /** Names this power is also called by, in the same tradition. */
    epithets: z.array(z.string().min(1)).optional(),
    domains: z.array(z.string().min(1)).min(1),
    /** One sentence on character and temperament, from the tradition. */
    character: z.string().min(1),
    provenance: ProvenanceSchema,
  })
  .strict()

export const ReligionSchema = z
  .object({
    ...envelope,
    name: z.string().min(1),
    culture: z.string().min(1),
    powers: z.array(PowerSchema).min(1),
    practices: z.array(LabeledNoteSchema).optional(),
    festivals: z.array(z.string().min(1)).optional(),
    sacredPlaces: z.array(z.string().min(1)).optional(),
    clergy: z
      .array(z.object({ role: z.string().min(1), who: z.string().min(1).optional() }).strict())
      .optional(),
    texts: z.array(z.string().min(1)).optional(),
    taboos: z.array(LabeledNoteSchema).optional(),
    secrecy: z.enum(['open', 'reserved', 'hidden']),
    /** Disagreements inside the tradition. Nothing in the engine settles them. */
    disagreement: z.array(LabeledNoteSchema).optional(),
  })
  .strict()

/** A local practice: one place, one religion, some of its powers. */
export const CultSchema = z
  .object({
    ...envelope,
    name: z.string().min(1),
    religion: z.string().min(1),
    /** A place id, e.g. `act.ugarit.temple`. */
    place: z.string().min(1),
    /** Powers this cult keeps; must belong to `religion`. */
    powers: z.array(z.string().min(1)).min(1),
    practices: z.array(LabeledNoteSchema).optional(),
    offerings: z.array(LabeledNoteSchema).optional(),
    secrecy: z.enum(['open', 'reserved', 'hidden']).optional(),
  })
  .strict()

/** One authored version of a work: the temple's wording, a tablet's, a misremembering. */
export const WorkVariantSchema = z
  .object({
    id: z.string().min(1),
    text: z.string().min(1),
    context: z.string().min(1).optional(),
    performer: z.string().min(1).optional(),
  })
  .strict()

export const CULTURAL_WORK_KINDS = [
  'song',
  'poem',
  'inscription',
  'myth',
  'motif',
  'performance',
] as const

export const CulturalWorkSchema = z
  .object({
    ...envelope,
    name: z.string().min(1),
    kind: z.enum(CULTURAL_WORK_KINDS),
    culture: z.string().min(1),
    language: z.string().min(1),
    medium: z.string().min(1),
    variants: z.array(WorkVariantSchema).min(1),
    /** Facts this work carries; the player learns the variant, the fact is world truth. */
    knowledge: z.array(z.string().min(1)).optional(),
    performanceContext: z.string().min(1).optional(),
  })
  .strict()

/** XP thresholds for one language. Strictly increasing, so no tier is unreachable. */
export const LanguageThresholdsSchema = z
  .object({
    basic: z.int().min(1),
    conversational: z.int().min(1),
    fluent: z.int().min(1),
    deep: z.int().min(1),
  })
  .strict()
  .refine(
    (value) =>
      value.basic < value.conversational &&
      value.conversational < value.fluent &&
      value.fluent < value.deep,
    { message: 'language thresholds must strictly increase' },
  )

export const LanguageSchema = z
  .object({
    ...envelope,
    name: z.string().min(1),
    family: z.string().optional(),
    script: z.string().optional(),
    trade: z.boolean().optional(),
    /** Related languages and how much of one reads another. Symmetry is checked at load. */
    related: z
      .array(
        z
          .object({
            language: z.string().min(1),
            intelligibility: z.number().min(0).max(1),
          })
          .strict(),
      )
      .optional(),
    /** Per-language pacing; absent means the engine default table. */
    thresholds: LanguageThresholdsSchema.optional(),
    /** Living among speakers; the cap is the whole lifetime allowance per language. */
    learning: z
      .object({
        exposure: z.object({ xpPerDay: z.int().min(0), cap: z.int().min(0) }).strict(),
      })
      .strict()
      .optional(),
    notes: z.string().optional(),
  })
  .strict()

const factionDimension = z.int().min(-5).max(5)

/** A named authored statement: an ideology, a goal, a resource, a symbol or a ritual. */
const factionStatement = z.object({ id: z.string().min(1), text: z.string().min(1) }).strict()

export const FactionRankSchema = z
  .object({
    id: z.string().min(1),
    name: z.string().min(1),
    authority: z.string().min(1).optional(),
  })
  .strict()

export const FactionPhaseStateSchema = z
  .object({ phase: z.string().min(1), note: z.string().min(1).optional() })
  .strict()

export const FactionPartySchema = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('faction'), id: z.string().min(1) }).strict(),
  z.object({ kind: z.literal('character'), id: z.string().min(1) }).strict(),
])

export const FactionRelationshipSchema = z
  .object({
    faction: z.string().min(1),
    trust: factionDimension,
    favour: factionDimension,
    obligation: factionDimension,
    standing: factionDimension,
    suspicion: factionDimension,
  })
  .strict()

export const FactionConflictSchema = z
  .object({
    faction: z.string().min(1),
    goal: z.string().min(1),
    text: z.string().min(1).optional(),
  })
  .strict()

export const FactionObligationSchema = z
  .object({
    id: z.string().min(1),
    counterpart: FactionPartySchema,
    direction: z.enum(['owes', 'owed']),
    kind: z.enum(['duty', 'debt', 'favour']),
    text: z.string().min(1),
    dueInDays: z.int().min(0).optional(),
  })
  .strict()

export const FactionSchema = z
  .object({
    ...envelope,
    name: z.string().min(1),
    type: z.enum(['court', 'temple', 'household', 'guild', 'army', 'cult', 'community']),
    interests: z.array(z.string()),
    description: z.string().optional(),
    ideology: factionStatement.optional(),
    goals: z.array(factionStatement).optional(),
    resources: z.array(factionStatement).optional(),
    hierarchy: z.array(FactionRankSchema).optional(),
    members: z.array(z.string().min(1)).optional(),
    territory: z.array(z.string().min(1)).optional(),
    relationships: z.array(FactionRelationshipSchema).optional(),
    obligations: z.array(FactionObligationSchema).optional(),
    conflicts: z.array(FactionConflictSchema).optional(),
    symbols: z.array(factionStatement).optional(),
    rituals: z.array(factionStatement).optional(),
    phaseStates: z.array(FactionPhaseStateSchema).optional(),
    parent: z.string().min(1).optional(),
    currents: z.array(z.string().min(1)).optional(),
  })
  .strict()

/**
 * A schematic line on a map sketch: a ridge, a river, or the edge of what a region's
 * sketch knows. Presentation data, not geography, and never a political claim.
 */
export const MapFeatureSchema = z
  .object({
    id: z.string().min(1),
    kind: z.enum(['river', 'mountains', 'border']),
    points: z
      .array(z.object({ x: z.number().min(0).max(100), y: z.number().min(0).max(100) }).strict())
      .min(2),
  })
  .strict()

export const RegionSchema = z
  .object({
    ...envelope,
    name: z.string().min(1),
    climate: z.string().optional(),
    cultures: z.array(z.string()),
    languages: z.array(z.string()),
    /**
     * The language strangers use to trade in this region. It must be one of
     * `languages`, and that language must declare `trade: true`.
     */
    tradeLanguage: z.string().min(1).optional(),
    /** The authored production, consumption and price bands for this region. */
    economy: z.string().min(1).optional(),
    destinations: z.array(z.string()).optional(),
    routes: z.array(z.string()).optional(),
    /** Geographic window for the regional sketch; the same projection as the world map. */
    geoBounds: z
      .object({
        west: z.number().min(-180).max(180),
        south: z.number().min(-90).max(90),
        east: z.number().min(-180).max(180),
        north: z.number().min(-90).max(90),
      })
      .strict()
      .optional(),
    /** Schematic map centre and radius, 0–100. Presentation data, not geography. */
    mapPosition: z
      .object({ x: z.number().min(0).max(100), y: z.number().min(0).max(100) })
      .strict()
      .optional(),
    mapRadius: z.number().min(1).max(50).optional(),
    /** Schematic ridges, rivers and border lines. Presentation data, not geography. */
    mapFeatures: z.array(MapFeatureSchema).optional(),
    /**
     * How much order this region keeps and how much of it is dangerous country, 0–1 each
     * (ADR-0098). A garrisoned heartland reads high law and low wild; a mountain march reads
     * the reverse. Provenance for the numbers lives on the region itself.
     */
    danger: z
      .object({ law: z.number().min(0).max(1), wild: z.number().min(0).max(1) })
      .strict()
      .optional(),
  })
  .strict()

// --- timeline -------------------------------------------------------------

/**
 * An era bounds what the world can contain. Eras are pure date ranges: the active era is
 * derived from the day, never stored (ADR-0022).
 */
export const EraSchema = z
  .object({
    ...envelope,
    name: z.string().min(1),
    from: gameDateSchema,
    to: gameDateSchema.optional(),
    notes: z.string().optional(),
  })
  .strict()

/**
 * A season is a band of the year, not a mood. The five Mediterranean seasons in
 * `docs/design/05-the-world-in-1230.md` §2 are one authored table; other regions author
 * their own. A season may move prices and road risk, and may carry its own weather pool.
 * Weather is chosen deterministically from the seed, the day and the region, and an entry
 * may carry a modest authored effect on prices, road risk or sea crossings.
 */
export const SeasonSchema = z
  .object({
    ...envelope,
    name: z.string().min(1),
    calendar: z.string().min(1),
    /** Inclusive day-of-year range, 0..364. The table must cover the year once. */
    fromDay: z.int().min(0).max(364),
    toDay: z.int().min(0).max(364),
    /** Multiplied into market prices while the season is active. */
    marketMultiplier: z.number().min(0.5).max(2).optional(),
    /** Added to a road's hazard chance while the season is active. */
    riskDelta: z.int().min(-20).max(20).optional(),
    /**
     * Deterministic weather. Chosen from seed, day and region; never saved. An entry's
     * weight is its relative share of the season's pool, not a percentage, and its
     * effects are small authored rules rather than a simulation.
     */
    weather: z
      .array(
        z
          .object({
            id: z.string().min(1),
            text: z.string().min(1),
            kind: z.enum([
              'sun',
              'cloud',
              'rain',
              'storm',
              'wind',
              'heat',
              'cold',
              'fire',
              'earthquake',
              'fog',
            ]),
            /** Relative share of the season's weather; omitted means one. */
            weight: z.int().min(1).max(1000).optional(),
            /** Restrict this weather to these regions; omitted means everywhere. */
            regions: z.array(z.string()).min(1).optional(),
            /** Multiplied into market prices while this weather lasts. */
            marketMultiplier: z.number().min(0.5).max(2).optional(),
            /** Added to a road's hazard chance while this weather lasts. */
            riskDelta: z.int().min(-20).max(20).optional(),
            /** A severe storm closes sea crossings for the day. */
            blocksSea: z.boolean().optional(),
          })
          .strict(),
      )
      .optional(),
  })
  .strict()

/** A calendar names its seasons. Local calendars are the rule, not one global festival year. */
export const CalendarDefSchema = z
  .object({
    ...envelope,
    name: z.string().min(1),
    regions: z.array(z.string()).optional(),
  })
  .strict()

/**
 * A local observance: a festival, fast, market day or procession. It records what people
 * do, never a metaphysical fact, and it is local rather than a global festival calendar.
 */
export const ObservanceSchema = z
  .object({
    ...envelope,
    name: z.string().min(1),
    calendar: z.string().min(1),
    month: z.int().min(1).max(13),
    dayOfMonth: z.int().min(1).max(30),
    /** How many days it lasts, starting on that date. */
    days: z.int().min(1).max(30).optional(),
    regions: z.array(z.string()).optional(),
    destinations: z.array(z.string()).optional(),
    /** What people do, in one or two sentences. Shown as an observance line. */
    text: z.string().min(1),
    marketMultiplier: z.number().min(0.5).max(2).optional(),
  })
  .strict()

/**
 * An authored astronomical event. `reported` marks a sighting the traveller hears about
 * rather than observes; the entity records the claim and who made it, never what it
 * meant. An eclipse is an omen to the people who watch it, not a metaphysical event.
 */
export const AstronomicalEventSchema = z
  .object({
    ...envelope,
    name: z.string().min(1),
    day: gameDateSchema,
    visibleRegions: z.array(z.string()).min(1),
    reported: z.boolean(),
    text: z.string().min(1),
  })
  .strict()

/**
 * A region's phase: what this region is like between two dates. Phases are authored and
 * dated; the active one is derived (ADR-0022). Only an event's exception is stored.
 */
export const RegionPhaseSchema = z
  .object({
    ...envelope,
    name: z.string().min(1),
    region: z.string().min(1),
    from: gameDateSchema,
    to: gameDateSchema.optional(),
    /** Destinations that exist in this phase. Omitted means every authored destination. */
    destinations: z.array(z.string()).optional(),
    /** The climate band this phase is lived in (`climate.*`). */
    climate: z.string().optional(),
    marketMultiplier: z.number().min(0.5).max(2).optional(),
    riskDelta: z.int().min(-20).max(20).optional(),
    description: z.string().min(1),
    /** Authored exits, checked by `timeline:validate`; the date range still governs. */
    transitions: z
      .array(z.object({ to: z.string().min(1), when: conditionSchema.optional() }).strict())
      .optional(),
  })
  .strict()

/** A region's authored phase table is its `phases` list; gaps and overlaps are rejected. */

// --- facts and rumors -----------------------------------------------------

/**
 * A fact is a claim the world can assert, declared in content so knowledge and rumors can
 * cite it (ADR-0023). Runtime assertions live in the save with validity windows; the
 * definition says what the claim is about and how it is tagged historically.
 */
export const FactSchema = z
  .object({
    ...envelope,
    subject: z.string().min(1),
    predicate: z.string().min(1),
    value: z.union([z.string().min(1), z.number(), z.boolean()]),
    certainty: z.enum(['attested', 'authored', 'inferred']).optional(),
  })
  .strict()

/**
 * A rumor is packaged knowledge with delay and distortion. Its text is reported speech, so
 * the interface can only show it as something the traveller was told (ADR-0004).
 */
export const RumorSchema = z
  .object({
    ...envelope,
    aboutKind: z.enum(['event', 'fact']),
    about: z.string().min(1),
    variants: z
      .array(
        z
          .object({
            text: z.string().min(1),
            /** 0 is a faithful report; 1 is a wild one. Used by reliability decay. */
            distortion: z.number().min(0).max(1),
            requires: conditionSchema.optional(),
          })
          .strict(),
      )
      .min(1),
    baseDelayDays: z.int().min(0),
    hops: z
      .array(z.object({ destination: z.string().min(1), delayDays: z.int().min(0) }).strict())
      .min(1),
    /** Where the report starts, when it is not the event's own scope. */
    sourceDestination: z.string().optional(),
  })
  .strict()

/**
 * A closed propagation vocabulary (`docs/WORLD_MODEL.md` §4). Every kind targets a lower
 * tier; `afterDays` defers the same change instead of applying it now.
 */
export const PropagationSchema = z.union([
  z
    .object({ to: z.literal('regionPhase'), region: z.string().min(1), phase: z.string().min(1) })
    .strict(),
  z
    .object({
      to: z.literal('destinationState'),
      destination: z.string().min(1),
      state: z.string().min(1),
      active: z.boolean().optional(),
    })
    .strict(),
  z
    .object({
      to: z.literal('routeState'),
      route: z.string().min(1),
      state: z.enum(['open', 'risky', 'closed', 'seasonal']),
    })
    .strict(),
  z
    .object({
      to: z.literal('faction'),
      faction: z.string().min(1),
      dimension: z.string().min(1),
      delta: z.int(),
    })
    .strict(),
  z
    .object({
      to: z.literal('factionControl'),
      destination: z.string().min(1),
      faction: z.string().min(1).nullable(),
    })
    .strict(),
  z
    .object({
      to: z.literal('characterStatus'),
      character: z.string().min(1),
      status: z.enum(['alive', 'missing', 'dead', 'displaced', 'unknown']),
    })
    .strict(),
  z
    .object({
      to: z.literal('characterMove'),
      character: z.string().min(1),
      destination: z.string().min(1),
      afterDays: z.int().min(0).optional(),
    })
    .strict(),
  z
    .object({
      to: z.literal('characterArc'),
      character: z.string().min(1),
      arc: z.string().min(1),
      beat: z.string().min(1),
    })
    .strict(),
  z
    .object({
      to: z.literal('market'),
      destination: z.string().min(1),
      good: z.string().min(1),
      priceMultiplier: z.number().min(0.1).max(10),
      availabilityDelta: z.int().optional(),
    })
    .strict(),
  z
    .object({
      to: z.literal('migration'),
      group: z.string().min(1),
      from: z.string().min(1),
      destination: z.string().min(1),
      afterDays: z.int().min(0).optional(),
    })
    .strict(),
  z
    .object({ to: z.literal('schedule'), event: z.string().min(1), inDays: z.int().min(0) })
    .strict(),
  z
    .object({
      to: z.literal('rumor'),
      rumor: z.string().min(1),
      destination: z.string().min(1),
      afterDays: z.int().min(0).optional(),
    })
    .strict(),
  z
    .object({
      to: z.literal('journal'),
      entry: z.string().min(1),
      audience: z.enum(['player', 'character']).optional(),
      character: z.string().min(1).optional(),
    })
    .strict(),
])

export type PropagationDef = z.infer<typeof PropagationSchema>

export const MarketEntrySchema = z
  .object({
    item: z.string().min(1),
    basePrice: z.int().min(1),
    /**
     * Whether this stall has the good today. A phase, a faction's phase or a local event
     * can close a row; a false condition removes it from the view and from every quote.
     */
    when: conditionSchema.optional(),
    /**
     * A story-priced good: this exact price is charged and paid in every local state and
     * at every language tier, so a scene that quotes a number cannot be undercut by a
     * festival multiplier or haggling. Use it for goods whose price is in the prose.
     */
    fixedPrice: z.int().min(1).optional(),
    stock: z.int().min(0),
  })
  .strict()

export const DestinationMarketSchema = z
  .object({
    /** Multiplied into every base price. Authored band, not a simulation. */
    priceModifier: z.number().min(0.1).max(10),
    goods: z.array(MarketEntrySchema),
    /**
     * This harbour's own picture for a good, where the local craft looks different.
     * A good without an override keeps its general picture from the pack.
     */
    art: z.record(z.string().min(1), z.string().min(1)).optional(),
  })
  .strict()

/** The verbs a place can offer. A place without an action is a place to stand, not a menu. */
export const PLACE_ACTIONS = ['trade', 'passage'] as const
export const PlaceActionSchema = z.enum(PLACE_ACTIONS)

/** What a gate controls. A gate refuses; it never resolves a conflict (ADR-0027). */
export const GATE_KINDS = ['audience', 'market', 'toll', 'passage', 'lodging'] as const

/**
 * One authored access rule on a place or a route. `when` is a condition like any other,
 * so a gate needs no bespoke logic; `note` is the sentence shown when it shuts.
 */
export const GateSchema = z
  .object({
    id: z.string().min(1),
    kind: z.enum(GATE_KINDS),
    /** The place action this gate closes. Routes have no actions, so they omit it. */
    action: PlaceActionSchema.optional(),
    when: conditionSchema,
    note: z.string().min(1),
    /** Silver charged when the gate is passed. Tolls only. */
    fee: z.int().min(0).optional(),
  })
  .strict()

export type GateDef = z.infer<typeof GateSchema>
export type GateKind = (typeof GATE_KINDS)[number]

/**
 * A place within a destination: the market, the harbor, the temple. This is the unit of
 * arrival and presence; its `cast` is a subset of its destination's cast.
 */
export const PlaceSchema = z
  .object({
    id: z.string().min(1),
    name: z.string().min(1),
    kind: z.enum(['market', 'harbour', 'palace', 'temple', 'quarter', 'workshop', 'archive']),
    description: z.string().min(1),
    /** Exploratory illustration ID (`docs/ASSETS.md` §3). Presentation only. */
    art: z.string().min(1).optional(),
    /**
     * People assigned to this place. Must be a subset of the destination's cast; someone
     * present at the destination but assigned nowhere is shown under Elsewhere.
     */
    cast: z.array(z.string()).optional(),
    /** Actions the place actually affords; never a placeholder for an unwritten mechanic. */
    actions: z.array(PlaceActionSchema).optional(),
    /** Authored access rules for this place: an audience, a market, a lodging. */
    gates: z.array(GateSchema).optional(),
    /** Why nothing here can be done today, when the designer wrote a reason. */
    unavailableNote: z.string().min(1).optional(),
    /** Position on the local sketch, 0–100. Presentation data, not geography. */
    mapPosition: z
      .object({ x: z.number().min(0).max(100), y: z.number().min(0).max(100) })
      .strict()
      .optional(),
  })
  .strict()

export const HOSTILITY_KINDS = [
  'violence',
  'authority',
  'wildlife',
  'hardship',
  'people',
  'quiet',
] as const

export type HostilityKind = (typeof HOSTILITY_KINDS)[number]

export const EncounterEntrySchema = z
  .object({
    event: z.string().min(1),
    weight: z.number().min(0),
    /**
     * What sort of trouble this entry adds to the road (ADR-0098). Omitted means the event's
     * own archetype decides; `violence`, `authority` and `wildlife` entries are reweighted by
     * the road's danger, and the rest keep their authored weight.
     */
    kind: z.enum(HOSTILITY_KINDS).optional(),
  })
  .strict()

const PlanPointSchema = z
  .object({ x: z.number().min(0).max(100), y: z.number().min(0).max(100) })
  .strict()

/**
 * A town's own plan, authored rather than generated: the features that identify it from
 * the air. The wall, the citadel inside it, the streets from the centre, the mole that
 * makes it a harbor. The quarter sketch draws the plan; a seeded hand may vary the
 * country around it, never the backbone (`docs/design/local-plans.md`).
 *
 * Coordinates are the same 0–100 quarter space as a place's `mapPosition`, so a plan and
 * its buildings sit where the author put them.
 */
export const LocalPlanSchema = z
  .object({
    /** One line naming what makes this town this town; it stands in the map's caption. */
    note: z.string().min(1),
    /** The wall line, closed by the drawing. */
    wall: z.array(PlanPointSchema).min(3),
    /** The citadel, upper town or palace enclosure inside the wall. */
    citadel: z.array(PlanPointSchema).min(3).optional(),
    /** A mole, quay or breakwater at the water. */
    mole: z.array(PlanPointSchema).min(2).optional(),
    /** Main streets out from the centre; each is a line, not a road net. */
    streets: z.array(z.array(PlanPointSchema).min(2)).optional(),
    /** Wall towers to draw; the drawing spaces them along the wall. */
    towers: z.int().min(4).max(20).optional(),
  })
  .strict()
export type LocalPlan = z.infer<typeof LocalPlanSchema>

/**
 * Water on the local sketch. `shape` is a closed outline in sketch units, drawn smooth:
 * a sea against the coast, a river through the quarter, or a lake. Presentation only.
 */
export const LocalWaterSchema = z
  .object({
    kind: z.enum(['sea', 'river', 'lake']),
    name: z.string().min(1),
    shape: z
      .array(z.object({ x: z.number().min(0).max(150), y: z.number().min(0).max(100) }).strict())
      .min(3),
  })
  .strict()

/**
 * The public water a traveller can reach at a stop, or an explicit dry marker.
 *
 * `localMap.water` is drawing, not access: a sea is not a drinking source and a river on
 * the sketch does not say whether a stranger may fill a skin. Access is declared here, so
 * a stop can be dry without the engine guessing from its picture.
 */
export const WaterAccessSchema = z.discriminatedUnion('kind', [
  z
    .object({ kind: z.enum(['river', 'well', 'spring', 'coast']), name: z.string().min(1) })
    .strict(),
  z.object({ kind: z.literal('dry'), note: z.string().min(1) }).strict(),
])
export type WaterAccess = z.infer<typeof WaterAccessSchema>

/**
 * One destination's content in one region phase. A destination without phase states keeps
 * its flat fields, so existing content is not ported twice.
 */
export const DestinationPhaseStateSchema = z
  .object({
    phase: z.string().min(1),
    intro: z.string().min(1).optional(),
    beatArt: z.array(z.string().min(1)).min(1).optional(),
    art: z.string().min(1).optional(),
    /** Places that exist in this phase; omitted means every authored place. */
    places: z.array(z.string()).optional(),
    /** Who is present, and whether at home, visiting or gone. */
    cast: z
      .array(
        z
          .object({
            character: z.string().min(1),
            presence: z.enum(['resident', 'visitor', 'absent']),
            place: z.string().optional(),
          })
          .strict(),
      )
      .optional(),
    routes: z.array(z.string()).optional(),
    eventPools: z.array(z.string()).optional(),
  })
  .strict()

export const SETTLEMENT_SIZES = ['large', 'small'] as const

export const DestinationSchema = z
  .object({
    ...envelope,
    name: z.string().min(1),
    kind: z.enum(['city', 'port', 'village', 'shrine', 'camp', 'ruin', 'quarter']),
    /**
     * Authored settlement size. Only `large` keeps a resident caravan; this is a fact
     * about the place, not a privilege inherited from its kind (ADR-0076).
     */
    size: z.enum(SETTLEMENT_SIZES),
    /** Exploratory illustration ID (`docs/ASSETS.md` §3). Presentation only. */
    art: z.string().min(1).optional(),
    region: z.string().min(1),
    intro: z.string().min(1),
    /** One illustration per introductory beat; the hero remains the place's own picture. */
    beatArt: z.array(z.string().min(1)).min(1).optional(),
    cultures: z.array(z.string()).optional(),
    languages: z.array(z.string()).optional(),
    /**
     * A reference to the currency of account here. Descriptive, never a second purse:
     * prices and the traveller's money stay in weighed silver (ADR-0009, ADR-0035).
     */
    currency: z.string().optional(),
    /** The destination's real position, used to project its map mark. */
    geo: z
      .object({ lon: z.number().min(-180).max(180), lat: z.number().min(-90).max(90) })
      .strict()
      .optional(),
    /** Schematic map position, 0–100 on each axis. Presentation data, not geography. */
    mapPosition: z
      .object({ x: z.number().min(0).max(100), y: z.number().min(0).max(100) })
      .strict()
      .optional(),
    /**
     * The water a person standing here would name. A port needs a sea; a river landing or
     * ford needs its river. Omitted only for a place with no water in its quarter.
     */
    localMap: z.object({ water: LocalWaterSchema }).strict().optional(),
    /**
     * The town's plan, drawn by the quarter sketch whether or not it has water: walls,
     * citadel, streets and mole in the same 0–100 space as its places.
     */
    localPlan: LocalPlanSchema.optional(),
    /** The water a traveller may actually reach here. Required: no stop is silently dry. */
    waterAccess: WaterAccessSchema,
    institutions: z.array(z.string()).optional(),
    cast: z.array(z.string()),
    places: z.array(PlaceSchema),
    /**
     * A daytime pool. It is drawn after exactly one day spent here, by authored weight
     * and cooldown; major events are never drawn from it. Ambient copy is separate.
     */
    day: z
      .object({
        /** The place in daylight, when the hero plate is the road in. */
        art: z.string().min(1).optional(),
        events: z.array(EncounterEntrySchema),
      })
      .strict()
      .optional(),
    /**
     * The place after dark: its own picture and passage, and the encounters that may
     * find the traveller there when a day ends. One fires per night, by authored weight;
     * major events are never drawn here. The night itself is presentation, not state.
     */
    night: z
      .object({
        art: z.string().min(1).optional(),
        text: z.string().min(1),
        /** One illustration per night beat. */
        beatArt: z.array(z.string().min(1)).min(1).optional(),
        events: z.array(EncounterEntrySchema),
      })
      .strict()
      .optional(),
    market: DestinationMarketSchema,
    routes: z.array(z.string()),
    /** Local conditions that alter the place: tense, festival, flooded, ... */
    /** Fired when the player first steps ashore here (and at the start of a new game). */
    onArrival: z.string().min(1).optional(),
    states: z.array(z.string()).optional(),
    /**
     * What an active local state means for the traveller, in plain language. A tag such
     * as "tense" is a mood, not an explanation; this is the sentence under it.
     */
    stateNotes: z.record(z.string().min(1), z.string().min(1)).optional(),
    /**
     * Phase-specific content, selected by the active region phase (ADR-0022).
     * A destination without phase states keeps its flat fields, so the slice is not
     * ported twice. A phase state may narrow the places and routes that exist.
     */
    phaseStates: z.array(DestinationPhaseStateSchema).optional(),
    /** Authored price pressure while a local state is active. */
    stateModifiers: z
      .array(
        z
          .object({
            state: z.string().min(1),
            multiplier: z.number().min(0.1).max(10),
            categories: z.array(z.string()).optional(),
          })
          .strict(),
      )
      .optional(),
  })
  .strict()

export const SupplyCostSchema = z
  .object({
    food: z.int().min(0),
    water: z.int().min(0),
  })
  .strict()

export const TravelModeSchema = z
  .object({
    id: z.string().min(1),
    name: z.string().min(1),
    days: z.int().min(1),
    /**
     * Leagues a day at this mode's own pace. With the route's distance it sets the
     * crossing's length, so a horse or a faster method gives fewer legs.
     */
    pace: z.number().positive().max(100).optional(),
    baseCost: z.int().min(0),
    capacity: z.int().min(1),
    /** The health one departure costs. Omitted means a gentle mode. */
    exertion: z.int().min(0).optional(),
    /** Days of Food and Water one leg of this mode costs, from content. */
    supplies: SupplyCostSchema.optional(),
    /**
     * Who keeps the food and water. A carrier's boat feeds its passengers; an own
     * pace or own caravan spends the traveller's day-counts. Omitted means self.
     */
    suppliedBy: z.enum(['self', 'carrier']).optional(),
    /** Added to the route's hazard chance for this way of travelling. */
    hazardModifier: z.int().min(-50).max(50).optional(),
    description: z.string().min(1),
  })
  .strict()

/** An ordered leg of a corridor: the between-space a route crosses. */
export const RouteSegmentSchema = z
  .object({
    id: z.string().min(1),
    name: z.string().min(1),
    kind: z.enum(['coast', 'open-water', 'approach', 'road', 'river', 'pass']),
    days: z.int().min(1).optional(),
    /** What this leg asks from the day-counts; omitted falls back to the mode. */
    supplies: SupplyCostSchema.optional(),
    notes: z.string().min(1).optional(),
  })
  .strict()

/** A place along the route, optionally carrying an authored stop event. */
export const RouteWaypointSchema = z
  .object({
    id: z.string().min(1),
    name: z.string().min(1),
    kind: z.enum(['anchorage', 'shrine', 'ford', 'pass', 'camp', 'ruin', 'calm']),
    /** Optional real position, used to place the stop on the route map. */
    geo: z
      .object({ lon: z.number().min(-180).max(180), lat: z.number().min(-90).max(90) })
      .strict()
      .optional(),
    afterDays: z.int().min(1),
    description: z.string().min(1),
    event: z.string().min(1).optional(),
    /** When the waypoint is not available, with the reason the traveller is shown. */
    closedWhen: conditionSchema.optional(),
    unavailableNote: z.string().min(1).optional(),
  })
  .strict()

export const ROUTE_RISKS = ['low', 'moderate', 'high'] as const

/** One authored scene a road hazard can resolve into. */
export const HazardOutcomeSchema = z
  .object({
    event: z.string().min(1),
    weight: z.number().min(0),
    /** Reads in the risk note; not a rule by itself. */
    kind: z.enum(['rescue', 'setback', 'grave']).optional(),
  })
  .strict()

/** The seeded chance that a road tests the traveller, and the scenes it can become. */
export const RouteHazardSchema = z
  .object({
    /** Base percent before knowledge, language, ties, health and world pressure. */
    baseChance: z.int().min(0).max(100),
    outcomes: z.array(HazardOutcomeSchema).min(1),
  })
  .strict()

/**
 * A scheduled passage on a corridor: an owner, a cadence, a hold and authored trouble.
 * The cadence is authored, never simulated; the next departure is derived from the day.
 * See ADR-0038.
 */
export const RouteServiceSchema = z
  .object({
    id: z.string().min(1),
    name: z.string().min(1),
    /** One of the route's travel modes. The service cannot invent a way to cross. */
    mode: z.string().min(1),
    /** The end this departure leaves from. Omitted means either end of the corridor. */
    origin: z.string().min(1).optional(),
    owner: z.object({ kind: z.enum(['faction', 'character']), id: z.string().min(1) }).strict(),
    /** Minas of cargo this departure will take. Never more than the mode's hold. */
    capacity: z.int().min(1),
    /** The fare in shekels; omitted means the mode's own base cost. */
    fare: z.int().min(0).optional(),
    /** One departure every `every` days, on days where `day % every === offset`. */
    every: z.int().min(1).max(90),
    offset: z.int().min(0),
    /** Evaluated on the departure day; true means the carrier does not sail. */
    cancelWhen: conditionSchema.optional(),
    cancelNote: z.string().min(1).optional(),
    /** An authored delay to this departure, applied once when the traveller boards. */
    delay: z
      .object({
        when: conditionSchema,
        days: z.int().min(1).max(30),
        note: z.string().min(1).optional(),
      })
      .strict()
      .optional(),
    /** Authored access to this arrangement; omitted means open to every traveller. */
    availableWhen: conditionSchema.optional(),
    /**
     * A visiting merchant's caravan. A small settlement offers it only while
     * `availableWhen` holds; a settlement authored `size: "large"` may keep a resident
     * caravan. Ships are not subject to this rule.
     */
    passing: z.boolean().optional(),
    /** Shown when the arrangement is not open to this traveller. */
    unavailableNote: z.string().min(1).optional(),
    description: z.string().min(1).optional(),
  })
  .strict()

export const RouteSchema = z
  .object({
    ...envelope,
    name: z.string().min(1),
    kind: z.enum(['sea', 'river', 'road', 'pass', 'canyon', 'desert', 'steppe', 'coastal']),
    from: z.string().min(1),
    to: z.string().min(1),
    /** The authored crossing in leagues; days are derived from pace, never written. */
    distance: z.number().positive().max(10000).optional(),
    segments: z.array(RouteSegmentSchema).min(1).optional(),
    waypoints: z.array(RouteWaypointSchema).optional(),
    risk: z.enum(ROUTE_RISKS).optional(),
    modes: z.array(TravelModeSchema).min(1),
    /** Authored scheduled passages; a route with none is taken whenever it is open. */
    services: z.array(RouteServiceSchema).optional(),
    /** Authored closure rule, evaluated when the route is read. */
    closedWhen: conditionSchema.optional(),
    encounters: z.array(EncounterEntrySchema),
    encountersPerJourney: z.object({ min: z.int().min(0), max: z.int().min(0) }).strict(),
    /** Authored gates and tolls. A shut gate explains itself in its own note. */
    gates: z.array(GateSchema).optional(),
    /** Shown when the route is closed. */
    closureNote: z.string().optional(),
    /**
     * The `variant` of the setting-out beat this crossing opens with. Omitted means the pool
     * chooses by band and ground, which drew the same beat for every short crossing
     * (M9q-T14, 2026-12-14).
     */
    departureVariant: z.string().min(1).optional(),
    /** The scene shown if exertion leaves the traveller with nothing in reserve. */
    exhaustionDialogue: z.string().min(1).optional(),
    /** A road's own chance of trouble, resolved once per journey. */
    hazard: RouteHazardSchema.optional(),
    /**
     * Authored seasonal availability. A closed season reads through the same `routeProblem`
     * path as any other closure, with the reason the designer wrote.
     */
    seasonality: z
      .array(
        z
          .object({
            season: z.string().min(1),
            state: z.enum(['open', 'risky', 'closed']).optional(),
            note: z.string().min(1).optional(),
          })
          .strict(),
      )
      .optional(),
  })
  .strict()

export const GOOD_CATEGORIES = [
  'food',
  'textile',
  'metal',
  'timber',
  'ceramic',
  'luxury',
  'aromatic',
  'livestock',
  'tool',
  'writing',
] as const

export const GoodSchema = z
  .object({
    ...envelope,
    name: z.string().min(1),
    /** Thumbnail for the market and cargo lists (`docs/ASSETS.md` §3). Presentation only. */
    art: z.string().min(1),
    category: z.enum(GOOD_CATEGORIES),
    weight: z.int().min(0),
    fragile: z.boolean().optional(),
    perishable: z.boolean().optional(),
    /**
     * This good is taken in place of another at a share of that good's local price. The
     * relation is directional: a stall that buys copper may take bronze scrap as copper,
     * not the other way round. A market takes a substitute only when it does not trade the
     * good itself, so a listed good is always bought at its own price.
     */
    substitutes: z
      .array(
        z
          .object({
            good: z.string().min(1),
            ratio: z.number().min(0.1).max(1),
          })
          .strict(),
      )
      .optional(),
    /** Days a perishable stays good. A declaration for now, not a spoil clock. */
    keepsDays: z.int().min(1).optional(),
    description: z.string().optional(),
  })
  .strict()

export const OBJECT_KINDS = ['writing', 'seal', 'token', 'relic', 'tool', 'vessel'] as const
export const OBJECT_CONDITIONS = ['sound', 'worn', 'damaged', 'broken'] as const

/**
 * Who or what holds an object. The player is one holder without an id; a character, a
 * faction or a place names the thing that holds it. A place holder is a location.
 */
export const ObjectHolderSchema = z
  .object({
    kind: z.enum(['player', 'character', 'faction', 'place']),
    id: z.string().min(1).optional(),
  })
  .strict()
  .refine((holder) => holder.kind === 'player' || holder.id !== undefined, {
    message: 'a non-player holder needs an id',
  })

/**
 * A thing that can be held, carried, shown or lost: a tablet, seal, token or relic. It is
 * not cargo: it has no weight and no price. The authored placement is its starting truth;
 * later movement is saved as an override (ADR-0043).
 */
export const ObjectSchema = z
  .object({
    ...envelope,
    name: z.string().min(1),
    description: z.string().min(1),
    kind: z.enum(OBJECT_KINDS),
    /** Starting holder, or `location` for an object left at a destination. */
    holder: ObjectHolderSchema.optional(),
    location: z.string().min(1).optional(),
    condition: z.enum(OBJECT_CONDITIONS).optional(),
  })
  .strict()
  .refine((object) => !(object.holder !== undefined && object.location !== undefined), {
    message: 'an object starts with a holder or a location, not both',
  })

/** Who carries it after play has moved it. Saved only where it differs from the definition. */
export const ObjectStateSchema = z
  .object({
    id: z.string().min(1),
    holder: ObjectHolderSchema.optional(),
    location: z.string().min(1).optional(),
    condition: z.enum(OBJECT_CONDITIONS).optional(),
  })
  .strict()
  .refine((object) => !(object.holder !== undefined && object.location !== undefined), {
    message: 'a held object cannot also be at a location',
  })

export const CURRENCY_BASES = ['silver', 'copper', 'barley', 'gold'] as const

/**
 * A unit of account, not a purse.
 *
 * The traveller keeps one ledger of weighed silver on every shore (ADR-0009). A currency
 * names what a place weighs, what it will take, and how its units compare, for the
 * reader's sake; nothing here converts, rounds or changes a price. There is no coinage in
 * this period and the registry refuses a currency that claims otherwise (ADR-0035).
 */
export const CurrencySchema = z
  .object({
    ...envelope,
    name: z.string().min(1),
    basis: z.enum(CURRENCY_BASES),
    /** Units people count in, each weighed against the traveller's shekel ledger. */
    units: z
      .array(
        z
          .object({
            name: z.string().min(1),
            shekels: z.number().positive(),
            note: z.string().min(1).optional(),
          })
          .strict(),
      )
      .min(1),
    /** Whether the place strikes coin. False here; the registry refuses true. */
    coinage: z.boolean(),
    /** What is taken here, in plain language. */
    acceptance: z.array(z.string().min(1)).min(1),
    /** How units are weighed against one another: convention, never a rate the engine uses. */
    exchange: z.array(z.string().min(1)).optional(),
    /** One line for the market header. */
    note: z.string().min(1),
  })
  .strict()

export const EconomyBandSchema = z
  .object({
    /** One band names a good or a category, never both. */
    good: z.string().min(1).optional(),
    category: z.enum(GOOD_CATEGORIES).optional(),
    min: z.int().min(1),
    max: z.int().min(1),
  })
  .strict()
  .refine((band) => (band.good === undefined) !== (band.category === undefined), {
    message: 'a band names a good or a category, not both',
  })
  .refine((band) => band.min <= band.max, { message: 'a band min is above its max' })

/**
 * What a region makes, what it buys, and the band each good's base price should sit in.
 * The profile declares intent; the authored `basePrice` remains the number, and the
 * registry checks it inside the band (ADR-0036). No multiplier is added here.
 */
export const RegionalEconomySchema = z
  .object({
    ...envelope,
    name: z.string().min(1),
    region: z.string().min(1),
    currency: z.string().min(1),
    produces: z.array(z.string().min(1)).optional(),
    consumes: z.array(z.string().min(1)).optional(),
    bands: z.array(EconomyBandSchema).min(1),
  })
  .strict()

// --- contracts ------------------------------------------------------------

export const CONTRACT_KINDS = ['delivery', 'procurement', 'escort', 'letter', 'find-buyer'] as const
export type ContractKind = (typeof CONTRACT_KINDS)[number]

const ContractGoodsSchema = z.object({ item: z.string().min(1), quantity: z.int().min(1) }).strict()

export const ContractTermsSchema = z
  .object({
    /** The first matching term wins; the last term must be unconditional. */
    when: conditionSchema.optional(),
    reward: z.int().min(0),
    deadlineDays: z.int().min(1).max(365),
    penalty: z.int().min(0).optional(),
  })
  .strict()

const contractBase = {
  ...envelope,
  name: z.string().min(1),
  issuer: FactionPartySchema,
  summary: z.string().min(1),
  /**
   * Days from acceptance after which an open contract fails (ADR-0054). Not every
   * contract has one; without it only the deadline prices a broken promise.
   */
  pointOfNoReturnDays: z.int().min(1).max(365).optional(),
  /** How the contract comes out of the collapse (ADR-0056). */
  postCollapseFate: z.enum(['kept', 'lost', 'changed']).optional(),
  /**
   * A repeatable job may be signed again once its record is closed: acceptance clears the
   * closed record, so the ledger keeps one row per job rather than a history (ADR-0103).
   * Only a job whose reason survives its own ending should carry it.
   */
  repeatable: z.boolean().optional(),
  terms: z.array(ContractTermsSchema).min(1),
  onAccept: z.array(effectSchema).max(20).optional(),
  onComplete: z.array(effectSchema).max(20).optional(),
  onFail: z.array(effectSchema).max(20).optional(),
}

export const ContractSchema = z.discriminatedUnion('kind', [
  z
    .object({
      ...contractBase,
      kind: z.literal('delivery'),
      goal: z
        .object({
          goods: z.array(ContractGoodsSchema).min(1),
          destination: z.string().min(1),
          recipient: z.string().min(1),
        })
        .strict(),
    })
    .strict(),
  z
    .object({
      ...contractBase,
      kind: z.literal('procurement'),
      goal: z
        .object({
          goods: z.array(ContractGoodsSchema).min(1),
          destination: z.string().min(1),
          recipient: z.string().min(1),
        })
        .strict(),
    })
    .strict(),
  z
    .object({
      ...contractBase,
      kind: z.literal('escort'),
      goal: z.object({ character: z.string().min(1), destination: z.string().min(1) }).strict(),
    })
    .strict(),
  z
    .object({
      ...contractBase,
      kind: z.literal('letter'),
      goal: z
        .object({
          pass: z.string().min(1),
          recipient: z.string().min(1),
          destination: z.string().min(1),
        })
        .strict(),
    })
    .strict(),
  z
    .object({
      ...contractBase,
      kind: z.literal('find-buyer'),
      goal: z
        .object({
          goods: z.array(ContractGoodsSchema).min(1),
          buyer: z.string().min(1),
          destination: z.string().min(1),
        })
        .strict(),
    })
    .strict(),
])

export type ContractTerms = z.infer<typeof ContractTermsSchema>
export type ContractDef = z.infer<typeof ContractSchema>

export const ConflictEntitySchema = ConflictDefSchema.extend({
  pack: z.string().min(1).optional(),
  contentVersion: z.int().min(0).optional(),
  tags: z.array(z.string()).optional(),
  provenance: ProvenanceSchema,
  art: z.string().min(1).optional(),
}).strict()

export type ConflictEntity = z.infer<typeof ConflictEntitySchema>

export const AFFLICTION_KINDS = ['thirst', 'hunger', 'wound', 'fever', 'poison', 'curse'] as const

/**
 * A lasting condition on the traveller, not a meter. It is cured by an authored tag:
 * `town`, `rest`, `water`, `healer`, `antidote`, `shrine`. A scene or place applies the
 * tag; it never edits state directly.
 */
export const AfflictionSchema = z
  .object({
    ...envelope,
    name: z.string().min(1),
    kind: z.enum(AFFLICTION_KINDS),
    severity: z.enum(['light', 'grave']),
    description: z.string().min(1),
    /** Tags that remove it. At least one, so every affliction has a remedy. */
    treatments: z.array(z.enum(TREATMENT_TAGS)).min(1),
    /** Plain-language hint for the Status screen. */
    remedyNote: z.string().min(1).optional(),
    /** What a day with this condition feels like, shown in the daily report. */
    daily: z.string().min(1).optional(),
    /** How it arrives; shown on the day the condition first appears. */
    onset: z.string().min(1).optional(),
    /** How it lifts; shown on the day it is treated. */
    recovery: z.string().min(1).optional(),
  })
  .strict()

// --- people ---------------------------------------------------------------

/**
 * A character's want is a scene hook, not a mood. `scene` names the dialogue that puts
 * the want under pressure; `stake` says what it costs them to lose it. The slice's
 * recurring cast must use this shape, and `pnpm model:check` proves the scene exists.
 */
export const CharacterWantSchema = z
  .object({
    id: z.string().min(1),
    text: z.string().min(1),
    stake: z.string().min(1),
    scene: z.string().min(1),
  })
  .strict()

/** How a character sounds, in rules a linter can read. */
export const CharacterVoiceSchema = z
  .object({
    register: z.string().min(1),
    address: z.array(z.string()).optional(),
    tics: z.array(z.string()).optional(),
    avoid: z.array(z.string()).optional(),
    /** The longest sentence this character would say, in words. Checked by `prose:lint`. */
    maxSentenceWords: z.int().min(6).max(80).optional(),
    sampleLines: z.array(z.string().min(1)).min(3).max(3),
  })
  .strict()

export const CharacterTieSchema = z
  .object({
    character: z.string().min(1),
    kind: z.enum(['kin', 'patron', 'debtor', 'rival', 'neighbor']),
  })
  .strict()

/** Where a person stands in a household or an institution. It can change by event. */
export const CharacterPositionSchema = z
  .object({
    role: z.string().min(1),
    rank: z.string().optional(),
    institution: z.string().optional(),
  })
  .strict()

/** A tie that is not a team: loyalty, debt, fear and affection can coexist. */
export const AllegianceSchema = z
  .object({
    kind: z.enum(['loyalty', 'debt', 'fear', 'affection']),
    faction: z.string().optional(),
    character: z.string().optional(),
    household: z.string().optional(),
  })
  .strict()

/**
 * What a person is known for, by region, faction and social stratum. A key is a region id,
 * a faction id, or `stratum:<name>`; the value is a coarse band, not a score to grind.
 */
export const CharacterFameSchema = z.record(z.string(), z.int().min(-5).max(5))

/** Values, prejudices and a grievance: the part of a person that decides what is wrong. */
export const WorldviewSchema = z
  .object({
    values: z.array(z.string()).optional(),
    prejudices: z.array(z.string()).optional(),
    taboos: z.array(z.string()).optional(),
    grievance: z.string().optional(),
  })
  .strict()

/**
 * Where a person is, and why. A resident has a default entry; a visitor has an explicit
 * one. A move between destinations must be reachable by a route in the time allowed.
 */
export const ItineraryEntrySchema = z
  .object({
    from: z.string().min(1),
    to: z.string().optional(),
    location: z.string().min(1),
    reason: z.enum(['resident', 'trade', 'family', 'exile', 'pilgrimage', 'posting', 'captivity']),
    route: z.string().optional(),
    conditions: conditionSchema.optional(),
  })
  .strict()

export type ItineraryEntry = z.infer<typeof ItineraryEntrySchema>
export type ReactionRule = z.infer<typeof ReactionRuleSchema>
export type CharacterPosition = z.infer<typeof CharacterPositionSchema>
export type Allegiance = z.infer<typeof AllegianceSchema>

/** The closed vocabulary a character may respond with. Nothing is generated at runtime. */
export const REACTION_RESPONSES = [
  'welcome',
  'bargain',
  'flee',
  'report',
  'hide',
  'help',
  'challenge',
  'refuse',
  'warn',
  'remember',
] as const

/** How a character answers an event, a fact, an arrival or news. Authored, never improvised. */
export const ReactionRuleSchema = z
  .object({
    id: z.string().min(1),
    /** An event or fact id, or one of the three structural moments. */
    trigger: z.string().min(1),
    conditions: conditionSchema.optional(),
    response: z.enum(REACTION_RESPONSES),
    effects: z.array(effectSchema).optional(),
    memory: z
      .object({
        fact: z.string().min(1),
        belief: z.enum(['believed', 'doubted', 'disbelieved']),
      })
      .strict()
      .optional(),
  })
  .strict()

/** The structural moments a reaction rule may fire on, rather than a content id. */
export const REACTION_MOMENTS = [
  'player-arrives',
  'player-leaves',
  'news-arrives',
  'promise-broken',
] as const

/**
 * Why a character places the traveller (M6-T07). Every basis is mundane: a face, a
 * family story, an object, a name, a resemblance, or a ritual. Divinity is a claim a
 * character can make, never a confirmation the engine grants.
 */
export const RECOGNITION_BASES = [
  'met-before',
  'family-story',
  'token',
  'name',
  'resemblance',
  'ritual',
] as const

export const RECOGNITION_OUTCOMES = [
  'recognises-person',
  'recognises-name',
  'mistakes-identity',
  'claims-divine',
] as const

/**
 * A recognition is authored: the character, the basis, the condition, and what they say.
 * `via` records the fact or object a family story or token depends on, so validation can
 * prove the recognition has something the player could eventually understand (ADR-0025).
 */
export const RecognitionRuleSchema = z
  .object({
    id: z.string().min(1),
    basis: z.enum(RECOGNITION_BASES),
    via: z
      .object({
        fact: z.string().min(1).optional(),
        item: z.string().min(1).optional(),
      })
      .strict()
      .optional(),
    /** Only for `met-before`: recognition needs an older meeting to remember. */
    minYearsSinceMeeting: z.int().min(0).optional(),
    requires: conditionSchema.optional(),
    outcome: z.enum(RECOGNITION_OUTCOMES),
    /** A `claims-divine` rule must record the ambiguity it rests on (ADR-0025). */
    ambiguity: z.string().min(1).optional(),
    effects: z.array(effectSchema).optional(),
    memory: z
      .object({
        fact: z.string().min(1),
        belief: z.enum(['believed', 'doubted', 'disbelieved']).optional(),
      })
      .strict()
      .optional(),
  })
  .strict()

/** What a family passes down when a later generation takes over (M6-T06). */
const FAMILY_INHERITANCE_KINDS = [
  'name',
  'trade',
  'debt',
  'object',
  'story',
  'relationship',
] as const

/** One authored generation of one authored family. Members are named, never generated. */
export const GenerationSchema = z
  .object({
    index: z.int().min(1),
    members: z.array(z.string().min(1)).min(1),
    /** The day this generation takes over. The first generation may open the world. */
    from: gameDateSchema.optional(),
    notes: z.string().optional(),
  })
  .strict()

/**
 * What a generation inherits from its predecessor: a name, a trade, a debt, an object, a
 * family story, or a reframed relationship with the traveller. Effects are authored; the
 * engine only applies them once and records that it did.
 */
export const InheritanceRuleSchema = z
  .object({
    id: z.string().min(1),
    kind: z.enum(FAMILY_INHERITANCE_KINDS),
    from: z.string().min(1),
    to: z.string().min(1),
    /** A name, a trade, or an object the inheritor takes up. */
    value: z.string().optional(),
    effects: z.array(effectSchema).optional(),
    /** What the inheritor is told about the family's history. */
    memory: z
      .object({
        fact: z.string().min(1),
        belief: z.enum(['believed', 'doubted', 'disbelieved']).optional(),
      })
      .strict()
      .optional(),
    text: z.string().min(1).optional(),
  })
  .strict()

export const FamilySchema = z
  .object({
    ...envelope,
    name: z.string().min(1),
    home: z.string().min(1),
    generations: z.array(GenerationSchema).min(1),
    inheritance: z.array(InheritanceRuleSchema).optional(),
  })
  .strict()

/**
 * The pools a storylet may belong to (M6-T08). A destination needs each of the five
 * local pools; a route needs `road`. A storylet is an event whose `kind` is `storylet`.
 */
export const STORYLET_POOLS = ['arrival', 'market', 'harbor', 'road', 'temple', 'evening'] as const
export type StoryletPool = (typeof STORYLET_POOLS)[number]

/** The ground a road encounter can be drawn on, one per authored leg kind. */
export const TRAVEL_GROUNDS = ['road', 'river', 'pass', 'coast', 'open-water', 'approach'] as const
export type TravelGround = (typeof TRAVEL_GROUNDS)[number]

/** Effects a storylet may never carry: they belong to arcs and the world's own history. */
export const STORYLET_FORBIDDEN_EFFECTS = [
  'destinationState',
  'migration',
  'characterStatus',
  'arc',
  'advanceTime',
] as const

export const CharacterKnowledgeSchema = z
  .object({
    fact: z.string().min(1),
    belief: z.enum(['believed', 'doubted', 'disbelieved']).optional(),
  })
  .strict()

export const CharacterSchema = z
  .object({
    ...envelope,
    name: z.string().min(1),
    pronunciation: z.string().optional(),
    /** Exploratory portrait ID (`docs/ASSETS.md` §3). Presentation only. */
    art: z.string().min(1).optional(),
    culture: z.string().optional(),
    languages: z.array(z.string()),
    home: z.string().min(1),
    tier: z.enum(['major', 'recurring', 'local', 'ambient']),
    roles: z.array(z.string()),
    dialogue: z.string().optional(),
    /** A different conversation in a given destination, for characters who travel. */
    dialogueByDestination: z.record(z.string(), z.string()).optional(),
    /** Object wants for the recurring cast; plain strings remain valid for walk-ons. */
    wants: z.array(z.union([z.string().min(1), CharacterWantSchema])).optional(),
    fears: z.array(z.string()).optional(),
    contradiction: z.string().optional(),
    voice: CharacterVoiceSchema.optional(),
    ties: z.array(CharacterTieSchema).optional(),
    knowledge: z.array(CharacterKnowledgeSchema).optional(),
    /**
     * A recurring character who will speak for the traveller, for a fee. The pairs are
     * validated against the language registry; acting as an interpreter stays authored.
     */
    interpreter: z
      .object({
        pairs: z
          .array(z.object({ from: z.string().min(1), to: z.string().min(1) }).strict())
          .min(1),
        fee: z.int().min(0),
        note: z.string().optional(),
      })
      .strict()
      .optional(),
    /** Scenes this character appears in, for coverage; checked by `model:check`. */
    appearances: z.array(z.string()).optional(),
    /** Destinations where this character can be met. */
    presence: z.array(z.string()).optional(),
    /** A household or family id, for inheritance and succession. */
    household: z.string().optional(),
    /** The family whose generations this character belongs to, if any. */
    family: z.string().optional(),
    /** The day this person was born. A person not yet born is not present anywhere. */
    born: gameDateSchema.optional(),
    /** Authored ways this person can place the traveller. */
    recognitionRules: z.array(RecognitionRuleSchema).optional(),
    position: CharacterPositionSchema.optional(),
    allegiances: z.array(AllegianceSchema).optional(),
    fame: CharacterFameSchema.optional(),
    worldview: WorldviewSchema.optional(),
    /** A one-line appearance brief for the dossier, not a generated face. */
    appearance: z.string().optional(),
    /** Where this person is, and why. Empty means resident at `home`. */
    itinerary: z.array(ItineraryEntrySchema).optional(),
    /** Arcs this character can carry. Each id must resolve to an `arcs/` entity. */
    arcs: z.array(z.string()).optional(),
    reactionRules: z.array(ReactionRuleSchema).optional(),
  })
  .strict()

// --- narrative content ----------------------------------------------------

export const EventScopeSchema = z
  .object({
    regions: z.array(z.string()).optional(),
    destinations: z.array(z.string()).optional(),
    routes: z.array(z.string()).optional(),
    /** Waypoints are addressed by `routeId#waypointId`, so a stop can own an event. */
    waypoints: z.array(z.string()).optional(),
  })
  .strict()

export const FollowUpSchema = z
  .object({
    event: z.string().min(1),
    inDays: z.int().min(0).optional(),
    /** A follow-up that never becomes true is an orphan; the validator reports it. */
    conditions: conditionSchema.optional(),
  })
  .strict()

export const EventSchema = z
  .object({
    ...envelope,
    kind: z.enum(['world', 'regional', 'local', 'character', 'storylet']),
    title: z.string().min(1),
    description: z.string().optional(),
    /** An eligible window. Outside it the event can never fire. */
    dateRange: z
      .object({ from: gameDateSchema, to: gameDateSchema.optional() })
      .strict()
      .optional(),
    scope: EventScopeSchema.optional(),
    conditions: conditionSchema,
    /** Higher fires first; equal priorities resolve by ID. */
    priority: z.int(),
    major: z.boolean(),
    once: z.boolean().optional(),
    cooldownDays: z.int().min(0).optional(),
    /** Which storylet pool this event belongs to; required for `kind: "storylet"`. */
    pool: z.enum(STORYLET_POOLS).optional(),
    /**
     * Generated travel: the archetype this event is one variant of, the variant's own
     * name, the ground it may be drawn on, and whether it needs a patrol's pressure or
     * an authored thread. The route deck names variants; the generator groups them by
     * archetype so a leg draws from a deck rather than a flat table.
     */
    archetype: z.string().min(1).optional(),
    variant: z.string().min(1).optional(),
    ground: z.array(z.enum(TRAVEL_GROUNDS)).min(1).optional(),
    placement: z.enum(['patrol', 'scripted']).optional(),
    /** The dialogue node a variant opens on; defaults to the dialogue's own start. */
    sceneNode: z.string().min(1).optional(),
    scene: z.string().optional(),
    /** A scene event stages where it happens. It fires only from that place. */
    place: z.string().min(1).optional(),
    /** Why a scene must stage `anywhere`; the reader is shown no empty theatre. */
    placeReason: z.string().min(1).optional(),
    cast: z.array(z.string()).optional(),
    effects: z.array(effectSchema),
    /** The closed propagation vocabulary. Ordered, applied breadth-first. */
    propagation: z.array(PropagationSchema).optional(),
    journal: z.string().nullable().optional(),
    followUps: z.array(FollowUpSchema).optional(),
    /** Presentation only, like every other asset reference. */
    art: z.string().min(1).optional(),
    audio: z.string().min(1).optional(),
  })
  .strict()
  .superRefine((event, ctx) => {
    if (event.kind === 'storylet') {
      if (!event.pool) {
        ctx.addIssue({ code: 'custom', path: ['pool'], message: 'a storylet must name its pool' })
      }
      if (!event.tags || event.tags.length === 0) {
        ctx.addIssue({ code: 'custom', path: ['tags'], message: 'a storylet must name its tags' })
      }
      if (event.major) {
        ctx.addIssue({ code: 'custom', path: ['major'], message: 'a storylet cannot be major' })
      }
      for (const effect of event.effects) {
        const name = Object.keys(effect)[0] ?? ''
        if ((STORYLET_FORBIDDEN_EFFECTS as readonly string[]).includes(name)) {
          ctx.addIssue({
            code: 'custom',
            path: ['effects'],
            message: `a storylet may not "${name}": it cannot change phase, control or a major status`,
          })
        }
      }
    } else if (event.pool) {
      ctx.addIssue({ code: 'custom', path: ['pool'], message: 'only a storylet names a pool' })
    }
    const travel = Boolean(
      event.archetype || event.variant || event.ground || event.placement || event.sceneNode,
    )
    if (travel) {
      if (event.pool !== 'road') {
        ctx.addIssue({
          code: 'custom',
          path: ['pool'],
          message: 'a generated road encounter must name the road pool',
        })
      }
      if (!event.archetype || !event.variant || !event.ground) {
        ctx.addIssue({
          code: 'custom',
          path: ['archetype'],
          message: 'a road variant names its archetype, its variant and its ground',
        })
      }
      if (event.placement && !event.archetype) {
        ctx.addIssue({
          code: 'custom',
          path: ['placement'],
          message: 'a patrol or a scripted encounter belongs to an archetype',
        })
      }
      if (event.sceneNode && !event.scene) {
        ctx.addIssue({
          code: 'custom',
          path: ['sceneNode'],
          message: 'a scene node without a scene names nowhere to stand',
        })
      }
    }
  })

/**
 * One short piece of time-of-day copy. Ambient observations are presentation only: they
 * never change state, fire scenes or assert world truth. The seed and date choose one;
 * the player never has to answer a card to get on with the day.
 */
export const AMBIENT_CONTEXTS = ['day', 'night', 'travel'] as const
export type AmbientContext = (typeof AMBIENT_CONTEXTS)[number]

export const AmbientObservationSchema = z
  .object({
    ...envelope,
    context: z.enum(AMBIENT_CONTEXTS),
    /** Cultures whose people would say this. At least one is required. */
    cultures: z.array(z.string()).min(1),
    scope: EventScopeSchema.optional(),
    conditions: conditionSchema.optional(),
    weight: z.number().min(0),
    /** Used to avoid the same tone twice in a row. */
    tags: z.array(z.string()).optional(),
    text: z.string().min(1),
    /** One plate per prose beat. Ambient copy is short by design. */
    beatArt: z.array(z.string().min(1)).min(1),
  })
  .strict()
  .superRefine((entry, ctx) => {
    const beats = splitBeats(entry.text).length
    if (beats > 2) {
      ctx.addIssue({
        code: 'custom',
        message: 'ambient copy may have at most two beats',
        path: ['text'],
      })
    }
    if (entry.beatArt.length !== beats) {
      ctx.addIssue({
        code: 'custom',
        message: `beatArt has ${entry.beatArt.length} plates for ${beats} prose beats`,
        path: ['beatArt'],
      })
    }
  })

/**
 * What an answer does dramatically. A scene of pure probing reads as an interview; the
 * model check requires at least one answer that reveals, bargains, helps, refuses, costs
 * or deflects. The tag is authored, never inferred from the text.
 */
export const CHOICE_INTENTS = [
  'probe',
  'reveal',
  'bargain',
  'help',
  'refuse',
  'deflect',
  'cost',
] as const
export type ChoiceIntent = (typeof CHOICE_INTENTS)[number]

/**
 * The scene's dramatic contract. Prose cannot be checked for quality, but a scene that
 * cannot name its goal, obstacle, turn and stakes is structurally shallow. Required on
 * recurring and major graphs; the editor can still show a walk-on without one.
 */
export const SceneContractSchema = z
  .object({
    goal: z.string().min(1),
    obstacle: z.string().min(1),
    turn: z.string().min(1),
    stakes: z.string().min(1),
    /** The character want this scene puts under pressure, by id. */
    want: z.string().min(1).optional(),
    /** The earlier fact this scene answers: `flag:`, `journal:`, `deed:` or `relationship:`. */
    callback: z.string().min(1).optional(),
  })
  .strict()

/** The six practical families a situation route can read (ways-through.md §2). */
export const SITUATION_FAMILIES = [
  'silver',
  'speech',
  'knowledge',
  'craft',
  'force',
  'providence',
] as const

export type SituationFamily = (typeof SITUATION_FAMILIES)[number]

/** A route names a real node and choice in the dialogue that stages the situation. */
export const SituationRouteSchema = z
  .object({
    node: z.string().min(1),
    choice: z.string().min(1),
    family: z.enum(SITUATION_FAMILIES),
    /** The means this route reads: a reserve, a language tier, a relation, silver… */
    reads: z.string().min(1),
    /** What taking it costs, in the same plain words the scene shows. */
    cost: z.string().min(1),
    consequence: z.string().min(1).optional(),
  })
  .strict()

/** A time-critical situation states the day and what changes when it passes. */
export const SituationDeadlineSchema = z
  .object({
    when: z.string().min(1),
    consequence: z.string().min(1),
  })
  .strict()

/**
 * A situation authored on the scene that stages it (ADR-0044). The block names the anchor,
 * its routes and its exit by stable ids; coverage reads it instead of a parallel list.
 * Deferral is not a field: the scene writes a flag or journal trace and the beat stays
 * current until its authored ending condition holds.
 */
export const SituationSchema = z
  .object({
    anchor: z.union([
      z.object({ arc: z.string().min(1), beat: z.string().min(1) }).strict(),
      z.object({ contract: z.string().min(1) }).strict(),
    ]),
    kind: z.enum(['deferrable', 'time-critical']),
    deadline: SituationDeadlineSchema.optional(),
    exit: z
      .object({
        node: z.string().min(1),
        choice: z.string().min(1),
        /** Where the player returns, in plain words a scene or journal line can show. */
        returnTo: z.string().min(1).optional(),
        /** The journal entry or counsel line that leaves a visible trace. */
        trace: z.string().min(1).optional(),
      })
      .strict(),
    routes: z.array(SituationRouteSchema).min(1),
    preparation: z
      .array(z.object({ family: z.enum(SITUATION_FAMILIES), path: z.string().min(1) }).strict())
      .optional(),
  })
  .strict()
  .superRefine((situation, ctx) => {
    if (situation.kind === 'time-critical' && !situation.deadline) {
      ctx.addIssue({
        code: 'custom',
        path: ['deadline'],
        message: 'a time-critical situation must state its deadline and consequence',
      })
    }
    const routeKeys = situation.routes.map((route) => `${route.node}/${route.choice}`)
    if (new Set(routeKeys).size !== routeKeys.length) {
      ctx.addIssue({ code: 'custom', path: ['routes'], message: 'routes must be unique' })
    }
    if (routeKeys.includes(`${situation.exit.node}/${situation.exit.choice}`)) {
      ctx.addIssue({
        code: 'custom',
        path: ['exit'],
        message: 'the exit cannot also be a route',
      })
    }
  })

export const DialogueChoiceSchema = z
  .object({
    /** Stable, human-readable id within the node. Scenarios address choices by it. */
    id: z.string().min(1).optional(),
    /** Dramatic function, used by `model:check` to reject interview-only scenes. */
    intent: z.enum(CHOICE_INTENTS).optional(),
    text: z.string().min(1),
    conditions: conditionSchema.optional(),
    effects: z.array(effectSchema).optional(),
    /** What the world visibly does with the answer, once the scene closes. */
    outcome: z.string().min(1).optional(),
    /** `null` or omitted ends the conversation. */
    next: z.string().nullable().optional(),
    /** Enter another conversation directly once this answer is taken. */
    nextDialogue: z.string().optional(),
    /** Optional journal entry added when the choice is taken. */
    journal: z.string().optional(),
    /** Why this answer is unavailable, written for the player. */
    unavailableNote: z.string().min(1).optional(),
    /** Hide a secret answer entirely when its conditions fail; public locks stay visible. */
    hiddenWhenUnavailable: z.boolean().optional(),
  })
  .strict()

export const DialogueNodeSchema = z
  .object({
    text: z.string().min(1),
    textByLanguage: z.record(z.string(), z.record(z.string(), z.string())).optional(),
    /** Exploratory illustration ID for this beat (`docs/ASSETS.md` §3). Presentation only. */
    art: z.string().min(1).optional(),
    /** One illustration per prose beat, in order. Every beat must name its own plate. */
    beatArt: z.array(z.string().min(1)).min(1).optional(),
    choices: z.array(DialogueChoiceSchema),
    /** Another graph to enter when the choices resolve. */
    nextDialogue: z.string().optional(),
    /**
     * A probe-only node may close the scene instead of returning to its hub, but it has
     * to say so. `model:check` refuses a dead end that is neither.
     */
    ending: z.boolean().optional(),
    /**
     * Under a counsel hub: the authored gate or promise thread this node answers. The
     * declaration lives with the prose, so coverage is read from the graph rather than
     * from a parallel list (ADR-0031).
     */
    resolves: z.string().min(1).optional(),
  })
  .strict()
  .superRefine((node, ctx) => {
    if (node.beatArt) {
      const beats = splitBeats(node.text).length
      if (node.beatArt.length !== beats) {
        ctx.addIssue({
          code: 'custom',
          message: `beatArt has ${node.beatArt.length} plates for ${beats} prose beats`,
          path: ['beatArt'],
        })
      }
    }
    for (const [language, variants] of Object.entries(node.textByLanguage ?? {})) {
      for (const [tier, text] of Object.entries(variants)) {
        const beats = splitBeats(text).length
        const plates = node.beatArt?.length ?? 0
        if (node.beatArt && plates !== beats) {
          ctx.addIssue({
            code: 'custom',
            message: `beatArt has ${plates} plates for ${beats} beats in ${language}/${tier}`,
            path: ['textByLanguage', language, tier],
          })
        }
      }
    }
    const ids = node.choices.flatMap((choice) => (choice.id ? [choice.id] : []))
    if (new Set(ids).size !== ids.length) {
      ctx.addIssue({ code: 'custom', message: 'choice ids must be unique within a node' })
    }
  })

/**
 * Standing counsel: what a person who knows the road tells a traveller who asks.
 *
 * The advice is authored prose inside the same graph, reached from a single option the
 * engine offers at the top of the conversation. It is deliberately not a mechanic: an
 * advice answer may carry no money, goods, flags, journal entries, promises or schedules,
 * so counsel can never become a shortcut through a thread.
 *
 * Counsel is a conversation, not a list. The option opens a hub node, and each answer the
 * hub reaches declares the gate or promise it resolves on that node's own `resolves` field.
 * There is deliberately no separate list of threads: `model:check` reads coverage off the
 * nodes, refuses a node of the ordinary conversation or a node the hub cannot reach, and
 * refuses to ship a gate or promise no answer node names.
 */
export const CounselSchema = z
  .object({
    /** The option at the top of the conversation, in the speaker's own voice. */
    ask: z.string().min(1),
    /** The hub node the option opens. Its questions lead to the answer nodes. */
    node: z.string().min(1),
    /** When present, the counsel option is offered only while this condition holds. */
    when: conditionSchema.optional(),
  })
  .strict()

export const DialogueSchema = z
  .object({
    ...envelope,
    speaker: z.string().optional(),
    /** Advice this speaker will repeat for a traveller who does not know what to do. */
    counsel: CounselSchema.optional(),
    start: z.string().min(1),
    /** The scene's dramatic contract; required for recurring and major dialogue. */
    scene: SceneContractSchema.optional(),
    /** The situation this scene stages, if it is a decision point (ADR-0044). */
    situation: SituationSchema.optional(),
    /**
     * Alternate openings, first match wins. This is how a character remembers an earlier
     * scene: after the player has done something, the conversation opens elsewhere.
     */
    entries: z
      .array(z.object({ when: conditionSchema, node: z.string().min(1) }).strict())
      .optional(),
    nodes: z.record(z.string(), DialogueNodeSchema),
  })
  .strict()
  .superRefine((dialogue, ctx) => {
    const situation = dialogue.situation
    if (!situation) return
    const refs = [
      { node: situation.exit.node, choice: situation.exit.choice, path: ['exit'] },
      ...situation.routes.map((route) => ({
        node: route.node,
        choice: route.choice,
        path: ['routes'],
      })),
    ]
    for (const ref of refs) {
      const node = dialogue.nodes[ref.node]
      if (!node) {
        ctx.addIssue({
          code: 'custom',
          path: ref.path,
          message: `situation names missing node "${ref.node}"`,
        })
        continue
      }
      if (!node.choices.some((choice) => choice.id === ref.choice)) {
        ctx.addIssue({
          code: 'custom',
          path: ref.path,
          message: `situation names missing choice "${ref.node}/${ref.choice}"`,
        })
      }
    }
  })

export const JournalSchema = z
  .object({
    ...envelope,
    title: z.string().min(1),
    text: z.string().min(1),
    /** One illustration per prose beat, in order. */
    beatArt: z.array(z.string().min(1)).min(1).optional(),
  })
  .strict()

/**
 * The shelves of the codex, in the order a reader meets them. A closed list: an entry
 * that belongs nowhere is a sign the content needs a shelf, not a free-text label.
 */
export const CODEX_CATEGORIES = [
  'place',
  'people',
  'language',
  'road',
  'measure',
  'religion',
  'work',
] as const

export const CodexCategorySchema = z.enum(CODEX_CATEGORIES)

export const CodexSchema = z
  .object({
    ...envelope,
    title: z.string().min(1),
    text: z.string().min(1),
    /** One illustration per prose beat, in order. */
    beatArt: z.array(z.string().min(1)).min(1).optional(),
    /** Which shelf of the codex the entry sits on (`docs/CONTENT.md` §10). */
    category: CodexCategorySchema,
    unlockedBy: conditionSchema.optional(),
  })
  .strict()

// --- arcs (M6) ------------------------------------------------------------

/** One authored step of an arc: a scene, a condition, a window, and what follows it. */
export const BeatSchema = z
  .object({
    id: z.string().min(1),
    /** What the player reads for this step in the Stories list; never the id. */
    title: z.string().min(1).optional(),
    scene: z.string().min(1),
    conditions: conditionSchema.optional(),
    window: z
      .object({ from: z.string().min(1), to: z.string().optional() })
      .strict()
      .optional(),
    priority: z.int().optional(),
    optional: z.boolean().optional(),
    once: z.boolean().optional(),
    effects: z.array(effectSchema).optional(),
    consequences: z.record(z.string(), z.array(effectSchema)).optional(),
    /** What the owner takes away when the beat resolves, including off-screen. */
    memory: z
      .object({
        fact: z.string().min(1),
        belief: z.enum(['believed', 'doubted', 'disbelieved']).optional(),
      })
      .strict()
      .optional(),
    next: z.union([z.string().min(1), z.array(z.string().min(1))]).optional(),
    cooldownDays: z.int().min(0).optional(),
  })
  .strict()

/** An ending: how the arc resolves, or how it fails, and the beat where that happens. */
export const ArcEndingSchema = z
  .object({
    id: z.string().min(1),
    beat: z.string().min(1),
    text: z.string().min(1),
  })
  .strict()

export const ArcSchema = z
  .object({
    ...envelope,
    owner: z.string().min(1),
    title: z.string().min(1),
    premise: z.string().min(1),
    stakes: z.string().min(1),
    beats: z.array(BeatSchema).min(1),
    /** At least one reachable resolution and one reachable failure (M6-T04). */
    resolutionStates: z.array(ArcEndingSchema).min(1),
    failureStates: z.array(ArcEndingSchema).min(1),
    successor: z
      .object({
        character: z.string().optional(),
        family: z.string().optional(),
        apprentice: z.string().optional(),
      })
      .strict()
      .optional(),
  })
  .strict()

// --- pack manifest --------------------------------------------------------

export const ManifestSchema = z
  .object({
    id: z.string().min(1),
    contentVersion: z.int().min(1),
    requires: z.array(z.string()),
    /** Folder name to the entity IDs it declares. */
    entities: z.record(z.string(), z.array(z.string())),
  })
  .strict()

export type Provenance = z.infer<typeof ProvenanceSchema>
export type ClimateDef = z.infer<typeof ClimateSchema>
export type CultureDef = z.infer<typeof CultureSchema>
export type LabeledNote = z.infer<typeof LabeledNoteSchema>
export type NamingConvention = z.infer<typeof NamingConventionSchema>
export type AddressForm = z.infer<typeof AddressFormSchema>
export type PowerDef = z.infer<typeof PowerSchema>
export type ReligionDef = z.infer<typeof ReligionSchema>
export type CultDef = z.infer<typeof CultSchema>
export type WorkVariant = z.infer<typeof WorkVariantSchema>
export type CulturalWorkDef = z.infer<typeof CulturalWorkSchema>
export type LanguageDef = z.infer<typeof LanguageSchema>
export type FactionDef = z.infer<typeof FactionSchema>
export type RegionDef = z.infer<typeof RegionSchema>
export type MapFeatureDef = z.infer<typeof MapFeatureSchema>
export type MarketEntry = z.infer<typeof MarketEntrySchema>
export type DestinationMarket = z.infer<typeof DestinationMarketSchema>
export type PlaceDef = z.infer<typeof PlaceSchema>
export type PlaceAction = z.infer<typeof PlaceActionSchema>
export type DestinationDef = z.infer<typeof DestinationSchema>
export type TravelModeDef = z.infer<typeof TravelModeSchema>
export type RouteServiceDef = z.infer<typeof RouteServiceSchema>
export type RouteHazardDef = z.infer<typeof RouteHazardSchema>
export type HazardOutcomeDef = z.infer<typeof HazardOutcomeSchema>
export type RouteSegmentDef = z.infer<typeof RouteSegmentSchema>
export type RouteWaypointDef = z.infer<typeof RouteWaypointSchema>
export type RouteDef = z.infer<typeof RouteSchema>
export type GoodDef = z.infer<typeof GoodSchema>
export type ObjectDef = z.infer<typeof ObjectSchema>
export type ObjectHolder = z.infer<typeof ObjectHolderSchema>
export type ObjectState = z.infer<typeof ObjectStateSchema>
export type CurrencyDef = z.infer<typeof CurrencySchema>
export type EconomyBand = z.infer<typeof EconomyBandSchema>
export type RegionalEconomyDef = z.infer<typeof RegionalEconomySchema>
export type AfflictionDef = z.infer<typeof AfflictionSchema>
export type CharacterDef = z.infer<typeof CharacterSchema>
export type EventDef = z.infer<typeof EventSchema>
export type AmbientObservationDef = z.infer<typeof AmbientObservationSchema>
export type DialogueChoiceDef = z.infer<typeof DialogueChoiceSchema>
export type DialogueNodeDef = z.infer<typeof DialogueNodeSchema>
export type DialogueDef = z.infer<typeof DialogueSchema>
export type SituationDef = z.infer<typeof SituationSchema>
export type SituationRouteDef = z.infer<typeof SituationRouteSchema>
export type JournalDef = z.infer<typeof JournalSchema>
export type CodexDef = z.infer<typeof CodexSchema>
export type CodexCategory = z.infer<typeof CodexCategorySchema>
export type Manifest = z.infer<typeof ManifestSchema>
export type EraDef = z.infer<typeof EraSchema>
export type CalendarDef = z.infer<typeof CalendarDefSchema>
export type SeasonDef = z.infer<typeof SeasonSchema>
export type ObservanceDef = z.infer<typeof ObservanceSchema>
export type AstronomicalEventDef = z.infer<typeof AstronomicalEventSchema>
export type RegionPhaseDef = z.infer<typeof RegionPhaseSchema>
export type DestinationPhaseState = z.infer<typeof DestinationPhaseStateSchema>
export type FactDef = z.infer<typeof FactSchema>
export type RumorDef = z.infer<typeof RumorSchema>
export type Propagation = PropagationDef
export type BeatDef = z.infer<typeof BeatSchema>
export type ArcEnding = z.infer<typeof ArcEndingSchema>
export type ArcDef = z.infer<typeof ArcSchema>
export type Generation = z.infer<typeof GenerationSchema>
export type InheritanceRule = z.infer<typeof InheritanceRuleSchema>
export type FamilyDef = z.infer<typeof FamilySchema>
export type RecognitionRule = z.infer<typeof RecognitionRuleSchema>

/** Folder name to schema. The loader and the linter both use this table. */
export const ENTITY_SCHEMAS = {
  eras: EraSchema,
  calendars: CalendarDefSchema,
  seasons: SeasonSchema,
  phases: RegionPhaseSchema,
  observances: ObservanceSchema,
  astronomy: AstronomicalEventSchema,
  facts: FactSchema,
  rumors: RumorSchema,
  climates: ClimateSchema,
  cultures: CultureSchema,
  religions: ReligionSchema,
  cults: CultSchema,
  works: CulturalWorkSchema,
  languages: LanguageSchema,
  factions: FactionSchema,
  regions: RegionSchema,
  destinations: DestinationSchema,
  routes: RouteSchema,
  goods: GoodSchema,
  objects: ObjectSchema,
  currencies: CurrencySchema,
  economies: RegionalEconomySchema,
  contracts: ContractSchema,
  conflicts: ConflictEntitySchema,
  wilds: WildPlaceEntitySchema,
  honors: HonorEntrySchema,
  collapses: CollapseEntitySchema,
  epiloguePowers: EpiloguePowerSchema,
  crimes: CrimeSchema,
  afflictions: AfflictionSchema,
  characters: CharacterSchema,
  events: EventSchema,
  ambient: AmbientObservationSchema,
  dialogues: DialogueSchema,
  journal: JournalSchema,
  codex: CodexSchema,
  arcs: ArcSchema,
  families: FamilySchema,
} as const

export type EntityFolder = keyof typeof ENTITY_SCHEMAS

export type AnyEntity =
  | EraDef
  | CalendarDef
  | SeasonDef
  | RegionPhaseDef
  | ObservanceDef
  | AstronomicalEventDef
  | FactDef
  | RumorDef
  | ClimateDef
  | CultureDef
  | ReligionDef
  | CultDef
  | CulturalWorkDef
  | LanguageDef
  | FactionDef
  | RegionDef
  | DestinationDef
  | RouteDef
  | GoodDef
  | ObjectDef
  | CurrencyDef
  | RegionalEconomyDef
  | ContractDef
  | ConflictEntity
  | AfflictionDef
  | CharacterDef
  | EventDef
  | AmbientObservationDef
  | DialogueDef
  | JournalDef
  | CodexDef
  | ArcDef
  | FamilyDef
