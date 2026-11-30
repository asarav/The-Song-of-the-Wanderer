/**
 * The studio's state inspector payload.
 *
 * One save is read through the same derived views the game screens use, while the saved
 * partitions and the two ledgers stay separate: world truth is what the world asserts,
 * knowledge is what one holder believes. Nothing here mutates or writes state.
 */

import type { ContentIndex } from '../content'
import { deriveMarket } from '../economy'
import {
  deriveCharacterIndex,
  deriveCodex,
  deriveFactions,
  deriveJournal,
  deriveLanguages,
} from '../journal'
import { deriveDestination, deriveObjects, deriveSelf, objectPlacement } from '../views'
import { deriveDayContextFor, deriveKnownRoutes } from '../world'
import { formatDate } from '../time'
import type { GameState } from '../state'
import { checkContinuity, type ContinuityFinding } from './continuity'

export interface TruthFact {
  fact: string
  subject: string | null
  predicate: string | null
  value: unknown
  validFrom: number
  validTo: number | null
  source: string
}

export interface KnowledgeFact {
  fact: string
  subject: string | null
  predicate: string | null
  value: unknown
  source: string
  reliability: number
  belief: string
  learnedAt: number
  detail?: string
}

export interface HolderKnowledge {
  id: string
  name: string
  kind: 'player' | 'character'
  location: string
  status: string
  knows: KnowledgeFact[]
  /** A character's unverified beliefs are facts they have heard of, not world truth. */
  believes: Record<string, string>
}

export interface StateInspection {
  savedAtDay: number
  date: string
  location: string
  saved: {
    meta: GameState['meta']
    calendar: GameState['calendar']
    player: GameState['player']
    world: GameState['world']
    narrative: GameState['narrative']
    knowledge: GameState['knowledge']
  }
  derived: {
    day: ReturnType<typeof deriveDayContextFor>
    self: ReturnType<typeof deriveSelf>
    destination: ReturnType<typeof deriveDestination>
    market: ReturnType<typeof deriveMarket>
    objects: ReturnType<typeof deriveObjects>
    journal: ReturnType<typeof deriveJournal>
    people: ReturnType<typeof deriveCharacterIndex>
    codex: ReturnType<typeof deriveCodex>
    languages: ReturnType<typeof deriveLanguages>
    factions: ReturnType<typeof deriveFactions>
    routes: ReturnType<typeof deriveKnownRoutes>
  }
  truth: {
    facts: TruthFact[]
    characters: { id: string; status: string; location: string; age: number | 'unknown' }[]
    objects: {
      id: string
      name: string
      kind: string
      condition: string | null
      holder: unknown
      location: string | null
    }[]
    routeStates: Record<string, string>
  }
  knowledge: {
    player: HolderKnowledge
    holders: HolderKnowledge[]
  }
  continuity: ContinuityFinding[]
}

function factDefinition(index: ContentIndex, id: string) {
  return index.facts.get(id)
}

function truthFacts(state: GameState, index: ContentIndex): TruthFact[] {
  return state.world.facts
    .filter((record) => record.validFrom <= state.calendar.day)
    .filter((record) => record.validTo === undefined || record.validTo >= state.calendar.day)
    .map((record) => {
      const def = factDefinition(index, record.fact)
      return {
        fact: record.fact,
        subject: def?.subject ?? null,
        predicate: def?.predicate ?? null,
        value: def?.value ?? null,
        validFrom: record.validFrom,
        validTo: record.validTo ?? null,
        source: record.source,
      }
    })
    .sort((a, b) => a.fact.localeCompare(b.fact))
}

function playerKnowledge(state: GameState, index: ContentIndex): HolderKnowledge {
  const knows: KnowledgeFact[] = state.knowledge.entries
    .map((entry) => {
      const def = factDefinition(index, entry.fact)
      return {
        fact: entry.fact,
        subject: def?.subject ?? null,
        predicate: def?.predicate ?? null,
        value: def?.value ?? null,
        source: entry.source,
        reliability: entry.reliability,
        belief: entry.belief,
        learnedAt: entry.learnedAt,
        ...(entry.detail ? { detail: entry.detail } : {}),
      }
    })
    .sort((a, b) => a.fact.localeCompare(b.fact))
  return {
    id: 'player',
    name: state.player.identity.selfName,
    kind: 'player',
    location: state.player.location,
    status: 'alive',
    knows,
    believes: Object.fromEntries(knows.map((entry) => [entry.fact, entry.belief])),
  }
}

function characterHolders(state: GameState, index: ContentIndex): HolderKnowledge[] {
  return Object.entries(state.narrative.characterStates)
    .map(([id, runtime]) => {
      const character = index.characters.get(id)
      const memory = runtime.memory
      const knows: KnowledgeFact[] = (memory?.knows ?? []).map((fact) => {
        const def = factDefinition(index, fact)
        return {
          fact,
          subject: def?.subject ?? null,
          predicate: def?.predicate ?? null,
          value: def?.value ?? null,
          source: 'memory',
          reliability: 1,
          belief: memory?.believes[fact] ?? 'believed',
          learnedAt: 0,
        }
      })
      return {
        id,
        name: character?.name ?? id,
        kind: 'character' as const,
        location: runtime.location,
        status: runtime.status,
        knows,
        believes: memory?.believes ?? {},
      }
    })
    .sort((a, b) => a.name.localeCompare(b.name))
}

export function inspectState(state: GameState, index: ContentIndex): StateInspection {
  const destinationId = index.destinations.has(state.player.location)
    ? state.player.location
    : null
  return {
    savedAtDay: state.calendar.day,
    date: formatDate(state.calendar.day),
    location: state.player.location,
    saved: {
      meta: state.meta,
      calendar: state.calendar,
      player: state.player,
      world: state.world,
      narrative: state.narrative,
      knowledge: state.knowledge,
    },
    derived: {
      day: deriveDayContextFor(state, index),
      self: deriveSelf(state, index),
      destination: destinationId ? deriveDestination(state, destinationId, index) : null,
      market: destinationId ? deriveMarket(state, destinationId, index) : null,
      objects: deriveObjects(index, state),
      journal: deriveJournal(state, index),
      people: deriveCharacterIndex(state, index, formatDate),
      codex: deriveCodex(state, index),
      languages: deriveLanguages(state, index),
      factions: deriveFactions(state, index),
      routes: deriveKnownRoutes(state, index),
    },
    truth: {
      facts: truthFacts(state, index),
      characters: Object.entries(state.narrative.characterStates)
        .map(([id, runtime]) => ({
          id,
          status: runtime.status,
          location: runtime.location,
          age: runtime.age,
        }))
        .sort((a, b) => a.id.localeCompare(b.id)),
      objects: [...index.objects.values()]
        .map((definition) => {
          const placement = objectPlacement(index, state, definition.id)
          return {
            id: definition.id,
            name: definition.name,
            kind: definition.kind,
            condition: placement?.condition ?? null,
            holder: placement?.holder ?? null,
            location: placement?.location ?? null,
          }
        })
        .sort((a, b) => a.id.localeCompare(b.id)),
      routeStates: state.world.routeStates,
    },
    knowledge: {
      player: playerKnowledge(state, index),
      holders: characterHolders(state, index),
    },
    continuity: checkContinuity(state, index),
  }
}
