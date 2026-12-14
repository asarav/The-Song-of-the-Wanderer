/**
 * The closed condition/effect vocabulary (ADR-0002).
 *
 * Content never contains code. It combines these atoms, and the engine evaluates them
 * deterministically. Adding an atom means adding one entry to a registry — never a new
 * branch inside `reduce`.
 */

import type { ConflictDef } from '../conflict'
import type { CrimeEntity } from '../crime'
import type { WildPlaceDef } from '../wild'
import type { HonorEntry } from '../honor'
import type { CollapseEntity } from '../collapse'
import type { EpiloguePowerEntity } from '../power'
import type { ZodType } from 'zod'

import type { RngCursor, RngStream } from '../rng'
import type {
  Belief,
  CharacterStatus,
  DeedKind,
  FactionDimension,
  GameState,
  KnowledgeSource,
  KnackId,
  LanguageTier,
  PassKind,
  RegardBand,
  RelationshipDimension,
  ReputationBand,
} from '../state'
import type { DomainEvent } from '../kernel'

/**
 * The narrow slice of content the DSL is allowed to read. The content registry
 * implements it; the DSL therefore never imports the registry, and the registry can
 * import these schemas without a cycle.
 */
export interface DslContent {
  hasCharacter(id: string): boolean
  characterHome(id: string): string | undefined
  /** The faction, household or person a character's authored allegiance names. */
  characterAllegiance(
    id: string,
    kind: 'loyalty' | 'debt' | 'fear' | 'affection',
  ): string | undefined
  routeExists(id: string): boolean
  /** Both authored ends of a route, or undefined for an unknown route. */
  routeEnds(id: string): { from: string; to: string } | undefined
  /** The authored rule that closes a route, if any. */
  routeClosedWhen(id: string): Condition | undefined
  /** Goods weight, used for capacity clamping. Unknown goods weigh 1. */
  itemWeight(id: string): number
  /** Whether a good is fragile. Fragile cargo is lost before the rest. */
  goodFragile(id: string): boolean
  /** The treatment tags that cure an affliction. An unknown id has none. */
  afflictionTreatments(id: string): readonly string[]
  /** The season id in force on a day, from the authored table. Absent without seasons. */
  seasonAt(day: number): string | undefined
  /** The region phase in force on a day, by the authored table. */
  phaseOf(region: string, day: number): string | undefined
  /** Related languages and their mutual intelligibility, if the content authored any. */
  languageRelated(id: string): readonly { language: string; intelligibility: number }[]
  /** XP thresholds for one language; absent when the language uses the default table. */
  languageThresholds(
    id: string,
  ): { basic: number; conversational: number; fluent: number; deep: number } | undefined
  /** Exposure learning for one language; null when the language teaches by study only. */
  languageExposure(id: string): { xpPerDay: number; cap: number } | null
  /** The languages spoken at a destination; empty while on a route. */
  destinationLanguages(id: string): readonly string[]
  /** One authored contract, or undefined. The contract ledger reads this narrow view. */
  contract(id: string): ContractRule | undefined
  /** One authored conflict encounter, or undefined (ADR-0057). */
  conflict(id: string): ConflictDef | undefined
  /** One authored wild place, or undefined (ADR-0061). */
  wild(id: string): WildPlaceDef | undefined
  /** One authored honor deed or gate, or undefined (ADR-0062). */
  honor(id: string): HonorEntry | undefined
  /** The authored reset for a region, or undefined (ADR-0063). */
  collapse(region: string): CollapseEntity | undefined
  /** The one authored epilogue power, by id (ADR-0064). */
  power(id: string): EpiloguePowerEntity | undefined
  /** One authored crime, or undefined (ADR-0065). */
  crime(id: string): CrimeEntity | undefined
  /** Whether an object definition exists. Unknown ids are skipped, never created. */
  hasObject(id: string): boolean
  /** An object's authored starting placement, before any saved override. */
  objectInitial(
    id: string,
  ): { holder?: ObjectHolder | undefined; location?: string | undefined } | undefined
}

export interface ObjectHolder {
  kind: 'player' | 'character' | 'faction' | 'place'
  id?: string | undefined
}

export type ContractKind = 'delivery' | 'procurement' | 'escort' | 'letter' | 'find-buyer'

export type ContractGoal =
  | { goods: { item: string; quantity: number }[]; destination: string; recipient: string }
  | { character: string; destination: string }
  | { pass: string; recipient: string; destination: string }
  | { goods: { item: string; quantity: number }[]; buyer: string; destination: string }

export interface ContractTermRule {
  when?: Condition | undefined
  reward: number
  deadlineDays: number
  penalty?: number | undefined
}

interface ContractRuleBase {
  id: string
  issuer: { kind: 'faction' | 'character'; id: string }
  /** Days from acceptance after which an open contract fails (ADR-0054). */
  pointOfNoReturnDays?: number | undefined
  /** How it comes out of the collapse (ADR-0056). */
  postCollapseFate?: 'kept' | 'lost' | 'changed' | undefined
  /** A job that may be signed again once its record is closed (ADR-0103). */
  repeatable?: boolean | undefined
  terms: readonly ContractTermRule[]
  onAccept?: readonly Effect[] | undefined
  onComplete?: readonly Effect[] | undefined
  onFail?: readonly Effect[] | undefined
}

/** The authored shape the contract ledger and the DSL are allowed to read. */
export type ContractRule = ContractRuleBase &
  (
    | { kind: 'delivery' | 'procurement'; goal: Extract<ContractGoal, { recipient: string }> }
    | { kind: 'escort'; goal: Extract<ContractGoal, { character: string }> }
    | { kind: 'letter'; goal: Extract<ContractGoal, { pass: string }> }
    | { kind: 'find-buyer'; goal: Extract<ContractGoal, { buyer: string }> }
  )

export interface ConditionContext {
  state: GameState
  content: DslContent
  rng: RngCursor
}

export interface EffectContext extends ConditionContext {
  /** A mutable draft. The reducer owns the clone; effects never see the caller's state. */
  state: GameState
  events: DomainEvent[]
}

export type Condition =
  | { all: Condition[] }
  | { any: Condition[] }
  | { not: Condition }
  | { flag: string }
  | { languageAtLeast: { language: string; tier: LanguageTier } }
  | { relationship: { character: string; dimension?: RelationshipDimension; atLeast: number } }
  | { factionStanding: { faction: string; dimension?: FactionDimension; atLeast: number } }
  | { dateAfter: string }
  | { dateBefore: string }
  | { routeOpen: string }
  | { itemAtLeast: { item: string; quantity: number } }
  | { moneyAtLeast: number }
  /** The one honor axis at least this value (ADR-0055). */
  | { honorAtLeast: number }
  /** A value of the open scene at least this number (ADR-0057). */
  | { var: { name: string; atLeast: number } }
  /** A derived conflict stat at least this number (ADR-0057). */
  | { statAtLeast: { stat: 'body' | 'wits' | 'presence'; atLeast: number } }
  /** Whether the collapse has come; the world after it reads differently (ADR-0056). */
  | { collapsed: boolean }
  | { characterAlive: string }
  | { characterAt: { character: string; destination: string } }
  | { hasJournalEntry: string }
  | { hasAffliction: string }
  /** A deed the traveller has actually done, optionally narrowed by kind or subject. */
  | { deed: { id?: string; kind?: DeedKind; subject?: string } }
  /** A topic this character has already been asked about. */
  | { topicAsked: { character: string; topic: string } }
  /** Something the traveller has learned, regardless of who told them. */
  | { knowsFact: string }
  /** The readable band a character's regard currently falls into. */
  | { regardBand: { character: string; band: RegardBand } }
  /** An explicit promise or debt that is still open. */
  | { promiseOpen: string }
  /** The protagonist's own declared account of their nature. */
  | { selfUnderstanding: 'embraced' | 'rejected' | 'investigating' | 'undecided' }
  /** A right the traveller carries: a letter, seal, token or permit. */
  | { hasPass: string }
  /** The traveller physically carries an authored object. */
  | { holdsObject: string }
  /** An institutional obligation still open, narrowed by id, either party, or kind. */
  | {
      obligationOpen: {
        id?: string
        debtor?: string
        creditor?: string
        kind?: 'duty' | 'debt' | 'favour'
      }
    }
  /** How one place reads the traveller's name, as a band. Never faction standing. */
  | { reputationBand: { key: string; band: ReputationBand } }
  /** What a named character knows, believes, or is known for. */
  | { characterKnows: { character: string; fact: string } }
  | { characterBelieves: { character: string; fact: string; belief: Belief } }
  | { fameAtLeast: { character: string; key: string; atLeast: number } }
  | { allegiance: { character: string; kind: 'loyalty' | 'debt' | 'fear' | 'affection' } }
  /** A local name the traveller is known by in a region. */
  | { knownAs: { region: string; name: string } }
  /** The authored season in force today (`season.winter`, ...). */
  | { season: string }
  /** The region phase in force in a region today. */
  | { regionPhase: { region: string; phase: string } }
  /** The phase a faction is currently in. */
  | { factionPhase: { faction: string; phase: string } }
  /** A contract the traveller has taken on, optionally at one status. */
  | { contractStatus: { contract: string; status?: 'open' | 'completed' | 'failed' | 'abandoned' } }
  /** Customs the traveller has been taught. */
  | { cultureKnown: string }
  /** A local power the traveller has been told about. */
  | { powerKnown: string }
  /** A work the traveller has heard, in some variant. */
  | { workKnown: string }
  /** An authored edge (`knack.road-fare`, ...). */
  | { hasKnack: KnackId }
  | { chance: { p: number; stream?: RngStream } }

export type Effect =
  | { money: number }
  /** Spends or restores the traveller's one visible Health track. */
  | { health: number }
  /** Spends or restores days of food; clamped to the supply range. */
  | { food: number }
  /** Spends or restores days of water; the same currency as food. */
  | { water: number }
  /** Moves the one honor axis, clamped at both ends (ADR-0055). */
  | { honor: number }
  /** Applies an authored honor deed, optionally caught, through the one honor engine. */
  | { honorDeed: { entry: string; caught?: boolean } }
  /** Passes an authored honor gate by honor or by one of its authored escapes. */
  | { honorGate: { gate: string; escape?: string } }
  | { conflict: { encounter: string } }
  /** Enters an authored wild place; never opens a conflict (ADR-0061). */
  | { wild: { place: string } }
  /**
   * Changes one value of the open scene: distance, the enemy's morale or its condition
   * (ADR-0057). An authored encounter only; without a scene it is skipped, never
   * invented.
   */
  | { var: { name: string; set?: number; delta?: number } }
  /**
   * The authored collapse: once, it resets the network and every thread takes its
   * declared fate (ADR-0056). A second trigger changes nothing.
   */
  | { collapse: { region: string } }
  /**
   * The one epilogue power, spent once at a visible cost (ADR-0059, ADR-0064).
   */
  | { power: { id: string } }
  /** Adds or removes a lasting affliction by id. */
  | { affliction: { id: string; add?: boolean; source?: string } }
  /** Removes every affliction whose authored treatments include this tag. */
  | { treatment: string }
  /**
   * A price the traveller was told for a market they may not have stood in. It is
   * knowledge, never market truth, and the day and the reliability travel with it.
   */
  | {
      hearPrice: {
        destination: string
        item: string
        price: number
        source?: KnowledgeSource
        reliability?: number
      }
    }
  | { items: { item: string; quantity: number; cost?: number } }
  /** Removes the stated quantity from whichever cargo is actually in the hold. */
  | { loseCargo: { quantity: number } }
  | { advanceTime: { days: number } }
  | { relationship: { character: string; dimension?: RelationshipDimension; delta: number } }
  | { faction: { faction: string; dimension?: FactionDimension; delta: number } }
  | {
      promise: {
        id: string
        character: string
        kind: 'promise' | 'debt'
        owedBy: 'player' | 'character'
        text: string
        dueDay?: number
        /** Days from opening after which the promise fails (ADR-0054). */
        pointOfNoReturnDays?: number | undefined
        /** How it comes out of the collapse (ADR-0056). */
        fate?: 'kept' | 'lost' | 'changed'
      }
    }
  | { settlePromise: { id: string; status?: 'settled' | 'broken' } }
  /** Rewrites the one stance, its day and the authored reason. Idempotent. */
  | {
      takeStance: {
        stance: 'embraced' | 'rejected' | 'investigating' | 'undecided'
        reason: string
      }
    }
  /** Moves an authored object and optionally records that the traveller has seen it. */
  | {
      object: {
        id: string
        holder?: ObjectHolder
        location?: string
        condition?: 'sound' | 'worn' | 'damaged' | 'broken'
        learn?: boolean
      }
    }
  /** Records a right the traveller carries. */
  | {
      grantPass: {
        id: string
        kind: PassKind
        text: string
        issuer?: { kind: 'faction' | 'character'; id: string }
        authority?: string
      }
    }
  /** Takes a carried right back. */
  | { revokePass: string }
  /** Opens an institutional obligation between a faction and a faction or person. */
  | {
      openObligation: {
        id: string
        debtor: { kind: 'faction' | 'character'; id: string }
        creditor: { kind: 'faction' | 'character'; id: string }
        kind: 'duty' | 'debt' | 'favour'
        text: string
        dueDay?: number
      }
    }
  | { settleObligation: { id: string } }
  /** Takes an authored contract, snaphotting its terms and due day. */
  | { acceptContract: { contract: string } }
  /** Hands in an open contract whose goal is met, pays it once and closes it. */
  | { completeContract: { contract: string } }
  /** Gives up an open contract and applies its failure consequences. */
  | { abandonContract: { contract: string } }
  /** Sets the band one place's people read the traveller by. */
  | { reputation: { key: string; band: ReputationBand } }
  /** Teaches a culture's customs; knowledge only. */
  | { learnCulture: string }
  /** Learns about one local power; a codex entry, never a favour. */
  | { learnPower: string }
  /** Hears a work and which variant. */
  | { learnWork: { work: string; variant: string; misquoted?: boolean } }
  /** Grants an authored edge. Idempotent, never by repetition. */
  | { grantKnack: { id: KnackId; reason: string } }
  /** Records the name a region knows the traveller by, and optionally a character's name for them. */
  | { localName: { region: string; name: string; character?: string } }
  /** What a character actually repeats about a fact: their belief, never world truth. */
  | { tell: { character: string; fact: string; reliability?: number; detail?: string } }
  /** A character's fame in one region, faction or stratum, as a stored delta. */
  | { fame: { character: string; key: string; delta: number } }
  | { markTopic: { character: string; topic: string } }
  | { flag: string | { name: string; value: boolean | number | string } }
  | { schedule: { event: string; inDays: number } }
  | { journal: { entry: string } }
  | { languageXp: { language: string; amount: number } }
  | { moveCharacter: { character: string; to: string } }
  | { characterStatus: { character: string; status: CharacterStatus } }
  | { unlockRoute: string }
  | { closeRoute: string }
  | { destinationState: { destination: string; state: string; active?: boolean } }
  | {
      migration: {
        group: string
        from: string
        to: string
        outcome?: string
        /** The people this movement displaces, recorded as a group rather than teleported. */
        characters?: string[]
      }
    }
  | { arc: { arc: string; beat: string; owner: string } }
  | { crime: { entry: string } }
  | {
      deed: {
        id: string
        kind: DeedKind
        subject: string
        witnesses?: string[]
        consequence?: string
      }
    }
  | {
      knowledge: {
        fact: string
        source?: KnowledgeSource
        reliability?: number
        belief?: Belief
        detail?: string
      }
    }

/** A handler pair. Payloads are `unknown` because the schema guarantees the shape. */
export interface ConditionAtom {
  schema: ZodType
  evaluate: (payload: unknown, ctx: ConditionContext) => boolean
}

export interface EffectAtom {
  schema: ZodType
  apply: (payload: unknown, ctx: EffectContext) => void
}
