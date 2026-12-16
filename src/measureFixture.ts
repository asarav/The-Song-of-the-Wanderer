/**
 * The deterministic states the layout and accessibility gates measure.
 *
 * This module is not part of the game. It builds one state per surface from the real
 * opening and the real content, so `src/measure.tsx` only has to wire the store and
 * render `<App>`. The base states are built once and cloned for each measurement, so a
 * journey or a cleared scene cannot leak into the next screen.
 */

import { createDslContent, type ContentIndex } from '@engine/content'
import { newGame, type KernelContext } from '@engine/kernel'
import { startJourney } from '@engine/narrative'
import { RngCursor } from '@engine/rng'
import type { GameState } from '@engine/state'
import { STARTING_PLACES } from '@store/gameStore'
import type { MEASURE_SCREENS } from '@ui/measureScreens'

export type MeasureScreen = (typeof MEASURE_SCREENS)[number]

export interface MeasureFixture {
  /** The state for one screen, cloned from the opening or the chart-reading seed. */
  stateFor(screen: MeasureScreen, card: boolean, destination: string | null): GameState
  /** Any authored dialogue beat, staged at Ugarit so a browser can audit its layout. */
  dialogueScene(dialogue: string, node: string, place?: string): GameState
  /** The People Record tab with an open contract, so "Set it down" is measured. */
  peopleRecord(): GameState
  /** The Roads sheet with a place held today, so the boarding control is measured. */
  roadsBooked(): { state: GameState; travelRoute: string }
}

const opening = {
  ...STARTING_PLACES,
  languages: { ...STARTING_PLACES.languages },
  inventory: STARTING_PLACES.inventory.map((entry) => ({ ...entry })),
  knownDestinations: [...STARTING_PLACES.knownDestinations],
  knownRoutes: [...STARTING_PLACES.knownRoutes],
}

export function createMeasureFixture(index: ContentIndex): MeasureFixture {
  /** The real opening: the cockpit is measured as a new player first meets it. */
  const fresh = newGame(
    {
      seed: 'ui-measure-2026-12-04',
      ...opening,
      contentVersions: { 'pack.core': 1, 'pack.slice': 1 },
    },
    index,
  ).state

  /**
   * The chart reading check reads a port the opening has not learned yet. The extra
   * knowledge belongs to that card read only; no screen height is measured from this state.
   */
  const readingSeed = newGame(
    {
      seed: 'ui-measure-card-2026-12-06',
      ...opening,
      knownDestinations: [...opening.knownDestinations, 'dest.cyprus'],
      knownRoutes: ['route.ugarit-cyprus'],
      contentVersions: { 'pack.core': 1, 'pack.slice': 1 },
    },
    index,
  ).state

  function stateFor(screen: MeasureScreen, card: boolean, destination: string | null): GameState {
    const state = structuredClone(card ? readingSeed : fresh)
    if (destination) {
      state.player.location = destination
      if (!state.knowledge.knownDestinations.includes(destination)) {
        state.knowledge.knownDestinations.push(destination)
      }
    }
    // The opening arrival scene is the one scene the page measures; every other screen
    // starts after it, so the nav and the screen itself are reachable.
    if (screen !== 'scene') state.narrative.pending = null
    if (screen === 'journal') {
      // The layout gate must measure Threads, not an empty Entries fallback. This state
      // carries live local work, a live away thread and a completed row, so the filter
      // counts, the two-pane index and the selected detail all have real content.
      state.knowledge.knownDestinations = ['dest.ugarit', 'dest.cyprus']
      state.narrative.contracts.push(
        {
          contract: 'contract.ugarit.grain-palace',
          status: 'open',
          acceptedDay: 0,
          dueDay: 12,
          reward: 18,
          penalty: 4,
        },
        {
          contract: 'contract.cyprus.tin-ada',
          status: 'open',
          acceptedDay: 0,
          dueDay: 20,
          reward: 34,
        },
        {
          contract: 'contract.ugarit.escort-sibtu',
          status: 'completed',
          acceptedDay: 0,
          dueDay: 8,
          reward: 20,
          closedDay: 4,
        },
      )
      state.narrative.promises.push({
        id: 'promise.amnit.witness',
        character: 'char.ugarit.amnit',
        kind: 'promise',
        owedBy: 'player',
        text: 'Stand as Amnit’s witness when she collects the debt',
        openedDay: 0,
        status: 'open',
      })
      state.narrative.arcStates['arc.amnit.ledger'] = {
        arc: 'arc.amnit.ledger',
        owner: 'char.ugarit.amnit',
        current: 'collection',
        flags: { 'thread.known': true },
        lastAdvanced: 0,
        visibility: 'offscreen',
        stranded: false,
      }
      state.knowledge.characterIndex['char.ugarit.amnit'] = { name: 'Amnit' }
    }
    if (screen === 'roads') {
      // The two-section state needs the focused Byblos–Kadesh passage: own pace is the
      // direct way, and The cedar caravan is the resident scheduled service. Both are
      // derived by the engine; this page only stands the traveller at the right end.
      state.player.location = 'dest.byblos'
      state.knowledge.knownDestinations = ['dest.byblos', 'dest.kadesh']
      state.knowledge.knownRoutes = ['route.byblos-kadesh']
    }
    if (screen === 'run-over') {
      state.meta.difficulty = 'perilous'
      state.player.health = 0
    }
    if (screen === 'crossing') {
      const route = index.routes.get('route.ugarit-cyprus')
      const mode = route?.modes[0]
      if (!route || !mode)
        throw new Error('the measured crossing is missing from the content index')
      const ctx: KernelContext = {
        state,
        index,
        content: createDslContent(index),
        rng: new RngCursor(state.rng),
        events: [],
      }
      startJourney(ctx, route, mode.id)
    }
    return state
  }

  return {
    stateFor,

    dialogueScene(dialogue: string, node: string, place?: string): GameState {
      const state = stateFor('scene', false, null)
      state.player.location = 'dest.ugarit'
      state.narrative.pending = {
        kind: 'dialogue',
        dialogue,
        node,
        ...(place ? { place } : {}),
      }
      return state
    },

    peopleRecord(): GameState {
      const state = stateFor('characters', false, null)
      state.narrative.contracts.push({
        contract: 'contract.ugarit.grain-palace',
        status: 'open',
        acceptedDay: 0,
        dueDay: 12,
        reward: 18,
        penalty: 4,
      })
      return state
    },

    roadsBooked(): { state: GameState; travelRoute: string } {
      const state = stateFor('roads', false, null)
      const route = index.routes.get('route.byblos-kadesh')
      const service = route?.services?.[0]
      if (!route || !service) {
        throw new Error('the measured booking is missing from the content index')
      }
      state.narrative.booking = {
        route: route.id,
        service: service.id,
        mode: service.mode,
        owner: service.owner.id,
        departureDay: state.calendar.day,
        farePaid: service.fare ?? 0,
      }
      return { state, travelRoute: route.id }
    },
  }
}
