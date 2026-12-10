/**
 * Test fixtures for the engine. Not imported by the game.
 */

import type { Condition, DslContent } from '../dsl'
import type { HonorDeedEntry, HonorGateEntry } from '../honor'
import type { CharacterStatus, GameState } from '../state'

export interface StubContentOptions {
  characters?: Record<
    string,
    {
      home?: string
      allegiances?: {
        kind: 'loyalty' | 'debt' | 'fear' | 'affection'
        faction?: string
        household?: string
        character?: string
      }[]
    }
  >
  routes?: Record<string, { closedWhen?: Condition; from?: string; to?: string }>
  weights?: Record<string, number>
  fragile?: string[]
  afflictions?: Record<string, { treatments: string[] }>
  honors?: Record<string, HonorDeedEntry | HonorGateEntry>
  objects?: Record<
    string,
    {
      holder?: { kind: 'player' | 'character' | 'faction' | 'place'; id?: string }
      location?: string
    }
  >
}

/**
 * A `DslContent` implementation backed by two plain objects. Every engine test that
 * needs conditions or effects uses this, so the DSL is tested without loading JSON.
 */
export function stubContent(options: StubContentOptions = {}): DslContent {
  const characters = options.characters ?? {}
  const routes = options.routes ?? {}
  const weights = options.weights ?? {}
  const afflictions = options.afflictions ?? {}

  return {
    hasCharacter: (id) => id in characters,
    characterHome: (id) => characters[id]?.home,
    characterAllegiance: (id, kind) => {
      const allegiance = characters[id]?.allegiances?.find((entry) => entry.kind === kind)
      return allegiance?.faction ?? allegiance?.household ?? allegiance?.character
    },
    routeExists: (id) => id in routes,
    routeClosedWhen: (id) => routes[id]?.closedWhen,
    routeEnds: (id) => {
      const route = routes[id]
      return route?.from && route?.to ? { from: route.from, to: route.to } : undefined
    },
    itemWeight: (id) => weights[id] ?? 1,
    goodFragile: (id) => (options.fragile ?? []).includes(id),
    afflictionTreatments: (id) => afflictions[id]?.treatments ?? [],
    seasonAt: () => undefined,
    phaseOf: () => undefined,
    languageRelated: () => [],
    languageThresholds: () => undefined,
    languageExposure: () => null,
    destinationLanguages: () => [],
    contract: () => undefined,
    conflict: () => undefined,
    wild: () => undefined,
    honor: (id) => options.honors?.[id],
    collapse: () => undefined,
    power: () => undefined,
    crime: () => undefined,
    hasObject: (id) => id in (options.objects ?? {}),
    objectInitial: (id) => options.objects?.[id],
  }
}

/** A single character runtime entry for tests that need one already present. */
export function characterState(
  status: CharacterStatus = 'alive',
  location = 'dest.ugarit',
): {
  status: CharacterStatus
  location: string
  age: 'unknown'
  relationships: Record<string, never>
  flags: Record<string, never>
} {
  return { status, location, age: 'unknown', relationships: {}, flags: {} }
}

export function withCharacters(
  state: GameState,
  entries: Record<string, ReturnType<typeof characterState>>,
): GameState {
  return {
    ...state,
    narrative: {
      ...state.narrative,
      characterStates: { ...state.narrative.characterStates, ...entries },
    },
  }
}
