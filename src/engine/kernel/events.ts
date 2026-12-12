/**
 * Domain events.
 *
 * Events describe what happened. They are the only input to journal updates, interface
 * notifications, and test assertions (`docs/ARCHITECTURE.md` §2). Shapes are stable:
 * adding a field is fine, renaming one is a breaking change for scenarios and tests.
 */

import type { Belief, CharacterStatus, KnowledgeSource, LanguageTier, RouteState } from '../state'

export type DomainEvent =
  | { type: 'TimeAdvanced'; days: number; day: number }
  | { type: 'MoneyChanged'; delta: number; money: number }
  | { type: 'HealthChanged'; delta: number; health: number }
  | { type: 'SuppliesChanged'; food: number; water: number; deltaFood: number; deltaWater: number }
  /** Grain kept as cargo was opened because Food no longer covered the cost. */
  | {
      type: 'GrainOpened'
      measures: number
      food: number
      grain: number
      reason: 'leg' | 'rest'
    }
  | { type: 'AfflictionChanged'; id: string; active: boolean }
  | { type: 'Treated'; treatment: string; removed: string[] }
  | { type: 'ItemChanged'; item: string; delta: number; quantity: number }
  | {
      type: 'RelationshipChanged'
      character: string
      dimension: string
      delta: number
      value: number
    }
  /** The readable band moved, so a notice can say who noticed and how. */
  | { type: 'RegardChanged'; character: string; from: string; to: string }
  | {
      type: 'PromiseOpened'
      id: string
      character: string
      kind: string
      text: string
      owedBy: 'player' | 'character'
      dueDay?: number
    }
  | { type: 'PromiseSettled'; id: string; character: string; status: string }
  | { type: 'PromiseExpired'; id: string; character: string; dueDay: number }
  /** Honor moved; the band is the words the interface can read (ADR-0055). */
  | { type: 'HonorChanged'; delta: number; honor: number; band: string }
  /** A promise failed at its authored point of no return (ADR-0054). */
  | {
      type: 'PromiseFailedAtPoint'
      id: string
      character: string
      pointOfNoReturnDay: number
    }
  /** A contract failed at its authored point of no return (ADR-0054). */
  | { type: 'ContractFailedAtPoint'; contract: string; pointOfNoReturnDay: number }
  | { type: 'ConflictOpened'; encounter: string; variant: string }
  | { type: 'ConflictLeft'; encounter: string }
  | { type: 'WildEntered'; place: string; variant: string }
  | {
      type: 'WildGathered'
      place: string
      action: string
      /** What the gather gave, so the screen can name it. */
      food?: number
      water?: number
      silver?: number
      goods?: { item: string; quantity: number }[]
    }
  | { type: 'WildLeft'; place: string }
  | { type: 'HonorDeed'; entry: string; honor: number }
  | { type: 'HonorWitnessed'; entry: string; faction: string }
  | { type: 'HonorGatePassed'; gate: string; via: string }
  | {
      type: 'ConflictEnded'
      encounter: string
      victory: 'wounded' | 'routed'
      peace: boolean
      loot: boolean
    }
  /** The collapse came; the network resets and every thread takes its fate (ADR-0056). */
  | { type: 'CollapseCame'; day: number; region: string; lost: string[]; changed: string[] }
  | {
      type: 'ObligationOpened'
      id: string
      debtor: string
      creditor: string
      kind: string
      dueDay?: number
    }
  | { type: 'ObligationSettled'; id: string; status: string }
  | { type: 'ObligationExpired'; id: string; dueDay: number }
  | { type: 'ContractAccepted'; contract: string; dueDay: number; reward: number }
  | { type: 'ContractCompleted'; contract: string; reward: number }
  | {
      type: 'ContractFailed'
      contract: string
      reason: 'deadline' | 'abandoned' | 'point-of-no-return' | 'collapse'
    }
  | { type: 'StanceTaken'; from: string; to: string; reason: string }
  | { type: 'ObjectMoved'; object: string; holder: string; condition?: string }
  | { type: 'ObjectLearned'; object: string; source: KnowledgeSource }
  | { type: 'PassGranted'; id: string; kind: string }
  | { type: 'PassRevoked'; id: string; day: number }
  | { type: 'TollPaid'; route: string; gate: string; amount: number }
  | { type: 'ReputationSet'; key: string; band: string }
  | { type: 'TopicMarked'; character: string; topic: string }
  | { type: 'FactionChanged'; faction: string; dimension: string; delta: number; value: number }
  | { type: 'FlagSet'; name: string; value: boolean | number | string }
  | { type: 'EventScheduled'; event: string; dueDay: number }
  | { type: 'EventFired'; event: string }
  | { type: 'JournalEntryAdded'; entry: string }
  | {
      type: 'LanguageXpGained'
      language: string
      amount: number
      xp: number
      tier: LanguageTier
      tierChanged: boolean
    }
  | { type: 'CharacterMoved'; character: string; from: string; to: string }
  | { type: 'CharacterStatusChanged'; character: string; status: CharacterStatus }
  | { type: 'RouteStateChanged'; route: string; state: RouteState }
  | { type: 'RouteLearned'; route: string }
  | { type: 'DestinationStateChanged'; destination: string; state: string; active: boolean }
  | { type: 'MigrationRecorded'; group: string; from: string; to: string }
  | { type: 'ArcAdvanced'; arc: string; beat: string }
  | { type: 'CharacterReacted'; character: string; rule: string; response: string }
  | { type: 'CharacterRecognised'; character: string; rule: string; outcome: string }
  | { type: 'GenerationActivated'; family: string; generation: number; character: string }
  | { type: 'InheritanceApplied'; family: string; rule: string; character: string }
  | { type: 'DeedRecorded'; deed: string; kind: string; subject: string }
  | { type: 'KnowledgeLearned'; fact: string; source: KnowledgeSource; belief: Belief }
  | {
      type: 'PriceHeard'
      destination: string
      item: string
      price: number
      source: KnowledgeSource
    }
  | { type: 'CultureLearned'; culture: string }
  | { type: 'PowerLearned'; power: string }
  | {
      type: 'WorkLearned'
      work: string
      variant: string
      misquoted: boolean
    }
  | { type: 'KnackGranted'; knack: string; reason: string }
  | { type: 'FactAsserted'; fact: string; source: string; day: number }
  | { type: 'PhaseChanged'; region: string; phase: string; source: string }
  | { type: 'PropagationApplied'; propagation: string; target: string; source: string }
  | {
      type: 'PropagationClamped'
      propagation: string
      target: string
      reason: string
      source: string
    }
  | { type: 'RumorScheduled'; rumor: string; destination: string; dueDay: number }
  | { type: 'RumorArrived'; rumor: string; destination: string; day: number }
  | { type: 'MarketChanged'; destination: string; good: string; multiplier: number }
  | { type: 'EncounterPresented'; event: string }
  | { type: 'DialoguePresented'; dialogue: string; node: string }
  | { type: 'DialogueEnded'; dialogue: string }
  | { type: 'PassageBooked'; route: string; service: string; departureDay: number; fare: number }
  | { type: 'PassageGivenUp'; route: string; service: string; farePaid: number }
  | { type: 'PassageMissed'; route: string; service: string; day: number; farePaid: number }
  | { type: 'PassageCancelled'; route: string; service: string; refund: number }
  | { type: 'PassageDelayed'; route: string; service: string; days: number }
  | {
      type: 'JourneyStarted'
      route: string
      mode: string
      arrivesAt: number
    }
  | {
      type: 'LegCompleted'
      route: string
      leg: string
      endsAt: number
      food: number
      water: number
    }
  | { type: 'HazardRolled'; route: string; mode: string; chance: number; roll: number }
  | { type: 'HazardTriggered'; route: string; event: string }
  | {
      type: 'SurvivalAction'
      action: string
      food: number
      water: number
      health: number
      outcome: string
    }
  | { type: 'JourneyArrived'; destination: string; day: number }
  | { type: 'JourneyCollapsed'; route: string; origin: string; day: number }
  | { type: 'TravelRejected'; reason: string }
  | {
      type: 'EffectClamped'
      effect: string
      requested: number
      applied: number
      reason: string
    }
  /** The one epilogue power was spent (ADR-0064); it cannot be spent again. */
  | { type: 'PowerTaken'; id: string; day: number }
  | { type: 'CrimeCommitted'; crime: string; witnessed: boolean; faction?: string }
  | { type: 'EffectSkipped'; effect: string; reason: string }
  | { type: 'ConditionLimitExceeded'; depth: number }

export interface SequencedEvent {
  /** Monotonic across the save, assigned by the reducer. */
  sequence: number
  event: DomainEvent
}

export function isEventOfType<T extends DomainEvent['type']>(
  event: DomainEvent,
  type: T,
): event is Extract<DomainEvent, { type: T }> {
  return event.type === type
}

/** The typed events of one kind, in sequence order. */
export function eventsOfType<T extends DomainEvent['type']>(
  events: readonly SequencedEvent[],
  type: T,
): Extract<DomainEvent, { type: T }>[] {
  return events.flatMap(({ event }) => (isEventOfType(event, type) ? [event] : []))
}
